import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "./auth-middleware";
import type { SimulationResult, Severity, ImpactEntry } from "./simulate-types";

type BacktestRow = {
  id: string;
  company: string;
  regulation: string;
  summary: string;
  reconstructed_prompt: string;
  reconstructed_clauses: { id: string; text: string }[];
  fallback: SimulationResult;
};

export const simulateBacktest = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input: { caseId: string }) => {
    const id = String(input?.caseId ?? "");
    if (!id) throw new Error("caseId required");
    return { caseId: id };
  })
  .handler(async ({ data }): Promise<SimulationResult> => {
    const { queryOne } = await import("./db.server");
    const { chatCompletion } = await import("./ai.server");

    const row = await queryOne<BacktestRow>(
      `SELECT id, company, regulation, summary, reconstructed_prompt, reconstructed_clauses, fallback 
       FROM public.backtest_cases 
       WHERE id = $1`,
      [data.caseId],
    );

    if (!row) throw new Error("Unknown case");
    const bt = row;

    const clauseCtx = (bt.reconstructed_clauses ?? []).map((c) => ({ id: c.id, text: c.text }));

    const system = `You are a legal compliance analyst. Given a proposed regulation and a small set of RECONSTRUCTED contract clauses (synthetic, drafted to mirror a real enforcement case — NOT the company's actual contracts), identify which clauses are materially impacted. Return STRICT JSON:
{"summary": string, "impacts": [{"contract_id": string, "severity": "low"|"medium"|"high", "suggested_amendment": string}]}
- contract_id MUST match a clause id from the input.
- suggested_amendment is exactly one sentence of amendment language.
- summary is one sentence on the regulation's thrust.
- JSON only.`;

    const user = `PROPOSED REGULATION:
${bt.reconstructed_prompt}

ENFORCEMENT CASE CONTEXT (for grounding, not for reproduction):
${bt.company} — ${bt.regulation} — ${bt.summary}

RECONSTRUCTED CLAUSES:
${JSON.stringify(clauseCtx)}`;

    try {
      const content = await chatCompletion({
        model: "gpt-4o",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });

      if (!content)
        throw new Error(
          "Live AI backtest unavailable or invalid. No fixture result was substituted.",
        );

      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch {
        throw new Error(
          "Live AI backtest unavailable or invalid. No fixture result was substituted.",
        );
      }
      if (!parsed || typeof parsed !== "object")
        throw new Error(
          "Live AI backtest unavailable or invalid. No fixture result was substituted.",
        );
      const severities: Severity[] = ["low", "medium", "high"];
      const rawArr = Array.isArray((parsed as { impacts?: unknown }).impacts)
        ? (parsed as { impacts: unknown[] }).impacts
        : [];
      const validIds = new Set((bt.reconstructed_clauses ?? []).map((c) => c.id));
      const impacts: ImpactEntry[] = [];
      for (const item of rawArr) {
        if (!item || typeof item !== "object") continue;
        const o = item as Record<string, unknown>;
        const id = String(o.contract_id ?? "");
        const sev = String(o.severity ?? "").toLowerCase() as Severity;
        const fix = String(o.suggested_amendment ?? "");
        if (!validIds.has(id) || !severities.includes(sev) || !fix) continue;
        impacts.push({ contract_id: id, severity: sev, suggested_amendment: fix });
      }

      const summary =
        typeof (parsed as { summary?: unknown }).summary === "string"
          ? (parsed as { summary: string }).summary
          : undefined;
      return { impacts, summary, fallback: false };
    } catch (err) {
      console.error("[backtest] exception", err);
      throw new Error(
        "Live AI backtest unavailable or invalid. No fixture result was substituted.",
      );
    }
  });
