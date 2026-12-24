import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ShieldAlert,
  Search,
  Filter,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Table as TableIcon,
  LayoutGrid,
  Scale,
  Building2,
  DollarSign,
  AlertTriangle,
  Play,
  X,
  Layers,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { BacktestCard, BACKTEST_TOTALS_KEY } from "@/components/clausegraph/BacktestCard";
import { getBacktestTotalsFn } from "@/lib/backtest.functions";
import { backtestCasesQuery, type BacktestCaseRow, formatUSD } from "@/data/queries";
import { RouteError } from "@/components/clausegraph/RouteError";

export const Route = createFileRoute("/_authenticated/backtest")({
  head: () => ({
    meta: [
      { title: "Backtested Validation — ClauseGraph" },
      {
        name: "description",
        content:
          "Reconstructed contract scenarios from real enforcement cases, analyzed live to validate the ClauseGraph pipeline against known outcomes.",
      },
      { property: "og:title", content: "Backtested Validation — ClauseGraph" },
      {
        property: "og:description",
        content: "Reconstructed contract scenarios from real enforcement cases, analyzed live.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(backtestCasesQuery),
  component: BacktestPage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Backtest library unavailable" error={error} reset={reset} />
  ),
});

function BacktestPage() {
  const { data: cases } = useSuspenseQuery(backtestCasesQuery);
  const fetchTotals = useServerFn(getBacktestTotalsFn);
  const { data: totals } = useQuery({
    queryKey: BACKTEST_TOTALS_KEY,
    queryFn: () => fetchTotals(),
  });
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCase, setSelectedCase] = useState<BacktestCaseRow | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filter cases based on search
  const filteredCases = useMemo(() => {
    if (!searchQuery) return cases;
    const q = searchQuery.toLowerCase();
    return cases.filter(
      (c) =>
        c.company.toLowerCase().includes(q) ||
        c.regulation.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.source.toLowerCase().includes(q),
    );
  }, [cases, searchQuery]);

  // Reset pagination on search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Close modal on Escape
  useEffect(() => {
    if (!selectedCase) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedCase(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCase]);

  // Pagination slices
  const totalPages = Math.max(1, Math.ceil(filteredCases.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedCases = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return filteredCases.slice(startIndex, startIndex + pageSize);
  }, [filteredCases, safeCurrentPage, pageSize]);

  const totalFines = useMemo(
    () => cases.reduce((acc, c) => acc + (Number(c.fine_usd) || 0), 0),
    [cases],
  );

  const uniqueRegs = useMemo(
    () => Array.from(new Set(cases.map((c) => c.regulation))).length,
    [cases],
  );

  return (
    <AppShell>
      <div className="w-full max-w-[1280px] mx-auto space-y-6 pb-16">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Would it have caught the real cases?
            </h1>
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#082738]/75">
              Each case starts from a real fine. We wrote a contract that repeats the same mistakes,
              mixed them with safe clauses, and removed the company name and the outcome before the
              engine reads it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#DEDBD1] bg-[#F4E5C3] px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#082738]">
              Penalties:{" "}
              <strong className="font-semibold">
                ${(totalFines / 1_000_000_000).toFixed(2)}B USD
              </strong>
            </span>
            <span className="rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#082738]">
              Cases: {cases.length}
            </span>
          </div>
        </div>

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">
                Cumulative penalties
              </span>
              <DollarSign className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2 stat-number text-[28px] text-[#082738]">
              ${(totalFines / 1_000_000_000).toFixed(2)}B
            </div>
          </div>

          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Case corpus</span>
              <Building2 className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2 stat-number text-[28px] text-[#082738]">{cases.length}</div>
          </div>

          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Regulations covered</span>
              <Scale className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2 stat-number text-[28px] text-[#082738]">{uniqueRegs}</div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/80">
                Your blind test score
              </span>
              <Sparkles className="h-4 w-4 text-[#082738]" />
            </div>
            <div className="mt-2 stat-number text-[28px] text-[#082738]">
              {totals?.cases ? `${totals.caught} / ${totals.risky}` : "Not run"}
            </div>
            <p className="mt-1 text-[12px] text-[#082738]/75">
              {totals?.cases
                ? `risky clauses caught, ${totals.falseAlarms} of ${totals.safe} safe ones flagged by mistake`
                : "Run a case to see how many risky clauses it catches"}
            </p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="coastal-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/55" />
            <input
              type="text"
              placeholder="Search by company, regulation, or case keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="coastal-input w-full pl-10 pr-4 text-[13px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-[12px] font-mono text-[#082738]/70">
              Showing <strong className="text-[#082738]">{filteredCases.length}</strong> of{" "}
              {cases.length} cases
            </div>

            <div className="flex items-center gap-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#FDF8EC]"
                }`}
                title="Table View"
              >
                <TableIcon className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#FDF8EC]"
                }`}
                title="Cards View"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cards
              </button>
            </div>
          </div>
        </div>

        {/* TABLE VIEW */}
        {viewMode === "table" ? (
          <div className="coastal-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                    <th className="px-5 py-3.5">Company &amp; Target Subject</th>
                    <th className="px-4 py-3.5">Governing Regulation</th>
                    <th className="px-4 py-3.5">Historical Fine (USD)</th>
                    <th className="px-4 py-3.5">Enforcement Date</th>
                    <th className="px-4 py-3.5">Reconstructed Corpus</th>
                    <th className="px-5 py-3.5 text-right">Validation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEDBD1] text-[13px]">
                  {filteredCases.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                        <Scale className="mx-auto h-8 w-8 text-[#082738]/55 mb-2" />
                        <span className="font-editorial text-[18px] block text-[#082738]">
                          No precedent cases found
                        </span>
                        <span className="text-[12px] block mt-1">
                          Try searching with a different company or regulation keyword.
                        </span>
                      </td>
                    </tr>
                  ) : (
                    paginatedCases.map((bt) => (
                      <tr
                        key={bt.id}
                        onClick={() => setSelectedCase(bt)}
                        className="group cursor-pointer transition-colors hover:bg-[#F4E5C3]/25"
                      >
                        <td className="px-5 py-4 max-w-sm">
                          <div className="font-medium text-[#082738] line-clamp-1">
                            {bt.company}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center rounded-full border border-[#DEDBD1] bg-[#EEEBE5] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#082738]">
                            {bt.regulation}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[13px] font-semibold text-[#082738]">
                          {formatUSD(bt.fine_usd)}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/70">
                          {new Date(bt.case_date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]">
                          <span className="flex items-center gap-1.5">
                            <Layers className="h-3.5 w-3.5 text-[#082738]/70" />
                            {bt.reconstructed_clauses.length} provisions
                          </span>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCase(bt);
                            }}
                            className="coastal-pill-outline px-3.5 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            Inspect &amp; Run
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {filteredCases.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Showing{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min((safeCurrentPage - 1) * pageSize + 1, filteredCases.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min(safeCurrentPage * pageSize, filteredCases.length)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-[12px]">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === safeCurrentPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setCurrentPage(pg)}
                          className={`h-8 w-8 rounded-full border text-[12px] font-medium transition-colors cursor-pointer ${
                            isActive
                              ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                              : "border-transparent text-[#082738]/70 hover:border-[#DEDBD1] hover:bg-[#FDF8EC]"
                          }`}
                        >
                          {pg}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* CARDS GRID VIEW */
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 items-start">
              {paginatedCases.map((bt) => (
                <BacktestCard key={bt.id} bt={bt} />
              ))}
            </div>

            {filteredCases.length > pageSize && (
              <div className="coastal-card flex items-center justify-between p-4">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Page <strong className="text-[#082738]">{safeCurrentPage}</strong> of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="coastal-pill-outline px-3.5 py-1.5 text-[12px] font-medium min-h-[40px] disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="coastal-pill-outline px-3.5 py-1.5 text-[12px] font-medium min-h-[40px] disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CASE INSPECTION & LIVE PIPELINE MODAL */}
        {selectedCase &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#082738]/55"
              onClick={() => setSelectedCase(null)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#DEDBD1] bg-[#FDF8EC] p-5 sm:p-7 space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedCase(null)}
                    className="coastal-pill-outline px-4 py-2 text-[12px] font-medium min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer"
                    aria-label="Close case study"
                    title="Close (or press Esc)"
                  >
                    <span>Close</span>
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <BacktestCard bt={selectedCase} />
              </div>
            </div>,
            document.body,
          )}
      </div>
    </AppShell>
  );
}
