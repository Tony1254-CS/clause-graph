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
    <article className="flex flex-col justify-between space-y-6 rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8 text-[#082738]">
      {/* ── Case Header & Statutory Fine ── */}
      <header className="space-y-4 border-b border-[#DEDBD1] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
            {bt.regulation}
          </span>
          <span className="font-mono text-xs text-[#082738]/65">
            Enforced: {dateLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-editorial text-2xl sm:text-3xl leading-tight text-[#082738]">
              {bt.company}
            </h3>
            <p className="mt-1 text-xs text-[#082738]/70 line-clamp-2">
              {bt.source}
            </p>
          </div>

          <div className="sm:text-right">
            <span className="block text-xs font-medium text-[#082738]/65">
              Historical penalty
            </span>
            <span className="stat-number mt-1 block !text-3xl sm:!text-4xl">
              {formatFine(bt.fine_usd)}
            </span>
          </div>
        </div>

        <p className="text-sm leading-6 text-[#082738]/80">
          {bt.summary}
        </p>
      </header>

      {/* ── Synthetic Reconstruction Notice ── */}
      <div className="flex items-start gap-3 rounded-[20px] bg-[#C4E0EB]/60 p-4">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#082738]" strokeWidth={1.75} />
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#082738]">
            Reconstructed contract corpus
          </p>
          <p className="text-xs leading-relaxed text-[#082738]/75">
            Clauses below are synthetic reconstructions designed to mirror the actual legal vulnerability.
            The analysis runs live through the production ClauseGraph pipeline.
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
            {showPrompt ? "Hide scenario prompt" : "View scenario prompt"}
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
              <span>Running backtest validation...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" strokeWidth={2} />
              <span>{status === "done" ? "Re-run live pipeline" : "Run live pipeline validation"}</span>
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
              <span className="text-xs font-medium text-[#082738]">
                Live validation assessment
              </span>
            </div>
            <span className="rounded-full bg-[#FDF8EC] px-3 py-0.5 text-xs font-medium text-[#082738]">
              {result.fallback ? "Demo fallback" : "Live AI model"}
            </span>
          </div>

          {result.summary && (
            <p className="text-xs leading-relaxed text-[#082738]/75">
              {result.summary}
            </p>
          )}

          <div className="space-y-3">
            {result.impacts.map((i) => (
              <div
                key={i.contract_id}
                className="space-y-3 rounded-[20px] border border-[#DEDBD1] bg-[#FDF8EC] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[#082738]">
                    Target: {i.contract_id}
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
                    Vulnerable provision (actual pattern):
                  </span>
                  <p className="text-xs leading-relaxed text-[#082738]/90">
                    {clauseById.get(i.contract_id)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#C7E3DE] p-3.5">
                  <span className="mb-1 block text-xs font-medium text-[#082738]">
                    ClauseGraph proposed remediation:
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
