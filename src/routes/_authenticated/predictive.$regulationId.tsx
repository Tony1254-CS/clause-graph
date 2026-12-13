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
      <div className="coastal-card p-6 max-w-lg">
        <p className="text-[11px] font-semibold tracking-wide text-[#082738]/65">Error</p>
        <p className="mt-2 text-[14px] text-[#082738]">{error.message}</p>
        <button
          onClick={reset}
          className="mt-4 coastal-pill-outline px-4 py-2 text-[12px] font-medium cursor-pointer"
        >
          Retry &rarr;
        </button>
      </div>
    </AppShell>
  ),
  notFoundComponent: () => (
    <AppShell>
      <div className="coastal-card p-6 max-w-md text-[#082738]">Regulation not found.</div>
    </AppShell>
  ),
});

const SEV_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
const SEV_LABEL: Record<Severity, string> = { high: "High", medium: "Medium", low: "Low" };
const SEV_DOT: Record<Severity, string> = {
  high: "bg-[#082738]",
  medium: "bg-[#082738]/65",
  low: "bg-[#082738]/35",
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
      <div className="w-full max-w-[1280px] mx-auto space-y-6 pb-16">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/predictive"
            className="coastal-pill-outline inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium min-h-[44px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Back to Radar
          </Link>
        </div>

        {/* Threat Hero Banner */}
        <section className="coastal-card p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD1] bg-[#F4E5C3] px-3 py-1 font-mono text-[11px] font-medium text-[#082738]">
                  <Radar className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {entry.jurisdiction}
                </span>
                <span className="rounded-full border border-[#DEDBD1] bg-[#EEEBE5] px-3 py-1 font-mono text-[11px] font-medium text-[#082738]">
                  Band: <span className="capitalize">{entry.band}</span>
                </span>
              </div>

              <h1 className="font-editorial text-[28px] md:text-[36px] leading-[1.12] tracking-tight text-[#082738]">
                {entry.title}
              </h1>
              <p className="text-[14px] leading-relaxed text-[#082738]/75 max-w-2xl">
                {entry.summary}
              </p>
            </div>

            {/* Metric Gauge Card */}
            <div className="shrink-0 rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-5 min-w-[260px] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#082738]/75">
                  Amendment probability
                </span>
                <span className="h-2 w-2 rounded-full bg-[#082738]" />
              </div>

              <div className="flex items-baseline gap-2">
                <span className="stat-number text-[34px] leading-none tracking-tight text-[#082738] tabular-nums">
                  {Math.round(entry.probability * 100)}%
                </span>
                <span className="font-mono text-[11px] text-[#082738]/70">likelihood</span>
              </div>

              <div className="h-2.5 w-full rounded-full border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden">
                <div
                  className="h-full bg-[#082738]"
                  style={{ width: `${Math.round(entry.probability * 100)}%` }}
                />
              </div>

              <div className="pt-2 border-t border-[#DEDBD1] flex items-center justify-between font-mono text-[12px] text-[#082738]">
                <span>Estimated window:</span>
                <span className="font-semibold">&le; {entry.window_months} months</span>
              </div>
            </div>
          </div>
        </section>

        {/* Main 50/50 Dual Card Workbench */}
        <div className="grid gap-6 lg:grid-cols-2 items-stretch">
          {/* Left Card: Legislative History */}
          <div className="coastal-card flex flex-col justify-between p-6 md:p-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DEDBD1]">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full border border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]">
                    <Radar className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h2 className="font-editorial text-[20px] leading-[1.2] tracking-tight text-[#082738]">
                      Amendment history &amp; cadence
                    </h2>
                    <p className="text-[12px] text-[#082738]/65">
                      Historical legislative cycles from public record
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-[#DEDBD1] bg-[#EEEBE5] px-3 py-1 font-mono text-[11px] font-medium text-[#082738]">
                  Avg: ~{entry.window_months} mo
                </span>
              </div>

              <div className="relative space-y-4 pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-[#DEDBD1] max-h-[460px] overflow-y-auto pr-2">
                {entry.amendments.map((a: import("@/lib/predict.functions").Amendment, i: number) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[29px] top-2.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#082738] bg-[#F4E5C3]" />

                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[12px] font-semibold text-[#082738] tabular-nums">
                          {a.amended_on}
                        </span>
                        <span
                          className={`rounded-full border border-[#DEDBD1] px-2.5 py-0.5 font-mono text-[11px] font-medium capitalize ${
                            a.direction === "tightened"
                              ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                              : a.direction === "expanded"
                                ? "bg-[#F4E5C3] text-[#082738]"
                                : "bg-[#FDF8EC] text-[#082738]"
                          }`}
                        >
                          {a.direction}
                        </span>
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#082738]/85">
                        {a.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#DEDBD1] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#082738]/65 font-mono">
              <span>{entry.amendments.length} recorded amendments</span>
              <span className="font-semibold text-[#082738]">Trajectory: {entry.band} risk</span>
            </div>
          </div>

          {/* Right Card: Adversarial AI Studio */}
          <div className="coastal-card flex flex-col justify-between p-6 md:p-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DEDBD1]">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full border border-[#DEDBD1] bg-[#C4E0EB] text-[#082738]">
                    <Zap className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h2 className="font-editorial text-[20px] leading-[1.2] tracking-tight text-[#082738]">
                      Adversarial &ldquo;What-If&rdquo; studio
                    </h2>
                    <p className="text-[12px] text-[#082738]/65">
                      Synthesize near-future statutory amendments
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-[#DEDBD1] bg-[#C4E0EB] px-3 py-1 text-[11px] font-medium text-[#082738]">
                  AI Synthesis
                </span>
              </div>

              {!hypo ? (
                <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-6 text-center space-y-4">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                    <Zap className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="font-editorial text-[20px] text-[#082738]">
                      No draft generated yet
                    </h3>
                    <p className="text-[13px] leading-relaxed text-[#082738]/70">
                      Generate a plausible near-future amendment based on {entry.title}&apos;s historical cadence and regulatory signals.
                    </p>
                  </div>
                  <button
                    onClick={onDraft}
                    disabled={hypoStatus === "loading"}
                    className="coastal-pill-btn inline-flex items-center gap-2 px-6 py-3 text-[13px] font-medium min-h-[48px] disabled:opacity-40 cursor-pointer"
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
                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5] p-4 font-mono text-[12px] leading-[1.65] text-[#082738] max-h-[220px] overflow-y-auto">
                    <pre className="whitespace-pre-wrap">{hypo.amendment_text}</pre>
                  </div>

                  {hypo.rationale && (
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] p-3.5 text-[13px] leading-relaxed text-[#082738]/75">
                      <span className="font-semibold text-[#082738] text-[12px] block mb-1">
                        Legal rationale
                      </span>
                      {hypo.rationale}
                    </div>
                  )}

                  {result && (
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-[#082738] flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[#082738]" />
                          Blast radius shockwave
                        </span>
                        <span className="stat-number text-[20px] text-[#082738] tabular-nums">
                          {formatUSD(totalExposure)} at risk
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 text-center text-[12px]">
                        <div className="rounded-[8px] bg-[#FDF8EC] p-2.5 border border-[#DEDBD1]">
                          <span className="text-[11px] text-[#082738]/65 block">Exposed Contracts</span>
                          <span className="font-semibold text-[#082738] text-[14px]">{sortedImpacts.length} contracts</span>
                        </div>
                        <div className="rounded-[8px] bg-[#FDF8EC] p-2.5 border border-[#DEDBD1]">
                          <span className="text-[11px] text-[#082738]/65 block">Primary Severity</span>
                          <span className="font-semibold text-[#082738] text-[14px]">{sortedImpacts[0] ? SEV_LABEL[sortedImpacts[0].severity] : "None"}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {hypo && (
              <div className="mt-5 pt-4 border-t border-[#DEDBD1] flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={onDraft}
                  disabled={hypoStatus === "loading" || simStatus === "loading"}
                  className="coastal-pill-outline px-4 py-2 text-[13px] font-medium min-h-[44px] cursor-pointer"
                >
                  &larr; Re-synthesize
                </button>

                <button
                  onClick={onSimulate}
                  disabled={simStatus === "loading"}
                  className="coastal-pill-btn inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium min-h-[44px] disabled:opacity-40 cursor-pointer"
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
              <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-[#082738]/25 bg-[#F4E5C3] px-3.5 py-2.5 text-[12px] text-[#082738] font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Full Width Interactive Medallion Graph */}
        <section className="coastal-card p-6 md:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-4 border-b border-[#DEDBD1]">
            <div>
              <h2 className="font-editorial text-[24px] leading-[1.15] text-[#082738]">
                Interactive medallion &amp; blast network
              </h2>
              <p className="text-[13px] text-[#082738]/70 mt-1">
                Live topological map connecting {entry.title} to contracts and dependent nodes.
              </p>
            </div>
            {impactMap.size > 0 && (
              <span className="on-navy inline-flex items-center gap-1.5 rounded-full bg-[#082738] px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#FDF8EC]">
                {impactMap.size} contracts in blast radius
              </span>
            )}
          </div>

          <div className="w-full overflow-hidden rounded-[12px] bg-[#EEEBE5]/50 border border-[#DEDBD1] p-4 sm:p-6">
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

            <div className="coastal-card p-6 md:p-8">
              <h3 className="font-editorial text-[22px] text-[#082738] pb-4 border-b border-[#DEDBD1]">
                Ranked contract exposures ({sortedImpacts.length})
              </h3>
              <div className="grid gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                {sortedImpacts.map((i) => {
                  const c = resolveContract(i.contract_id);
                  const targetId = c?.id ?? i.contract_id;
                  return (
                    <div
                      key={i.contract_id}
                      className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-4 flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[12px] font-semibold text-[#082738]">
                            {c ? formatUSD(c.value) : "—"}
                          </span>
                          <span
                            className={`rounded-full border border-[#DEDBD1] px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                              i.severity === "high"
                                ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                                : i.severity === "medium"
                                  ? "bg-[#F4E5C3] text-[#082738]"
                                  : "bg-[#C7E3DE] text-[#082738]"
                            }`}
                          >
                            {SEV_LABEL[i.severity]}
                          </span>
                        </div>
                        <h4 className="mt-2 font-editorial text-[17px] text-[#082738] truncate">
                          {c?.name ?? i.contract_id}
                        </h4>
                        <p className="mt-1 text-[13px] leading-relaxed text-[#082738]/75 line-clamp-3">
                          {i.suggested_amendment}
                        </p>
                      </div>

                      <Link
                        to="/contracts/$contractId"
                        params={{ contractId: targetId }}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-[#082738] hover:underline pt-2 border-t border-[#DEDBD1]"
                      >
                        Inspect contract &rarr;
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
