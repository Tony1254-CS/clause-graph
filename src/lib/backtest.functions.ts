import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "./auth-middleware";
import type { BacktestResult } from "./simulate-types";

type BacktestRow = {
  id: string;
  reconstructed_prompt: string;
  reconstructed_clauses: { id: string; text: string; risky?: boolean }[];
};

/**
 * Blind test: the model gets only the rule and a mix of risky and safe clauses. It is not told
 * the company, the fine, the outcome or how many clauses are risky.
 */
const SYSTEM = `You are a legal compliance analyst. You get one legal rule and a list of contract clauses.
Some clauses may conflict with the rule and others may not. Report only the clauses that would breach the rule or leave the parties exposed under it. Do not report clauses that comply or that have nothing to do with it.

Return STRICT JSON only:
{"summary": string, "impacts": [{"contract_id": string, "severity": "low"|"medium"|"high", "suggested_amendment": string}]}
- contract_id is the clause id from the input.
- suggested_amendment is one sentence of replacement contract language.
- summary is one plain sentence on what the clauses get wrong.`;

export const simulateBacktest = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input: { caseId: string }) => {
    const id = String(input?.caseId ?? "");
    if (!id) throw new Error("caseId required");
    return { caseId: id };
  })
  .handler(async ({ data, context }): Promise<BacktestResult> => {
    const { query, queryOne } = await import("./db.server");
    const { chatCompletion } = await import("./ai.server");
    const { coerceImpacts } = await import("./simulate.server");
    const { scoreBacktest } = await import("./backtest-score");

    const row = await queryOne<BacktestRow>(
      `SELECT id, reconstructed_prompt, reconstructed_clauses
       FROM public.backtest_cases WHERE id = $1`,
      [data.caseId],
    );
    if (!row) throw new Error("Unknown case");

    const clauses = row.reconstructed_clauses ?? [];
    const content = await chatCompletion({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `RULE:\n${row.reconstructed_prompt}\n\nCLAUSES:\n${JSON.stringify(
            clauses.map(({ id, text }) => ({ id, text })),
          )}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0,
      // A busy main model is worth waiting for: a weaker one would make the score meaningless.
      maxWaitMs: 62_000,
      timeoutMs: 150_000,
    });
    if (!content)
      throw new Error("The analysis engine did not respond. Please run the test again.");

    let parsed: { summary?: unknown; impacts?: unknown };
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error("The analysis engine gave an unreadable answer. Please run the test again.");
    }

    const impacts = coerceImpacts(parsed.impacts, new Set(clauses.map((c) => c.id)));
    if (!impacts) {
      throw new Error("The analysis engine gave an unreadable answer. Please run the test again.");
    }
    const score = scoreBacktest(
      clauses,
      impacts.map((i) => i.contract_id),
    );
    await query(
      `INSERT INTO public.backtest_runs (org_id, case_id, risky, safe, caught, false_alarms)
       VALUES ($1::uuid, $2, $3, $4, $5, $6)`,
      [
        context.orgId,
        row.id,
        score.caught.length + score.missed.length,
        score.cleared.length + score.falseAlarms.length,
        score.caught.length,
        score.falseAlarms.length,
      ],
    );

    return {
      impacts,
      summary: typeof parsed.summary === "string" ? parsed.summary : undefined,
      fallback: false,
      score,
    };
  });

export type BacktestTotals = {
  cases: number;
  risky: number;
  safe: number;
  caught: number;
  falseAlarms: number;
};

/** Adds up this workspace's most recent run of each case. */
export const getBacktestTotalsFn = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .handler(async ({ context }): Promise<BacktestTotals> => {
    const { queryOne } = await import("./db.server");
    const row = await queryOne<BacktestTotals>(
      `SELECT count(*)::int AS cases,
              COALESCE(sum(risky), 0)::int AS risky,
              COALESCE(sum(safe), 0)::int AS safe,
              COALESCE(sum(caught), 0)::int AS caught,
              COALESCE(sum(false_alarms), 0)::int AS "falseAlarms"
       FROM (SELECT DISTINCT ON (case_id) * FROM public.backtest_runs
             WHERE org_id = $1::uuid ORDER BY case_id, created_at DESC) latest`,
      [context.orgId],
    );
    return row ?? { cases: 0, risky: 0, safe: 0, caught: 0, falseAlarms: 0 };
  });
