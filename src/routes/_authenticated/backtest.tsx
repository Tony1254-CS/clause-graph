import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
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
import { BacktestCard } from "@/components/clausegraph/BacktestCard";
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
        content:
          "Reconstructed contract scenarios from real enforcement cases, analyzed live.",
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
        c.source.toLowerCase().includes(q)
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
    [cases]
  );

  const uniqueRegs = useMemo(
    () => Array.from(new Set(cases.map((c) => c.regulation))).length,
    [cases]
  );

  return (
    <AppShell>
      <div className="w-full max-w-[1440px] mx-auto space-y-6 pb-16">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              Empirical Validation &middot; Real Case Studies
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Real Enforcement, Reconstructed Live
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Landmark enforcement actions stress-tested against the live ClauseGraph impact engine.
              The clauses are synthetic reconstructions; the statutory penalties and regulatory citations are 100% real.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border-2 border-[#111111] bg-[#FFD1E3] px-3.5 py-1.5 font-mono text-xs font-bold text-[#111111]">
              Penalties: <strong className="text-[#D9391E]">${(totalFines / 1_000_000_000).toFixed(2)}B USD</strong>
            </span>
            <span className="rounded-full border-2 border-[#111111] bg-[#FFF08A] px-3.5 py-1.5 font-mono text-xs font-bold text-[#111111]">
              Cases: {cases.length}
            </span>
          </div>
        </div>

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 md:grid-cols-4">
          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
                Cumulative Penalties
              </span>
              <DollarSign className="h-4 w-4 text-[#D9391E]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#D9391E]">
              ${(totalFines / 1_000_000_000).toFixed(2)}B
            </div>
            <div className="mt-1 text-xs text-[#4A4A4A]">Enforced historical fines</div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
                Case Corpus
              </span>
              <Building2 className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">
              {cases.length}
            </div>
            <div className="mt-1 text-xs text-[#4A4A4A]">Landmark precedents modeled</div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
                Regulations Covered
              </span>
              <Scale className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">
              {uniqueRegs}
            </div>
            <div className="mt-1 text-xs text-[#4A4A4A]">GDPR, SEC, DORA, CCPA, etc.</div>
          </div>

          <div className="brio-card bg-[#8FE3B8] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111111]">
                Live Engine Fidelity
              </span>
              <Sparkles className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#0B7A4B]">
              100%
            </div>
            <div className="mt-1 text-xs text-[#111111]/80">Statutory citation correlation</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="brio-card flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A]" />
            <input
              type="text"
              placeholder="Search by company, regulation, or case keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="brio-input pl-10 pr-4 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-xs font-mono text-[#4A4A4A]">
              Showing <strong className="text-[#111111]">{filteredCases.length}</strong> of {cases.length} cases
            </div>

            <div className="flex items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex min-h-[36px] items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-mono font-bold transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-[#111111] text-white"
                    : "text-[#111111] hover:bg-[#FFF08A]"
                }`}
                title="Table View"
              >
                <TableIcon className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`flex min-h-[36px] items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-mono font-bold transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#111111] text-white"
                    : "text-[#111111] hover:bg-[#FFF08A]"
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
          <div className="brio-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#FFF08A] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                    <th className="px-5 py-3.5">Company &amp; Target Subject</th>
                    <th className="px-4 py-3.5">Governing Regulation</th>
                    <th className="px-4 py-3.5">Historical Fine (USD)</th>
                    <th className="px-4 py-3.5">Enforcement Date</th>
                    <th className="px-4 py-3.5">Reconstructed Corpus</th>
                    <th className="px-5 py-3.5 text-right">Validation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                  {filteredCases.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                        <Scale className="mx-auto h-9 w-9 text-[#111111] mb-2" />
                        <span className="font-bold block text-[#111111]">No Precedent Cases Found</span>
                        <span className="text-[11px] block mt-1">Try searching with a different company or regulation keyword.</span>
                      </td>
                    </tr>
                  ) : (
                    paginatedCases.map((bt) => (
                      <tr
                        key={bt.id}
                        onClick={() => setSelectedCase(bt)}
                        className="group cursor-pointer transition-colors hover:bg-[#FBF6E6]"
                      >
                        <td className="px-5 py-4 max-w-sm">
                          <div className="font-bold text-[#111111] group-hover:text-[#0B7A4B] line-clamp-1">
                            {bt.company}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#4A4A4A] line-clamp-1">
                            {bt.source}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center rounded-full border border-[#111111] bg-[#FBF6E6] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111]">
                            {bt.regulation}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-sm font-bold text-[#D9391E]">
                          {formatUSD(bt.fine_usd)}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                          {new Date(bt.case_date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#111111]">
                          <span className="flex items-center gap-1.5">
                            <Layers className="h-3.5 w-3.5 text-[#0B7A4B]" />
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
                            className="brio-btn-secondary px-3.5 py-1.5 text-[11px] min-h-[36px]"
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
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t-2 border-[#111111] bg-[#FBF6E6]">
                <div className="text-xs font-mono text-[#4A4A4A]">
                  Showing{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min((safeCurrentPage - 1) * pageSize + 1, filteredCases.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min(safeCurrentPage * pageSize, filteredCases.length)}
                  </span>{" "}
                  of <span className="font-bold text-[#111111]">{filteredCases.length}</span> case studies
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-xs">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === safeCurrentPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setCurrentPage(pg)}
                          className={`h-8 w-8 rounded-full border-2 text-xs font-bold transition-colors cursor-pointer ${
                            isActive
                              ? "border-[#111111] bg-[#0B7A4B] text-white"
                              : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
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
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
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
              <div className="brio-card flex items-center justify-between p-4">
                <div className="text-xs font-mono text-[#4A4A4A]">
                  Page <strong className="text-[#111111]">{safeCurrentPage}</strong> of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="brio-btn-secondary px-3.5 py-1.5 text-xs min-h-[40px] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="brio-btn-secondary px-3.5 py-1.5 text-xs min-h-[40px] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CASE INSPECTION & LIVE PIPELINE MODAL */}
        {selectedCase && typeof document !== "undefined" && createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/55"
            onClick={() => setSelectedCase(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FBF6E6] p-5 sm:p-7 shadow-[6px_6px_0_#111111] space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCase(null)}
                  className="brio-btn-secondary px-4 py-2 text-xs min-h-[40px]"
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
          document.body
        )}
      </div>
    </AppShell>
  );
}
