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
    badgeClass: "bg-[#C7E3DE] text-[#082738] border-[#DEDBD1]",
  },
  forecast: {
    label: "Predictive Forecast",
    icon: Radar,
    to: "/predictive",
    badgeClass: "bg-[#C4E0EB] text-[#082738] border-[#DEDBD1]",
  },
  what_if: {
    label: "What-If Sandbox",
    icon: FlaskConical,
    to: "/what-if",
    badgeClass: "bg-[#F4E5C3] text-[#082738] border-[#DEDBD1]",
  },
  supply_chain: {
    label: "Supply Chain Cascade",
    icon: Network,
    to: "/supply-chain",
    badgeClass: "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1]",
  },
};

const SEV_BADGE: Record<string, string> = {
  high: "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]",
  medium: "bg-[#F4E5C3] text-[#082738] border-[#DEDBD1]",
  low: "bg-[#C7E3DE] text-[#082738] border-[#DEDBD1]",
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
  return d.toISOString().replace("T", " ").slice(0, 16).concat(" UTC");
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
      className="coastal-pill-outline py-1.5 px-3 text-[11px] inline-flex items-center gap-1.5 font-mono cursor-pointer"
    >
      {copied ? <Check className="h-3 w-3 text-[#082738]" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : label}
    </button>
  );
}

function ArtifactConsoleCard({
  art,
  isSingle,
}: {
  art: import("@/data/queries").ComplianceArtifactRow;
  isSingle: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"audit" | "remediation" | "runbook">("audit");

  const stackUpper = (art.stack ?? "CLOUD INFRASTRUCTURE").toUpperCase();
  const stackColor = stackUpper.includes("AZURE")
    ? "border-[#DEDBD1] bg-[#C4E0EB] text-[#082738]"
    : stackUpper.includes("AWS")
      ? "border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]"
      : stackUpper.includes("GCP") || stackUpper.includes("GOOGLE")
        ? "border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]"
        : "border-[#DEDBD1] bg-[#EEEBE5] text-[#082738]";

  return (
    <div
      className={`coastal-card overflow-hidden p-0 ${isSingle ? "max-w-4xl mx-auto" : "w-full"}`}
    >
      {/* Console Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#DEDBD1] bg-[#EEEBE5]/60">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-medium border ${stackColor}`}
              >
                {stackUpper}
              </span>
              <span className="font-mono text-[11px] text-[#082738]/65">
                ID: {art.id.slice(0, 8)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="font-mono text-[11px] text-[#082738]/65 hidden sm:inline">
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
          <div className="rounded-[12px] border border-[#082738]/20 bg-[#F4E5C3] p-3.5 flex items-start gap-3">
            <ShieldAlert className="h-4 w-4 text-[#082738] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#082738] block">
                Compliance gap detected
              </span>
            </div>
          </div>
        )}

        {/* Tabbed Code & Protocol Viewer */}
        <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 overflow-hidden">
          {/* Subheader Tab Switcher */}
          <div className="flex flex-wrap items-center justify-between border-b border-[#DEDBD1] bg-[#FDF8EC] px-2 sm:px-3 gap-2">
            <div className="flex flex-wrap items-center gap-1 py-1.5">
              {art.audit_script?.code && (
                <button
                  type="button"
                  onClick={() => setActiveTab("audit")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-[12px] font-mono transition-colors border cursor-pointer ${
                    activeTab === "audit"
                      ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC] font-medium"
                      : "border-transparent text-[#082738]/70 hover:text-[#082738] hover:bg-[#EEEBE5]"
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
                  className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-[12px] font-mono transition-colors border cursor-pointer ${
                    activeTab === "remediation"
                      ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC] font-medium"
                      : "border-transparent text-[#082738]/70 hover:text-[#082738] hover:bg-[#EEEBE5]"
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
                  className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-[12px] font-mono transition-colors border cursor-pointer ${
                    activeTab === "runbook"
                      ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC] font-medium"
                      : "border-transparent text-[#082738]/70 hover:text-[#082738] hover:bg-[#EEEBE5]"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Runbook Protocol</span>
                </button>
              )}
            </div>
          </div>

          {/* Active Tab Content Area */}
          <div className="p-4">
            {activeTab === "audit" && (
              <pre className="font-mono text-[12px] text-[#082738] overflow-x-auto max-h-56 leading-relaxed">
                <code>{art.audit_script?.code || "# No audit script registered"}</code>
              </pre>
            )}

            {activeTab === "remediation" && (
              <pre className="font-mono text-[12px] text-[#082738] overflow-x-auto max-h-56 leading-relaxed">
                <code>{art.remediation?.code || "# No remediation script registered"}</code>
              </pre>
            )}

            {activeTab === "runbook" && (
              <div className="font-mono text-[12px] text-[#082738] overflow-y-auto max-h-56 whitespace-pre-wrap leading-relaxed">
                {art.runbook || "No runbook protocol attached"}
              </div>
            )}
          </div>
        </div>

        {/* Test Cases Pill Tags if available */}
        {(art.test_cases ?? []).length > 0 && (
          <div className="pt-1">
            <span className="text-[11px] font-medium text-[#082738]/70 block mb-1.5">
              Automated assertions ({(art.test_cases ?? []).length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(art.test_cases ?? []).map((tc, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#DEDBD1] bg-[#EEEBE5] px-2.5 py-0.5 font-mono text-[11px] text-[#082738]"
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
    import("@/data/queries").ComplianceArtifactRow | null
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
          i.contract_id.toLowerCase().includes(q) || (c?.name && c.name.toLowerCase().includes(q))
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
      <div className="w-full max-w-[1280px] mx-auto space-y-6 pb-16">
        {/* ── Top Header & Context Banner ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Every Run, On The Record
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/simulate"
              className="coastal-pill-btn inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium min-h-[44px]"
            >
              <Zap className="h-3.5 w-3.5" />
              Launch New Simulation
            </Link>
          </div>
        </div>

        {/* ── Executive KPI Ribbon ── */}
        {runs.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="coastal-card p-5">
              <span className="text-[12px] font-medium text-[#082738]/70">Total runs logged</span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="stat-number text-[28px] text-[#082738] tabular-nums">
                  {totals.runs.toLocaleString()}
                </span>
                <span className="text-[11px] font-mono font-medium text-[#082738] border border-[#DEDBD1] bg-[#C7E3DE] px-2.5 py-0.5 rounded-full">
                  100% Verified
                </span>
              </div>
            </div>

            <div className="coastal-card p-5">
              <span className="text-[12px] font-medium text-[#082738]/70">
                Unique contracts flagged
              </span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="stat-number text-[28px] text-[#082738] tabular-nums">
                  {totals.flagged.toLocaleString()}
                </span>
                <span className="text-[11px] font-mono font-medium text-[#082738] border border-[#DEDBD1] bg-[#C4E0EB] px-2.5 py-0.5 rounded-full">
                  Portfolio Scope
                </span>
              </div>
            </div>

            <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-5">
              <span className="text-[12px] font-medium text-[#082738]/80">
                Total exposure surfaced
              </span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="stat-number text-[28px] text-[#082738] tabular-nums">
                  {formatUSD(totals.exposure)}
                </span>
                <span className="text-[11px] font-mono font-medium text-[#082738] border border-[#DEDBD1] bg-[#FDF8EC] px-2.5 py-0.5 rounded-full">
                  At Risk
                </span>
              </div>
            </div>

            <div className="coastal-card p-5">
              <span className="text-[12px] font-medium text-[#082738]/70">
                High-severity provisions
              </span>
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="stat-number text-[28px] text-[#082738] tabular-nums">
                  {totals.highRiskCount}
                </span>
                <span className="on-navy text-[11px] font-mono font-medium text-[#FDF8EC] bg-[#082738] px-2.5 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── Toolbar: Search & Type Pills & View Mode Switcher ── */}
        <div className="coastal-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5]">
            {FILTERS.map((f) => {
              const count =
                f.id === "all" ? runs.length : runs.filter((r) => r.run_type === f.id).length;
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "on-navy bg-[#082738] text-[#FDF8EC]"
                      : "text-[#082738] hover:bg-[#FDF8EC]"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/55" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search regulation, contract, keyword..."
                className="coastal-input w-full pl-10 pr-3 text-[13px]"
              />
            </div>

            {/* View Mode Switcher */}
            <div className="inline-flex items-center self-start sm:self-auto gap-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#FDF8EC]"
                }`}
                title="Table View (Proportional & Dense)"
              >
                <TableIcon className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("feed")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                  viewMode === "feed"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#FDF8EC]"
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
          <div className="coastal-card p-8 sm:p-12 text-center max-w-lg mx-auto">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]">
              <ListChecks className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h2 className="mt-5 font-editorial text-[24px] tracking-tight text-[#082738]">
              No simulation runs yet
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#082738]/70">
              Run your first regulatory stress test or sandbox experiment and its complete forensic
              trace will appear here.
            </p>
            <Link
              to="/simulate"
              className="coastal-pill-btn mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium"
            >
              <Zap className="h-3.5 w-3.5" />
              Launch First Simulation
            </Link>
          </div>
        ) : viewMode === "table" ? (
          /* ── VIEW 1: PROPORTIONAL DENSE TABLE (Default) ── */
          <div className="coastal-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                    <th className="px-4 sm:px-6 py-3.5">Execution Summary &amp; Trigger</th>
                    <th className="px-4 py-3.5">Pipeline Mode</th>
                    <th className="px-4 py-3.5">Contracts Impacted</th>
                    <th className="px-4 py-3.5">Exposure at Risk</th>
                    <th className="px-4 py-3.5">Logged Time</th>
                    <th className="px-4 sm:px-6 py-3.5 text-right">Audit Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEDBD1] text-[13px] bg-[#FDF8EC]">
                  {visibleRuns.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                        <ListChecks className="mx-auto h-8 w-8 text-[#082738]/55 mb-2" />
                        <span className="font-editorial text-[18px] block text-[#082738]">
                          No matching runs found
                        </span>
                        <span className="text-[12px] block mt-1">
                          Adjust search keywords or filter pills.
                        </span>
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
                          className="group cursor-pointer transition-colors hover:bg-[#F4E5C3]/25"
                        >
                          {/* Summary */}
                          <td className="px-4 sm:px-6 py-4 max-w-md">
                            <div className="font-medium text-[#082738] line-clamp-1">
                              {run.result.summary ||
                                run.input_regulation_text.slice(0, 90) ||
                                "Simulation Execution"}
                            </div>
                          </td>

                          {/* Mode Badge */}
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border font-medium ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </td>

                          {/* Impacted Contracts */}
                          <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]">
                            <span className="flex items-center gap-1.5">
                              <Layers className="h-3.5 w-3.5 text-[#082738]/70" />
                              {impactCount} {impactCount === 1 ? "instrument" : "instruments"}
                            </span>
                          </td>

                          {/* Exposure */}
                          <td className="px-4 py-4 whitespace-nowrap font-mono text-[13px] font-semibold text-[#082738] tabular-nums">
                            {formatUSD(runExposure)}
                          </td>

                          {/* Time */}
                          <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/65">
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
                              className="coastal-pill-outline py-1.5 px-3.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer"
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
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Showing{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min((safeCurrentPage - 1) * pageSize + 1, visibleRuns.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min(safeCurrentPage * pageSize, visibleRuns.length)}
                  </span>{" "}
                  audit logs
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="coastal-pill-outline py-1.5 px-3 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
                    className="coastal-pill-outline py-1.5 px-3 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
                <div key={run.id} className="coastal-card overflow-hidden p-0 transition-colors">
                  {/* Card Header Accordion Trigger */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setOpenId(open ? null : run.id)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 cursor-pointer select-none hover:bg-[#F4E5C3]/20 transition-colors"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#082738]/65">
                            {ts(run.created_at)}
                          </span>
                          {run.result.fallback && (
                            <span className="rounded-full border border-[#DEDBD1] bg-[#EEEBE5] px-2 py-0.5 font-mono text-[11px] text-[#082738]">
                              Demo Fallback
                            </span>
                          )}
                        </div>
                        <h3 className="text-[14px] font-semibold text-[#082738] truncate max-w-xl">
                          {run.result.summary ||
                            run.input_regulation_text.slice(0, 100) ||
                            "Simulation Execution"}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#DEDBD1]">
                      <div className="text-left sm:text-right">
                        <div className="font-mono text-[12px] font-semibold text-[#082738]">
                          {impactCount} {impactCount === 1 ? "Contract" : "Contracts"} Impacted
                        </div>
                        <div className="font-mono text-[12px] text-[#082738]/75">
                          {formatUSD(runExposure)} Exposure
                        </div>
                      </div>
                      <div className="h-9 w-9 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] grid place-items-center text-[#082738]">
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Expanded Detail Tray */}
                  {open && (
                    <div className="border-t border-[#DEDBD1] p-4 sm:p-6 space-y-6 bg-[#EEEBE5]/40">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        {/* Left: Input Regulation & Quick Actions */}
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[12px] text-[#082738]/70 font-semibold">
                              Input regulatory mandate
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <CopyButton text={run.input_regulation_text} label="Copy Text" />
                              <Link
                                to={meta.to}
                                className="coastal-pill-btn py-1.5 px-3 text-[12px] font-medium inline-flex items-center gap-1.5"
                              >
                                Re-run Scenario <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] p-4 max-h-56 overflow-y-auto">
                            <p className="font-mono text-[12px] leading-relaxed text-[#082738] whitespace-pre-wrap">
                              {run.input_regulation_text ||
                                "(No regulation input recorded for this run)"}
                            </p>
                          </div>
                        </div>

                        {/* Right: Remediation Checklist */}
                        <div className="space-y-3">
                          <span className="text-[12px] text-[#082738]/70 font-semibold block">
                            Strategic remediation steps
                          </span>
                          {(run.result.remediation ?? []).length > 0 ? (
                            <div className="space-y-2.5 rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] p-4">
                              {(run.result.remediation ?? []).map((step, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-3 text-[13px] leading-relaxed text-[#082738]"
                                >
                                  <span className="font-mono text-[11px] font-semibold text-[#082738] bg-[#F4E5C3] px-2 py-0.5 rounded-full border border-[#DEDBD1] shrink-0">
                                    {String(idx + 1).padStart(2, "0")}
                                  </span>
                                  <span className="pt-0.5">{step}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-[12px] border border-dashed border-[#DEDBD1] bg-[#FDF8EC] p-6 text-center text-[13px] text-[#082738]/65">
                              No specific procedural remediation steps generated for this run.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Flagged Contracts & Clause Amendments */}
                      {(run.result.impacts ?? []).length > 0 && (
                        <div className="space-y-3 pt-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[13px] text-[#082738] font-semibold flex items-center gap-2">
                              <ShieldAlert className="h-4 w-4 text-[#082738]" strokeWidth={1.75} />
                              Flagged provisions &amp; proposed amendments (
                              {(run.result.impacts ?? []).length})
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(run.result.impacts ?? []).map((imp, idx) => {
                              const contract = contractsById.get(imp.contract_id);
                              return (
                                <div
                                  key={`${imp.contract_id}-${idx}`}
                                  className="rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] p-4 space-y-3"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      {contract ? (
                                        <Link
                                          to="/contracts/$contractId"
                                          params={{ contractId: contract.id }}
                                          className="text-[13px] font-semibold text-[#082738] hover:underline flex items-center gap-1.5 truncate group"
                                        >
                                          <span className="truncate">{contract.name}</span>
                                          <ExternalLink className="h-3 w-3 shrink-0 opacity-70 group-hover:opacity-100" />
                                        </Link>
                                      ) : (
                                        <span className="text-[12px] font-mono text-[#082738]/65">
                                          Contract ID: {imp.contract_id}
                                        </span>
                                      )}
                                      {contract && (
                                        <span className="font-mono text-[11px] text-[#082738]/65 block mt-0.5">
                                          Portfolio valuation:{" "}
                                          <strong className="text-[#082738]">
                                            {formatUSD(contract.value)}
                                          </strong>
                                        </span>
                                      )}
                                    </div>
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] capitalize font-medium border ${
                                        SEV_BADGE[imp.severity] ?? SEV_BADGE.low
                                      }`}
                                    >
                                      {imp.severity}
                                    </span>
                                  </div>

                                  <div className="rounded-[10px] bg-[#EEEBE5]/60 p-3 border border-[#DEDBD1] space-y-1">
                                    <span className="text-[11px] font-semibold text-[#082738] block">
                                      ClauseGraph recommended fix
                                    </span>
                                    <p className="text-[12px] leading-relaxed text-[#082738]/85">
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
              <div className="coastal-card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Page <strong className="text-[#082738]">{safeCurrentPage}</strong> of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="coastal-pill-outline py-1.5 px-4 text-[12px] font-medium min-h-[38px] disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="coastal-pill-outline py-1.5 px-4 text-[12px] font-medium min-h-[38px] disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── MODAL INSPECTION DRAWER (via React Portal) ── */}
        {selectedRunForModal &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#082738]/55"
              onClick={() => setSelectedRunForModal(null)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#DEDBD1] bg-[#FDF8EC] p-5 sm:p-8 space-y-6"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedRunForModal(null)}
                  className="coastal-pill-outline py-1.5 px-3.5 text-[12px] font-medium min-h-[38px] absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-1.5 cursor-pointer"
                  aria-label="Close run inspection"
                  title="Close (or press Esc)"
                >
                  <span className="hidden sm:inline">Close</span>
                  <X className="h-4 w-4" />
                </button>

                {/* Modal Header */}
                <div className="border-b border-[#DEDBD1] pb-5 pr-20">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${RUN_META[selectedRunForModal.run_type]?.badgeClass || "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1]"}`}
                    >
                      {RUN_META[selectedRunForModal.run_type]?.label ||
                        selectedRunForModal.run_type}
                    </span>
                    <span className="font-mono text-[12px] text-[#082738]/65">
                      Logged: {ts(selectedRunForModal.created_at)}
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-editorial text-[24px] sm:text-[28px] leading-[1.15] tracking-tight text-[#082738]">
                    {selectedRunForModal.result.summary || "Simulation Impact Report"}
                  </h2>
                  <div className="mt-1 font-mono text-[12px] text-[#082738]/70">
                    ID: {selectedRunForModal.id} &middot;{" "}
                    <strong className="text-[#082738]">
                      {formatUSD(exposureOf(selectedRunForModal))}
                    </strong>{" "}
                    total exposure
                  </div>
                </div>

                {/* Modal Body */}
                <div className="space-y-6 text-[13px]">
                  {/* Input Regulation Box */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[12px] text-[#082738]/70 font-semibold">
                        Trigger regulation
                      </span>
                      <CopyButton
                        text={selectedRunForModal.input_regulation_text}
                        label="Copy Mandate"
                      />
                    </div>
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 max-h-48 overflow-y-auto">
                      <p className="font-mono text-[12px] leading-relaxed text-[#082738] whitespace-pre-wrap">
                        {selectedRunForModal.input_regulation_text || "(Direct Trigger)"}
                      </p>
                    </div>
                  </div>

                  {/* Remediation Steps */}
                  {(selectedRunForModal.result.remediation ?? []).length > 0 && (
                    <div>
                      <span className="text-[12px] text-[#082738] font-semibold block mb-2">
                        Remediation plan protocol
                      </span>
                      <div className="space-y-2.5 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-4">
                        {(selectedRunForModal.result.remediation ?? []).map((step, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-3 text-[13px] leading-relaxed text-[#082738]"
                          >
                            <span className="font-mono text-[11px] font-semibold text-[#082738] bg-[#F4E5C3] px-2 py-0.5 rounded-full border border-[#DEDBD1] shrink-0">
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
                      <span className="text-[12px] text-[#082738]/70 font-semibold block mb-2">
                        Impacted contracts ({(selectedRunForModal.result.impacts ?? []).length})
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                        {(selectedRunForModal.result.impacts ?? []).map((imp, idx) => {
                          const contract = contractsById.get(imp.contract_id);
                          return (
                            <div
                              key={idx}
                              className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-3.5 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[#082738] truncate">
                                  {contract?.name || imp.contract_id}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] capitalize font-medium border shrink-0 ${SEV_BADGE[imp.severity]}`}
                                >
                                  {imp.severity}
                                </span>
                              </div>
                              <div className="rounded-[8px] bg-[#FDF8EC] p-2.5 border border-[#DEDBD1]">
                                <p className="text-[12px] text-[#082738]/85 leading-relaxed">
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
              </div>
            </div>,
            document.body,
          )}

        {/* ── Compliance-as-Code Terminal Console ── */}
        {artifacts.length > 0 && (
          <section className="space-y-5 pt-6 border-t border-[#DEDBD1]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-editorial text-[26px] sm:text-[30px] leading-[1.15] tracking-tight text-[#082738]">
                  Automated verification scripts &amp; runbooks
                </h2>
              </div>

              {/* View Switcher & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/55 pointer-events-none" />
                  <input
                    type="text"
                    value={artifactSearch}
                    onChange={(e) => setArtifactSearch(e.target.value)}
                    placeholder="Search stack, gap, script..."
                    className="coastal-input w-full sm:w-60 pl-10 pr-8 text-[13px]"
                  />
                  {artifactSearch && (
                    <button
                      type="button"
                      onClick={() => setArtifactSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#082738]/60 hover:text-[#082738] font-bold text-sm cursor-pointer"
                      aria-label="Clear search"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="inline-flex items-center self-start sm:self-auto rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1">
                  <button
                    type="button"
                    onClick={() => setArtifactViewMode("table")}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                      artifactViewMode === "table"
                        ? "on-navy bg-[#082738] text-[#FDF8EC]"
                        : "text-[#082738] hover:bg-[#FDF8EC]"
                    }`}
                    title="Dense Table View"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                    Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setArtifactViewMode("grid")}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                      artifactViewMode === "grid"
                        ? "on-navy bg-[#082738] text-[#FDF8EC]"
                        : "text-[#082738] hover:bg-[#FDF8EC]"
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
              <div className="coastal-card overflow-hidden p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                        <th className="px-4 sm:px-6 py-3.5">Cloud Target &amp; Stack</th>
                        <th className="px-4 py-3.5">Compliance Gap Detected</th>
                        <th className="px-4 py-3.5">Executable Artifacts</th>
                        <th className="px-4 py-3.5">Logged Time</th>
                        <th className="px-4 sm:px-6 py-3.5 text-right">Console Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEDBD1] text-[13px] bg-[#FDF8EC]">
                      {filteredArtifacts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-[#082738]/65">
                            <Terminal className="mx-auto h-8 w-8 text-[#082738]/55 mb-2" />
                            <span className="font-editorial text-[18px] block text-[#082738]">
                              No matching artifacts
                            </span>
                            <span className="text-[12px] block mt-1">
                              Adjust search keywords to locate compliance scripts.
                            </span>
                          </td>
                        </tr>
                      ) : (
                        paginatedArtifacts.map((art) => {
                          const stackUpper = (art.stack ?? "CLOUD").toUpperCase();
                          const stackColor = stackUpper.includes("AZURE")
                            ? "border-[#DEDBD1] bg-[#C4E0EB] text-[#082738]"
                            : stackUpper.includes("AWS")
                              ? "border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]"
                              : stackUpper.includes("GCP") || stackUpper.includes("GOOGLE")
                                ? "border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]"
                                : "border-[#DEDBD1] bg-[#EEEBE5] text-[#082738]";

                          return (
                            <tr
                              key={art.id}
                              onClick={() => setSelectedArtifactForModal(art)}
                              className="group cursor-pointer transition-colors hover:bg-[#F4E5C3]/25"
                            >
                              {/* Cloud Target */}
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-medium border ${stackColor}`}
                                  >
                                    {stackUpper}
                                  </span>
                                </div>
                              </td>

                              {/* Gap Summary */}
                              <td className="px-4 py-4 max-w-md">
                                <div className="font-medium text-[#082738] line-clamp-1">
                                  {art.gap || "General Infrastructure Compliance Check"}
                                </div>
                              </td>

                              {/* Files Included */}
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2 text-[11px] font-mono text-[#082738]">
                                  {art.audit_script?.code && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C7E3DE] px-2.5 py-0.5 border border-[#DEDBD1] font-medium">
                                      <FileCode className="h-3 w-3" />
                                      {art.audit_script.filename ?? "audit.py"}
                                    </span>
                                  )}
                                  {art.remediation?.code && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C4E0EB] px-2.5 py-0.5 border border-[#DEDBD1] font-medium">
                                      <Code className="h-3 w-3" />
                                      {art.remediation.filename ?? "fix.sh"}
                                    </span>
                                  )}
                                  {art.runbook && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F4E5C3] px-2.5 py-0.5 border border-[#DEDBD1] font-medium">
                                      <FileText className="h-3 w-3" />
                                      Runbook
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Time */}
                              <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/65">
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
                                  className="coastal-pill-outline py-1.5 px-3.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer"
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
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
                    <div className="text-[12px] font-mono text-[#082738]/70">
                      Showing{" "}
                      <span className="font-semibold text-[#082738]">
                        {Math.min(
                          (safeArtifactPage - 1) * artifactPageSize + 1,
                          filteredArtifacts.length,
                        )}
                      </span>{" "}
                      to{" "}
                      <span className="font-semibold text-[#082738]">
                        {Math.min(safeArtifactPage * artifactPageSize, filteredArtifacts.length)}
                      </span>{" "}
                      compliance scripts
                    </div>

                    <div className="flex items-center gap-2 flex-wrap justify-center">
                      <button
                        type="button"
                        onClick={() => setArtifactPage((p) => Math.max(1, p - 1))}
                        disabled={safeArtifactPage === 1}
                        className="coastal-pill-outline py-1.5 px-3 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                      </button>

                      <div className="flex items-center gap-1 font-mono text-[12px]">
                        {Array.from({ length: totalArtifactPages }, (_, i) => i + 1).map((pg) => {
                          const isActive = pg === safeArtifactPage;
                          return (
                            <button
                              key={pg}
                              type="button"
                              onClick={() => setArtifactPage(pg)}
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
                        onClick={() => setArtifactPage((p) => Math.min(totalArtifactPages, p + 1))}
                        disabled={safeArtifactPage === totalArtifactPages}
                        className="coastal-pill-outline py-1.5 px-3 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
                  <div className="coastal-card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="text-[12px] font-mono text-[#082738]/70">
                      Page <strong className="text-[#082738]">{safeArtifactPage}</strong> of{" "}
                      {totalArtifactPages}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setArtifactPage((p) => Math.max(1, p - 1))}
                        disabled={safeArtifactPage === 1}
                        className="coastal-pill-outline py-1.5 px-4 text-[12px] font-medium min-h-[38px] disabled:opacity-40 cursor-pointer"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() => setArtifactPage((p) => Math.min(totalArtifactPages, p + 1))}
                        disabled={safeArtifactPage === totalArtifactPages}
                        className="coastal-pill-outline py-1.5 px-4 text-[12px] font-medium min-h-[38px] disabled:opacity-40 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Artifact Inspection Modal (via React Portal) ── */}
            {selectedArtifactForModal &&
              typeof document !== "undefined" &&
              createPortal(
                <div
                  className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#082738]/55"
                  onClick={() => setSelectedArtifactForModal(null)}
                  role="dialog"
                  aria-modal="true"
                >
                  <div
                    className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#DEDBD1] bg-[#FDF8EC] p-5 sm:p-8 space-y-6"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedArtifactForModal(null)}
                      className="coastal-pill-outline py-1.5 px-3.5 text-[12px] font-medium min-h-[38px] absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-1.5 cursor-pointer"
                      aria-label="Close artifact inspection"
                      title="Close (or press Esc)"
                    >
                      <span className="hidden sm:inline">Close</span>
                      <X className="h-4 w-4" />
                    </button>

                    {/* Modal Header */}
                    <div className="border-b border-[#DEDBD1] pb-5 pr-20">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-medium border bg-[#C4E0EB] text-[#082738] border-[#DEDBD1]">
                          {(selectedArtifactForModal.stack ?? "CLOUD INFRASTRUCTURE").toUpperCase()}
                        </span>
                        <span className="font-mono text-[12px] text-[#082738]/65">
                          Logged: {ts(selectedArtifactForModal.created_at)}
                        </span>
                      </div>
                      <h2 className="mt-2.5 font-editorial text-[24px] sm:text-[28px] leading-[1.15] tracking-tight text-[#082738]">
                        {selectedArtifactForModal.gap || "Automated Infrastructure Verification"}
                      </h2>
                      <div className="mt-1 font-mono text-[12px] text-[#082738]/70">
                        ID: {selectedArtifactForModal.id}
                      </div>
                    </div>

                    {/* Render Tabbed Console Card directly in Modal */}
                    <ArtifactConsoleCard art={selectedArtifactForModal} isSingle={true} />
                  </div>
                </div>,
                document.body,
              )}
          </section>
        )}
      </div>
    </AppShell>
  );
}
