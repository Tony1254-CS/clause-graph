import { useMemo, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ListChecks,
  ChevronDown,
  Copy,
  Check,
  Terminal,
  Zap,
  Radar,
  FlaskConical,
  Network,
  Search,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  FileCode,
  SlidersHorizontal,
  Table as TableIcon,
  LayoutList,
  ChevronLeft,
  ChevronRight,
  X,
  Layers,
  Sparkles,
  FileText,
  Code,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { RouteError } from "@/components/clausegraph/RouteError";
import {
  contractsQuery,
  simulationRunsQuery,
  complianceArtifactsQuery,
  formatUSD,
  type SimulationRunRow,
} from "@/data/queries";

export const Route = createFileRoute("/_authenticated/actions")({
  head: () => ({
    meta: [
      { title: "Action Plans & Audit Trail — ClauseGraph" },
      {
        name: "description",
        content:
          "Every simulation your workspace has run, the exposure it found, and the executable compliance artifacts generated from it.",
      },
      { property: "og:title", content: "Action Plans & Audit Trail — ClauseGraph" },
      {
        property: "og:description",
        content:
          "Every simulation your workspace has run, the exposure it found, and the executable compliance artifacts generated from it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(contractsQuery),
      context.queryClient.ensureQueryData(simulationRunsQuery),
      context.queryClient.ensureQueryData(complianceArtifactsQuery),
    ]),
  component: ActionsPage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Action plans unavailable" error={error} reset={reset} />
  ),
});

const RUN_META: Record<
  string,
  { label: string; icon: typeof Zap; to: string; badgeClass: string }
> = {
  reactive: { 
    label: "Simulate Impact", 
    icon: Zap, 
    to: "/simulate",
    badgeClass: "bg-[#8FE3B8] text-[#111111] border-[#111111]" 
  },
  forecast: { 
    label: "Predictive Forecast", 
    icon: Radar, 
    to: "/predictive",
    badgeClass: "bg-[#7EC8F5] text-[#111111] border-[#111111]" 
  },
  what_if: { 
    label: "What-If Sandbox", 
    icon: FlaskConical, 
    to: "/what-if",
    badgeClass: "bg-[#FFF08A] text-[#111111] border-[#111111]" 
  },
  supply_chain: { 
    label: "Supply Chain Cascade", 
    icon: Network, 
    to: "/supply-chain",
    badgeClass: "bg-[#D9B8F5] text-[#111111] border-[#111111]" 
  },
};

const SEV_BADGE: Record<string, string> = {
  high: "bg-[#FFD1E3] text-[#D9391E] border-[#111111]",
  medium: "bg-[#FFF08A] text-[#111111] border-[#111111]",
  low: "bg-[#FBF6E6] text-[#111111] border-[#111111]",
};

const FILTERS = [
  { id: "all", label: "All Runs" },
  { id: "reactive", label: "Reactive" },
  { id: "forecast", label: "Forecast" },
  { id: "what_if", label: "What-If" },
  { id: "supply_chain", label: "Supply Chain" },
] as const;

function ts(iso: string): string {
  const d = new Date(iso);
  return d
    .toISOString()
    .replace("T", " ")
    .slice(0, 16)
    .concat(" UTC");
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation();
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="brio-btn-secondary !py-1.5 !px-3 !text-[10px] inline-flex items-center gap-1.5 font-mono uppercase tracking-wider cursor-pointer"
    >
      {copied ? <Check className="h-3 w-3 text-[#0B7A4B]" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : label}
    </button>
  );
}

function ArtifactConsoleCard({
  art,
  isSingle,
}: {
  art: (typeof complianceArtifactsQuery)["_TData"][number];
  isSingle: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"audit" | "remediation" | "runbook">("audit");

  const stackUpper = (art.stack ?? "CLOUD INFRASTRUCTURE").toUpperCase();
  const stackColor = stackUpper.includes("AZURE")
    ? "border-[#111111] bg-[#7EC8F5] text-[#111111]"
    : stackUpper.includes("AWS")
    ? "border-[#111111] bg-[#FFF08A] text-[#111111]"
    : stackUpper.includes("GCP") || stackUpper.includes("GOOGLE")
    ? "border-[#111111] bg-[#8FE3B8] text-[#111111]"
    : "border-[#111111] bg-[#D9B8F5] text-[#111111]";

  return (
    <div
      className={`brio-card overflow-hidden p-0 ${
        isSingle ? "max-w-4xl mx-auto" : "w-full"
      }`}
    >
      {/* Console Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b-2 border-[#111111] bg-[#FBF6E6]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFFFFF]">
            <Terminal className="h-4 w-4 text-[#0B7A4B]" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold tracking-wider border-2 uppercase ${stackColor}`}>
                {stackUpper}
              </span>
              <span className="font-mono text-[11px] font-medium text-[#4A4A4A]">
                ID: {art.id.slice(0, 8)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="font-mono text-[11px] text-[#4A4A4A] hidden sm:inline">
            Logged: {ts(art.created_at)}
          </span>
          {art.audit_script?.code && activeTab === "audit" && (
            <CopyButton text={art.audit_script.code} label="Copy Script" />
          )}
          {art.remediation?.code && activeTab === "remediation" && (
            <CopyButton
              text={art.remediation.code}
              label={`Copy Remediation (${art.remediation.filename ?? "fix.sh"})`}
            />
          )}
          {art.runbook && activeTab === "runbook" && (
            <CopyButton text={art.runbook} label="Copy Runbook" />
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Compliance Gap Alert Banner */}
        {art.gap && (
          <div className="rounded-2xl border-2 border-[#111111] bg-[#FFD1E3] p-3.5 flex items-start gap-3">
            <ShieldAlert className="h-4 w-4 text-[#D9391E] shrink-0 mt-0.5" strokeWidth={2.2} />
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#111111] block">
                Compliance Gap Detected
              </span>
              <p className="mt-0.5 text-xs font-medium text-[#111111] leading-relaxed">
                {art.gap}
              </p>
            </div>
          </div>
        )}

        {/* Tabbed Code & Protocol Viewer */}
        <div className="rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] overflow-hidden">
          {/* Subheader Tab Switcher */}
          <div className="flex flex-wrap items-center justify-between border-b-2 border-[#111111] bg-[#FFFFFF] px-2 sm:px-3 gap-2">
            <div className="flex flex-wrap items-center gap-1 py-1.5">
              {art.audit_script?.code && (
                <button
                  type="button"
                  onClick={() => setActiveTab("audit")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-mono transition-colors border-2 cursor-pointer ${
                    activeTab === "audit"
                      ? "border-[#111111] bg-[#FFF08A] text-[#111111] font-bold"
                      : "border-transparent text-[#4A4A4A] hover:text-[#111111] hover:bg-[#FBF6E6]"
                  }`}
                >
                  <FileCode className="h-3.5 w-3.5" />
                  <span>{art.audit_script.filename ?? "audit_verifier.py"}</span>
                </button>
              )}

              {art.remediation?.code && (
                <button
                  type="button"
                  onClick={() => setActiveTab("remediation")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-mono transition-colors border-2 cursor-pointer ${
                    activeTab === "remediation"
                      ? "border-[#111111] bg-[#FFF08A] text-[#111111] font-bold"
                      : "border-transparent text-[#4A4A4A] hover:text-[#111111] hover:bg-[#FBF6E6]"
                  }`}
                >
                  <Code className="h-3.5 w-3.5" />
                  <span>{art.remediation.filename ?? "remediation_fix.sh"}</span>
                </button>
              )}

              {art.runbook && (
                <button
                  type="button"
                  onClick={() => setActiveTab("runbook")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-mono transition-colors border-2 cursor-pointer ${
                    activeTab === "runbook"
                      ? "border-[#111111] bg-[#FFF08A] text-[#111111] font-bold"
                      : "border-transparent text-[#4A4A4A] hover:text-[#111111] hover:bg-[#FBF6E6]"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Runbook Protocol</span>
                </button>
              )}
            </div>

            <span className="font-mono text-[10px] font-bold text-[#4A4A4A] hidden sm:inline">
              UTF-8 &middot; executable
            </span>
          </div>

          {/* Active Tab Content Area */}
          <div className="p-4">
            {activeTab === "audit" && (
              <pre className="font-mono text-xs text-[#0B7A4B] overflow-x-auto max-h-56 leading-relaxed">
                <code>{art.audit_script?.code || "# No audit script registered"}</code>
              </pre>
            )}

            {activeTab === "remediation" && (
              <pre className="font-mono text-xs text-[#111111] overflow-x-auto max-h-56 leading-relaxed">
                <code>{art.remediation?.code || "# No remediation script registered"}</code>
              </pre>
            )}

            {activeTab === "runbook" && (
              <div className="font-mono text-xs text-[#111111] overflow-y-auto max-h-56 whitespace-pre-wrap leading-relaxed">
                {art.runbook || "No runbook protocol attached"}
              </div>
            )}
          </div>
        </div>

        {/* Test Cases Pill Tags if available */}
        {(art.test_cases ?? []).length > 0 && (
          <div className="pt-1">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A] block mb-1.5">
              Automated Assertions ({(art.test_cases ?? []).length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(art.test_cases ?? []).map((tc, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#111111]"
                >
                  &bull; {tc}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ActionsPage() {
  const { data: contracts } = useSuspenseQuery(contractsQuery);
  const { data: runs } = useSuspenseQuery(simulationRunsQuery);
  const { data: artifacts } = useSuspenseQuery(complianceArtifactsQuery);

  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "feed">("table");
  const [openId, setOpenId] = useState<string | null>(null);
  const [selectedRunForModal, setSelectedRunForModal] = useState<SimulationRunRow | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Artifacts (Compliance-as-Code) View & Pagination states
  const [artifactSearch, setArtifactSearch] = useState("");
  const [artifactViewMode, setArtifactViewMode] = useState<"table" | "grid">("table");
  const [artifactPage, setArtifactPage] = useState(1);
  const [selectedArtifactForModal, setSelectedArtifactForModal] = useState<
    (typeof complianceArtifactsQuery)["_TData"][number] | null
  >(null);
  const artifactPageSize = 10;

  const contractsById = useMemo(() => {
    const m = new Map<string, (typeof contracts)[number]>();
    contracts.forEach((c) => m.set(c.id, c));
    return m;
  }, [contracts]);

  const exposureOf = (run: SimulationRunRow): number => {
    if (run.run_type === "supply_chain") return run.result.total_indirect_exposure ?? 0;
    return (run.result.impacts ?? []).reduce(
      (s, i) => s + (contractsById.get(i.contract_id)?.value ?? 0),
      0,
    );
  };

  const impactCountOf = (run: SimulationRunRow): number =>
    run.run_type === "supply_chain"
      ? (run.result.hits ?? []).filter((h) => h.hop > 0).length
      : (run.result.impacts ?? []).length;

  const totals = useMemo(() => {
    const flagged = new Set<string>();
    let exposure = 0;
    let highRiskCount = 0;
    runs.forEach((r) => {
      exposure += exposureOf(r);
      (r.result.impacts ?? []).forEach((i) => {
        flagged.add(i.contract_id);
        if (i.severity === "high") highRiskCount++;
      });
    });
    return { runs: runs.length, flagged: flagged.size, exposure, highRiskCount };
  }, [runs, contractsById]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleRuns = useMemo(() => {
    return runs.filter((r) => {
      const matchesType = filter === "all" || r.run_type === filter;
      if (!matchesType) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchText = (r.input_regulation_text || "").toLowerCase();
      const matchSummary = (r.result.summary || "").toLowerCase();
      const matchContract = (r.result.impacts || []).some((i) => {
        const c = contractsById.get(i.contract_id);
        return (
          i.contract_id.toLowerCase().includes(q) ||
          (c?.name && c.name.toLowerCase().includes(q))
        );
      });
      return matchText.includes(q) || matchSummary.includes(q) || matchContract;
    });
  }, [runs, filter, searchQuery, contractsById]);

  // Reset pagination on filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, searchQuery]);

  // Close modal on Escape
  useEffect(() => {
    if (!selectedRunForModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedRunForModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedRunForModal]);

  // Artifacts filtering & pagination
  const filteredArtifacts = useMemo(() => {
    if (!artifactSearch.trim()) return artifacts;
    const q = artifactSearch.toLowerCase();
    return artifacts.filter((a) => {
      const matchStack = (a.stack || "").toLowerCase().includes(q);
      const matchGap = (a.gap || "").toLowerCase().includes(q);
      const matchId = a.id.toLowerCase().includes(q);
      const matchScript = (a.audit_script?.filename || "").toLowerCase().includes(q);
      return matchStack || matchGap || matchId || matchScript;
    });
  }, [artifacts, artifactSearch]);

  const totalArtifactPages = Math.max(1, Math.ceil(filteredArtifacts.length / artifactPageSize));
  const safeArtifactPage = Math.min(artifactPage, totalArtifactPages);
  const paginatedArtifacts = useMemo(() => {
    const startIndex = (safeArtifactPage - 1) * artifactPageSize;
    return filteredArtifacts.slice(startIndex, startIndex + artifactPageSize);
  }, [filteredArtifacts, safeArtifactPage, artifactPageSize]);

  // Reset artifact pagination on search
  useEffect(() => {
    setArtifactPage(1);
  }, [artifactSearch]);

  // Close artifact modal on Escape
  useEffect(() => {
    if (!selectedArtifactForModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedArtifactForModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedArtifactForModal]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(visibleRuns.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedRuns = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return visibleRuns.slice(startIndex, startIndex + pageSize);
  }, [visibleRuns, safeCurrentPage, pageSize]);

  return (
    <AppShell>
      <div className="w-full max-w-[1440px] mx-auto space-y-6 pb-16">
        
        {/* ── Top Header & Context Banner ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-3 py-1">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#111111]">
                Audit Trail &middot; Executable Governance
              </span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Every Run, On The Record
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Immutable ledger of all simulations, predictive stress tests, and automated remediation plans. 
              Drill into any historical execution to verify flagged provisions or export audit-ready compliance scripts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/simulate"
              className="brio-btn-green inline-flex items-center gap-2 font-mono text-xs"
            >
              <Zap className="h-3.5 w-3.5" />
              Launch New Simulation
            </Link>
          </div>
        </div>

        {/* ── Executive KPI Ribbon ── */}
        {runs.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="brio-card-interactive p-5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Total Runs Logged
              </span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-2xl font-display tracking-tight text-[#111111] tabular-nums">
                  {totals.runs.toLocaleString()}
                </span>
                <span className="text-[10.5px] font-mono font-bold text-[#111111] border-2 border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 rounded-full">
                  100% Verified
                </span>
              </div>
            </div>

            <div className="brio-card-interactive p-5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Unique Contracts Flagged
              </span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-2xl font-display tracking-tight text-[#111111] tabular-nums">
                  {totals.flagged.toLocaleString()}
                </span>
                <span className="text-[10.5px] font-mono font-bold text-[#111111] border-2 border-[#111111] bg-[#7EC8F5] px-2.5 py-0.5 rounded-full">
                  Portfolio Scope
                </span>
              </div>
            </div>

            <div className="brio-card-interactive bg-[#FFD1E3] p-5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Total Exposure Surfaced
              </span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-2xl font-display tracking-tight text-[#D9391E] tabular-nums">
                  {formatUSD(totals.exposure)}
                </span>
                <span className="text-[10.5px] font-mono font-bold text-[#111111] border-2 border-[#111111] bg-[#FFFFFF] px-2.5 py-0.5 rounded-full">
                  At Risk
                </span>
              </div>
            </div>

            <div className="brio-card-interactive p-5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                High-Severity Provisions
              </span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-2xl font-display tracking-tight text-[#111111] tabular-nums">
                  {totals.highRiskCount}
                </span>
                <span className="text-[10.5px] font-mono font-bold text-[#111111] border-2 border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── Toolbar: Search & Type Pills & View Mode Switcher ── */}
        <div className="brio-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl border-2 border-[#111111] bg-[#FBF6E6]">
            {FILTERS.map((f) => {
              const count =
                f.id === "all" ? runs.length : runs.filter((r) => r.run_type === f.id).length;
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 min-h-[36px] font-mono text-[11px] uppercase tracking-wider font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0B7A4B] text-white"
                      : "text-[#111111] hover:bg-[#FFFFFF]"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111] font-bold">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search regulation, contract, keyword..."
                className="brio-input w-full !pl-10 !pr-3 !py-2 text-xs"
              />
            </div>

            {/* View Mode Switcher */}
            <div className="inline-flex items-center self-start sm:self-auto gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-mono transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-[#0B7A4B] text-white font-bold"
                    : "text-[#111111] hover:bg-[#FFFFFF]"
                }`}
                title="Table View (Proportional & Dense)"
              >
                <TableIcon className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("feed")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-mono transition-colors cursor-pointer ${
                  viewMode === "feed"
                    ? "bg-[#0B7A4B] text-white font-bold"
                    : "text-[#111111] hover:bg-[#FFFFFF]"
                }`}
                title="Accordion Feed View"
              >
                <LayoutList className="h-3.5 w-3.5" />
                Feed
              </button>
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT (TABLE VIEW OR FEED ACCORDION) ── */}
        {runs.length === 0 ? (
          <div className="brio-card p-8 sm:p-12 text-center max-w-lg mx-auto">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border-2 border-[#111111] bg-[#8FE3B8] text-[#111111]">
              <ListChecks className="h-6 w-6" strokeWidth={2} />
            </div>
            <h2 className="mt-5 text-2xl font-display uppercase tracking-tight text-[#111111]">
              No Simulation Runs Yet
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#4A4A4A]">
              Run your first regulatory stress test or sandbox experiment and its complete forensic trace will appear here.
            </p>
            <Link
              to="/simulate"
              className="brio-btn-green mt-6 inline-flex items-center gap-2 font-mono text-xs"
            >
              <Zap className="h-3.5 w-3.5" />
              Launch First Simulation
            </Link>
          </div>
        ) : viewMode === "table" ? (
          /* ── VIEW 1: PROPORTIONAL DENSE TABLE (Default) ── */
          <div className="brio-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#FBF6E6] font-mono text-[10px] uppercase tracking-[0.14em] text-[#111111] font-bold">
                    <th className="px-4 sm:px-6 py-4">Execution Summary &amp; Trigger</th>
                    <th className="px-4 py-4">Pipeline Mode</th>
                    <th className="px-4 py-4">Contracts Impacted</th>
                    <th className="px-4 py-4">Exposure at Risk</th>
                    <th className="px-4 py-4">Logged Time</th>
                    <th className="px-4 sm:px-6 py-4 text-right">Audit Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#111111] text-xs bg-[#FFFFFF]">
                  {visibleRuns.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                        <ListChecks className="mx-auto h-9 w-9 text-[#4A4A4A] mb-2" />
                        <span className="font-bold block text-[#111111]">No Matching Runs Found</span>
                        <span className="text-[11px] block mt-1">Adjust search keywords or filter pills.</span>
                      </td>
                    </tr>
                  ) : (
                    paginatedRuns.map((run) => {
                      const meta = RUN_META[run.run_type] ?? RUN_META.reactive;
                      const impactCount = impactCountOf(run);
                      const runExposure = exposureOf(run);

                      return (
                        <tr
                          key={run.id}
                          onClick={() => setSelectedRunForModal(run)}
                          className="group cursor-pointer transition-colors hover:bg-[#FBF6E6]"
                        >
                          {/* Summary */}
                          <td className="px-4 sm:px-6 py-4 max-w-md">
                            <div className="font-semibold text-[#111111] group-hover:text-[#0B7A4B] transition-colors line-clamp-1">
                              {run.result.summary || run.input_regulation_text.slice(0, 90) || "Simulation Execution"}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#4A4A4A] font-mono line-clamp-1">
                              ID: {run.id.slice(0, 8)}... &middot; {run.input_regulation_text ? run.input_regulation_text.slice(0, 60) : "Direct Trigger"}
                            </div>
                          </td>

                          {/* Mode Badge */}
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border-2 uppercase tracking-wider font-bold ${meta.badgeClass}`}>
                              {meta.label}
                            </span>
                          </td>

                          {/* Impacted Contracts */}
                          <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] font-semibold text-[#111111]">
                            <span className="flex items-center gap-1.5">
                              <Layers className="h-3.5 w-3.5 text-[#0B7A4B]" />
                              {impactCount} {impactCount === 1 ? "instrument" : "instruments"}
                            </span>
                          </td>

                          {/* Exposure */}
                          <td className="px-4 py-4 whitespace-nowrap font-mono text-sm font-bold text-[#D9391E] tabular-nums">
                            {formatUSD(runExposure)}
                          </td>

                          {/* Time */}
                          <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                            {ts(run.created_at)}
                          </td>

                          {/* Action */}
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRunForModal(run);
                              }}
                              className="brio-btn-secondary !py-1.5 !px-3.5 !text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              Inspect Run
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* ── Table Pagination Controls ── */}
            {visibleRuns.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t-2 border-[#111111] bg-[#FBF6E6]">
                <div className="text-xs font-mono text-[#4A4A4A]">
                  Showing{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min((safeCurrentPage - 1) * pageSize + 1, visibleRuns.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min(safeCurrentPage * pageSize, visibleRuns.length)}
                  </span>{" "}
                  of <span className="font-bold text-[#111111]">{visibleRuns.length}</span> audit logs
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="brio-btn-secondary !py-1.5 !px-3 !text-xs inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
                              : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:text-[#111111]"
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
                    className="brio-btn-secondary !py-1.5 !px-3 !text-xs inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ── VIEW 2: ACCORDION FEED VIEW (With Pagination) ── */
          <div className="space-y-4">
            {paginatedRuns.map((run) => {
              const meta = RUN_META[run.run_type] ?? RUN_META.reactive;
              const Icon = meta.icon;
              const open = openId === run.id;
              const impactCount = impactCountOf(run);
              const runExposure = exposureOf(run);

              return (
                <div
                  key={run.id}
                  className={`brio-card overflow-hidden p-0 transition-shadow ${
                    open ? "shadow-[4px_4px_0_#111111]" : ""
                  }`}
                >
                  {/* Card Header Accordion Trigger */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setOpenId(open ? null : run.id)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 cursor-pointer select-none hover:bg-[#FBF6E6] transition-colors"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                        <Icon className="h-4 w-4" strokeWidth={2} />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full border-2 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                          <span className="font-mono text-[10px] text-[#4A4A4A]">
                            {ts(run.created_at)}
                          </span>
                          {run.result.fallback && (
                            <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#111111]">
                              Demo Fallback
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-[#111111] truncate max-w-xl">
                          {run.result.summary || run.input_regulation_text.slice(0, 100) || "Simulation Execution"}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 pt-2 sm:pt-0 border-t-2 sm:border-t-0 border-[#111111]">
                      <div className="text-left sm:text-right">
                        <div className="font-mono text-[11px] font-bold text-[#111111]">
                          {impactCount} {impactCount === 1 ? "Contract" : "Contracts"} Impacted
                        </div>
                        <div className="font-mono text-xs font-bold text-[#D9391E]">
                          {formatUSD(runExposure)} Exposure
                        </div>
                      </div>
                      <div className="h-9 w-9 rounded-full border-2 border-[#111111] bg-[#FFFFFF] grid place-items-center text-[#111111]">
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180 text-[#0B7A4B]" : "text-[#111111]"}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Expanded Detail Tray */}
                  {open && (
                    <div className="border-t-2 border-[#111111] p-4 sm:p-6 space-y-6 bg-[#FBF6E6]">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        {/* Left: Input Regulation & Quick Actions */}
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#4A4A4A] font-bold">
                              Input Regulatory Mandate
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <CopyButton text={run.input_regulation_text} label="Copy Text" />
                              <Link
                                to={meta.to}
                                className="brio-btn-green !py-1.5 !px-3 !text-xs inline-flex items-center gap-1.5"
                              >
                                Re-run Scenario <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                          <div className="rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] p-4 max-h-56 overflow-y-auto">
                            <p className="font-mono text-xs leading-relaxed text-[#111111] whitespace-pre-wrap">
                              {run.input_regulation_text || "(No regulation input recorded for this run)"}
                            </p>
                          </div>
                        </div>

                        {/* Right: Remediation Checklist */}
                        <div className="space-y-3">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-[#4A4A4A] font-bold block">
                            Strategic Remediation Steps
                          </span>
                          {(run.result.remediation ?? []).length > 0 ? (
                            <div className="space-y-2.5 rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] p-4">
                              {(run.result.remediation ?? []).map((step, idx) => (
                                <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-[#111111]">
                                  <span className="font-mono text-[11px] font-bold text-[#111111] bg-[#FFF08A] px-2 py-0.5 rounded-full border-2 border-[#111111] shrink-0">
                                    {String(idx + 1).padStart(2, "0")}
                                  </span>
                                  <span className="pt-0.5">{step}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-2xl border-2 border-dashed border-[#111111]/40 bg-[#FFFFFF] p-6 text-center text-xs text-[#4A4A4A]">
                              No specific procedural remediation steps generated for this run.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Flagged Contracts & Clause Amendments */}
                      {(run.result.impacts ?? []).length > 0 && (
                        <div className="space-y-3 pt-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#111111] font-bold flex items-center gap-2">
                              <ShieldAlert className="h-4 w-4 text-[#D9391E]" strokeWidth={2.2} />
                              Flagged Provisions & Proposed Amendments ({(run.result.impacts ?? []).length})
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(run.result.impacts ?? []).map((imp, idx) => {
                              const contract = contractsById.get(imp.contract_id);
                              return (
                                <div
                                  key={`${imp.contract_id}-${idx}`}
                                  className="rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] p-4 space-y-3"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      {contract ? (
                                        <Link
                                          to="/contracts/$contractId"
                                          params={{ contractId: contract.id }}
                                          className="text-xs font-bold text-[#111111] hover:text-[#0B7A4B] flex items-center gap-1.5 truncate group"
                                        >
                                          <span className="truncate">{contract.name}</span>
                                          <ExternalLink className="h-3 w-3 shrink-0 opacity-70 group-hover:opacity-100" />
                                        </Link>
                                      ) : (
                                        <span className="text-xs font-mono text-[#4A4A4A]">
                                          Contract ID: {imp.contract_id}
                                        </span>
                                      )}
                                      {contract && (
                                        <span className="font-mono text-[10px] text-[#4A4A4A] block mt-0.5">
                                          Portfolio Valuation: <strong className="text-[#111111]">{formatUSD(contract.value)}</strong>
                                        </span>
                                      )}
                                    </div>
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold border-2 ${
                                        SEV_BADGE[imp.severity] ?? SEV_BADGE.low
                                      }`}
                                    >
                                      {imp.severity}
                                    </span>
                                  </div>

                                  <div className="rounded-xl bg-[#FBF6E6] p-3 border-2 border-[#111111] space-y-1">
                                    <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#0B7A4B] block">
                                      ClauseGraph Recommended Fix:
                                    </span>
                                    <p className="text-xs leading-relaxed text-[#111111]">
                                      {imp.suggested_amendment}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Pagination Controls for Feed */}
            {visibleRuns.length > pageSize && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-4">
                <div className="text-xs font-mono text-[#4A4A4A]">
                  Page <strong className="text-[#111111]">{safeCurrentPage}</strong> of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="brio-btn-secondary !py-1.5 !px-4 !text-xs disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="brio-btn-secondary !py-1.5 !px-4 !text-xs disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── MODAL INSPECTION DRAWER (via React Portal) ── */}
        {selectedRunForModal && typeof document !== "undefined" && createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#111111]/60"
            onClick={() => setSelectedRunForModal(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-5 sm:p-8 shadow-[6px_6px_0_#111111] space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedRunForModal(null)}
                className="brio-btn-secondary !py-1.5 !px-3.5 !text-xs absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-1.5 cursor-pointer"
                aria-label="Close run inspection"
                title="Close (or press Esc)"
              >
                <span className="hidden sm:inline font-semibold">Close</span>
                <X className="h-4 w-4" />
              </button>

              {/* Modal Header */}
              <div className="border-b-2 border-[#111111] pb-5 pr-20">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`rounded-full border-2 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold ${RUN_META[selectedRunForModal.run_type]?.badgeClass || "bg-[#FBF6E6] text-[#111111] border-[#111111]"}`}>
                    {RUN_META[selectedRunForModal.run_type]?.label || selectedRunForModal.run_type}
                  </span>
                  <span className="font-mono text-xs text-[#4A4A4A]">
                    Logged: {ts(selectedRunForModal.created_at)}
                  </span>
                </div>
                <h2 className="mt-2.5 text-2xl sm:text-3xl font-display uppercase tracking-tight text-[#111111]">
                  {selectedRunForModal.result.summary || "Simulation Impact Report"}
                </h2>
                <div className="mt-1 font-mono text-xs text-[#4A4A4A]">
                  ID: {selectedRunForModal.id} &middot; <strong className="text-[#D9391E]">{formatUSD(exposureOf(selectedRunForModal))}</strong> total exposure
                </div>
              </div>

              {/* Modal Body */}
              <div className="space-y-6 text-xs">
                {/* Input Regulation Box */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#4A4A4A] font-bold">
                      Trigger Regulation
                    </span>
                    <CopyButton text={selectedRunForModal.input_regulation_text} label="Copy Mandate" />
                  </div>
                  <div className="rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] p-4 max-h-48 overflow-y-auto">
                    <p className="font-mono text-xs leading-relaxed text-[#111111] whitespace-pre-wrap">
                      {selectedRunForModal.input_regulation_text || "(Direct Trigger)"}
                    </p>
                  </div>
                </div>

                {/* Remediation Steps */}
                {(selectedRunForModal.result.remediation ?? []).length > 0 && (
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B7A4B] font-bold block mb-2">
                      Remediation Plan Protocol
                    </span>
                    <div className="space-y-2.5 rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] p-4">
                      {(selectedRunForModal.result.remediation ?? []).map((step, idx) => (
                        <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-[#111111]">
                          <span className="font-mono text-[11px] font-bold text-[#111111] bg-[#FFF08A] px-2 py-0.5 rounded-full border-2 border-[#111111] shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="pt-0.5">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Flagged Provisions */}
                {(selectedRunForModal.result.impacts ?? []).length > 0 && (
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#4A4A4A] font-bold block mb-2">
                      Impacted Contracts ({(selectedRunForModal.result.impacts ?? []).length})
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                      {(selectedRunForModal.result.impacts ?? []).map((imp, idx) => {
                        const contract = contractsById.get(imp.contract_id);
                        return (
                          <div key={idx} className="rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] p-3.5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#111111] truncate">{contract?.name || imp.contract_id}</span>
                              <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase font-bold border-2 shrink-0 ${SEV_BADGE[imp.severity]}`}>
                                {imp.severity}
                              </span>
                            </div>
                            <div className="rounded-xl bg-[#FFFFFF] p-2.5 border-2 border-[#111111]">
                              <p className="text-[11px] text-[#111111] leading-relaxed">{imp.suggested_amendment}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* ── Compliance-as-Code Terminal Console ── */}
        {artifacts.length > 0 && (
          <section className="space-y-5 pt-6 border-t-2 border-[#111111]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-3 py-1">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#111111]">
                    Compliance-As-Code &middot; Executable Audits
                  </span>
                </div>
                <h2 className="mt-2.5 text-2xl sm:text-3xl font-display uppercase tracking-tight text-[#111111]">
                  Automated Verification Scripts &amp; Runbooks
                </h2>
                <p className="mt-1 text-sm text-[#4A4A4A]">
                  Programmatic compliance checks and cloud remediation scripts generated for immediate engineering execution.
                </p>
              </div>

              {/* View Switcher & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A] pointer-events-none" />
                  <input
                    type="text"
                    value={artifactSearch}
                    onChange={(e) => setArtifactSearch(e.target.value)}
                    placeholder="Search stack, gap, script..."
                    className="brio-input w-full sm:w-60 !pl-10 !pr-8 !py-2 text-xs"
                  />
                  {artifactSearch && (
                    <button
                      type="button"
                      onClick={() => setArtifactSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A4A4A] hover:text-[#111111] font-bold text-sm cursor-pointer"
                      aria-label="Clear search"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="inline-flex items-center self-start sm:self-auto rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
                  <button
                    type="button"
                    onClick={() => setArtifactViewMode("table")}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-mono transition-colors cursor-pointer ${
                      artifactViewMode === "table"
                        ? "bg-[#0B7A4B] text-white font-bold"
                        : "text-[#111111] hover:bg-[#FFFFFF]"
                    }`}
                    title="Dense Table View"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                    Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setArtifactViewMode("grid")}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-mono transition-colors cursor-pointer ${
                      artifactViewMode === "grid"
                        ? "bg-[#0B7A4B] text-white font-bold"
                        : "text-[#111111] hover:bg-[#FFFFFF]"
                    }`}
                    title="Terminal Console View"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    Console
                  </button>
                </div>
              </div>
            </div>

            {/* Content Rendering: Table View OR Console Grid */}
            {artifactViewMode === "table" ? (
              <div className="brio-card overflow-hidden p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-[#111111] bg-[#FBF6E6] font-mono text-[10px] uppercase tracking-[0.14em] text-[#111111] font-bold">
                        <th className="px-4 sm:px-6 py-4">Cloud Target &amp; Stack</th>
                        <th className="px-4 py-4">Compliance Gap Detected</th>
                        <th className="px-4 py-4">Executable Artifacts</th>
                        <th className="px-4 py-4">Logged Time</th>
                        <th className="px-4 sm:px-6 py-4 text-right">Console Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#111111] text-xs bg-[#FFFFFF]">
                      {filteredArtifacts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-[#4A4A4A]">
                            <Terminal className="mx-auto h-8 w-8 text-[#4A4A4A] mb-2" />
                            <span className="font-bold block text-[#111111]">No Matching Artifacts</span>
                            <span className="text-[11px] block mt-1">Adjust search keywords to locate compliance scripts.</span>
                          </td>
                        </tr>
                      ) : (
                        paginatedArtifacts.map((art) => {
                          const stackUpper = (art.stack ?? "CLOUD").toUpperCase();
                          const stackColor = stackUpper.includes("AZURE")
                            ? "border-[#111111] bg-[#7EC8F5] text-[#111111]"
                            : stackUpper.includes("AWS")
                            ? "border-[#111111] bg-[#FFF08A] text-[#111111]"
                            : stackUpper.includes("GCP") || stackUpper.includes("GOOGLE")
                            ? "border-[#111111] bg-[#8FE3B8] text-[#111111]"
                            : "border-[#111111] bg-[#D9B8F5] text-[#111111]";

                          return (
                            <tr
                              key={art.id}
                              onClick={() => setSelectedArtifactForModal(art)}
                              className="group cursor-pointer transition-colors hover:bg-[#FBF6E6]"
                            >
                              {/* Cloud Target */}
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold tracking-wider border-2 uppercase ${stackColor}`}>
                                    {stackUpper}
                                  </span>
                                  <span className="font-mono text-[11px] text-[#4A4A4A]">
                                    ID: {art.id.slice(0, 8)}
                                  </span>
                                </div>
                              </td>

                              {/* Gap Summary */}
                              <td className="px-4 py-4 max-w-md">
                                <div className="font-semibold text-[#111111] group-hover:text-[#0B7A4B] transition-colors line-clamp-1">
                                  {art.gap || "General Infrastructure Compliance Check"}
                                </div>
                              </td>

                              {/* Files Included */}
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2 text-[11px] font-mono text-[#111111]">
                                  {art.audit_script?.code && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#8FE3B8] px-2.5 py-0.5 border-2 border-[#111111] font-bold">
                                      <FileCode className="h-3 w-3" />
                                      {art.audit_script.filename ?? "audit.py"}
                                    </span>
                                  )}
                                  {art.remediation?.code && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#7EC8F5] px-2.5 py-0.5 border-2 border-[#111111] font-bold">
                                      <Code className="h-3 w-3" />
                                      {art.remediation.filename ?? "fix.sh"}
                                    </span>
                                  )}
                                  {art.runbook && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF08A] px-2.5 py-0.5 border-2 border-[#111111] font-bold">
                                      <FileText className="h-3 w-3" />
                                      Runbook
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Time */}
                              <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                                {ts(art.created_at)}
                              </td>

                              {/* Action */}
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-right">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedArtifactForModal(art);
                                  }}
                                  className="brio-btn-secondary !py-1.5 !px-3.5 !text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  View Console
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Pagination */}
                {filteredArtifacts.length > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t-2 border-[#111111] bg-[#FBF6E6]">
                    <div className="text-xs font-mono text-[#4A4A4A]">
                      Showing{" "}
                      <span className="font-bold text-[#111111]">
                        {Math.min((safeArtifactPage - 1) * artifactPageSize + 1, filteredArtifacts.length)}
                      </span>{" "}
                      to{" "}
                      <span className="font-bold text-[#111111]">
                        {Math.min(safeArtifactPage * artifactPageSize, filteredArtifacts.length)}
                      </span>{" "}
                      of <span className="font-bold text-[#111111]">{filteredArtifacts.length}</span> compliance scripts
                    </div>

                    <div className="flex items-center gap-2 flex-wrap justify-center">
                      <button
                        type="button"
                        onClick={() => setArtifactPage((p) => Math.max(1, p - 1))}
                        disabled={safeArtifactPage === 1}
                        className="brio-btn-secondary !py-1.5 !px-3 !text-xs inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                      </button>

                      <div className="flex items-center gap-1 font-mono text-xs">
                        {Array.from({ length: totalArtifactPages }, (_, i) => i + 1).map((pg) => {
                          const isActive = pg === safeArtifactPage;
                          return (
                            <button
                              key={pg}
                              type="button"
                              onClick={() => setArtifactPage(pg)}
                              className={`h-8 w-8 rounded-full border-2 text-xs font-bold transition-colors cursor-pointer ${
                                isActive
                                  ? "border-[#111111] bg-[#0B7A4B] text-white"
                                  : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:text-[#111111]"
                              }`}
                            >
                              {pg}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setArtifactPage((p) => Math.min(totalArtifactPages, p + 1))}
                        disabled={safeArtifactPage === totalArtifactPages}
                        className="brio-btn-secondary !py-1.5 !px-3 !text-xs inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Console Grid View (With Pagination) */
              <div className="space-y-4">
                <div
                  className={
                    paginatedArtifacts.length === 1
                      ? "w-full"
                      : "grid grid-cols-1 lg:grid-cols-2 gap-5"
                  }
                >
                  {paginatedArtifacts.map((art) => (
                    <ArtifactConsoleCard
                      key={art.id}
                      art={art}
                      isSingle={paginatedArtifacts.length === 1}
                    />
                  ))}
                </div>

                {filteredArtifacts.length > artifactPageSize && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-4">
                    <div className="text-xs font-mono text-[#4A4A4A]">
                      Page <strong className="text-[#111111]">{safeArtifactPage}</strong> of {totalArtifactPages}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setArtifactPage((p) => Math.max(1, p - 1))}
                        disabled={safeArtifactPage === 1}
                        className="brio-btn-secondary !py-1.5 !px-4 !text-xs disabled:opacity-40 cursor-pointer"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() => setArtifactPage((p) => Math.min(totalArtifactPages, p + 1))}
                        disabled={safeArtifactPage === totalArtifactPages}
                        className="brio-btn-secondary !py-1.5 !px-4 !text-xs disabled:opacity-40 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Artifact Inspection Modal (via React Portal) ── */}
            {selectedArtifactForModal && typeof document !== "undefined" && createPortal(
              <div
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#111111]/60"
                onClick={() => setSelectedArtifactForModal(null)}
                role="dialog"
                aria-modal="true"
              >
                <div
                  className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-5 sm:p-8 shadow-[6px_6px_0_#111111] space-y-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedArtifactForModal(null)}
                    className="brio-btn-secondary !py-1.5 !px-3.5 !text-xs absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-1.5 cursor-pointer"
                    aria-label="Close artifact inspection"
                    title="Close (or press Esc)"
                  >
                    <span className="hidden sm:inline font-semibold">Close</span>
                    <X className="h-4 w-4" />
                  </button>

                  {/* Modal Header */}
                  <div className="border-b-2 border-[#111111] pb-5 pr-20">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold tracking-wider border-2 uppercase bg-[#7EC8F5] text-[#111111] border-[#111111]">
                        {(selectedArtifactForModal.stack ?? "CLOUD INFRASTRUCTURE").toUpperCase()}
                      </span>
                      <span className="font-mono text-xs text-[#4A4A4A]">
                        Logged: {ts(selectedArtifactForModal.created_at)}
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-2xl sm:text-3xl font-display uppercase tracking-tight text-[#111111]">
                      {selectedArtifactForModal.gap || "Automated Infrastructure Verification"}
                    </h2>
                    <div className="mt-1 font-mono text-xs text-[#4A4A4A]">
                      ID: {selectedArtifactForModal.id}
                    </div>
                  </div>

                  {/* Render Tabbed Console Card directly in Modal */}
                  <ArtifactConsoleCard
                    art={selectedArtifactForModal}
                    isSingle={true}
                  />
                </div>
              </div>,
              document.body
            )}
          </section>
        )}
      </div>
    </AppShell>
  );
}
