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
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DEDBD1]">
          <div>
            <p className="text-sm text-[#082738]/70">Horizon monitoring</p>
            <h1 className="font-editorial mt-1 text-3xl sm:text-4xl text-[#082738]">
              Regulatory Feed &amp; Horizon Radar
            </h1>
          </div>

          <Link
            to="/simulate"
            className="coastal-pill-btn min-h-[48px] px-6 text-sm self-start md:self-auto"
          >
            <Zap className="h-4 w-4" />
            Stress test feed
          </Link>
        </div>

        {/* Executive Metric Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
            <div className="flex items-center justify-between text-[#082738]/70">
              <span className="text-xs font-medium">
                Indexed frameworks
              </span>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#F4E5C3] text-[#082738]">
                <Landmark className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="stat-number !text-2xl">
                {regs.length} active
              </span>
              <span className="text-xs font-medium text-[#082738] bg-[#C7E3DE] px-2.5 py-0.5 rounded-full">
                Ontology
              </span>
            </div>
          </div>

          <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
            <div className="flex items-center justify-between text-[#082738]/70">
              <span className="text-xs font-medium">
                Tracked obligations
              </span>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#BDE1F5] text-[#082738]">
                <Scale className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="stat-number !text-2xl">
                {totalObligations} rules
              </span>
              <span className="text-xs font-medium text-[#082738] bg-[#EEEBE5] px-2.5 py-0.5 rounded-full">
                Graph
              </span>
            </div>
          </div>

          <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
            <div className="flex items-center justify-between text-[#082738]/70">
              <span className="text-xs font-medium">
                Live federal filings
              </span>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#C7E3DE] text-[#082738]">
                <Globe className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="stat-number !text-2xl">
                {fedData.results.length} docs
              </span>
              <span className="on-navy text-xs font-medium bg-[#082738] text-[#FDF8EC] px-2.5 py-0.5 rounded-full">
                Live
              </span>
            </div>
          </div>

          <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
            <div className="flex items-center justify-between text-[#082738]/70">
              <span className="text-xs font-medium">
                Active jurisdictions
              </span>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#C4E0EB] text-[#082738]">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="stat-number !text-2xl">
                {uniqueJurisdictions.length} regions
              </span>
              <span className="text-xs font-medium text-[#082738] bg-[#EEEBE5] px-2.5 py-0.5 rounded-full">
                Global
              </span>
            </div>
          </div>
        </div>

        {/* Main Stream Switcher */}
        <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-[#EEEBE5]">
            <button
              type="button"
              onClick={() => setActiveStream("curated")}
              className={`flex min-h-[40px] items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeStream === "curated"
                  ? "bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738] hover:bg-[#FDF8EC]"
              }`}
            >
              <Landmark className="h-3.5 w-3.5" />
              <span>Curated ontology stream</span>
              <span className="ml-1 text-xs font-medium px-2 py-0.5 rounded-full bg-[#F4E5C3] text-[#082738]">
                {regs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStream("federal")}
              className={`flex min-h-[40px] items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeStream === "federal"
                  ? "bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738] hover:bg-[#FDF8EC]"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>U.S. Federal Register live</span>
              <span className="ml-1 text-xs font-medium px-2 py-0.5 rounded-full bg-[#C7E3DE] text-[#082738]">
                Live
              </span>
            </button>
          </div>

          <div className="px-3 text-xs text-[#082738]/70 hidden lg:block">
            {activeStream === "curated"
              ? "Statutory obligations indexed against contract portfolio"
              : "Real-time government register intake with automated stress-testing"}
          </div>
        </div>

        {/* STREAM 1: CURATED REGULATORY ONTOLOGY */}
        {activeStream === "curated" && (
          <div className="space-y-4">
            <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-[#082738] mr-1 flex items-center gap-1">
                  <Filter className="h-3.5 w-3.5" />
                  Jurisdiction:
                </span>
                {["ALL", ...uniqueJurisdictions].map((jur) => {
                  const isActive = jurisdictionFilter === jur;
                  return (
                    <button
                      key={jur}
                      type="button"
                      onClick={() => setJurisdictionFilter(jur)}
                      className={`min-h-[38px] px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#082738] text-[#FDF8EC]"
                          : "bg-[#EEEBE5] text-[#082738] hover:bg-[#C4E0EB]"
                      }`}
                    >
                      {jur === "ALL" ? "All jurisdictions" : jur}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/60 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search regulation or mandate..."
                    className="coastal-input rounded-full pl-10 pr-8 text-sm sm:w-64"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#082738]/60 hover:text-[#082738] text-sm font-medium cursor-pointer"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 rounded-full bg-[#EEEBE5] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("table")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      viewMode === "table"
                        ? "bg-[#082738] text-[#FDF8EC]"
                        : "text-[#082738] hover:bg-[#FDF8EC]"
                    }`}
                    title="Dense Table View"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                    Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[#082738] text-[#FDF8EC]"
                        : "text-[#082738] hover:bg-[#FDF8EC]"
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
              <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5] text-xs font-medium text-[#082738]">
                        <th className="px-5 py-3.5">Jurisdiction</th>
                        <th className="px-4 py-3.5">Statutory Act &amp; Title</th>
                        <th className="px-4 py-3.5">Ontology Summary</th>
                        <th className="px-4 py-3.5">Obligations</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEDBD1] text-sm">
                      {filteredRegs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-[#082738]/70">
                            <Landmark className="mx-auto h-8 w-8 text-[#082738]/60 mb-2" />
                            <span className="font-medium block text-[#082738]">No matching regulations found</span>
                            <span className="text-xs block mt-1">Adjust search keywords or jurisdiction filter.</span>
                          </td>
                        </tr>
                      ) : (
                        filteredRegs.map((r) => (
                          <tr
                            key={r.id}
                            className="group hover:bg-[#EEEBE5]/40 transition-colors"
                          >
                            <td className="px-5 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <JurisdictionChip jurisdiction={r.jurisdiction} />
                                <span className="font-mono text-xs text-[#082738]/65 uppercase">
                                  {r.id}
                                </span>
                              </div>
                            </td>

                            <td className="px-4 py-4 max-w-xs">
                              <Link
                                to="/regulations/$regId"
                                params={{ regId: r.id }}
                                className="font-medium text-[#082738] group-hover:underline underline-offset-4 block truncate"
                              >
                                {r.title}
                              </Link>
                            </td>

                            <td className="px-4 py-4 max-w-md">
                              <p className="text-[#082738]/75 line-clamp-2 leading-relaxed text-xs">
                                {r.summary}
                              </p>
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C7E3DE] px-3 py-0.5 text-xs font-medium text-[#082738]">
                                <Scale className="h-3.5 w-3.5" />
                                {r.obligations?.length ?? 0} mandates
                              </span>
                            </td>

                            <td className="px-5 py-4 whitespace-nowrap text-right">
                              <Link
                                to="/regulations/$regId"
                                params={{ regId: r.id }}
                                className="coastal-pill-outline inline-flex min-h-[38px] px-4 text-xs"
                              >
                                Inspect
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/50 flex flex-wrap items-center justify-between gap-2 text-xs text-[#082738]/75">
                  <span>
                    Showing <strong className="text-[#082738]">{filteredRegs.length}</strong> of {regs.length} statutory frameworks
                  </span>
                  <Link to="/simulate" className="font-medium text-[#082738] hover:underline underline-offset-4 flex items-center gap-1">
                    Launch multi-regulation stress test <ArrowRight className="h-3.5 w-3.5" />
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
                    className="group rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] hover:border-[#082738] p-6 flex flex-col justify-between space-y-4 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <JurisdictionChip jurisdiction={r.jurisdiction} />
                          <span className="font-mono text-xs text-[#082738]/65">{r.id}</span>
                        </div>
                        <span className="text-xs font-medium text-[#082738] bg-[#C4E0EB] px-3 py-0.5 rounded-full">
                          {r.obligations?.length ?? 0} obligations
                        </span>
                      </div>

                      <h3 className="font-editorial text-xl text-[#082738]">
                        {r.title}
                      </h3>

                      <p className="text-sm text-[#082738]/75 line-clamp-3 leading-relaxed">
                        {r.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#DEDBD1] text-xs text-[#082738]/70">
                      <span>Indexed against portfolio</span>
                      <span className="text-[#082738] flex items-center gap-1 font-medium group-hover:underline underline-offset-4">
                        Inspect mandates <ArrowRight className="h-3.5 w-3.5" />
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
            <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-[#082738] mr-1 flex items-center gap-1">
                  <Filter className="h-3.5 w-3.5" />
                  Document type:
                </span>
                {["ALL", "RULE", "PROPOSED RULE", "NOTICE", "PRESIDENTIAL DOCUMENT"].map((type) => {
                  const isActive = fedTypeFilter === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFedTypeFilter(type)}
                      className={`min-h-[38px] px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#082738] text-[#FDF8EC]"
                          : "bg-[#EEEBE5] text-[#082738] hover:bg-[#C7E3DE]"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/60 pointer-events-none" />
                  <input
                    type="text"
                    value={fedSearch}
                    onChange={(e) => setFedSearch(e.target.value)}
                    placeholder="Search filing or agency..."
                    className="coastal-input rounded-full pl-10 pr-8 text-sm sm:w-64"
                  />
                  {fedSearch && (
                    <button
                      type="button"
                      onClick={() => setFedSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#082738]/60 hover:text-[#082738] text-sm font-medium cursor-pointer"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 rounded-full bg-[#EEEBE5] p-1">
                  <button
                    type="button"
                    onClick={() => setFedViewMode("table")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      fedViewMode === "table"
                        ? "bg-[#082738] text-[#FDF8EC]"
                        : "text-[#082738] hover:bg-[#FDF8EC]"
                    }`}
                    title="Dense Table View"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                    Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setFedViewMode("grid")}
                    className={`flex min-h-[36px] items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      fedViewMode === "grid"
                        ? "bg-[#082738] text-[#FDF8EC]"
                        : "text-[#082738] hover:bg-[#FDF8EC]"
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
              <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5] text-xs font-medium text-[#082738]">
                        <th className="px-5 py-3.5">Filing Title &amp; Doc Number</th>
                        <th className="px-4 py-3.5">Issuing Agency</th>
                        <th className="px-4 py-3.5">Doc Type</th>
                        <th className="px-4 py-3.5">Publication Date</th>
                        <th className="px-5 py-3.5 text-right">Portfolio Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEDBD1] text-sm">
                      {filteredFedDocs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-[#082738]/70">
                            <Globe className="mx-auto h-8 w-8 text-[#082738]/60 mb-2" />
                            <span className="font-medium block text-[#082738]">No matching filings found</span>
                            <span className="text-xs block mt-1">Adjust search keywords or document type.</span>
                          </td>
                        </tr>
                      ) : (
                        filteredFedDocs.map((doc) => (
                          <tr
                            key={doc.document_number}
                            className="group hover:bg-[#EEEBE5]/40 transition-colors"
                          >
                            <td className="px-5 py-4 max-w-md">
                              <a
                                href={doc.html_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-[#082738] group-hover:underline underline-offset-4 block line-clamp-2 leading-relaxed"
                              >
                                {doc.title}
                              </a>
                              <span className="mt-1 font-mono text-xs text-[#082738]/60 block">
                                Doc #{doc.document_number}
                              </span>
                            </td>

                            <td className="px-4 py-4 max-w-xs">
                              <span className="text-[#082738]/80 text-xs block truncate">
                                {doc.agencies?.[0]?.name ?? "Federal Agency"}
                              </span>
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className="px-3 py-0.5 rounded-full text-xs font-medium bg-[#C7E3DE] text-[#082738]">
                                {doc.type ?? "RULE"}
                              </span>
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap font-mono text-[#082738]/70 text-xs">
                              {doc.publication_date}
                            </td>

                            <td className="px-5 py-4 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-2">
                                <Link
                                  to="/simulate"
                                  className="coastal-pill-btn min-h-[38px] px-4 text-xs"
                                >
                                  Stress test
                                  <Zap className="h-3.5 w-3.5" />
                                </Link>

                                <a
                                  href={doc.html_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label="Open filing"
                                  className="coastal-pill-outline min-h-[38px] px-3 text-xs"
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

                <div className="px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/50 flex flex-wrap items-center justify-between gap-2 text-xs text-[#082738]/75">
                  <span>
                    Federal Register API v1 &middot; Active filings: {filteredFedDocs.length}
                  </span>
                  <a
                    href="https://www.federalregister.gov"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#082738] hover:underline underline-offset-4 flex items-center gap-1"
                  >
                    Official portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredFedDocs.map((doc) => (
                  <div
                    key={doc.document_number}
                    className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium bg-[#C7E3DE] text-[#082738] px-3 py-0.5 rounded-full">
                          {doc.type ?? "RULE"}
                        </span>
                        <span className="font-mono text-xs text-[#082738]/65">
                          {doc.publication_date}
                        </span>
                      </div>

                      <a
                        href={doc.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-editorial text-lg text-[#082738] hover:underline underline-offset-4 line-clamp-2 leading-snug block"
                      >
                        {doc.title}
                      </a>

                      <p className="text-xs text-[#082738]/70 truncate">
                        {doc.agencies?.[0]?.name ?? "Federal Agency"} &middot; #{doc.document_number}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DEDBD1]">
                      <a
                        href={doc.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-[#082738] hover:underline underline-offset-4 flex items-center gap-1"
                      >
                        View gazette <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <Link
                        to="/simulate"
                        className="coastal-pill-btn min-h-[38px] px-4 text-xs"
                      >
                        Stress test <Zap className="h-3.5 w-3.5" />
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
      <div className="rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 max-w-md mx-auto text-center space-y-4">
        <p className="text-xs font-medium text-[#082738]/70">
          Feed stream interrupted
        </p>
        <h2 className="font-editorial text-2xl text-[#082738]">
          Regulatory intake stream unavailable
        </h2>
        <p className="text-sm text-[#082738]/75 leading-relaxed">
          {error.message || "An unexpected error occurred while connecting to regulatory services."}
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="coastal-pill-btn min-h-[44px] px-6 text-sm"
        >
          Retry connection
        </button>
      </div>
    </AppShell>
  );
}

