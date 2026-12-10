import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, Radar, Zap, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { GraphMedallion } from "@/components/clausegraph/GraphMedallion";
import { ActionPlanPanel } from "@/components/clausegraph/ActionPlanPanel";
import { contractsQuery, regulationsQuery, formatUSD } from "@/data/queries";
import { simulateImpact } from "@/lib/simulate.functions";
import {
  generateHypotheticalAmendment,
  type HypotheticalAmendment,
} from "@/lib/predict.functions";
import type { ImpactEntry, Severity, SimulationResult } from "@/lib/simulate-types";
import { handlePlanLimitError } from "@/components/PlanLimitDialog";
import { forecastsQuery } from "./predictive";

export const Route = createFileRoute("/_authenticated/predictive/$regulationId")({
  head: ({ params }) => ({
    meta: [
      { title: `Forecast: ${params.regulationId} — ClauseGraph` },
      {
        name: "description",
        content: "Adversarial what-if amendment simulated against the live contract portfolio.",
      },
      { property: "og:title", content: `Forecast: ${params.regulationId} — ClauseGraph` },
      {
        property: "og:description",
        content: "Adversarial what-if amendment simulated against the live contract portfolio.",
      },
    ],
  }),
  loader: async ({ context, params }) => {
    const [, , forecasts] = await Promise.all([
      context.queryClient.ensureQueryData(contractsQuery),
      context.queryClient.ensureQueryData(regulationsQuery),
      context.queryClient.ensureQueryData(forecastsQuery()),
    ]);
    const id = params.regulationId;
    const decodedId = decodeURIComponent(id);
    if (!forecasts.some((f) => f.regulation_id === id || f.regulation_id === decodedId)) {
      throw notFound();
    }
  },

  component: ForecastDetail,
  errorComponent: ({ error, reset }) => (
    <AppShell>
      <div className="glass-panel p-6 max-w-lg">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--risk)]">Error</p>
        <p className="mt-2 text-[13px] text-foreground">{error.message}</p>
        <button onClick={reset} className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
          Retry →
        </button>
      </div>
    </AppShell>
  ),
  notFoundComponent: () => (
    <AppShell>
      <div className="glass-panel p-6">Regulation not found.</div>
    </AppShell>
  ),
});

const SEV_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
const SEV_LABEL: Record<Severity, string> = { high: "High", medium: "Medium", low: "Low" };
const SEV_DOT: Record<Severity, string> = {
  high: "bg-[var(--risk)]",
  medium: "bg-[rgba(225,82,75,0.75)]",
  low: "bg-[rgba(225,82,75,0.45)]",
};

function ForecastDetail() {
  const { regulationId } = Route.useParams();
  const { data: forecasts } = useSuspenseQuery(forecastsQuery());
  const { data: contracts } = useSuspenseQuery(contractsQuery);
  const { data: regulations } = useSuspenseQuery(regulationsQuery);
  const decodedId = decodeURIComponent(regulationId);
  const entry = forecasts.find((f) => f.regulation_id === regulationId || f.regulation_id === decodedId);
  if (!entry) throw notFound();

  const runHypothetical = useServerFn(generateHypotheticalAmendment);
  const runSimulate = useServerFn(simulateImpact);

  const [hypo, setHypo] = useState<HypotheticalAmendment | null>(null);
  const [hypoStatus, setHypoStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [simStatus, setSimStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const impactMap = useMemo(() => {
    const m = new Map<string, Severity>();
    result?.impacts.forEach((i) => m.set(i.contract_id, i.severity));
    return m;
  }, [result]);

  const contractsById = useMemo(() => {
    const m = new Map<string, (typeof contracts)[number]>();
    contracts.forEach((c) => {
      m.set(c.id, c);
      m.set(c.id.toLowerCase(), c);
    });
    return m;
  }, [contracts]);

  // Fallback index-based resolver for legacy demo IDs (CTR-001 -> contracts[0], CTR-003 -> contracts[2], etc.)
  const resolveContract = useMemo(() => {
    return (contractId: string) => {
      const direct = contractsById.get(contractId) || contractsById.get(contractId.toLowerCase());
      if (direct) return direct;

      const numMatch = contractId.match(/\d+/);
      if (numMatch && contracts.length > 0) {
        const num = parseInt(numMatch[0], 10);
        // CTR-001 is 1-based index 0
        const idx = Math.max(0, Math.min(contracts.length - 1, num - 1));
        return contracts[idx];
      }
      return contracts[0] ?? undefined;
    };
  }, [contractsById, contracts]);

  const totalExposure = useMemo(() => {
    if (!result) return 0;
    return result.impacts.reduce(
      (sum, i) => sum + (resolveContract(i.contract_id)?.value ?? 0),
      0,
    );
  }, [result, resolveContract]);

  const sortedImpacts: ImpactEntry[] = useMemo(() => {
    if (!result) return [];
    return [...result.impacts].sort((a, b) => {
      const s = SEV_ORDER[a.severity] - SEV_ORDER[b.severity];
      if (s !== 0) return s;
      const av = resolveContract(a.contract_id)?.value ?? 0;
      const bv = resolveContract(b.contract_id)?.value ?? 0;
      return bv - av;
    });
  }, [result, resolveContract]);

  async function onDraft() {
    if (hypoStatus === "loading") return;
    setHypoStatus("loading");
    setError(null);
    try {
      const h = await runHypothetical({ data: { regulationId } });
      setHypo(h);
      setHypoStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Draft failed");
      setHypoStatus("error");
    }
  }

  async function onSimulate() {
    if (!hypo || simStatus === "loading") return;
    setSimStatus("loading");
    setError(null);
    setResult(null);
    const started = Date.now();
    try {
      const res = await runSimulate({
        data: {
          regulationText: hypo.amendment_text,
          runType: "forecast",
          regulationId,
        },
      });
      const elapsed = Date.now() - started;
      if (elapsed < 1500) await new Promise((r) => setTimeout(r, 1500 - elapsed));
      setResult(res);
      setSimStatus("done");
    } catch (err) {
      if (handlePlanLimitError(err, "simulations")) {
        setSimStatus("idle");
        return;
      }
      setError(err instanceof Error ? err.message : "Simulation failed");
      setSimStatus("error");
    }
  }

  return (
    <AppShell>
      <div className="w-full max-w-[1400px] mx-auto space-y-7 pb-16">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/predictive"
            className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Back to Radar
          </Link>

          <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
            Predictive Intelligence Engine &middot; Active
          </span>
        </div>

        {/* Threat Hero Banner */}
        <section className="brio-card p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  <Radar className="h-3.5 w-3.5" strokeWidth={2} />
                  {entry.jurisdiction}
                </span>
                <span className="rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                  Band: <span className="uppercase">{entry.band}</span>
                </span>
              </div>

              <h1 className="font-display text-3xl md:text-4xl uppercase leading-[1.1] tracking-tight text-[#111111]">
                {entry.title}
              </h1>
              <p className="text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
                {entry.summary}
              </p>
            </div>

            {/* Metric Gauge Card */}
            <div className="shrink-0 rounded-[20px] border-2 border-[#111111] bg-[#FFF08A] p-5 min-w-[260px] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Amendment Probability
                </span>
                <span className="h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#0B7A4B]" />
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl leading-none tracking-tight text-[#111111] tabular-nums">
                  {Math.round(entry.probability * 100)}%
                </span>
                <span className="font-mono text-[11px] font-bold text-[#4A4A4A]">likelihood</span>
              </div>

              <div className="h-3 w-full rounded-full border-2 border-[#111111] bg-[#FFFFFF] overflow-hidden">
                <div
                  className="h-full bg-[#0B7A4B]"
                  style={{ width: `${Math.round(entry.probability * 100)}%` }}
                />
              </div>

              <div className="pt-2 border-t-2 border-[#111111]/20 flex items-center justify-between font-mono text-xs text-[#111111]">
                <span>Estimated Window:</span>
                <span className="font-bold">&le; {entry.window_months} months</span>
              </div>
            </div>
          </div>
        </section>

        {/* Main 50/50 Dual Card Workbench */}
        <div className="grid gap-6 lg:grid-cols-2 items-stretch">
          {/* Left Card: Legislative History */}
          <div className="brio-card flex flex-col justify-between p-6 md:p-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#111111]">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl border-2 border-[#111111] bg-[#8FE3B8] text-[#111111]">
                    <Radar className="h-4 w-4" strokeWidth={2} />
                  </div>
                  <div>
                    <h2 className="font-display text-lg uppercase tracking-tight text-[#111111]">
                      Amendment History &amp; Cadence
                    </h2>
                    <p className="text-xs text-[#4A4A4A]">
                      Historical legislative cycles from public record
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                  Avg: ~{entry.window_months} mo
                </span>
              </div>

              <div className="relative space-y-4 pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#111111] max-h-[460px] overflow-y-auto pr-2">
                {entry.amendments.map((a: import("@/lib/predict.functions").Amendment, i: number) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[30px] top-2 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFF08A]" />

                    <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0B7A4B] tabular-nums">
                          {a.amended_on}
                        </span>
                        <span
                          className={`rounded-full border border-[#111111] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold ${
                            a.direction === "tightened"
                              ? "bg-[#FFD1E3] text-[#D9391E]"
                              : a.direction === "expanded"
                                ? "bg-[#FFF08A] text-[#111111]"
                                : "bg-[#FFFFFF] text-[#111111]"
                          }`}
                        >
                          {a.direction}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#111111]">
                        {a.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t-2 border-[#111111] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A4A4A] font-mono">
              <span>{entry.amendments.length} recorded amendments</span>
              <span className="font-bold text-[#0B7A4B]">Trajectory: {entry.band.toUpperCase()} RISK</span>
            </div>
          </div>

          {/* Right Card: Adversarial AI Studio */}
          <div className="brio-card flex flex-col justify-between p-6 md:p-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#111111]">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                    <Zap className="h-4 w-4" strokeWidth={2} />
                  </div>
                  <div>
                    <h2 className="font-display text-lg uppercase tracking-tight text-[#111111]">
                      Adversarial &ldquo;What-If&rdquo; Studio
                    </h2>
                    <p className="text-xs text-[#4A4A4A]">
                      Synthesize near-future statutory amendments
                    </p>
                  </div>
                </div>

                <span className="brio-sticker bg-[#D9B8F5] text-[#111111]">
                  AI Synthesis
                </span>
              </div>

              {!hypo ? (
                <div className="rounded-[20px] border-2 border-[#111111] bg-[#FBF6E6] p-6 text-center space-y-4">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                    <Zap className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="font-display text-xl uppercase text-[#111111]">
                      No draft generated yet
                    </h3>
                    <p className="text-xs leading-relaxed text-[#4A4A4A]">
                      Generate a plausible near-future amendment based on {entry.title}'s historical cadence and regulatory signals.
                    </p>
                  </div>
                  <button
                    onClick={onDraft}
                    disabled={hypoStatus === "loading"}
                    className="brio-btn-green px-6 py-3 text-xs uppercase tracking-wider min-h-[48px] disabled:opacity-40"
                  >
                    {hypoStatus === "loading" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Synthesizing Draft...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4" /> Draft Adversarial Amendment
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 font-mono text-xs leading-[1.65] text-[#111111] max-h-[220px] overflow-y-auto">
                    <pre className="whitespace-pre-wrap">{hypo.amendment_text}</pre>
                  </div>

                  {hypo.rationale && (
                    <div className="rounded-[16px] border-2 border-[#111111] bg-[#FFFFFF] p-3.5 text-xs leading-relaxed text-[#4A4A4A]">
                      <span className="font-bold text-[#111111] font-mono text-[10px] uppercase tracking-wider block mb-1">
                        Legal Rationale:
                      </span>
                      {hypo.rationale}
                    </div>
                  )}

                  {result && (
                    <div className="rounded-[18px] border-2 border-[#111111] bg-[#FFD1E3] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#111111] font-bold flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#D9391E] border border-[#111111]" />
                          Blast Radius Shockwave
                        </span>
                        <span className="font-display text-xl text-[#D9391E] tabular-nums">
                          {formatUSD(totalExposure)} At Risk
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 text-center text-xs">
                        <div className="rounded-xl bg-[#FFFFFF] p-2.5 border-2 border-[#111111]">
                          <span className="text-[10px] text-[#4A4A4A] block font-mono">Exposed Contracts</span>
                          <span className="font-bold text-[#111111] text-sm">{sortedImpacts.length} contracts</span>
                        </div>
                        <div className="rounded-xl bg-[#FFFFFF] p-2.5 border-2 border-[#111111]">
                          <span className="text-[10px] text-[#4A4A4A] block font-mono">Primary Severity</span>
                          <span className="font-bold text-[#0B7A4B] text-sm">{sortedImpacts[0] ? SEV_LABEL[sortedImpacts[0].severity] : "None"}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {hypo && (
              <div className="mt-5 pt-4 border-t-2 border-[#111111] flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={onDraft}
                  disabled={hypoStatus === "loading" || simStatus === "loading"}
                  className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
                >
                  &larr; Re-synthesize
                </button>

                <button
                  onClick={onSimulate}
                  disabled={simStatus === "loading"}
                  className="brio-btn-green px-5 py-2.5 text-xs uppercase tracking-wider min-h-[44px] disabled:opacity-40"
                >
                  {simStatus === "loading" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Propagating Blast Radius...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      <span>Simulate Portfolio Blast Radius</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {error && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-[#111111] bg-[#FFD1E3] px-3.5 py-2.5 text-xs text-[#D9391E] font-mono font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Full Width Interactive Medallion Graph */}
        <section className="brio-card p-6 md:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-4 border-b-2 border-[#111111]">
            <div>
              <h2 className="font-display text-2xl uppercase text-[#111111]">
                Interactive Medallion &amp; Blast Network
              </h2>
              <p className="font-mono text-xs text-[#4A4A4A]">
                Live topological map connecting {entry.title} to contracts and dependent nodes.
              </p>
            </div>
            {impactMap.size > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#D9391E] px-3.5 py-1 font-mono text-xs font-bold uppercase text-white">
                {impactMap.size} Contracts In Blast Radius
              </span>
            )}
          </div>

          <div className="w-full overflow-hidden rounded-[20px] bg-[#FBF6E6] border-2 border-[#111111] p-4 sm:p-6">
            <GraphMedallion
              contracts={contracts}
              regulations={regulations}
              impacts={impactMap.size > 0 ? impactMap : undefined}
              pulsing={simStatus === "loading"}
            />
          </div>
        </section>

        {/* Action Plan & Ranked Contract Exposure Table */}
        {result && (
          <section className="space-y-6">
            <ActionPlanPanel
              regulationText={hypo?.amendment_text ?? ""}
              summary={result.summary}
              impacts={result.impacts.map((i) => {
                const c = resolveContract(i.contract_id);
                return {
                  contract_id: c?.id ?? i.contract_id,
                  contract_name: c?.name ?? i.contract_id,
                  severity: i.severity,
                  suggested_amendment: i.suggested_amendment,
                };
              })}
              variant="forecast"
            />

            <div className="brio-card p-6 md:p-8">
              <h3 className="font-display text-2xl uppercase text-[#111111] pb-4 border-b-2 border-[#111111]">
                Ranked Contract Exposures ({sortedImpacts.length})
              </h3>
              <div className="grid gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                {sortedImpacts.map((i) => {
                  const c = resolveContract(i.contract_id);
                  const targetId = c?.id ?? i.contract_id;
                  return (
                    <div
                      key={i.contract_id}
                      className="rounded-[20px] border-2 border-[#111111] bg-[#FBF6E6] p-4 flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#111111]">
                            {c ? formatUSD(c.value) : "—"}
                          </span>
                          <span
                            className={`rounded-full border border-[#111111] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold ${
                              i.severity === "high"
                                ? "bg-[#D9391E] text-white"
                                : i.severity === "medium"
                                  ? "bg-[#FFF08A] text-[#111111]"
                                  : "bg-[#FFFFFF] text-[#111111]"
                            }`}
                          >
                            {SEV_LABEL[i.severity]}
                          </span>
                        </div>
                        <h4 className="mt-2 font-display text-base uppercase text-[#111111] truncate">
                          {c?.name ?? i.contract_id}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#4A4A4A] line-clamp-3">
                          {i.suggested_amendment}
                        </p>
                      </div>

                      <Link
                        to="/contracts/$contractId"
                        params={{ contractId: targetId }}
                        className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-[#0B7A4B] hover:underline pt-2 border-t border-[#111111]/20"
                      >
                        Inspect Contract &rarr;
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
