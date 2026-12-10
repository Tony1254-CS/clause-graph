import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2, Play, ShieldAlert } from "lucide-react";
import { type BacktestCaseRow } from "@/data/queries";
import { simulateBacktest } from "@/lib/backtest.functions";
import type { SimulationResult, Severity } from "@/lib/simulate-types";

function formatFine(usd: number): string {
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(1)}B`;
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(0)}M`;
  return `$${usd.toLocaleString()}`;
}

const SEV_LABEL: Record<Severity, string> = { high: "High", medium: "Medium", low: "Low" };
const SEV_DOT: Record<Severity, string> = {
  high: "bg-[var(--risk)]",
  medium: "bg-[color-mix(in_oklab,var(--risk)_75%,transparent)]",
  low: "bg-[color-mix(in_oklab,var(--risk)_45%,transparent)]",
};

export function BacktestCard({ bt }: { bt: BacktestCaseRow }) {
  const runBacktest = useServerFn(simulateBacktest);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<SimulationResult | null>(null);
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
    const started = Date.now();
    try {
      const res = await runBacktest({ data: { caseId: bt.id } });
      const elapsed = Date.now() - started;
      if (elapsed < 1200) await new Promise((r) => setTimeout(r, 1200 - elapsed));
      setResult(res);
      setStatus("done");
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
    <article className="brio-card flex flex-col justify-between p-5 sm:p-7 space-y-6">
      {/* ── Case Header & Statutory Fine ── */}
      <header className="space-y-4 pb-4 border-b-2 border-[#111111]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="brio-sticker bg-[#FFF08A] text-[#111111]">
            {bt.regulation}
          </span>
          <span className="font-mono text-[11px] font-bold text-[#4A4A4A]">
            Enforced: {dateLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-2xl sm:text-3xl uppercase leading-[1.1] tracking-tight text-[#111111]">
              {bt.company}
            </h3>
            <p className="mt-1 text-xs text-[#4A4A4A] line-clamp-2">
              {bt.source}
            </p>
          </div>

          <div className="sm:text-right">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#4A4A4A] block">
              Historical Penalty
            </span>
            <span className="font-display text-3xl sm:text-4xl text-[#D9391E] tabular-nums leading-none block mt-1">
              {formatFine(bt.fine_usd)}
            </span>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#4A4A4A]">
          {bt.summary}
        </p>
      </header>

      {/* ── Synthetic Reconstruction Notice ── */}
      <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 flex items-start gap-3">
        <ShieldAlert className="h-4 w-4 text-[#0B7A4B] shrink-0 mt-0.5" strokeWidth={2} />
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#0B7A4B] font-bold">
            Reconstructed Contract Corpus
          </p>
          <p className="text-xs leading-relaxed text-[#4A4A4A]">
            Clauses below are synthetic reconstructions designed to mirror the actual legal vulnerability.
            The analysis runs live through the production ClauseGraph pipeline.
          </p>
        </div>
      </div>

      {/* ── Reconstructed Clauses List ── */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#111111] font-bold">
            Reconstructed Clauses ({bt.reconstructed_clauses.length}):
          </span>
          <button
            type="button"
            onClick={() => setShowPrompt(!showPrompt)}
            className="font-mono text-[11px] font-bold text-[#0B7A4B] hover:underline cursor-pointer"
          >
            {showPrompt ? "Hide Scenario Prompt" : "View Scenario Prompt"}
          </button>
        </div>

        {showPrompt && (
          <div className="rounded-[16px] border-2 border-[#111111] bg-[#FFF08A] p-3.5 font-mono text-xs leading-relaxed text-[#111111]">
            "{bt.reconstructed_prompt}"
          </div>
        )}

        <div className="space-y-2">
          {bt.reconstructed_clauses.map((c) => (
            <div
              key={c.id}
              className="rounded-[16px] border-2 border-[#111111] bg-[#FFFFFF] p-3.5 text-xs leading-relaxed text-[#111111]"
            >
              <span className="mr-2 rounded bg-[#FBF6E6] border border-[#111111] px-1.5 py-0.5 font-mono text-[10px] text-[#0B7A4B] font-bold">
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
          className="brio-btn-green w-full min-h-[48px] text-xs uppercase tracking-wider disabled:opacity-40"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
              <span>Running Backtest Validation...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" strokeWidth={2} />
              <span>{status === "done" ? "Re-Run Live Pipeline" : "Run Live Pipeline Validation"}</span>
            </>
          )}
        </button>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-[16px] border-2 border-[#111111] bg-[#FFD1E3] px-3.5 py-2.5 text-xs text-[#D9391E] font-mono font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* ── Live Analysis Output: Breach vs Remediation ── */}
      {result && (
        <div className="rounded-[20px] border-2 border-[#111111] bg-[#FBF6E6] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-[#111111]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#0B7A4B]" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#111111] font-bold">
                Live Validation Assessment
              </span>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] border border-[#111111] bg-[#FFFFFF] rounded-full px-2.5 py-0.5">
              {result.fallback ? "Demo Fallback" : "Live AI Model"}
            </span>
          </div>

          {result.summary && (
            <p className="text-xs leading-relaxed text-[#4A4A4A]">
              {result.summary}
            </p>
          )}

          <div className="space-y-3">
            {result.impacts.map((i) => (
              <div
                key={i.contract_id}
                className="rounded-[18px] border-2 border-[#111111] bg-[#FFFFFF] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B7A4B] font-bold">
                    Target: {i.contract_id}
                  </span>
                  <span
                    className={`rounded-full border border-[#111111] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold ${
                      i.severity === "high"
                        ? "bg-[#D9391E] text-white"
                        : "bg-[#FFF08A] text-[#111111]"
                    }`}
                  >
                    {SEV_LABEL[i.severity]} Severity Exposure
                  </span>
                </div>

                <div className="rounded-xl border-2 border-[#111111] bg-[#FFD1E3] p-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D9391E] block mb-1">
                    Vulnerable Provision (Actual Pattern):
                  </span>
                  <p className="text-xs leading-relaxed text-[#111111]">
                    {clauseById.get(i.contract_id)}
                  </p>
                </div>

                <div className="rounded-xl border-2 border-[#111111] bg-[#8FE3B8] p-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B7A4B] block mb-1">
                    ClauseGraph Proposed Remediation:
                  </span>
                  <p className="text-xs leading-relaxed text-[#111111] font-semibold">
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
