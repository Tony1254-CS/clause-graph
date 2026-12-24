import type { ClauseEvidence, ImpactEntry, Severity } from "./simulate-types";

const SEVERITIES: Severity[] = ["low", "medium", "high"];

export type ClauseIndex = Map<string, { contractId: string; text: string }>;

/** Keeps only clause ids that exist in the contract named by the model, and quotes the stored text. */
function resolveClauses(raw: unknown, contractId: string, index?: ClauseIndex): ClauseEvidence[] {
  if (!index || !Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: ClauseEvidence[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const clauseId = String(o.clause_id ?? "");
    const stored = index.get(clauseId);
    if (!stored || stored.contractId !== contractId || seen.has(clauseId)) continue;
    seen.add(clauseId);
    out.push({ clause_id: clauseId, text: stored.text, reason: String(o.reason ?? "") });
  }
  return out;
}

export function coerceImpacts(
  raw: unknown,
  validIds: Set<string>,
  clauseIndex?: ClauseIndex,
): ImpactEntry[] | null {
  if (!raw || typeof raw !== "object") return null;
  const arr = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { impacts?: unknown }).impacts)
      ? (raw as { impacts: unknown[] }).impacts
      : null;
  if (!arr) return null;
  const out: ImpactEntry[] = [];
  for (const item of arr) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const id = String(o.contract_id ?? o.id ?? "");
    const sev = String(o.severity ?? "").toLowerCase() as Severity;
    const fix = String(o.suggested_amendment ?? o.amendment ?? "");
    if (!validIds.has(id)) continue;
    if (!SEVERITIES.includes(sev)) continue;
    if (!fix) continue;
    const clauses = resolveClauses(o.clauses, id, clauseIndex);
    // With an index available, an impact must point at a real clause.
    if (clauseIndex && clauses.length === 0) continue;
    out.push({
      contract_id: id,
      severity: sev,
      suggested_amendment: fix,
      ...(clauses.length > 0 ? { clauses } : {}),
    });
  }
  return out;
}

/** Largest group of contract text sent in one request, about 5,000 tokens. */
export const MAX_BATCH_CHARS = 18_000;

/** Groups texts in order without going over the limit. One oversized text gets its own group. */
export function batchBySize(texts: string[], maxChars: number): string[][] {
  const batches: string[][] = [];
  let size = Infinity;
  for (const text of texts) {
    if (size + text.length > maxChars) {
      batches.push([]);
      size = 0;
    }
    batches[batches.length - 1].push(text);
    size += text.length;
  }
  return batches;
}

/**
 * The model checks every contract against every legal change and says who carries the cost.
 * The severity is then worked out in code, so the same facts always give the same colour.
 */
export const IMPACT_PROMPT = `You are a legal compliance analyst working for the company that holds these contracts. The regulation text may contain more than one legal change, possibly from different countries.
Each clause starts with its key, such as <K2-14>. Numbers inside the clause text are not keys. {laws: ...} marks clauses that our knowledge graph already links to a law: always read those, then read the rest, including general conditions and small print.

Contracts are keyed K1, K2 and so on. The header of each contract names the OTHER SIDE. Our company is always the remaining party, whether the contract calls it Seller, Buyer, Factory, Supplier or something else.

Step 1. For each contract, find which party is ours, and the word the contract uses for it, such as "Seller". Read every clause from that side.
Step 2. List each separate legal change.
Step 3. For EVERY contract and EVERY change, make one check. Find the clause that decides who carries the cost or duty of that change, and set "bearer":
- "company": our company carries it. This includes a fixed or firm price that may not move when our own costs rise.
- "other_party": the other side carries it, or the price moves to cover it.
- "silent": the change clearly affects the deal but no clause decides who carries it.
- "not_affected": the change has nothing to do with this contract.
A clause about one change says nothing about another: who pays import duty does not decide who pays higher wages.
Step 4. For each contract with at least one "company" or "silent" check, write one sentence of replacement contract language that protects our company from every cost it carries in that contract.

Return STRICT JSON only:
{"parties":[{"contract":"K2","our_company":string,"our_role":string,"other_side":string}],
"changes":[{"id":"C1","name":string}],
"checks":[{"contract":"K2","change":"C1","bearer":"company"|"other_party"|"silent"|"not_affected","clause_ids":["K2-14"],"reason":string}],
"amendments":[{"contract":"K2","suggested_amendment":string}],
"summary":string}
- checks must hold (number of contracts) x (number of changes) items.
- clause_ids: the 1 or 2 clauses that decide the check, copied exactly without the angle brackets. Empty only for "silent" or "not_affected".
- reason and summary: one plain sentence each. Name contracts by counterparty, not by key.`;

type Check = {
  contract?: unknown;
  change?: unknown;
  bearer?: unknown;
  clause_ids?: unknown;
  reason?: unknown;
};

/** Turns the model's checks into impacts. A cost "on the company" counts only with a real clause. */
export function impactsFromChecks(
  raw: unknown,
  contractKeys: Map<string, string>,
  clauseIndex: ClauseIndex,
): ImpactEntry[] | null {
  const answer = raw as { checks?: unknown; amendments?: unknown } | null;
  if (!answer || !Array.isArray(answer.checks)) return null;

  const fixes = new Map<string, string>();
  for (const a of Array.isArray(answer.amendments) ? answer.amendments : []) {
    const id = contractKeys.get(String(a?.contract ?? ""));
    if (id && a.suggested_amendment) fixes.set(id, String(a.suggested_amendment));
  }

  const byContract = new Map<
    string,
    { borne: Set<string>; silent: boolean; clauses: ClauseEvidence[] }
  >();
  for (const check of answer.checks as Check[]) {
    const id = contractKeys.get(String(check?.contract ?? ""));
    if (!id) continue;
    const entry = byContract.get(id) ?? { borne: new Set<string>(), silent: false, clauses: [] };
    byContract.set(id, entry);
    if (check.bearer === "silent") entry.silent = true;
    if (check.bearer !== "company") continue;
    const clauseIds = Array.isArray(check.clause_ids) ? check.clause_ids : [];
    const evidence = resolveClauses(
      clauseIds.map((clause_id) => ({ clause_id, reason: check.reason })),
      id,
      clauseIndex,
    );
    if (evidence.length === 0) {
      // A cost without a provable clause is reported as unclear, never hidden as safe.
      entry.silent = true;
      continue;
    }
    entry.borne.add(String(check.change ?? ""));
    for (const clause of evidence) {
      if (!entry.clauses.some((c) => c.clause_id === clause.clause_id)) entry.clauses.push(clause);
    }
  }

  const impacts: ImpactEntry[] = [];
  for (const [id, { borne, silent, clauses }] of byContract) {
    if (borne.size === 0 && !silent) continue;
    impacts.push({
      contract_id: id,
      severity: borne.size >= 2 ? "high" : borne.size === 1 ? "medium" : "low",
      suggested_amendment:
        fixes.get(id) ?? "Add a clause that says who carries the cost of this change.",
      ...(clauses.length > 0 ? { clauses } : {}),
    });
  }
  return impacts;
}

const partyKey = (name: unknown) =>
  String(name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** True when the model read a contract from the other party's side, which would turn every finding around. */
export function readsWrongSide(raw: unknown, otherSides: Map<string, string>): boolean {
  const parties = (raw as { parties?: unknown } | null)?.parties;
  if (!Array.isArray(parties)) return true;
  return Array.from(otherSides).some(([key, otherSide]) => {
    const ours = partyKey(parties.find((p) => p?.contract === key)?.our_company);
    const theirs = partyKey(otherSide);
    return !ours || (theirs !== "" && (ours.includes(theirs) || theirs.includes(ours)));
  });
}

/** True when every contract was checked against every change and each cost cites a real clause. */
export function checksAreComplete(
  raw: unknown,
  contractKeys: string[],
  clauseIndex: ClauseIndex,
): boolean {
  const answer = raw as { changes?: unknown[]; checks?: Check[] } | null;
  if (!answer?.changes?.length || !Array.isArray(answer.checks)) return false;
  const checks = answer.checks;
  if (
    checks.some(
      (c) =>
        c.bearer === "company" && ![c.clause_ids].flat().some((id) => clauseIndex.has(String(id))),
    )
  ) {
    return false;
  }
  return contractKeys.every(
    (key) =>
      new Set(checks.filter((c) => c.contract === key).map((c) => c.change)).size >=
      answer.changes!.length,
  );
}

/** Replaces the internal keys in the model's sentences with names a reader knows. */
export function readableText(
  text: string,
  names: Map<string, string>,
  clauseIndex: ClauseIndex,
): string {
  return text
    .replace(/(clauses?\s+)?\bK\d+-\d+\b/gi, (match) => {
      const key = match.match(/K\d+-\d+/i)![0].toUpperCase();
      const number = clauseIndex.get(key)?.text.match(/^(\d+(?:\.\d+)+|[A-Z]\d+)/)?.[0];
      return number ? `clause ${number}` : "this clause";
    })
    .replace(/(contract\s+)?\bK\d+\b/gi, (match) => {
      const key = match.match(/K\d+/i)![0].toUpperCase();
      return names.get(key) ?? match;
    })
    .replace(/^./, (first) => first.toUpperCase());
}
