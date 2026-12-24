import { useMemo, useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  Zap,
  AlertTriangle,
  Loader2,
  LayoutList,
  LayoutGrid,
  ShieldAlert,
  Layers,
  DollarSign,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Network,
  Waves,
  Building2,
  Globe2,
  FlaskConical,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { GraphMedallion } from "@/components/clausegraph/GraphMedallion";
import { SupplyChainGraph } from "@/components/clausegraph/SupplyChainGraph";
import { ComplianceCodePanel } from "@/components/clausegraph/ComplianceCodePanel";
import { contractsQuery, regulationsQuery, simulationRunsQuery, formatUSD } from "@/data/queries";
import { simulateImpact } from "@/lib/simulate.functions";
import type { ClauseEvidence, ImpactEntry, Severity, SimulationResult } from "@/lib/simulate-types";
import {
  getSupplyChain,
  simulateSupplyChainImpact,
  type CascadeHit,
  type CascadeResult,
  type ChainNode,
} from "@/lib/supply-chain.functions";
import { ActionPlanPanel } from "@/components/clausegraph/ActionPlanPanel";
import { StaleCitationVerificationPanel } from "@/components/clausegraph/StaleCitationVerificationPanel";
import { handlePlanLimitError } from "@/components/PlanLimitDialog";
import { RouteError } from "@/components/clausegraph/RouteError";

const chainQuery = queryOptions({
  queryKey: ["supply-chain"],
  queryFn: () => getSupplyChain(),
});

interface SimulateSearch {
  text?: string;
  regId?: string;
  agency?: string;
  tab?: "portfolio" | "supply-chain" | "what-if";
}

export const Route = createFileRoute("/_authenticated/simulate")({
  validateSearch: (search: Record<string, unknown>): SimulateSearch => ({
    text: typeof search.text === "string" ? search.text : undefined,
    regId: typeof search.regId === "string" ? search.regId : undefined,
    agency: typeof search.agency === "string" ? search.agency : undefined,
    tab:
      search.tab === "supply-chain"
        ? "supply-chain"
        : search.tab === "what-if"
          ? "what-if"
          : "portfolio",
  }),
  head: () => ({
    meta: [
      { title: "Impact & Propagation Simulator — ClauseGraph" },
      {
        name: "description",
        content:
          "Cross-reference proposed draft legislation against your direct contracts and upstream supply chain dependencies.",
      },
      { property: "og:title", content: "Impact & Propagation Simulator — ClauseGraph" },
      {
        property: "og:description",
        content:
          "Cross-reference proposed draft legislation against your direct contracts and upstream supply chain dependencies.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(contractsQuery),
      context.queryClient.ensureQueryData(regulationsQuery),
      context.queryClient.ensureQueryData(chainQuery),
    ]),
  component: SimulatePage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Simulator unavailable" error={error} reset={reset} />
  ),
});

const SEV_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
const SEV_LABEL: Record<Severity, string> = { high: "High", medium: "Medium", low: "Low" };
const SEV_DOT: Record<Severity, string> = {
  high: "bg-white",
  medium: "bg-[#082738]",
  low: "bg-[#082738]/60",
};
const SEV_BADGE: Record<Severity, string> = {
  high: "bg-[#C0392B] text-white border-[#C0392B]",
  medium: "text-[#082738] border-[#DEDBD1] bg-[#F4E5C3]",
  low: "text-[#082738] border-[#DEDBD1] bg-[#C7E3DE]",
};

interface PresetScenario {
  id: string;
  title: string;
  sector: string;
  tag: string;
  text: string;
  scope: "portfolio" | "supply-chain" | "what-if";
}

const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: "basel-iv",
    title: "Basel IV Capital Accord",
    sector: "Banking & Derivatives",
    tag: "Prudential Risk",
    scope: "portfolio",
    text: `Effective January 1, all covered financial institutions must maintain a minimum common equity tier 1 capital ratio of 11.5% and apply revised risk-weight schedules to unsecured credit facilities and long-dated derivatives exposures. Counterparties must be notified within 30 days of any material change to internal risk models.`,
  },
  {
    id: "eu-ai-act",
    title: "EU AI Act High-Risk Mandate",
    sector: "AI & Technology Governance",
    tag: "High-Risk AI",
    scope: "portfolio",
    text: `All algorithmic systems deployed for credit scoring, employment qualification, or systemic risk assessment must maintain human-in-the-loop audit logs, continuous bias mitigation protocols, and real-time incident reporting to national supervisory authorities within 72 hours of material deviation.`,
  },
  {
    id: "synthetic-ai-tightening",
    title: "Aggressive AI Act Tightening",
    sector: "AI Governance & Data Subject",
    tag: "What-If Lab",
    scope: "what-if",
    text: `All AI-assisted financial decisioning is reclassified as high-risk. Providers must publish real-time model performance drift metrics and obtain explicit renewed consent from every affected data subject within 90 days of any material model retraining.`,
  },
  {
    id: "cross-border-escrow",
    title: "Cross-Border Data Escrow",
    sector: "Data Sovereignty & Privacy",
    tag: "What-If Lab",
    scope: "what-if",
    text: `All personal data of EU residents processed outside the EU must be held in a bonded escrow with EU-resident cryptographic keys. Extraterritorial requests trigger mandatory 30-day notification to the data subject before any disclosure.`,
  },
  {
    id: "instant-payment-reversibility",
    title: "Instant Payment Reversibility",
    sector: "Payment Fintech & Settlement",
    tag: "What-If Lab",
    scope: "what-if",
    text: `Any consumer-initiated payment above €500 becomes reversible for 72 hours without cause. Merchants must maintain a segregated liquidity reserve equal to 5% of the trailing 30-day gross volume to cover reversal exposure.`,
  },
  {
    id: "eu-datacenter",
    title: "EU Data Center Energy Directive",
    sector: "Data Hosting & Colocation",
    tag: "Tier-3 Upstream",
    scope: "supply-chain",
    text: `Directive 2026/xx on Energy Efficiency for Data Centres: All colocation and hosting facilities operating within the EU with an installed IT power capacity exceeding 100 kW must maintain a rolling 12-month Power Usage Effectiveness (PUE) below 1.3 and source at least 60% of consumed electricity from renewable sources by January 1. Facilities in breach lose their operating permit and any downstream service contracts relying on them are deemed frustrated at law.`,
  },
  {
    id: "dora-cloud",
    title: "DORA Critical Cloud Resilience",
    sector: "Cloud & Multi-Tenant Infra",
    tag: "Tier-2 Multi-Hop",
    scope: "supply-chain",
    text: `Digital Operational Resilience Act (DORA) Technical Standard 2026/04: All financial institutions must mandate that cloud infrastructure providers (IaaS/PaaS) demonstrate automated multi-region replication with zero data loss (RPO = 0) and tested failover times under 60 minutes. Failure to provide quarterly audit certificates obligates immediate migration within 90 days.`,
  },
];

/** The exact contract lines behind a finding, quoted from the stored document. */
function ClauseEvidenceList({ clauses }: { clauses?: ClauseEvidence[] }) {
  if (!clauses?.length) return null;
  return (
    <ul className="mb-3 space-y-2">
      {clauses.map((c, index) => (
        <li key={c.clause_id}>
          <blockquote className="border-l-[3px] border-[#C0392B] bg-[#F4E5C3]/60 px-3 py-2 text-[13px] leading-relaxed text-[#082738]">
            {c.text}
          </blockquote>
          {c.reason && c.reason !== clauses[index + 1]?.reason && (
            <p className="mt-1 text-[12px] font-medium text-[#082738]">Why: {c.reason}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function SimulatePage() {
  const { data: contracts } = useSuspenseQuery(contractsQuery);
  const { data: regulations } = useSuspenseQuery(regulationsQuery);
  const { data: chain } = useSuspenseQuery(chainQuery);

  const search = Route.useSearch();
  const runSimulate = useServerFn(simulateImpact);
  const runSupplyChain = useServerFn(simulateSupplyChainImpact);

  const navigate = Route.useNavigate();

  // Active Scope Tab: 'portfolio' (Direct) vs 'supply-chain' (Upstream Cascade) vs 'what-if' (Sandbox)
  const [activeTab, setActiveTab] = useState<"portfolio" | "supply-chain" | "what-if">(
    search.tab === "supply-chain"
      ? "supply-chain"
      : search.tab === "what-if"
        ? "what-if"
        : "portfolio",
  );

  const [text, setText] = useState("");
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  // Direct Portfolio Simulation State
  const [portStatus, setPortStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [portResult, setPortResult] = useState<SimulationResult | null>(null);
  const [portError, setPortError] = useState<string | null>(null);
  /** When a stored result is on screen, the time it was made. */
  const [portSavedAt, setPortSavedAt] = useState<string | null>(null);
  const { data: savedRuns } = useQuery(simulationRunsQuery);
  const lastSavedRun = savedRuns?.find(
    (run) => run.run_type !== "supply_chain" && !run.result.fallback && run.result.impacts?.length,
  );
  const [portViewMode, setPortViewMode] = useState<"table" | "cards">("table");
  const [severityFilter, setSeverityFilter] = useState<"all" | Severity>("all");

  // Supply Chain Cascade Simulation State
  const [chainStatus, setChainStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [chainResult, setChainResult] = useState<CascadeResult | null>(null);
  const [chainError, setChainError] = useState<string | null>(null);
  const [chainViewMode, setChainViewMode] = useState<"table" | "cards">("table");
  const [selectedChainNode, setSelectedChainNode] = useState<ChainNode | null>(null);
  const [hopFilter, setHopFilter] = useState<"all" | number>("all");

  // Handler to switch tabs and keep URL in perfect sync
  function handleTabChange(tab: "portfolio" | "supply-chain" | "what-if") {
    setActiveTab(tab);
    navigate({
      search: (prev) => ({ ...prev, tab }),
      replace: true,
    });
  }

  // Sync initial URL search text only once or if URL search.text explicitly changes
  useEffect(() => {
    if (search.text && !text) {
      setText(search.text);
    }
  }, [search.text]);

  // Sync search.tab ONLY when search.tab explicitly changes in URL navigation
  useEffect(() => {
    if (search.tab && search.tab !== activeTab) {
      setActiveTab(search.tab);
    }
  }, [search.tab]);

  const contractsById = useMemo(() => {
    const m = new Map<string, (typeof contracts)[number]>();
    contracts.forEach((c) => {
      m.set(c.id, c);
      m.set(c.id.toLowerCase(), c);
    });
    return m;
  }, [contracts]);

  const resolveContract = useMemo(() => {
    return (contractId: string) =>
      contractsById.get(contractId) ?? contractsById.get(contractId.toLowerCase());
  }, [contractsById]);

  // Direct Portfolio Computations with robust ID mapping
  const impactMap = useMemo(() => {
    const m = new Map<string, Severity>();
    portResult?.impacts.forEach((i) => {
      const resolved = resolveContract(i.contract_id);
      if (resolved?.id) {
        m.set(resolved.id, i.severity);
      } else {
        m.set(i.contract_id, i.severity);
      }
    });
    return m;
  }, [portResult, resolveContract]);

  const totalExposure = useMemo(() => {
    if (!portResult) return 0;
    return portResult.impacts.reduce(
      (sum, i) => sum + (resolveContract(i.contract_id)?.value ?? 0),
      0,
    );
  }, [portResult, resolveContract]);

  const portfolioTotalValue = useMemo(() => {
    return contracts.reduce((sum, c) => sum + c.value, 0);
  }, [contracts]);

  const exposurePercentage = useMemo(() => {
    if (!portfolioTotalValue || !totalExposure) return 0;
    return Math.min(100, (totalExposure / portfolioTotalValue) * 100);
  }, [totalExposure, portfolioTotalValue]);

  const sortedImpacts: ImpactEntry[] = useMemo(() => {
    if (!portResult) return [];
    return [...portResult.impacts].sort((a, b) => {
      const s = SEV_ORDER[a.severity] - SEV_ORDER[b.severity];
      if (s !== 0) return s;
      const av = resolveContract(a.contract_id)?.value ?? 0;
      const bv = resolveContract(b.contract_id)?.value ?? 0;
      return bv - av;
    });
  }, [portResult, resolveContract]);

  const filteredImpacts = useMemo(() => {
    if (severityFilter === "all") return sortedImpacts;
    return sortedImpacts.filter((i) => i.severity === severityFilter);
  }, [sortedImpacts, severityFilter]);

  const highSeverityCount = useMemo(() => {
    return sortedImpacts.filter((i) => i.severity === "high").length;
  }, [sortedImpacts]);

  const mediumSeverityCount = useMemo(() => {
    return sortedImpacts.filter((i) => i.severity === "medium").length;
  }, [sortedImpacts]);

  const lowSeverityCount = useMemo(() => {
    return sortedImpacts.filter((i) => i.severity === "low").length;
  }, [sortedImpacts]);

  // Supply Chain Computations
  const nodesById = useMemo(() => new Map(chain.nodes.map((n) => [n.id, n])), [chain.nodes]);
  const chainHitMap = useMemo(() => {
    const m = new Map<string, CascadeHit>();
    chainResult?.hits.forEach((h) => m.set(h.node_id, h));
    return m;
  }, [chainResult]);

  const orderedHits = useMemo(
    () => (chainResult ? [...chainResult.hits].sort((a, b) => a.hop - b.hop) : []),
    [chainResult],
  );

  const filteredHits = useMemo(() => {
    if (hopFilter === "all") return orderedHits;
    return orderedHits.filter((h) => h.hop === hopFilter);
  }, [orderedHits, hopFilter]);

  const highSeverityHitsCount = useMemo(() => {
    return orderedHits.filter((h) => h.severity === "high").length;
  }, [orderedHits]);

  const tierCount = useMemo(() => {
    const tiers = new Set(chain.nodes.map((n) => n.tier));
    return tiers.size;
  }, [chain.nodes]);

  // Handler for scenario selection (respects user's active tab without forcing unexpected tab switches)
  function handleSelectPreset(preset: PresetScenario) {
    setText(preset.text);
    setActiveScenarioId(preset.id);
  }

  function handleOpenSavedRun() {
    if (!lastSavedRun) return;
    setText(lastSavedRun.input_regulation_text);
    setActiveScenarioId(null);
    setPortError(null);
    setPortResult(lastSavedRun.result);
    setPortSavedAt(lastSavedRun.created_at);
    setPortStatus("done");
  }

  // Execute Direct Portfolio Simulation
  async function handleSimulatePortfolio(textInput?: string) {
    const targetText = (textInput || text).trim();
    if (!targetText || portStatus === "loading") return;
    setPortStatus("loading");
    setPortError(null);
    setPortResult(null);
    setPortSavedAt(null);
    const startedAt = Date.now();
    try {
      const res = await runSimulate({ data: { regulationText: targetText } });
      const elapsed = Date.now() - startedAt;
      if (elapsed < 1200) await new Promise((r) => setTimeout(r, 1200 - elapsed));
      setPortResult(res);
      setPortStatus("done");
    } catch (err) {
      if (handlePlanLimitError(err, "simulations")) {
        setPortStatus("idle");
        return;
      }
      setPortError(err instanceof Error ? err.message : "Simulation failed");
      setPortStatus("error");
    }
  }

  // Execute Upstream Supply Chain Cascade Simulation
  async function handleSimulateSupplyChain(textInput?: string) {
    const targetText = (textInput || text).trim();
    if (!targetText || chainStatus === "loading") return;
    setChainStatus("loading");
    setChainError(null);
    setChainResult(null);
    setSelectedChainNode(null);
    const startedAt = Date.now();
    try {
      const res = await runSupplyChain({ data: { regulationText: targetText } });
      const elapsed = Date.now() - startedAt;
      if (elapsed < 1200) await new Promise((r) => setTimeout(r, 1200 - elapsed));
      setChainResult(res);
      setChainStatus("done");
    } catch (err) {
      if (handlePlanLimitError(err)) {
        setChainStatus("idle");
        return;
      }
      setChainError(err instanceof Error ? err.message : "Cascade simulation failed");
      setChainStatus("error");
    }
  }

  // Run according to active tab
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (activeTab === "portfolio") {
      await handleSimulatePortfolio();
    } else if (activeTab === "what-if") {
      const targetText = text.trim();
      if (!targetText || portStatus === "loading") return;
      setPortStatus("loading");
      setPortError(null);
      setPortResult(null);
      const startedAt = Date.now();
      try {
        const res = await runSimulate({
          data: { regulationText: targetText, runType: "what_if" },
        });
        const elapsed = Date.now() - startedAt;
        if (elapsed < 1200) await new Promise((r) => setTimeout(r, 1200 - elapsed));
        setPortResult(res);
        setPortStatus("done");
      } catch (err) {
        if (handlePlanLimitError(err, "simulations")) {
          setPortStatus("idle");
          return;
        }
        setPortError(err instanceof Error ? err.message : "Sandbox simulation failed");
        setPortStatus("error");
      }
    } else {
      await handleSimulateSupplyChain();
    }
  }

  function handleReset() {
    setText("");
    setActiveScenarioId(null);
    if (activeTab === "portfolio" || activeTab === "what-if") {
      setPortResult(null);
      setPortStatus("idle");
      setPortError(null);
    } else {
      setChainResult(null);
      setSelectedChainNode(null);
      setChainStatus("idle");
      setChainError(null);
    }
  }

  const currentLoading =
    activeTab === "portfolio" || activeTab === "what-if"
      ? portStatus === "loading"
      : chainStatus === "loading";
  const currentError =
    activeTab === "portfolio" || activeTab === "what-if" ? portError : chainError;

  return (
    <AppShell>
      <div className="w-full max-w-[1400px] mx-auto space-y-6 sm:space-y-8 pb-12">
        {/* Top Header & Context Banner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Simulate Regulatory Propagation
            </h1>
          </div>

          {/* Quick Metrics Ribbon based on active scope */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full lg:w-auto">
            {activeTab === "portfolio" ? (
              <>
                <div className="flex items-center rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] px-4 py-2.5">
                  <span className="font-mono text-[13px] font-medium text-[#082738]">
                    {contracts.length} Agreements ({formatUSD(portfolioTotalValue)})
                  </span>
                </div>
                <div className="flex items-center rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] px-4 py-2.5">
                  <span className="font-mono text-[13px] font-medium text-[#082738]">
                    {regulations.length} Indexed
                  </span>
                </div>
              </>
            ) : activeTab === "supply-chain" ? (
              <>
                <div className="flex items-center rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] px-4 py-2.5">
                  <span className="font-mono text-[13px] font-medium text-[#082738]">
                    {tierCount} Upstream Tiers
                  </span>
                </div>
                <div className="flex items-center rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] px-4 py-2.5">
                  <span className="font-mono text-[13px] font-medium text-[#082738]">
                    {chain.nodes.length} Nodes ({chain.edges.length} SLA Edges)
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] px-4 py-2.5">
                  <span className="font-mono text-[13px] font-medium text-[#082738]">
                    Isolated Run Mode
                  </span>
                </div>
                <div className="flex items-center rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] px-4 py-2.5">
                  <span className="font-mono text-[13px] font-medium text-[#082738]">
                    {contracts.length} Active Instruments
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Engine Scope Switcher (Segmented Tab Bar) */}
        <div className="coastal-card p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Direct Portfolio Tab Button */}
            <button
              type="button"
              onClick={() => handleTabChange("portfolio")}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 min-h-[44px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "portfolio"
                  ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                  : "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1] hover:bg-[#F4E5C3]/50"
              }`}
            >
              <span>Direct Portfolio</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                {contracts.length}
              </span>
            </button>

            {/* Upstream Supply Chain Tab Button */}
            <button
              type="button"
              onClick={() => handleTabChange("supply-chain")}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 min-h-[44px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "supply-chain"
                  ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                  : "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1] hover:bg-[#F4E5C3]/50"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Supply Chain Cascade</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                {chain.nodes.length} nodes
              </span>
            </button>

            {/* What-If Sandbox Tab Button */}
            <button
              type="button"
              onClick={() => handleTabChange("what-if")}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 min-h-[44px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "what-if"
                  ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                  : "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1] hover:bg-[#F4E5C3]/50"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>What-If Sandbox</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                Isolated
              </span>
            </button>
          </div>
        </div>

        {/* Preset Stress Test Scenarios Bar */}
        <div className="coastal-card p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
            <span className="text-[13px] font-semibold text-[#082738]">
              Pre-configured stress test scenarios
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PRESET_SCENARIOS.map((p) => {
              const isSelected = activeScenarioId === p.id;
              const isRecommendedForCurrentTab = p.scope === activeTab;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  disabled={currentLoading}
                  data-copilot-context={JSON.stringify({
                    type: "simulation_run",
                    id: p.id,
                    title: p.title,
                    content: `Preset Stress Test Scenario '${p.title}' [${p.tag}]. Sector: ${p.sector}, Scope: ${p.scope}. Prompt draft: ${p.text.slice(0, 160)}...`,
                    metadata: { tag: p.tag, sector: p.sector, scope: p.scope },
                  })}
                  className={`group relative text-left rounded-[12px] border p-3.5 min-h-[44px] transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#C7E3DE] border-[#082738]"
                      : isRecommendedForCurrentTab
                        ? "bg-[#F4E5C3]/75 border-[#DEDBD1] hover:border-[#082738]/40"
                        : "bg-[#EEEBE5]/60 border-[#DEDBD1] hover:bg-[#FDF8EC] hover:border-[#082738]/35"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-mono text-[11px] font-medium text-[#082738]/70 truncate">
                      {p.tag}
                    </span>
                    {isSelected ? (
                      <CheckCircle2 className="h-4 w-4 text-[#082738] shrink-0" />
                    ) : null}
                  </div>
                  <h4 className="font-editorial text-[15px] text-[#082738] truncate">{p.title}</h4>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top 2 Cards: Left = Regulation Input, Right = Dynamic Assessment */}
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Top Left (6 cols): Shared Input Card */}
          <div className="lg:col-span-6 flex flex-col min-w-0">
            <form
              onSubmit={onSubmit}
              className="coastal-card flex flex-col justify-between h-full p-5 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                      {activeTab === "portfolio" ? (
                        <Zap className="h-4 w-4" />
                      ) : activeTab === "supply-chain" ? (
                        <Network className="h-4 w-4" />
                      ) : (
                        <FlaskConical className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-editorial text-[20px] leading-[1.2] tracking-tight text-[#082738]">
                        {activeTab === "portfolio"
                          ? "Proposed regulatory mandate"
                          : activeTab === "supply-chain"
                            ? "Upstream disruption directive"
                            : "Adversarial synthetic rule"}
                      </h2>
                    </div>
                  </div>

                  {text && (
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={currentLoading}
                      className="coastal-pill-outline py-1.5 px-3 text-[12px] min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>

                {/* Textarea Area */}
                <div className="relative mt-5">
                  <textarea
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      setActiveScenarioId(null);
                    }}
                    placeholder={
                      activeTab === "portfolio"
                        ? "Paste statutory amendment or regulatory draft here (e.g. 'Effective January 1, covered institutions must maintain minimum Tier-1 capital of 11.5%…')"
                        : activeTab === "supply-chain"
                          ? "Paste supply chain due diligence directive or data center rule (e.g. 'All colocation hosting facilities must maintain PUE below 1.3…')"
                          : "Formulate or paste any hypothetical rule (e.g. 'All AI-assisted financial decisioning is reclassified as high-risk, triggering mandatory 90-day re-consenting…')"
                    }
                    rows={8}
                    disabled={currentLoading}
                    className="coastal-input w-full resize-none rounded-[12px] p-4 text-[14px] leading-relaxed text-[#082738] placeholder:text-[#082738]/45 font-sans"
                  />
                  {text && (
                    <span className="absolute bottom-3 right-3 font-mono text-[11px] select-none px-2.5 py-0.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                      {text.length} chars &middot; ~{Math.ceil(text.split(/\s+/).length)} words
                    </span>
                  )}
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-5 pt-4 border-t border-[#DEDBD1]">
                <div className="flex items-center justify-end gap-4">
                  <button
                    type="submit"
                    disabled={!text.trim() || currentLoading}
                    className="coastal-pill-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13px] font-medium min-h-[44px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {currentLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                        <span>Propagating Blast Radius&hellip;</span>
                      </>
                    ) : (
                      <>
                        {activeTab === "portfolio" ? (
                          <Zap className="h-4 w-4" />
                        ) : activeTab === "supply-chain" ? (
                          <Waves className="h-4 w-4" />
                        ) : (
                          <FlaskConical className="h-4 w-4" />
                        )}
                        <span>
                          {activeTab === "portfolio"
                            ? "Simulate Portfolio Impact"
                            : activeTab === "supply-chain"
                              ? "Simulate Supply Chain Cascade"
                              : "Run What-If Sandbox"}
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {currentError && (
                  <div className="mt-4 flex items-center gap-2.5 rounded-[10px] border border-[#082738]/25 bg-[#F4E5C3] px-4 py-3 text-[13px] font-medium text-[#082738]">
                    <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <span>{currentError}</span>
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Top Right (6 cols): Result or Idle based on activeTab */}
          <div className="lg:col-span-6 flex flex-col min-w-0">
            {activeTab === "portfolio" || activeTab === "what-if" ? (
              portResult ? (
                /* Direct Portfolio / What-If Sandbox Result */
                <aside
                  data-copilot-context={JSON.stringify({
                    type: "simulation_run",
                    id: "active-simulation-result",
                    title:
                      activeTab === "what-if"
                        ? "What-If Shockwave Assessment"
                        : "Direct Portfolio Blast Assessment",
                    content: `Direct Capital Exposure: ${formatUSD(totalExposure)} (${exposurePercentage.toFixed(1)}% of portfolio). Impacted Contracts: ${sortedImpacts.length} (${highSeverityCount} High, ${mediumSeverityCount} Medium). Executive Diagnosis: ${portResult.summary || "Evaluation completed."}`,
                    metadata: {
                      totalExposure,
                      exposurePercentage,
                      highSeverityCount,
                      mediumSeverityCount,
                      impactsCount: sortedImpacts.length,
                    },
                  })}
                  className="coastal-card flex flex-col h-full p-5 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD1] pb-3.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#082738]" />
                      <p className="text-[12px] font-semibold text-[#082738]">
                        {activeTab === "what-if"
                          ? "What-if shockwave assessment"
                          : "Portfolio blast assessment"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeTab === "what-if" && (
                        <span className="font-mono text-[11px] font-medium text-[#082738] border border-[#DEDBD1] rounded-full px-2.5 py-0.5 bg-[#F4E5C3]">
                          Isolated Sandbox
                        </span>
                      )}
                      {portResult.fallback && (
                        <span className="font-mono text-[11px] font-medium text-[#082738] border border-[#DEDBD1] rounded-full px-2.5 py-0.5 bg-[#EEEBE5]">
                          Evaluation Seed
                        </span>
                      )}
                      <span className="font-mono text-[11px] font-medium text-[#082738] border border-[#DEDBD1] rounded-full px-2.5 py-0.5 bg-[#C7E3DE]">
                        AI-generated analysis
                      </span>
                      {portSavedAt && (
                        <span className="font-mono text-[11px] font-medium text-[#082738] border border-[#DEDBD1] rounded-full px-2.5 py-0.5 bg-[#EEEBE5]">
                          Saved {new Date(portSavedAt).toLocaleDateString("en-US")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-5">
                    <div className="sm:col-span-2">
                      <p className="text-[11px] font-medium text-[#082738]/75">
                        Direct capital exposure
                      </p>
                      <p className="mt-1 stat-number text-[30px] sm:text-[34px] leading-tight text-[#082738] tabular-nums">
                        {formatUSD(totalExposure)}
                      </p>
                      <p className="text-[12px] text-[#082738]/80 mt-1">
                        Represents{" "}
                        <span className="font-semibold font-mono">
                          {exposurePercentage.toFixed(1)}%
                        </span>{" "}
                        of active portfolio value
                      </p>
                    </div>
                    <div className="flex flex-col justify-center sm:items-end border-t sm:border-t-0 sm:border-l border-[#082738]/20 pt-3 sm:pt-0 sm:pl-4">
                      <span className="stat-number text-[24px] text-[#082738] tabular-nums">
                        {sortedImpacts.length}
                      </span>
                      <span className="text-[12px] font-medium text-[#082738]">
                        Impacted Contracts
                      </span>
                      <div className="flex items-center gap-1.5 mt-1 font-mono text-[11px] text-[#082738]/80">
                        <span>{highSeverityCount} High</span>
                        <span>&middot;</span>
                        <span>{mediumSeverityCount} Med</span>
                      </div>
                    </div>
                  </div>

                  {portResult.summary && (
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[11px] font-semibold text-[#082738]">
                          Executive diagnosis
                        </p>
                        <span className="text-[11px] font-mono text-[#082738]/60">
                          Clause checks
                        </span>
                      </div>
                      <p className="text-[13px] leading-relaxed text-[#082738]/85 line-clamp-3">
                        {portResult.summary}
                      </p>
                      {portResult.backup_model && (
                        <p className="mt-2 rounded-lg bg-[#F4E5C3] px-3 py-2 text-[12px] font-medium text-[#082738]">
                          The main model was busy, so a smaller one ({portResult.backup_model}) did
                          this check and may have missed something. Run it again in a minute.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[12px] font-medium text-[#082738]/70">
                        Ranked exposure ({sortedImpacts.length})
                      </p>
                      <a
                        href="#portfolio-table"
                        className="text-[12px] font-medium text-[#082738] hover:underline"
                      >
                        View breakdown &darr;
                      </a>
                    </div>

                    <ul className="flex flex-col gap-2 max-h-[190px] overflow-y-auto pr-1">
                      {sortedImpacts.slice(0, 4).map((i) => {
                        const c = resolveContract(i.contract_id);
                        if (!c) return null;
                        return (
                          <li
                            key={i.contract_id}
                            className="rounded-[10px] border border-[#DEDBD1] bg-[#FDF8EC] p-2.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[12px]">
                              <span className="font-mono font-medium text-[#082738] truncate">
                                {formatUSD(c.value)}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border shrink-0 ${SEV_BADGE[i.severity]}`}
                              >
                                {SEV_LABEL[i.severity]}
                              </span>
                            </div>
                            <p className="text-[13px] font-medium text-[#082738] truncate mt-0.5">
                              {c.name}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </aside>
              ) : activeTab === "what-if" ? (
                /* What-If Idle State */
                <div className="flex flex-col items-center justify-center h-full rounded-[12px] border border-dashed border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-10 text-center min-h-[360px]">
                  <div className="grid h-12 w-12 place-items-center rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738] mb-4">
                    <FlaskConical className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-editorial text-[22px] tracking-tight text-[#082738]">
                    What-If sandbox lab ready
                  </h3>
                  <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#082738]/70">
                    Select a synthetic scenario above or formulate your own rule on the left. Runs
                    in an isolated sandbox with zero filings impact.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(PRESET_SCENARIOS[2])}
                    className="coastal-pill-outline mt-5 px-4 py-2 text-[13px] font-medium min-h-[44px] cursor-pointer"
                  >
                    <span>Load AI Act Tightening Scenario &rarr;</span>
                  </button>
                </div>
              ) : (
                /* Portfolio Idle State */
                <div className="flex flex-col items-center justify-center h-full rounded-[12px] border border-dashed border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-10 text-center min-h-[360px]">
                  <div className="grid h-12 w-12 place-items-center rounded-full border border-[#DEDBD1] bg-[#C7E3DE] text-[#082738] mb-4">
                    <Zap className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-editorial text-[22px] tracking-tight text-[#082738]">
                    Direct portfolio engine ready
                  </h3>
                  <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#082738]/70">
                    Click a preset scenario above or paste statutory text to compute direct
                    contractual blast radius.
                  </p>
                  {lastSavedRun && (
                    <button
                      type="button"
                      onClick={handleOpenSavedRun}
                      className="coastal-pill-btn mt-5 px-4 py-2 text-[13px] font-medium min-h-[44px] cursor-pointer"
                    >
                      Open the last saved result
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(PRESET_SCENARIOS[0])}
                    className="coastal-pill-outline mt-5 px-4 py-2 text-[13px] font-medium min-h-[44px] cursor-pointer"
                  >
                    <span>Load Basel IV Scenario &rarr;</span>
                  </button>
                </div>
              )
            ) : /* Supply Chain Result or Idle */
            chainResult ? (
              <aside className="coastal-card flex flex-col h-full p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD1] pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#082738]" />
                    <p className="text-[12px] font-semibold text-[#082738]">
                      Upstream cascade blast
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-medium text-[#082738] border border-[#DEDBD1] rounded-full px-2.5 py-0.5 bg-[#C7E3DE]">
                    AI-generated analysis
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-5">
                  <div className="sm:col-span-2">
                    <p className="text-[11px] font-medium text-[#082738]/75">
                      Indirect exposure at risk
                    </p>
                    <p className="mt-1 stat-number text-[30px] sm:text-[34px] leading-tight text-[#082738] tabular-nums">
                      {formatUSD(chainResult.total_indirect_exposure)}
                    </p>
                    <p className="text-[12px] text-[#082738]/80 mt-1">
                      Propagating backward across upstream SLAs
                    </p>
                  </div>
                  <div className="flex flex-col justify-center sm:items-end border-t sm:border-t-0 sm:border-l border-[#082738]/20 pt-3 sm:pt-0 sm:pl-4">
                    <span className="stat-number text-[24px] text-[#082738] tabular-nums">
                      {orderedHits.length}
                    </span>
                    <span className="text-[12px] font-medium text-[#082738]">Impacted Nodes</span>
                    <div className="flex items-center gap-1.5 mt-1 font-mono text-[11px] text-[#082738]/80">
                      <span>{highSeverityHitsCount} High Risk</span>
                    </div>
                  </div>
                </div>

                {chainResult.summary && (
                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[11px] font-semibold text-[#082738]">Cascade diagnostic</p>
                      <span className="text-[11px] font-mono text-[#082738]/60">
                        Hop Propagation
                      </span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-[#082738]/85 line-clamp-3">
                      {chainResult.summary}
                    </p>
                  </div>
                )}

                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[12px] font-medium text-[#082738]/70">
                      Cascade trace ({orderedHits.length})
                    </p>
                    <a
                      href="#cascade-table"
                      className="text-[12px] font-medium text-[#082738] hover:underline"
                    >
                      View full breakdown &darr;
                    </a>
                  </div>

                  <ul className="flex flex-col gap-2 max-h-[190px] overflow-y-auto pr-1">
                    {orderedHits.slice(0, 4).map((h) => {
                      const n = nodesById.get(h.node_id);
                      if (!n) return null;
                      return (
                        <li
                          key={h.node_id}
                          className="rounded-[10px] border border-[#DEDBD1] bg-[#FDF8EC] p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-mono text-[#082738]/75 font-medium">
                              Hop {h.hop} &middot; Tier {n.tier}
                            </span>
                            <span className="font-mono text-[#082738] capitalize font-semibold">
                              {h.severity}
                            </span>
                          </div>
                          <p className="text-[13px] font-medium text-[#082738] truncate mt-0.5">
                            {n.name}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </aside>
            ) : (
              /* Supply Chain Idle State */
              <div className="flex flex-col items-center justify-center h-full rounded-[12px] border border-dashed border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-10 text-center min-h-[360px]">
                <div className="grid h-12 w-12 place-items-center rounded-full border border-[#DEDBD1] bg-[#C4E0EB] text-[#082738] mb-4">
                  <Network className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="font-editorial text-[22px] tracking-tight text-[#082738]">
                  Supply chain cascade engine ready
                </h3>
                <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#082738]/70">
                  Select an upstream supplier scenario above to trace recursive SLA breaches.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectPreset(PRESET_SCENARIOS[5])}
                  className="coastal-pill-outline mt-5 px-4 py-2 text-[13px] font-medium min-h-[44px] cursor-pointer"
                >
                  <span>Run EU Data Center Test &rarr;</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 1: DIRECT PORTFOLIO & WHAT-IF SANDBOX VIEW */}
        {(activeTab === "portfolio" || activeTab === "what-if") && (
          <>
            {/* Detailed Direct Contracts Breakdown (Table ⟷ Cards) */}
            {portResult && sortedImpacts.length > 0 && (
              <div id="portfolio-table" className="space-y-4 pt-6 border-t border-[#DEDBD1]">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-[24px] tracking-tight text-[#082738] flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-[#082738]" />
                      Direct contract blast breakdown ({filteredImpacts.length})
                    </h3>
                    <p className="text-[13px] text-[#082738]/70 mt-0.5">
                      Agreements directly impacted by the simulated regulation, ordered by severity
                      and capital exposure.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Severity Filters */}
                    <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1">
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("all")}
                        className={`rounded-full px-3 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          severityFilter === "all"
                            ? "on-navy bg-[#082738] text-[#FDF8EC]"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        All ({sortedImpacts.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("high")}
                        className={`rounded-full px-3 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          severityFilter === "high"
                            ? "on-navy bg-[#082738] text-[#FDF8EC]"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        High ({highSeverityCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("medium")}
                        className={`rounded-full px-3 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          severityFilter === "medium"
                            ? "bg-[#F4E5C3] text-[#082738] border border-[#082738]/25"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        Med ({mediumSeverityCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("low")}
                        className={`rounded-full px-3 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          severityFilter === "low"
                            ? "bg-[#C7E3DE] text-[#082738] border border-[#082738]/25"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        Low ({lowSeverityCount})
                      </button>
                    </div>

                    {/* View Switcher */}
                    <div className="inline-flex items-center rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1">
                      <button
                        type="button"
                        onClick={() => setPortViewMode("table")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          portViewMode === "table"
                            ? "on-navy bg-[#082738] text-[#FDF8EC]"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        <LayoutList className="h-3.5 w-3.5" />
                        <span>Table</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPortViewMode("cards")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          portViewMode === "cards"
                            ? "on-navy bg-[#082738] text-[#FDF8EC]"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>Cards</span>
                      </button>
                    </div>
                  </div>
                </div>

                {portViewMode === "table" ? (
                  <div className="coastal-card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                            <th className="py-3.5 px-4">Contract</th>
                            <th className="py-3.5 px-4">Severity</th>
                            <th className="py-3.5 px-4 text-right">Exposure Value</th>
                            <th className="py-3.5 px-4">Clause at risk &amp; suggested fix</th>
                            <th className="py-3.5 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DEDBD1] bg-[#FDF8EC]">
                          {filteredImpacts.map((i) => {
                            const c = resolveContract(i.contract_id);
                            if (!c) return null;
                            return (
                              <tr
                                key={i.contract_id}
                                className="group hover:bg-[#F4E5C3]/25 transition-colors"
                              >
                                <td className="py-3.5 px-4 align-top min-w-[190px]">
                                  <Link
                                    to="/contracts/$contractId"
                                    params={{ contractId: c.id }}
                                    className="font-medium text-[#082738] hover:underline"
                                  >
                                    {c.counterparty || c.name}
                                  </Link>
                                  <div className="mt-0.5 font-mono text-[11px] text-[#082738]/60">
                                    {c.name}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 align-top whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${SEV_BADGE[i.severity]}`}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${SEV_DOT[i.severity]}`}
                                    />
                                    {SEV_LABEL[i.severity]}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 align-top text-right font-mono font-semibold text-[#082738] whitespace-nowrap tabular-nums">
                                  {formatUSD(c.value)}
                                </td>
                                <td className="py-3.5 px-4 min-w-[420px] text-[#082738]/75 leading-relaxed">
                                  <ClauseEvidenceList clauses={i.clauses} />
                                  {i.suggested_amendment}
                                </td>
                                <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                                  <Link
                                    to="/contracts/$contractId"
                                    params={{ contractId: c.id }}
                                    className="coastal-pill-outline py-1.5 px-3 text-[12px] font-medium inline-flex items-center gap-1"
                                  >
                                    <span>Inspect</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredImpacts.map((i) => {
                      const c = resolveContract(i.contract_id);
                      if (!c) return null;
                      return (
                        <div
                          key={i.contract_id}
                          className="coastal-card flex flex-col justify-between p-5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <Link
                                to="/contracts/$contractId"
                                params={{ contractId: c.id }}
                                className="font-mono text-[12px] font-medium text-[#082738] hover:underline inline-flex items-center gap-1"
                              >
                                {c.id}
                              </Link>
                              <span
                                className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${SEV_BADGE[i.severity]}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${SEV_DOT[i.severity]}`}
                                />
                                {SEV_LABEL[i.severity]}
                              </span>
                            </div>
                            <h4 className="font-editorial text-[17px] text-[#082738]">{c.name}</h4>
                            <div className="mt-1 flex items-center justify-between font-mono text-[12px]">
                              <span className="text-[#082738]/65">Commercial</span>
                              <span className="font-semibold text-[#082738]">
                                {formatUSD(c.value)}
                              </span>
                            </div>
                            <div className="mt-3 rounded-[10px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-3 text-[13px] text-[#082738]/85">
                              <ClauseEvidenceList clauses={i.clauses} />
                              {i.suggested_amendment}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Interactive Portfolio Topology Medallion */}
            <div className="coastal-card flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden">
              {/* Cockpit Status Header */}
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DEDBD1] pb-4 mb-4">
                <h2 className="font-editorial text-[20px] text-[#082738]">
                  Simulated blast topology
                </h2>

                {/* Dynamic State Indicator */}
                {(portStatus === "loading" || impactMap.size > 0) && (
                  <div className="flex items-center gap-2 shrink-0">
                    {portStatus === "loading" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD1] bg-[#F4E5C3] px-3 py-1 font-mono text-[11px] font-medium text-[#082738]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Scanning topology...
                      </span>
                    ) : (
                      <span className="on-navy inline-flex items-center gap-1.5 rounded-full bg-[#082738] px-3 py-1 font-mono text-[11px] font-medium text-[#FDF8EC]">
                        <span className="h-2 w-2 rounded-full bg-[#F4E5C3]" />
                        {impactMap.size} contracts in blast radius
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Informational Guidance Chips */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 py-2.5 px-3.5 rounded-[10px] border border-[#DEDBD1] bg-[#EEEBE5]/60 text-[12px] font-mono text-[#082738] mb-4">
                <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                  <span>
                    Inner Ring: <strong>{contracts.length} Contracts</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#BDE1F5] border border-[#082738]/30" />
                    Outer Ring: <strong>{regulations.length} Regulations</strong>
                  </span>
                </div>

                {impactMap.size > 0 && (
                  <div className="text-[12px] font-medium text-[#082738]">
                    {impactMap.size} agreements require amendment
                  </div>
                )}
              </div>

              <div className="relative flex items-center justify-center w-full py-2 overflow-x-hidden sm:overflow-visible">
                <GraphMedallion
                  contracts={contracts}
                  regulations={regulations}
                  impacts={impactMap.size > 0 ? impactMap : undefined}
                  pulsing={portStatus === "loading"}
                  hideHeader={true}
                  sizeClassName="max-w-[520px]"
                />
              </div>
            </div>

            {/* Stale Citation Detection & Legal Verification Panel */}
            {portStatus === "done" && portResult?.citation_verification && (
              <StaleCitationVerificationPanel verification={portResult.citation_verification} />
            )}

            {/* Action Plan Panel (shown on completed run) */}
            {portStatus === "done" && portResult && (
              <div className="pt-4 border-t border-[#DEDBD1]">
                <ActionPlanPanel
                  regulationText={text}
                  summary={portResult.summary}
                  variant={activeTab === "what-if" ? "forecast" : undefined}
                  impacts={sortedImpacts.map((i) => {
                    const c = resolveContract(i.contract_id);
                    return {
                      contract_id: c?.id ?? i.contract_id,
                      contract_name: c?.name ?? i.contract_id,
                      severity: i.severity,
                      suggested_amendment: i.suggested_amendment,
                    };
                  })}
                />
              </div>
            )}
          </>
        )}

        {/* SECTION 2: UPSTREAM SUPPLY CHAIN VIEW */}
        {activeTab === "supply-chain" && (
          <>
            {/* Detailed Vendor Cascade Breakdown Table ⟷ Cards */}
            {chainResult && orderedHits.length > 0 && (
              <div id="cascade-table" className="space-y-4 pt-6 border-t border-[#DEDBD1]">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-[24px] tracking-tight text-[#082738] flex items-center gap-2">
                      <Layers className="h-5 w-5 text-[#082738]" />
                      Upstream disruption &amp; SLA breakdown ({filteredHits.length})
                    </h3>
                    <p className="text-[13px] text-[#082738]/70 mt-0.5">
                      Comprehensive mapping of vendor nodes, broken clauses, and cascaded financial
                      exposure.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Hop Filters */}
                    <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1">
                      <button
                        type="button"
                        onClick={() => setHopFilter("all")}
                        className={`rounded-full px-3 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          hopFilter === "all"
                            ? "on-navy bg-[#082738] text-[#FDF8EC]"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        All Hops ({orderedHits.length})
                      </button>
                      {[1, 2, 3].map((hop) => (
                        <button
                          key={hop}
                          type="button"
                          onClick={() => setHopFilter(hop)}
                          className={`rounded-full px-3 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                            hopFilter === hop
                              ? "on-navy bg-[#082738] text-[#FDF8EC]"
                              : "text-[#082738] hover:bg-[#FDF8EC]"
                          }`}
                        >
                          Hop {hop}
                        </button>
                      ))}
                    </div>

                    {/* View Mode Switcher */}
                    <div className="inline-flex items-center rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1">
                      <button
                        type="button"
                        onClick={() => setChainViewMode("table")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          chainViewMode === "table"
                            ? "on-navy bg-[#082738] text-[#FDF8EC]"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        <LayoutList className="h-3.5 w-3.5" />
                        <span>Table</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setChainViewMode("cards")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[38px] text-[12px] font-medium transition-colors cursor-pointer ${
                          chainViewMode === "cards"
                            ? "on-navy bg-[#082738] text-[#FDF8EC]"
                            : "text-[#082738] hover:bg-[#FDF8EC]"
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>Cards</span>
                      </button>
                    </div>
                  </div>
                </div>

                {chainViewMode === "table" ? (
                  <div className="coastal-card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                            <th className="py-3.5 px-4">Cascade Distance</th>
                            <th className="py-3.5 px-4">Entity &amp; Tier</th>
                            <th className="py-3.5 px-4">Vulnerability / Broken Clause</th>
                            <th className="py-3.5 px-4">Diagnosis &amp; Cause</th>
                            <th className="py-3.5 px-4 text-right">Exposure at Risk</th>
                            <th className="py-3.5 px-4 text-right">Inspect Node</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DEDBD1] bg-[#FDF8EC]">
                          {filteredHits.map((h) => {
                            const n = nodesById.get(h.node_id);
                            if (!n) return null;
                            const isSelected = selectedChainNode?.id === n.id;
                            return (
                              <tr
                                key={h.node_id}
                                onClick={() => setSelectedChainNode(n)}
                                className={`group cursor-pointer transition-colors ${
                                  isSelected ? "bg-[#C7E3DE]/55" : "hover:bg-[#F4E5C3]/25"
                                }`}
                              >
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <span className="font-mono text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                                    Hop {h.hop}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="font-medium text-[#082738]">{n.name}</div>
                                  <div className="font-mono text-[11px] text-[#082738]/60">
                                    Tier {n.tier} &middot; {n.jurisdiction ?? "Global"}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 font-mono text-[12px] font-medium text-[#082738]">
                                  {h.broken_clause || "SLA Non-Compliance"}
                                </td>
                                <td className="py-3.5 px-4 max-w-sm text-[#082738]/75 leading-relaxed">
                                  {h.reason}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#082738] whitespace-nowrap tabular-nums">
                                  {h.indirect_exposure_usd > 0
                                    ? formatUSD(h.indirect_exposure_usd)
                                    : "—"}
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedChainNode(n);
                                    }}
                                    className="coastal-pill-outline py-1.5 px-3 text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <span>Focus</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredHits.map((h) => {
                      const n = nodesById.get(h.node_id);
                      if (!n) return null;
                      const isSelected = selectedChainNode?.id === n.id;
                      return (
                        <div
                          key={h.node_id}
                          onClick={() => setSelectedChainNode(n)}
                          className={`coastal-card flex flex-col justify-between p-5 cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-[#C7E3DE]/40 border-[#082738]"
                              : "hover:border-[#082738]/40"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="font-mono text-[11px] font-medium text-[#082738] px-2.5 py-0.5 rounded-full bg-[#F4E5C3] border border-[#DEDBD1]">
                                Hop {h.hop} Propagation
                              </span>
                              <span
                                className={`font-mono text-[11px] font-medium px-2.5 py-0.5 rounded-full border capitalize ${
                                  h.severity === "high"
                                    ? "on-navy text-[#FDF8EC] bg-[#082738] border-[#082738]"
                                    : "text-[#082738] bg-[#F4E5C3] border-[#DEDBD1]"
                                }`}
                              >
                                {h.severity}
                              </span>
                            </div>

                            <h4 className="font-editorial text-[17px] text-[#082738]">{n.name}</h4>
                            <div className="mt-1 flex items-center justify-between font-mono text-[12px]">
                              <span className="text-[#082738]/65">
                                Tier {n.tier} &middot; {n.jurisdiction ?? "Global"}
                              </span>
                              {h.indirect_exposure_usd > 0 && (
                                <span className="font-semibold text-[#082738]">
                                  {formatUSD(h.indirect_exposure_usd)}
                                </span>
                              )}
                            </div>

                            <div className="mt-3 rounded-[10px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-3 text-[13px] text-[#082738]/85 leading-relaxed">
                              <span className="font-mono text-[11px] text-[#082738] font-semibold block mb-0.5">
                                Broken Clause: {h.broken_clause}
                              </span>
                              {h.reason}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Interactive Multi-Hop Dependency Graph */}
            <div className="coastal-card flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden">
              <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#DEDBD1] pb-4 mb-4">
                <div>
                  <span className="font-editorial text-[20px] text-[#082738]">
                    Multi-hop supply chain dependency architecture
                  </span>
                  <p className="text-[13px] text-[#082738]/70 mt-0.5">
                    Upstream Tier-3 suppliers through Tier-1 prime vendors propagating to your
                    organization
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-medium text-[#082738]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#082738]/30 bg-[#F4E5C3]" />{" "}
                    Healthy Node
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#082738]" /> Cascade Impact
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#082738]/30 bg-[#C7E3DE]" />{" "}
                    Organization (You)
                  </span>
                </div>
              </div>

              <div className="relative w-full overflow-x-auto py-2">
                <SupplyChainGraph
                  nodes={chain.nodes}
                  edges={chain.edges}
                  hits={chainHitMap}
                  animating={chainStatus === "done"}
                  selectedId={selectedChainNode?.id ?? null}
                  onNodeClick={(n) => setSelectedChainNode(n)}
                />
              </div>

              {selectedChainNode && (
                <div className="mt-4 w-full rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 sm:p-5 text-[13px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-editorial text-[17px] text-[#082738]">
                          {selectedChainNode.name}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-[#082738] border border-[#DEDBD1] rounded-full px-2.5 py-0.5 bg-[#FDF8EC]">
                          Tier {selectedChainNode.tier}
                        </span>
                      </div>
                      <p className="text-[#082738]/70 mt-0.5 font-mono text-[11px] flex items-center gap-1.5">
                        <Globe2 className="h-3.5 w-3.5" />{" "}
                        {selectedChainNode.jurisdiction ?? "Global Jurisdiction"} &middot; Node ID:{" "}
                        {selectedChainNode.id}
                      </p>
                    </div>
                  </div>

                  {chainHitMap.get(selectedChainNode.id) ? (
                    <div className="sm:text-right">
                      <span className="on-navy inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#FDF8EC] bg-[#082738] px-3 py-1 rounded-full">
                        <span className="h-2 w-2 rounded-full bg-[#F4E5C3]" />
                        Cascade Hop {chainHitMap.get(selectedChainNode.id)?.hop} (
                        {chainHitMap.get(selectedChainNode.id)?.severity.toUpperCase()} RISK)
                      </span>
                      <p className="font-mono text-[12px] font-semibold text-[#082738] mt-1">
                        At risk:{" "}
                        {formatUSD(
                          chainHitMap.get(selectedChainNode.id)?.indirect_exposure_usd ?? 0,
                        )}
                      </p>
                    </div>
                  ) : (
                    <div className="sm:text-right">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#082738] bg-[#C7E3DE] border border-[#DEDBD1] px-3 py-1 rounded-full">
                        <span className="h-2 w-2 rounded-full bg-[#082738]" />
                        Zero direct impact detected
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Remediation Action Panel */}
            {chainResult && chainResult.remediation.length > 0 && (
              <div className="coastal-card p-5 sm:p-6">
                <p className="mb-3.5 flex items-center gap-2 font-editorial text-[19px] text-[#082738]">
                  <ShieldAlert className="h-4 w-4" strokeWidth={1.75} /> Recommended remediation
                  &amp; SLA re-negotiation
                </p>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {chainResult.remediation.map((r, i) => (
                    <li
                      key={i}
                      className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-3.5 text-[13px] leading-relaxed text-[#082738] flex items-start gap-2.5"
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738] font-mono text-[11px] font-semibold">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Compliance Code Panel */}
            {chainResult && orderedHits.length > 0 && (
              <div className="pt-4 border-t border-[#DEDBD1]">
                <ComplianceCodePanel
                  regulationText={text || PRESET_SCENARIOS[2].text}
                  simulationRunId={chainResult.run_id ?? undefined}
                  gap={
                    orderedHits[0]?.broken_clause
                      ? `${orderedHits[0].broken_clause} (${nodesById.get(orderedHits[0].node_id)?.name ?? "upstream provider"})`
                      : "Upstream provider non-compliance"
                  }
                />
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
