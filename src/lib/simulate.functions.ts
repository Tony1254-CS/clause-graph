import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "./auth-middleware";
import type { ImpactEntry, SimulationResult, SimulateInput } from "./simulate-types";
import type { ClauseIndex } from "./simulate.server";

export const simulateImpact = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input: SimulateInput) => {
    const text = String(input?.regulationText ?? "").trim();
    if (!text) throw new Error("Regulation text is required");
    if (text.length > 20000) throw new Error("Regulation text too long");
    const rt = input?.runType;
    const runType: "reactive" | "forecast" | "what_if" =
      rt === "forecast" || rt === "what_if" ? rt : "reactive";
    const regulationId = input?.regulationId ? String(input.regulationId) : undefined;
    return { regulationText: text, runType, regulationId };
  })
  .handler(async ({ data, context }): Promise<SimulationResult> => {
    const { userId, orgId } = context;
    const { query } = await import("./db.server");
    const {
      batchBySize,
      checksAreComplete,
      impactsFromChecks,
      readableText,
      readsWrongSide,
      IMPACT_PROMPT,
      MAX_BATCH_CHARS,
    } = await import("./simulate.server");
    const { chatCompletion } = await import("./ai.server");

    // Enforce simulation quota against caller's org in PostgreSQL
    if (orgId) {
      try {
        await query(`SELECT assert_within_quota($1, 'run_simulation')`, [orgId]);
      } catch (quotaErr) {
        throw new Error(quotaErr instanceof Error ? quotaErr.message : "Quota exceeded");
      }
    }

    const [contractRows, regRows] = await Promise.all([
      query<{
        id: string;
        name: string;
        counterparty: string;
        value: number | string;
        clauses: Array<{ text: string; linked_regs: string[] | null }> | null;
      }>(
        `SELECT 
          c.id, c.name, c.counterparty, c.value,
          COALESCE(
            json_agg(
              json_build_object('text', cl.text, 'linked_regs', cl.linked_regs)
              ORDER BY cl.position
            ) FILTER (WHERE cl.id IS NOT NULL),
            '[]'::json
          ) AS clauses
         FROM public.contracts c
         LEFT JOIN public.clauses cl ON cl.contract_id = c.id
         WHERE c.org_id = $1
         GROUP BY c.id`,
        [orgId],
      ),
      query(`SELECT id, jurisdiction, title, summary, obligations FROM public.regulations`),
    ]);

    const contracts = contractRows ?? [];
    const orgRows = await query<{ name: string }>(
      `SELECT name FROM public.organizations WHERE id = $1`,
      [orgId],
    );
    const ourCompany = orgRows?.[0]?.name ?? "";
    const contractKeys = new Map(contracts.map((c, i) => [`K${i + 1}`, c.id]));
    const contractNames = new Map(
      contracts.map((c, i) => [`K${i + 1}`, (c.counterparty || c.name).replace(/\.$/, "")]),
    );

    if (contracts.length === 0) {
      return {
        impacts: [],
        summary: "There are no contracts in this workspace yet. Upload one to see its exposure.",
        fallback: false,
      };
    }
    const clauseIndex: ClauseIndex = new Map();

    // Plain text costs far fewer tokens than JSON, which matters on small rate limits.
    const contractTexts = contracts.map((c, ci) => {
      const clauses = (c.clauses ?? []).map((cl, i) => {
        const clauseId = `K${ci + 1}-${i + 1}`;
        clauseIndex.set(clauseId, { contractId: c.id, text: cl.text });
        const laws = cl.linked_regs?.length ? ` {laws: ${cl.linked_regs.join(", ")}}` : "";
        return `<${clauseId}>${laws} ${cl.text}`;
      });
      return `CONTRACT K${ci + 1}\nName: ${c.name}. OTHER SIDE (not us): ${c.counterparty || "not given"}. Value: USD ${Number(c.value)}\n${clauses.join("\n")}`;
    });

    let result: SimulationResult | null = null;
    let backupModel: string | undefined;
    try {
      const impacts: ImpactEntry[] = [];
      const summaries: string[] = [];
      for (const batch of batchBySize(contractTexts, MAX_BATCH_CHARS)) {
        const batchKeys = batch.map((text) => text.match(/^CONTRACT (K\d+)/)![1]);
        const otherSides = new Map(
          batchKeys.map((key) => [key, contracts[Number(key.slice(1)) - 1].counterparty ?? ""]),
        );
        let parsed: { summary?: unknown } | null = null;
        // Ask once more if a contract or a change was skipped, so a risk is not missed quietly.
        for (let attempt = 0; attempt < 2; attempt++) {
          const content = await chatCompletion({
            model: "gpt-4o",
            messages: [
              { role: "system", content: IMPACT_PROMPT },
              {
                role: "user",
                content: `${ourCompany ? `OUR COMPANY: ${ourCompany}\n\n` : ""}PROPOSED REGULATION:\n${data.regulationText}\n\nCONTRACTS:\n${batch.join("\n\n")}`,
              },
            ],
            response_format: { type: "json_object" },
            temperature: 0.1,
            // The backup models miss risks more often, so wait out a one-minute rate limit first.
            maxWaitMs: 62_000,
            timeoutMs: 150_000,
            onAnswer: (info) => {
              backupModel = info.backup ? info.model : backupModel;
            },
          });
          if (!content) break;
          parsed = JSON.parse(content);
          if (
            !readsWrongSide(parsed, otherSides) &&
            checksAreComplete(parsed, batchKeys, clauseIndex)
          )
            break;
        }
        if (readsWrongSide(parsed, otherSides))
          throw new Error("the model read a contract from the wrong side");
        const found = impactsFromChecks(parsed, contractKeys, clauseIndex);
        if (!found) throw new Error("the model gave no usable answer");
        impacts.push(...found);
        if (typeof parsed?.summary === "string") summaries.push(parsed.summary);
      }
      const readable = (text: string) => readableText(text, contractNames, clauseIndex);
      for (const impact of impacts) {
        impact.suggested_amendment = readable(impact.suggested_amendment);
        for (const clause of impact.clauses ?? []) clause.reason = readable(clause.reason);
      }
      result = {
        impacts,
        summary: readable(summaries.join(" ")) || undefined,
        fallback: false,
        backup_model: backupModel,
      };
    } catch (err) {
      console.error("[simulate] analysis failed:", err);
    }

    // Never show canned output as if it were an analysis of the user's own contracts.
    if (!result) {
      throw new Error(
        "The analysis engine did not respond. Nothing was changed. Please try again in a minute.",
      );
    }

    // Citation Verification Step: Extract and verify references without modifying original text
    try {
      const { verifyCitations, mapDbRegulationToMetadata } = await import("./citation-verifier");
      const dbMetadata = (regRows ?? []).map((r: any) =>
        mapDbRegulationToMetadata({
          id: r.id,
          title: r.title,
          jurisdiction: r.jurisdiction,
          summary: r.summary,
          obligations: r.obligations,
        }),
      );
      // Verify both input regulation text and AI-generated summary/amendments
      const combinedTextToVerify = [
        data.regulationText,
        result.summary ?? "",
        ...result.impacts.map((i) => i.suggested_amendment),
      ].join("\n\n");

      result.citation_verification = verifyCitations(combinedTextToVerify, dbMetadata);
    } catch (verifyErr) {
      console.error("[simulate] citation verification error", verifyErr);
    }

    // Persist for audit history in PostgreSQL (best-effort)
    let persistedRunId: string | undefined = undefined;
    if (orgId) {
      try {
        const insertRes = await query<{ id: string }>(
          `INSERT INTO public.simulation_runs (org_id, input_regulation_text, result_json, triggered_by, run_type)
           VALUES ($1, $2, $3::jsonb, $4, $5)
           RETURNING id`,
          [orgId, data.regulationText, JSON.stringify(result), userId, data.runType],
        );
        persistedRunId = insertRes?.[0]?.id;
      } catch (insertErr) {
        console.error("[simulate] persist error", insertErr);
      }
    }

    // Auto Review Trigger: Automatically enqueue for human review if risk rules fired
    if (orgId && result.citation_verification?.requiresHumanReview) {
      try {
        const { createReviewTaskIfTriggered } = await import("./review.server");
        const triggerType =
          result.citation_verification.repealedCount > 0
            ? "REPEALED_CITATION"
            : result.citation_verification.supersededCount > 0
              ? "SUPERSEDED_CITATION"
              : "UNVERIFIED_CITATION";

        const warnings = result.citation_verification.findings
          .map((f) => f.warningMessage)
          .filter((w): w is string => Boolean(w));

        await createReviewTaskIfTriggered({
          orgId,
          triggerType,
          riskLevel: result.citation_verification.highestRisk,
          title: `Simulation Audit: ${result.summary?.slice(0, 80) || "Regulatory blast radius review"}`,
          description: `Flagged automatically: ${result.citation_verification.repealedCount} repealed, ${result.citation_verification.supersededCount} superseded, or unverified legal references detected.`,
          sourceType: "simulation",
          sourceId: persistedRunId,
          originalAiResponse: JSON.stringify(result),
          citationsSnapshot: result.citation_verification.findings,
          warningsSnapshot: warnings,
          createdBy: userId,
        });
      } catch (reviewQueueErr) {
        console.error("[simulate] auto review task creation failed:", reviewQueueErr);
      }
    }

    return result;
  });
