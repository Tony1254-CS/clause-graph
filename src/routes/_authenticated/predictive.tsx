import { useMemo, useState } from "react";
import { createFileRoute, Link, Outlet, useMatches, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Radar } from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { predictAmendmentRisk, type ForecastEntry, type ProbabilityBand } from "@/lib/predict.functions";
import { Button } from "@/components/ui/button";

export const forecastsQuery = () =>
  queryOptions({
    queryKey: ["forecasts"],
    queryFn: () => predictAmendmentRiskFetcher(),
    staleTime: 60_000,
  });

// Function reference indirection so useServerFn is only needed at call site.
let cachedFetcher: (() => Promise<ForecastEntry[]>) | null = null;
async function predictAmendmentRiskFetcher(): Promise<ForecastEntry[]> {
  if (!cachedFetcher) {
    cachedFetcher = () => predictAmendmentRisk();
  }
  return cachedFetcher();
}

export const Route = createFileRoute("/_authenticated/predictive")({
  head: () => ({
    meta: [
      { title: "Predictive Radar — ClauseGraph" },
      {
        name: "description",
        content:
          "Heuristic forecast of which regulations are likely to be amended next, based on public amendment history.",
      },
      { property: "og:title", content: "Predictive Radar — ClauseGraph" },
      {
        property: "og:description",
        content:
          "Which regulations will likely change next — and which contracts they will expose.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(forecastsQuery()),
  component: PredictiveLayout,
  errorComponent: PredictiveError,
  notFoundComponent: PredictiveNotFound,
});

function PredictiveError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <AppShell>
      <div className="glass-panel max-w-lg p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--risk)]">
          Predictive radar unavailable
        </p>
        <h1 className="mt-2 font-display text-[24px] leading-[1.15] tracking-tight text-foreground">
          Forecast data did not load.
        </h1>
        <p className="mt-3 text-[13px] leading-[1.6] text-muted-foreground">{error.message}</p>
        <Button
          className="mt-5"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Retry
        </Button>
      </div>
    </AppShell>
  );
}

function PredictiveNotFound() {
  return (
    <AppShell>
      <div className="glass-panel max-w-md p-8 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Not found
        </p>
        <h1 className="mt-2 font-display text-[22px] leading-[1.15] text-foreground">
          Forecast route unavailable.
        </h1>
      </div>
    </AppShell>
  );
}

const BAND_STYLE: Record<ProbabilityBand, { pill: string; label: string }> = {
  high: {
    pill: "border-brass/60 bg-brass/15 text-brass",
    label: "High",
  },
  medium: {
    pill: "border-brass/30 bg-brass/5 text-brass/90",
    label: "Medium",
  },
  low: {
    pill: "border-[var(--hairline)] text-muted-foreground",
    label: "Low",
  },
};

function PredictiveLayout() {
  const matches = useMatches();
  const onDetail = matches.some(
    (m) =>
      m.routeId.includes("$regulationId") ||
      m.pathname.startsWith("/predictive/") ||
      m.routeId === "/_authenticated/predictive/$regulationId"
  );
  if (onDetail) return <Outlet />;
  return <RadarDashboard />;
}

function RadarDashboard() {
  const { data: forecasts } = useSuspenseQuery(forecastsQuery());
  const [filterBand, setFilterBand] = useState<"all" | ProbabilityBand>("all");

  const highRiskCount = useMemo(
    () => forecasts.filter((f) => f.band === "high").length,
    [forecasts]
  );
  const avgWindow = useMemo(() => {
    if (!forecasts.length) return 0;
    const sum = forecasts.reduce((acc, f) => acc + f.window_months, 0);
    return Math.round(sum / forecasts.length);
  }, [forecasts]);

  const filteredForecasts = useMemo(() => {
    if (filterBand === "all") return forecasts;
    return forecasts.filter((f) => f.band === filterBand);
  }, [forecasts, filterBand]);

  return (
    <AppShell>
      <div className="w-full max-w-[1400px] mx-auto space-y-7 pb-12">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              Predictive Intelligence &middot; Amendment Horizon
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Predictive Regulatory Radar
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Heuristic probability modeling built from statutory cadence, historical amendment intervals,
              and active public consultation chatter.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-[16px] border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">Monitored</span>
              <span className="font-mono text-sm font-bold text-[#111111]">{forecasts.length} Frameworks</span>
            </div>
            <div className="rounded-[16px] border-2 border-[#111111] bg-[#FFD1E3] px-4 py-2">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#D9391E]">High Horizon</span>
              <span className="font-mono text-sm font-bold text-[#D9391E]">{highRiskCount} Imminent</span>
            </div>
          </div>
        </div>

        {/* KPI Summary Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
                Imminent Amendment Risk
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFD1E3] text-[#D9391E]">
                <Radar className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 font-mono text-3xl font-bold tracking-tight text-[#D9391E]">
              {highRiskCount}{" "}
              <span className="text-sm font-normal text-[#4A4A4A]">regulations</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4A4A4A]">
              <span className="h-2 w-2 rounded-full bg-[#D9391E]" />
              High probability of revisions within window
            </div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
                Average Forecast Horizon
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                <span className="font-mono text-xs font-bold">&le; mo</span>
              </div>
            </div>
            <div className="mt-3 font-mono text-3xl font-bold tracking-tight text-[#111111]">
              ~{avgWindow}{" "}
              <span className="text-sm font-normal text-[#4A4A4A]">months</span>
            </div>
            <div className="mt-1 text-xs text-[#4A4A4A]">
              Statutory cycle between historical updates
            </div>
          </div>

          <div className="brio-card bg-[#8FE3B8] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111111]">
                Public Signal Feed
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFFFFF] text-[#0B7A4B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0B7A4B]" />
              </div>
            </div>
            <div className="mt-3 font-mono text-3xl font-bold tracking-tight text-[#111111]">
              Active{" "}
              <span className="text-sm font-normal text-[#111111]/80">indices</span>
            </div>
            <div className="mt-1 text-xs text-[#111111]/80">
              Public record cadence &middot; Zero non-public leaks
            </div>
          </div>
        </section>

        {/* Filter Controls Bar */}
        <section className="brio-card flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A] px-1">
              Filter by Horizon:
            </span>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6]">
              <button
                type="button"
                onClick={() => setFilterBand("all")}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filterBand === "all"
                    ? "bg-[#111111] text-white"
                    : "text-[#111111] hover:bg-[#FFF08A]"
                }`}
              >
                <span>All Frameworks</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${
                  filterBand === "all"
                    ? "bg-white text-[#111111] border-[#111111]"
                    : "bg-[#FFFFFF] text-[#111111] border-[#111111]"
                }`}>
                  {forecasts.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFilterBand("high")}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filterBand === "high"
                    ? "bg-[#D9391E] text-white"
                    : "text-[#111111] hover:bg-[#FFD1E3]"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#D9391E] border border-[#111111]" />
                <span>High Risk</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-[#111111] bg-white text-[#111111]">
                  {highRiskCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFilterBand("medium")}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filterBand === "medium"
                    ? "bg-[#FFF08A] text-[#111111] border border-[#111111]"
                    : "text-[#111111] hover:bg-[#FFF08A]"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#FFF08A] border border-[#111111]" />
                <span>Medium Risk</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterBand("low")}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filterBand === "low"
                    ? "bg-[#7EC8F5] text-[#111111] border border-[#111111]"
                    : "text-[#111111] hover:bg-[#7EC8F5]"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#7EC8F5] border border-[#111111]" />
                <span>Low / Stable</span>
              </button>
            </div>
          </div>

          <span className="font-mono text-[11px] font-bold text-[#4A4A4A] pr-2 hidden sm:flex items-center gap-1">
            <span>Click any card to simulate what-if impact</span>
            <span>&rarr;</span>
          </span>
        </section>

        {/* Forecast Cards Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredForecasts.map((f) => (
            <RadarCard key={f.regulation_id} entry={f} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function RadarCard({ entry }: { entry: ForecastEntry }) {
  const isHigh = entry.band === "high";
  const isMed = entry.band === "medium";
  const pct = Math.round(entry.probability * 100);
  const lastAmended = entry.last_amended_on
    ? new Date(entry.last_amended_on).toLocaleDateString(undefined, { year: "numeric", month: "short" })
    : "—";

  return (
    <Link
      to="/predictive/$regulationId"
      params={{ regulationId: entry.regulation_id }}
      className="brio-card-interactive flex flex-col justify-between p-6"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#111111] uppercase">
              {entry.jurisdiction}
            </span>
            <h2 className="mt-2.5 font-display text-xl uppercase leading-[1.15] tracking-tight text-[#111111] line-clamp-2">
              {entry.title}
            </h2>
          </div>

          <span
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
              isHigh
                ? "bg-[#D9391E] text-white"
                : isMed
                  ? "bg-[#FFF08A] text-[#111111]"
                  : "bg-[#8FE3B8] text-[#111111]"
            }`}
          >
            {pct}% Risk
          </span>
        </div>

        {/* Visual Probability Gauge Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="h-2.5 w-full rounded-full border border-[#111111] bg-[#FBF6E6] overflow-hidden">
            <div
              className={`h-full ${
                isHigh
                  ? "bg-[#D9391E]"
                  : isMed
                    ? "bg-[#0B7A4B]"
                    : "bg-[#7EC8F5]"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#4A4A4A]">
            <span>Historical Cadence</span>
            <span>Band: {entry.band.toUpperCase()}</span>
          </div>
        </div>

        <p className="mt-3.5 text-xs leading-relaxed text-[#4A4A4A] line-clamp-3">
          {entry.summary}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t-2 border-[#111111]">
        <dl className="grid grid-cols-3 gap-2 text-center pb-3">
          <div className="rounded-xl border border-[#111111] bg-[#FBF6E6] p-2">
            <dt className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#4A4A4A]">Last Amended</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-bold text-[#111111] tabular-nums truncate">
              {lastAmended}
            </dd>
          </div>
          <div className="rounded-xl border border-[#111111] bg-[#FBF6E6] p-2">
            <dt className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#4A4A4A]">Frequency</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-bold text-[#111111] tabular-nums">
              {entry.amendment_count}&times; Hist.
            </dd>
          </div>
          <div className="rounded-xl border border-[#111111] bg-[#FBF6E6] p-2">
            <dt className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#4A4A4A]">Horizon</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-bold text-[#0B7A4B] tabular-nums">
              &le; {entry.window_months} mo
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-between pt-2 text-xs">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B7A4B] font-bold inline-flex items-center gap-1">
            Simulate What-If Amendment &rarr;
          </span>
          <span className="font-mono text-[9px] font-bold text-[#4A4A4A] uppercase">
            Test
          </span>
        </div>
      </div>
    </Link>
  );
}
