import type { PoolClient } from "pg";
import { query, transaction } from "./db.server";
import { chatCompletion } from "./ai.server";
import { segmentContract } from "./clause-segmenter";

type ExtractedClause = { text: string; linked_regs: string[] };
type OntologyEntry = { id: string; jurisdiction: string; title: string; summary: string };

/** The document has no usable text, so trying again cannot help. */
export class NoClausesError extends Error {}

const LINK_BATCH_SIZE = 40;

const SYSTEM = `You are a contracts analyst. You get a list of laws and a list of contract clauses. Each clause starts with its key, such as <K7>. Numbers inside the clause text are part of the contract and are not keys.
Go through the clauses one by one. Link a clause to a law when the clause is governed by that law, or when a change in that law would change what a party pays, earns or must do under the clause. Do not skip clauses about price: a clause that fixes a price, or lets it move, is linked to every law that changes the cost it covers, such as wages or duties. A clause that says who pays duties is linked to the tariff law.
First check that the law applies to these parties at all: a rule for broker-dealers, banks, hospitals or online services does not apply to a goods contract. Do not link a clause only because it mentions the same country, product or topic. Leave out clauses that no law touches.

Return STRICT JSON only:
{"links":[{"clause":"K7","laws":["LAW-ID"]}]}`;

/** Asks the model which laws each clause touches. The clause text itself is never changed. */
export async function linkClauses(
  texts: string[],
  ontology: OntologyEntry[],
): Promise<ExtractedClause[]> {
  const validRegIds = new Set(ontology.map((r) => r.id));
  const clauses: ExtractedClause[] = texts.map((text) => ({ text, linked_regs: [] }));
  for (let start = 0; start < texts.length; start += LINK_BATCH_SIZE) {
    const batch = texts.slice(start, start + LINK_BATCH_SIZE);
    const content = await chatCompletion({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `LAWS:\n${ontology
            .map((r) => `${r.id} (${r.jurisdiction}): ${r.title}. ${r.summary}`)
            .join(
              "\n",
            )}\n\nCLAUSES:\n${batch.map((text, i) => `<K${start + i + 1}> ${text}`).join("\n")}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
      timeoutMs: 90_000,
    });
    if (!content)
      throw new Error("The analysis engine did not respond. Please try the upload again.");
    const parsed = JSON.parse(content) as { links?: Array<{ clause?: string; laws?: unknown }> };
    for (const link of parsed.links ?? []) {
      const clause = clauses[Number(String(link?.clause).replace(/\D/g, "")) - 1];
      if (!clause || !Array.isArray(link.laws)) continue;
      clause.linked_regs = Array.from(new Set(link.laws.map(String))).filter((id) =>
        validRegIds.has(id),
      );
    }
  }
  return clauses;
}

/** Splits the contract, links it to the stored laws and saves the result. Safe to run again. */
export async function extractAndStoreClauses(
  contractId: string,
  rawText: string,
  onProgress: (percent: number, step: string) => Promise<void> = async () => {},
  /** Runs in the saving transaction. Throw to keep the result from being saved. */
  beforeSave: (client: PoolClient) => Promise<void> = async () => {},
): Promise<number> {
  await onProgress(15, "Loading regulatory ontology");
  const ontology =
    (await query<OntologyEntry>(
      `SELECT id, jurisdiction, title, summary FROM public.regulations`,
    )) ?? [];

  await onProgress(35, "Splitting the contract into clauses");
  const texts = segmentContract(rawText);
  if (texts.length === 0) throw new NoClausesError("No clauses found in this document");

  const clauses = await linkClauses(texts, ontology);
  await onProgress(70, "Saving clauses");

  await transaction(async (client) => {
    await beforeSave(client);
    await client.query(`DELETE FROM public.clauses WHERE contract_id = $1::uuid`, [contractId]);
    for (let idx = 0; idx < clauses.length; idx++) {
      await client.query(
        `INSERT INTO public.clauses (contract_id, text, linked_regs, position, confidence)
         VALUES ($1::uuid, $2, $3, $4, NULL)`,
        [contractId, clauses[idx].text, clauses[idx].linked_regs, idx],
      );
    }
    await client.query(
      `UPDATE public.contracts
       SET extraction_status = 'complete', extraction_error = null
       WHERE id = $1::uuid`,
      [contractId],
    );
  });
  return clauses.length;
}

export async function runContractExtraction(contractId: string, rawText: string) {
  try {
    await extractAndStoreClauses(contractId, rawText);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[upload.server] Extraction failed:", contractId, msg);
    await query(
      `UPDATE public.contracts
       SET extraction_status = 'failed', extraction_error = $1
       WHERE id = $2`,
      [msg.slice(0, 500), contractId],
    );
  }
}
