import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2, Play, ShieldAlert } from "lucide-react";
import { type BacktestCaseRow } from "@/data/queries";
import { simulateBacktest } from "@/lib/backtest.functions";
import type { BacktestResult, Severity } from "@/lib/simulate-types";

export const BACKTEST_TOTALS_KEY = ["backtest-totals"];

function formatFine(usd: number): string {
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(1)}B`;
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(0)}M`;
  return `$${usd.toLocaleString()}`;
}

const SEV_LABEL: Record<Severity, string> = { high: "High", medium: "Medium", low: "Low" };

export function BacktestCard({ bt }: { bt: BacktestCaseRow }) {
  const queryClient = useQueryClient();
  const runBacktest = useServerFn(simulateBacktest);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  const clauseById = useMemo(() => {
    const m = new Map<string, string>();
    bt.reconstructed_clauses.forEach((c) => m.set(c.id, c.text));
    return m;
  }, [bt]);

  async function onRun() {
    if (status === "loading") return;
    setStatus("loading");
    setError(null);
    setResult(null);
    try {
      const res = await runBacktest({ data: { caseId: bt.id } });
      setResult(res);
      setStatus("done");
      void queryClient.invalidateQueries({ queryKey: BACKTEST_TOTALS_KEY });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
      setStatus("error");
    }
  }

  const dateLabel = new Date(bt.case_date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="flex flex-col justify-between space-y-6 rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8 text-[#082738]">
      {/* ── Case Header & Statutory Fine ── */}
      <header className="space-y-4 border-b border-[#DEDBD1] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
            {bt.regulation}
          </span>
          <span className="font-mono text-xs text-[#082738]/65">Enforced: {dateLabel}</span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-editorial text-2xl sm:text-3xl leading-tight text-[#082738]">
              {bt.company}
            </h3>
            <p className="mt-1 text-xs text-[#082738]/70 line-clamp-2">{bt.source}</p>
          </div>

          <div className="sm:text-right">
            <span className="block text-xs font-medium text-[#082738]/65">Historical penalty</span>
            <span className="stat-number mt-1 block !text-3xl sm:!text-4xl">
              {formatFine(bt.fine_usd)}
            </span>
          </div>
        </div>

        <p className="text-sm leading-6 text-[#082738]/80">{bt.summary}</p>
      </header>

      {/* ── Synthetic Reconstruction Notice ── */}
      <div className="flex items-start gap-3 rounded-[20px] bg-[#C4E0EB]/60 p-4">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#082738]" strokeWidth={1.75} />
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#082738]">A blind test</p>
          <p className="text-xs leading-relaxed text-[#082738]/75">
            We wrote these clauses to repeat the mistakes in the real case, mixed with safe ones.
            The engine sees only the rule and the clauses. It is not told the company, the fine or
            how many clauses are risky. The underlying model may still have read about this case in
            the news.
          </p>
        </div>
      </div>

      {/* ── Reconstructed Clauses List ── */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#082738]">
            Reconstructed clauses ({bt.reconstructed_clauses.length})
          </span>
          <button
            type="button"
            onClick={() => setShowPrompt(!showPrompt)}
            className="text-xs font-medium text-[#082738] underline underline-offset-4 hover:opacity-75 cursor-pointer"
          >
            {showPrompt ? "Hide the rule" : "Show the rule the engine gets"}
          </button>
        </div>

        {showPrompt && (
          <div className="rounded-[20px] bg-[#F4E5C3] p-4 font-mono text-xs leading-relaxed text-[#082738]">
            &ldquo;{bt.reconstructed_prompt}&rdquo;
          </div>
        )}

        <div className="space-y-2.5">
          {bt.reconstructed_clauses.map((c) => (
            <div
              key={c.id}
              className="rounded-[20px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-4 text-xs leading-relaxed text-[#082738]"
            >
              <span className="mr-2 rounded-full bg-[#C4E0EB] px-2 py-0.5 font-mono text-[10px] font-medium text-[#082738]">
                {c.id}
              </span>
              {c.text}
            </div>
          ))}
        </div>
      </div>

      {/* ── Live Pipeline Trigger Button ── */}
      <div className="pt-1">
        <button
          onClick={onRun}
          disabled={status === "loading"}
          className="coastal-pill-btn w-full min-h-[48px] text-sm"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
              <span>Reading the clauses...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" strokeWidth={2} />
              <span>{status === "done" ? "Run again" : "Run blind test"}</span>
            </>
          )}
        </button>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-[16px] bg-[#F4E5C3] px-4 py-3 text-xs font-medium text-[#082738]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* ── Live Analysis Output: Breach vs Remediation ── */}
      {result && (
        <div className="space-y-4 rounded-[24px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD1] pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#082738]" />
              <span className="text-xs font-medium text-[#082738]">Result</span>
            </div>
            <span className="rounded-full bg-[#FDF8EC] px-3 py-0.5 text-xs font-medium text-[#082738]">
              Live answer
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-[16px] bg-[#C7E3DE] p-4">
              <p className="stat-number !text-3xl">
                {result.score.caught.length} /{" "}
                {result.score.caught.length + result.score.missed.length}
              </p>
              <p className="mt-1 text-xs">
                risky clauses caught
                {result.score.missed.length > 0 && `, missed ${result.score.missed.join(", ")}`}
              </p>
            </div>
            <div className="rounded-[16px] bg-[#F4E5C3] p-4">
              <p className="stat-number !text-3xl">{result.score.falseAlarms.length}</p>
              <p className="mt-1 text-xs">
                false alarms among {result.score.cleared.length + result.score.falseAlarms.length}{" "}
                safe clauses
                {result.score.falseAlarms.length > 0 && `: ${result.score.falseAlarms.join(", ")}`}
              </p>
            </div>
          </div>

          {result.summary && (
            <p className="text-xs leading-relaxed text-[#082738]/75">{result.summary}</p>
          )}

          <div className="space-y-3">
            {result.impacts.map((i) => (
              <div
                key={i.contract_id}
                className="space-y-3 rounded-[20px] border border-[#DEDBD1] bg-[#FDF8EC] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[#082738]">
                    Clause {i.contract_id}
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-medium ${
                      i.severity === "high"
                        ? "on-navy bg-[#082738] text-[#FDF8EC]"
                        : "bg-[#F4E5C3] text-[#082738]"
                    }`}
                  >
                    {SEV_LABEL[i.severity]} severity exposure
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4E5C3] p-3.5">
                  <span className="mb-1 block text-xs font-medium text-[#082738]">
                    Risky clause:
                  </span>
                  <p className="text-xs leading-relaxed text-[#082738]/90">
                    {clauseById.get(i.contract_id)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#C7E3DE] p-3.5">
                  <span className="mb-1 block text-xs font-medium text-[#082738]">
                    Suggested wording:
                  </span>
                  <p className="text-xs leading-relaxed font-medium text-[#082738]">
                    {i.suggested_amendment}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
