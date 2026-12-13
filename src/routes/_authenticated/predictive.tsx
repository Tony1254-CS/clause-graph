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
      <div className="coastal-card max-w-lg p-8">
        <p className="text-[11px] font-semibold tracking-wide text-[#082738]/65">
          Predictive radar unavailable
        </p>
        <h1 className="mt-2 font-editorial text-[26px] leading-[1.15] tracking-tight text-[#082738]">
          Forecast data did not load.
        </h1>
        <p className="mt-3 text-[14px] leading-[1.6] text-[#082738]/75">{error.message}</p>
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
      <div className="coastal-card max-w-md p-8 text-center">
        <p className="text-[11px] font-semibold tracking-wide text-[#082738]/65">
          Not found
        </p>
        <h1 className="mt-2 font-editorial text-[24px] leading-[1.15] text-[#082738]">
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
      <div className="w-full max-w-[1280px] mx-auto space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Predictive regulatory radar
            </h1>
            <p className="mt-1.5 text-[14px] text-[#082738]/70">
              Statutory revision cadence and anticipated amendment windows from public records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] px-4 py-2">
              <span className="block text-[11px] font-medium text-[#082738]/65">Monitored</span>
              <span className="font-mono text-[14px] font-semibold text-[#082738]">{forecasts.length} Frameworks</span>
            </div>
            <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] px-4 py-2">
              <span className="block text-[11px] font-medium text-[#082738]/75">High Horizon</span>
              <span className="font-mono text-[14px] font-semibold text-[#082738]">{highRiskCount} Imminent</span>
            </div>
          </div>
        </div>

        {/* KPI Summary Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">
                Imminent amendment risk
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                <Radar className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="stat-number text-[28px] text-[#082738]">{highRiskCount}</span>
              <span className="text-[13px] text-[#082738]/70">regulations</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-[12px] text-[#082738]/70">
              <span className="h-2 w-2 rounded-full bg-[#082738]" />
              High probability of revisions within window
            </div>
          </div>

          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">
                Average forecast horizon
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-full border border-[#DEDBD1] bg-[#C4E0EB] text-[#082738]">
                <span className="font-mono text-[11px] font-semibold">&le; mo</span>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="stat-number text-[28px] text-[#082738]">~{avgWindow}</span>
              <span className="text-[13px] text-[#082738]/70">months</span>
            </div>
            <div className="mt-1.5 text-[12px] text-[#082738]/70">
              Statutory cycle between historical updates
            </div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/80">
                Public signal feed
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#082738]" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="stat-number text-[28px] text-[#082738]">Active</span>
              <span className="text-[13px] text-[#082738]/75">indices</span>
            </div>
            <div className="mt-1.5 text-[12px] text-[#082738]/75">
              Public record cadence &middot; Zero non-public leaks
            </div>
          </div>
        </section>

        {/* Filter Controls Bar */}
        <section className="coastal-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-medium text-[#082738]/70 px-1">
              Horizon filter:
            </span>
            <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5]">
              <button
                type="button"
                onClick={() => setFilterBand("all")}
                className={`flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                  filterBand === "all"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#FDF8EC]"
                }`}
              >
                <span>All Frameworks</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full border border-[#DEDBD1] ${
                    filterBand === "all"
                      ? "bg-[#FDF8EC] text-[#082738]"
                      : "bg-[#FDF8EC] text-[#082738]"
                  }`}
                >
                  {forecasts.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFilterBand("high")}
                className={`flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                  filterBand === "high"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#F4E5C3]"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${filterBand === "high" ? "bg-[#F4E5C3]" : "bg-[#082738]"}`} />
                <span>High Risk</span>
                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                  {highRiskCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFilterBand("medium")}
                className={`flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                  filterBand === "medium"
                    ? "bg-[#F4E5C3] text-[#082738] border border-[#082738]/25"
                    : "text-[#082738] hover:bg-[#F4E5C3]/60"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#082738]/60" />
                <span>Medium Risk</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterBand("low")}
                className={`flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                  filterBand === "low"
                    ? "bg-[#C7E3DE] text-[#082738] border border-[#082738]/25"
                    : "text-[#082738] hover:bg-[#C7E3DE]/60"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#082738]/35" />
                <span>Low / Stable</span>
              </button>
            </div>
          </div>

          <span className="text-[12px] text-[#082738]/65 pr-2 hidden sm:flex items-center gap-1">
            <span>Select any framework to simulate what-if impact</span>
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
      className="coastal-card flex flex-col justify-between p-6 transition-colors hover:border-[#082738]/40 hover:bg-[#F4E5C3]/20"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-block rounded-full border border-[#DEDBD1] bg-[#EEEBE5] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#082738]">
              {entry.jurisdiction}
            </span>
            <h2 className="mt-2.5 font-editorial text-[20px] leading-[1.2] tracking-tight text-[#082738] line-clamp-2">
              {entry.title}
            </h2>
          </div>

          <span
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD1] px-2.5 py-1 font-mono text-[11px] font-semibold ${
              isHigh
                ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                : isMed
                  ? "bg-[#F4E5C3] text-[#082738]"
                  : "bg-[#C7E3DE] text-[#082738]"
            }`}
          >
            {pct}% Risk
          </span>
        </div>

        {/* Visual Probability Gauge Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="h-2 w-full rounded-full border border-[#DEDBD1] bg-[#EEEBE5] overflow-hidden">
            <div
              className={`h-full ${
                isHigh
                  ? "bg-[#082738]"
                  : isMed
                    ? "bg-[#082738]/65"
                    : "bg-[#082738]/35"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#082738]/65">
            <span>Historical cadence</span>
            <span>Band: {entry.band}</span>
          </div>
        </div>

        <p className="mt-3.5 text-[13px] leading-relaxed text-[#082738]/75 line-clamp-3">
          {entry.summary}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[#DEDBD1]">
        <dl className="grid grid-cols-3 gap-2 text-center pb-3">
          <div className="rounded-[8px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-2">
            <dt className="text-[10px] font-medium text-[#082738]/65">Last Amended</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-semibold text-[#082738] tabular-nums truncate">
              {lastAmended}
            </dd>
          </div>
          <div className="rounded-[8px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-2">
            <dt className="text-[10px] font-medium text-[#082738]/65">Frequency</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-semibold text-[#082738] tabular-nums">
              {entry.amendment_count}&times; Hist.
            </dd>
          </div>
          <div className="rounded-[8px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-2">
            <dt className="text-[10px] font-medium text-[#082738]/65">Horizon</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-semibold text-[#082738] tabular-nums">
              &le; {entry.window_months} mo
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-between pt-2 text-[12px]">
          <span className="font-medium text-[#082738] inline-flex items-center gap-1">
            Simulate what-if amendment &rarr;
          </span>
          <span className="font-mono text-[11px] text-[#082738]/60">
            Open
          </span>
        </div>
      </div>
    </Link>
  );
}
