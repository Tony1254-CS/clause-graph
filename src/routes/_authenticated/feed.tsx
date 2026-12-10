import { useState, useMemo, Suspense } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Globe,
  Landmark,
  Search,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ArrowUpRight,
  Zap,
  Table as TableIcon,
  LayoutGrid,
  Sparkles,
  BookOpen,
  Scale,
  FileText,
  SlidersHorizontal,
  ArrowRight,
  Filter,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { JurisdictionChip } from "@/components/clausegraph/JurisdictionChip";
import { federalRegisterQuery, regulationsQuery } from "@/data/queries";

export const Route = createFileRoute("/_authenticated/feed")({
  head: () => ({
    meta: [
      { title: "Regulatory Feed & Intake — ClauseGraph" },
      {
        name: "description",
        content:
          "Dual-stream regulatory intelligence: indexed cross-border statutory ontology alongside live filings from the U.S. Federal Register.",
      },
      { property: "og:title", content: "Regulatory Feed & Intake — ClauseGraph" },
      {
        property: "og:description",
        content:
          "Dual-stream regulatory intelligence: indexed cross-border statutory ontology alongside live filings from the U.S. Federal Register.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => {
    return Promise.all([
      context.queryClient.ensureQueryData(regulationsQuery),
      context.queryClient.ensureQueryData(federalRegisterQuery),
    ]);
  },
  component: FeedPage,
  errorComponent: FeedError,
});

function FeedPage() {
  const { data: regs } = useSuspenseQuery(regulationsQuery);
  const { data: fedData } = useSuspenseQuery(federalRegisterQuery);

  // Active Stream Tab: Curated Ontology vs Live Federal Register
  const [activeStream, setActiveStream] = useState<"curated" | "federal">("curated");

  // Curated ontology controls
  const [searchQuery, setSearchQuery] = useState("");
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Federal Register controls
  const [fedTypeFilter, setFedTypeFilter] = useState<string>("ALL");
  const [fedSearch, setFedSearch] = useState("");
  const [fedViewMode, setFedViewMode] = useState<"table" | "grid">("table");

  // Calculate Metrics
  const totalObligations = useMemo(() => {
    return regs.reduce((sum, r) => sum + (r.obligations?.length ?? 0), 0);
  }, [regs]);

  const uniqueJurisdictions = useMemo(() => {
    return Array.from(new Set(regs.map((r) => r.jurisdiction)));
  }, [regs]);

  // Filter curated ontology
  const filteredRegs = useMemo(() => {
    return regs.filter((r) => {
      const matchesJurisdiction =
        jurisdictionFilter === "ALL" || r.jurisdiction === jurisdictionFilter;
      if (!matchesJurisdiction) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchTitle = (r.title || "").toLowerCase().includes(q);
      const matchSummary = (r.summary || "").toLowerCase().includes(q);
      const matchId = (r.id || "").toLowerCase().includes(q);
      return matchTitle || matchSummary || matchId;
    });
  }, [regs, jurisdictionFilter, searchQuery]);

  // Filter Federal Register docs
  const filteredFedDocs = useMemo(() => {
    return fedData.results.filter((doc) => {
      const matchesType =
        fedTypeFilter === "ALL" || (doc.type || "").toUpperCase() === fedTypeFilter;
      if (!matchesType) return false;

      if (!fedSearch.trim()) return true;
      const q = fedSearch.toLowerCase();
      const matchTitle = (doc.title || "").toLowerCase().includes(q);
      const matchAgency = (doc.agencies || []).some((a) =>
        (a.name || "").toLowerCase().includes(q)
      );
      const matchNumber = (doc.document_number || "").toLowerCase().includes(q);
      return matchTitle || matchAgency || matchNumber;
    });
  }, [fedData.results, fedTypeFilter, fedSearch]);

  return (
    <AppShell>
      <div className="w-full max-w-[1440px] mx-auto space-y-6 pb-16">
        {/* Top Executive Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              Statutory Ingestion &middot; Real-time Intake
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Regulatory Feed &amp; Horizon Radar
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Cross-border indexed statutory mandates paired with real-time intake from the U.S. Federal Register.
            </p>
          </div>

          <Link
            to="/simulate"
            className="brio-btn-green px-5 py-2.5 text-xs min-h-[44px] self-start md:self-auto"
          >
            <Zap className="h-3.5 w-3.5" />
            Stress Test Feed on Portfolio
          </Link>
        </div>

        {/* Executive Metric Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="brio-card p-5">
            <div className="flex items-center justify-between text-[#4A4A4A]">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                Indexed Frameworks
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                <Landmark className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#111111] font-mono">
                {regs.length} Active
              </span>
              <span className="text-[10px] font-mono font-bold text-[#111111] border border-[#111111] bg-[#8FE3B8] px-2 py-0.5 rounded-full">
                Ontology
              </span>
            </div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between text-[#4A4A4A]">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                Tracked Obligations
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#7EC8F5] text-[#111111]">
                <Scale className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#111111] font-mono">
                {totalObligations} Rules
              </span>
              <span className="text-[10px] font-mono font-bold text-[#111111] border border-[#111111] bg-[#FBF6E6] px-2 py-0.5 rounded-full">
                Graph
              </span>
            </div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between text-[#4A4A4A]">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                Live Federal Filings
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#8FE3B8] text-[#111111]">
                <Globe className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#111111] font-mono">
                {fedData.results.length} Docs
              </span>
              <span className="text-[10px] font-mono font-bold text-white border border-[#111111] bg-[#0B7A4B] px-2 py-0.5 rounded-full">
                Live
              </span>
            </div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between text-[#4A4A4A]">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                Active Jurisdictions
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#D9B8F5] text-[#111111]">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#111111] font-mono">
                {uniqueJurisdictions.length} Regions
              </span>
              <span className="text-[10px] font-mono font-bold text-[#111111] border border-[#111111] bg-[#FBF6E6] px-2 py-0.5 rounded-full">
                Global
              </span>
            </div>
          </div>
        </div>

        {/* Main Stream Switcher */}
        <div className="brio-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6]">
            <button
              type="button"
              onClick={() => setActiveStream("curated")}
              className={`flex min-h-[40px] items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeStream === "curated"
                  ? "bg-[#111111] text-white"
                  : "text-[#111111] hover:bg-[#FFF08A]"
              }`}
            >
              <Landmark className="h-3.5 w-3.5" />
              <span>Curated Ontology Stream</span>
              <span className="ml-1 text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#111111] bg-[#FFF08A] text-[#111111]">
                {regs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStream("federal")}
              className={`flex min-h-[40px] items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeStream === "federal"
                  ? "bg-[#0B7A4B] text-white"
                  : "text-[#111111] hover:bg-[#8FE3B8]"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>U.S. Federal Register Live</span>
              <span className="ml-1 text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#111111] bg-[#8FE3B8] text-[#111111]">
                LIVE
              </span>
            </button>
          </div>

          <div className="px-3 text-xs font-mono text-[#4A4A4A] hidden lg:block">
            {activeStream === "curated"
              ? "Statutory obligations indexed against contract portfolio"
              : "Real-time government register intake with automated stress-testing"}
          </div>
        </div>

        {/* STREAM 1: CURATED REGULATORY ONTOLOGY */}
        {activeStream === "curated" && (
          <div className="space-y-4">
            <div className="brio-card flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-[#111111] mr-1 flex items-center gap-1">
                  <Filter className="h-3.5 w-3.5 text-[#0B7A4B]" />
                  Jurisdiction:
                </span>
                {["ALL", ...uniqueJurisdictions].map((jur) => {
                  const isActive = jurisdictionFilter === jur;
                  return (
                    <button
                      key={jur}
                      type="button"
                      onClick={() => setJurisdictionFilter(jur)}
                      className={`min-h-[36px] px-3 py-1 rounded-full border-2 border-[#111111] font-mono text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#111111] text-white"
                          : "bg-[#FBF6E6] text-[#111111] hover:bg-[#FFF08A]"
                      }`}
                    >
                      {jur === "ALL" ? "All Jurisdictions" : jur}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A] pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search regulation or mandate..."
                    className="brio-input pl-10 pr-8 text-xs sm:w-64"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A4A4A] hover:text-[#111111] text-sm font-bold cursor-pointer"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("table")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      viewMode === "table"
                        ? "bg-[#111111] text-white"
                        : "text-[#111111] hover:bg-[#FFF08A]"
                    }`}
                    title="Dense Table View"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                    Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[#111111] text-white"
                        : "text-[#111111] hover:bg-[#FFF08A]"
                    }`}
                    title="Grid Card View"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Grid
                  </button>
                </div>
              </div>
            </div>

            {viewMode === "table" ? (
              <div className="brio-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-[#111111] bg-[#FFF08A] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                        <th className="px-5 py-3.5">Jurisdiction</th>
                        <th className="px-4 py-3.5">Statutory Act &amp; Title</th>
                        <th className="px-4 py-3.5">Ontology Summary</th>
                        <th className="px-4 py-3.5">Obligations</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                      {filteredRegs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-[#4A4A4A]">
                            <Landmark className="mx-auto h-8 w-8 text-[#111111] mb-2" />
                            <span className="font-bold block text-[#111111]">No Matching Regulations Found</span>
                            <span className="text-[11px] block mt-1">Adjust search keywords or jurisdiction filter.</span>
                          </td>
                        </tr>
                      ) : (
                        filteredRegs.map((r) => (
                          <tr
                            key={r.id}
                            className="group hover:bg-[#FBF6E6] transition-colors"
                          >
                            <td className="px-5 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <JurisdictionChip jurisdiction={r.jurisdiction} />
                                <span className="font-mono text-[10px] font-bold text-[#4A4A4A] uppercase">
                                  {r.id}
                                </span>
                              </div>
                            </td>

                            <td className="px-4 py-4 max-w-xs">
                              <Link
                                to="/regulations/$regId"
                                params={{ regId: r.id }}
                                className="font-bold text-[#111111] group-hover:text-[#0B7A4B] block truncate"
                              >
                                {r.title}
                              </Link>
                            </td>

                            <td className="px-4 py-4 max-w-md">
                              <p className="text-[#4A4A4A] line-clamp-2 leading-relaxed text-xs">
                                {r.summary}
                              </p>
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap font-mono">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 text-xs text-[#111111] font-bold">
                                <Scale className="h-3 w-3" />
                                {r.obligations?.length ?? 0} Mandates
                              </span>
                            </td>

                            <td className="px-5 py-4 whitespace-nowrap text-right">
                              <Link
                                to="/regulations/$regId"
                                params={{ regId: r.id }}
                                className="brio-btn-secondary inline-flex px-3.5 py-1.5 text-[11px] min-h-[36px]"
                              >
                                Inspect
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="px-5 py-3 border-t-2 border-[#111111] bg-[#FBF6E6] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#4A4A4A]">
                  <span>
                    Showing <strong className="text-[#111111]">{filteredRegs.length}</strong> of {regs.length} statutory frameworks
                  </span>
                  <Link to="/simulate" className="font-bold text-[#0B7A4B] hover:underline flex items-center gap-1">
                    Launch Multi-Regulation Stress Test <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRegs.map((r) => (
                  <Link
                    key={r.id}
                    to="/regulations/$regId"
                    params={{ regId: r.id }}
                    className="brio-card-interactive p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <JurisdictionChip jurisdiction={r.jurisdiction} />
                          <span className="font-mono text-[10px] font-bold text-[#4A4A4A]">{r.id}</span>
                        </div>
                        <span className="font-mono text-[10px] uppercase font-bold text-[#111111] bg-[#FFF08A] border border-[#111111] px-2.5 py-0.5 rounded-full">
                          {r.obligations?.length ?? 0} Obligations
                        </span>
                      </div>

                      <h3 className="text-xl font-display uppercase text-[#111111]">
                        {r.title}
                      </h3>

                      <p className="text-xs text-[#4A4A4A] line-clamp-3 leading-relaxed">
                        {r.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t-2 border-[#111111]/20 text-xs font-mono text-[#4A4A4A]">
                      <span>Indexed against portfolio</span>
                      <span className="text-[#0B7A4B] flex items-center gap-1 font-bold">
                        Inspect Mandates <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STREAM 2: LIVE U.S. FEDERAL REGISTER FILINGS */}
        {activeStream === "federal" && (
          <div className="space-y-4">
            <div className="brio-card flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-[#111111] mr-1 flex items-center gap-1">
                  <Filter className="h-3.5 w-3.5 text-[#0B7A4B]" />
                  Document Type:
                </span>
                {["ALL", "RULE", "PROPOSED RULE", "NOTICE", "PRESIDENTIAL DOCUMENT"].map((type) => {
                  const isActive = fedTypeFilter === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFedTypeFilter(type)}
                      className={`min-h-[36px] px-3 py-1 rounded-full border-2 border-[#111111] font-mono text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#0B7A4B] text-white"
                          : "bg-[#FBF6E6] text-[#111111] hover:bg-[#8FE3B8]"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A] pointer-events-none" />
                  <input
                    type="text"
                    value={fedSearch}
                    onChange={(e) => setFedSearch(e.target.value)}
                    placeholder="Search filing or agency..."
                    className="brio-input pl-10 pr-8 text-xs sm:w-64"
                  />
                  {fedSearch && (
                    <button
                      type="button"
                      onClick={() => setFedSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A4A4A] hover:text-[#111111] text-sm font-bold cursor-pointer"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
                  <button
                    type="button"
                    onClick={() => setFedViewMode("table")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      fedViewMode === "table"
                        ? "bg-[#0B7A4B] text-white"
                        : "text-[#111111] hover:bg-[#8FE3B8]"
                    }`}
                    title="Dense Table View"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                    Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setFedViewMode("grid")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      fedViewMode === "grid"
                        ? "bg-[#0B7A4B] text-white"
                        : "text-[#111111] hover:bg-[#8FE3B8]"
                    }`}
                    title="Grid Card View"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Grid
                  </button>
                </div>
              </div>
            </div>

            {fedViewMode === "table" ? (
              <div className="brio-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-[#111111] bg-[#8FE3B8] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                        <th className="px-5 py-3.5">Filing Title &amp; Doc Number</th>
                        <th className="px-4 py-3.5">Issuing Agency</th>
                        <th className="px-4 py-3.5">Doc Type</th>
                        <th className="px-4 py-3.5">Publication Date</th>
                        <th className="px-5 py-3.5 text-right">Portfolio Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                      {filteredFedDocs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-[#4A4A4A]">
                            <Globe className="mx-auto h-8 w-8 text-[#111111] mb-2" />
                            <span className="font-bold block text-[#111111]">No Matching Filings Found</span>
                            <span className="text-[11px] block mt-1">Adjust search keywords or document type.</span>
                          </td>
                        </tr>
                      ) : (
                        filteredFedDocs.map((doc) => (
                          <tr
                            key={doc.document_number}
                            className="group hover:bg-[#FBF6E6] transition-colors"
                          >
                            <td className="px-5 py-4 max-w-md">
                              <a
                                href={doc.html_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-bold text-[#111111] group-hover:text-[#0B7A4B] block line-clamp-2 leading-relaxed"
                              >
                                {doc.title}
                              </a>
                              <span className="mt-1 font-mono text-[10px] text-[#4A4A4A] block">
                                Doc #{doc.document_number}
                              </span>
                            </td>

                            <td className="px-4 py-4 max-w-xs">
                              <span className="text-[#111111] font-mono text-[11px] block truncate">
                                {doc.agencies?.[0]?.name ?? "Federal Agency"}
                              </span>
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase font-bold border border-[#111111] bg-[#8FE3B8] text-[#111111]">
                                {doc.type ?? "RULE"}
                              </span>
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap font-mono text-[#4A4A4A] text-[11px]">
                              {doc.publication_date}
                            </td>

                            <td className="px-5 py-4 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-2">
                                <Link
                                  to="/simulate"
                                  className="brio-btn-green px-3 py-1.5 text-[11px] min-h-[36px]"
                                >
                                  Stress Test
                                  <Zap className="h-3 w-3" />
                                </Link>

                                <a
                                  href={doc.html_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label="Open filing"
                                  className="brio-btn-secondary px-2.5 py-1.5 text-[11px] min-h-[36px]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="px-5 py-3 border-t-2 border-[#111111] bg-[#FBF6E6] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#4A4A4A]">
                  <span>
                    Federal Register API v1 &middot; Active filings: {filteredFedDocs.length}
                  </span>
                  <a
                    href="https://www.federalregister.gov"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0B7A4B] hover:underline flex items-center gap-1"
                  >
                    Official Portal <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredFedDocs.map((doc) => (
                  <div
                    key={doc.document_number}
                    className="brio-card p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase font-bold border border-[#111111] bg-[#8FE3B8] text-[#111111] px-2.5 py-0.5 rounded-full">
                          {doc.type ?? "RULE"}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#4A4A4A]">
                          {doc.publication_date}
                        </span>
                      </div>

                      <a
                        href={doc.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-[#111111] hover:text-[#0B7A4B] line-clamp-2 leading-relaxed block"
                      >
                        {doc.title}
                      </a>

                      <p className="font-mono text-[11px] text-[#4A4A4A] truncate">
                        {doc.agencies?.[0]?.name ?? "Federal Agency"} &middot; #{doc.document_number}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t-2 border-[#111111]/20">
                      <a
                        href={doc.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono font-bold text-[#111111] hover:underline flex items-center gap-1"
                      >
                        View Gazette <ExternalLink className="h-3 w-3" />
                      </a>

                      <Link
                        to="/simulate"
                        className="brio-btn-green px-3.5 py-1.5 text-xs min-h-[38px]"
                      >
                        Stress Test <Zap className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function FeedError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <AppShell>
      <div className="brio-card p-8 max-w-md mx-auto text-center space-y-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D9391E] font-bold">
          Feed Stream Interrupted
        </p>
        <h2 className="font-display text-2xl uppercase text-[#111111]">
          Regulatory intake stream unavailable
        </h2>
        <p className="text-xs text-[#4A4A4A] leading-relaxed">
          {error.message || "An unexpected error occurred while connecting to regulatory services."}
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="brio-btn-green px-5 py-2.5 text-xs min-h-[44px]"
        >
          Retry Connection
        </button>
      </div>
    </AppShell>
  );
}

