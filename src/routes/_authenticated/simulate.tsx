import { useMemo, useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { 
  Zap, 
  AlertTriangle, 
  Loader2, 
  Sparkles, 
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
import { contractsQuery, regulationsQuery, formatUSD } from "@/data/queries";
import { simulateImpact } from "@/lib/simulate.functions";
import type { ImpactEntry, Severity, SimulationResult } from "@/lib/simulate-types";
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
  high: "bg-[#D9391E]",
  medium: "bg-[#111111]",
  low: "bg-[#0B7A4B]",
};
const SEV_BADGE: Record<Severity, string> = {
  high: "text-[#D9391E] border-[#111111] bg-[#FFD1E3]",
  medium: "text-[#111111] border-[#111111] bg-[#FFF08A]",
  low: "text-[#111111] border-[#111111] bg-[#7EC8F5]",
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
      : "portfolio"
  );

  const [text, setText] = useState("");
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  // Direct Portfolio Simulation State
  const [portStatus, setPortStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [portResult, setPortResult] = useState<SimulationResult | null>(null);
  const [portError, setPortError] = useState<string | null>(null);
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
    return (contractId: string) => {
      const direct = contractsById.get(contractId) || contractsById.get(contractId.toLowerCase());
      if (direct) return direct;
      const numMatch = contractId.match(/\d+/);
      if (numMatch && contracts.length > 0) {
        const num = parseInt(numMatch[0], 10);
        const idx = Math.max(0, Math.min(contracts.length - 1, num - 1));
        return contracts[idx];
      }
      return contracts[0] ?? undefined;
    };
  }, [contractsById, contracts]);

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
    return portResult.impacts.reduce((sum, i) => sum + (resolveContract(i.contract_id)?.value ?? 0), 0);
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

  // Execute Direct Portfolio Simulation
  async function handleSimulatePortfolio(textInput?: string) {
    const targetText = (textInput || text).trim();
    if (!targetText || portStatus === "loading") return;
    setPortStatus("loading");
    setPortError(null);
    setPortResult(null);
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
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-3 py-1">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#111111]">
                Regulatory Impact Engine &middot; Unified Blast Center
              </span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Simulate Regulatory Propagation
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Cross-reference draft legislation, agency rules, or statutory directives against your direct contract agreements and multi-hop upstream supply chain vendors.
            </p>
          </div>

          {/* Quick Metrics Ribbon based on active scope */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto">
            {activeTab === "portfolio" ? (
              <>
                <div className="rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2.5">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">Portfolio Base</span>
                  <span className="font-mono text-sm font-bold text-[#111111]">{contracts.length} Agreements ({formatUSD(portfolioTotalValue)})</span>
                </div>
                <div className="rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2.5">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">Frameworks</span>
                  <span className="font-mono text-sm font-bold text-[#111111]">{regulations.length} Indexed</span>
                </div>
              </>
            ) : activeTab === "supply-chain" ? (
              <>
                <div className="rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2.5">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">Network Depth</span>
                  <span className="font-mono text-sm font-bold text-[#111111]">{tierCount} Upstream Tiers</span>
                </div>
                <div className="rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2.5">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">Mapped Entities</span>
                  <span className="font-mono text-sm font-bold text-[#111111]">{chain.nodes.length} Nodes ({chain.edges.length} SLA Edges)</span>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl border-2 border-[#111111] bg-[#FFF08A] px-4 py-2.5">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">Sandbox Execution</span>
                  <span className="font-mono text-sm font-bold text-[#111111]">Isolated Run Mode</span>
                </div>
                <div className="rounded-2xl border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2.5">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">Target Corpus</span>
                  <span className="font-mono text-sm font-bold text-[#111111]">{contracts.length} Active Instruments</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Engine Scope Switcher (Segmented Tab Bar) */}
        <div className="brio-card p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Direct Portfolio Tab Button */}
            <button
              type="button"
              onClick={() => handleTabChange("portfolio")}
              className={`inline-flex items-center gap-2 rounded-full border-2 border-[#111111] px-4 py-2 min-h-[44px] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "portfolio"
                  ? "bg-[#0B7A4B] text-white"
                  : "bg-[#FBF6E6] text-[#111111] hover:bg-[#FFF08A]"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Direct Portfolio</span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111] font-bold">
                {contracts.length}
              </span>
            </button>

            {/* Upstream Supply Chain Tab Button */}
            <button
              type="button"
              onClick={() => handleTabChange("supply-chain")}
              className={`inline-flex items-center gap-2 rounded-full border-2 border-[#111111] px-4 py-2 min-h-[44px] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "supply-chain"
                  ? "bg-[#0B7A4B] text-white"
                  : "bg-[#FBF6E6] text-[#111111] hover:bg-[#FFF08A]"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Supply Chain Cascade</span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111] font-bold">
                {chain.nodes.length} nodes
              </span>
            </button>

            {/* What-If Sandbox Tab Button */}
            <button
              type="button"
              onClick={() => handleTabChange("what-if")}
              className={`inline-flex items-center gap-2 rounded-full border-2 border-[#111111] px-4 py-2 min-h-[44px] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "what-if"
                  ? "bg-[#0B7A4B] text-white"
                  : "bg-[#FBF6E6] text-[#111111] hover:bg-[#FFF08A]"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>What-If Sandbox</span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111] font-bold">
                Isolated
              </span>
            </button>
          </div>

          {/* Right Status Capsule */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-[#111111] bg-[#FBF6E6] text-[11px] text-[#111111] font-mono font-semibold truncate max-w-full lg:max-w-sm">
            <span className="h-2 w-2 rounded-full bg-[#0B7A4B] shrink-0" />
            <span className="truncate">
              {activeTab === "portfolio"
                ? "Direct Contract SLAs & Capital Exposure"
                : activeTab === "supply-chain"
                ? "3-Hop Vendor Dependencies"
                : "Adversarial Compliance Lab"}
            </span>
          </div>
        </div>

        {/* Preset Stress Test Scenarios Bar */}
        <div className="brio-card p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0B7A4B]" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                Pre-Configured Stress Test Scenarios
              </span>
            </div>
            <span className="text-[11px] text-[#4A4A4A] font-mono">
              Click any scenario to load into your active simulator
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
                  className={`group relative text-left rounded-2xl border-2 border-[#111111] p-3.5 min-h-[44px] transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#8FE3B8] shadow-[4px_4px_0_#111111]"
                      : isRecommendedForCurrentTab
                      ? "bg-[#FFF08A] hover:shadow-[4px_4px_0_#111111]"
                      : "bg-[#FBF6E6] hover:bg-[#FFFFFF] hover:shadow-[4px_4px_0_#111111]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-mono text-[10px] font-bold text-[#0B7A4B] uppercase tracking-wider truncate">
                      {p.tag}
                    </span>
                    {isSelected ? (
                      <CheckCircle2 className="h-4 w-4 text-[#111111] shrink-0" />
                    ) : isRecommendedForCurrentTab ? (
                      <span className="h-2 w-2 rounded-full bg-[#0B7A4B] shrink-0" title="Recommended for active mode" />
                    ) : null}
                  </div>
                  <h4 className="font-display text-sm uppercase tracking-wide text-[#111111] truncate">
                    {p.title}
                  </h4>
                  <p className="text-[11px] text-[#4A4A4A] mt-0.5 truncate">
                    {p.sector} &middot; <span className="uppercase text-[10px] font-mono font-bold text-[#111111]">{p.scope}</span>
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top 2 Cards: Left = Regulation Input, Right = Dynamic Assessment */}
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Top Left (6 cols): Shared Input Card */}
          <div className="lg:col-span-6 flex flex-col">
            <form
              onSubmit={onSubmit}
              className="brio-card flex flex-col justify-between h-full p-5 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                      {activeTab === "portfolio" ? (
                        <Zap className="h-5 w-5" />
                      ) : activeTab === "supply-chain" ? (
                        <Network className="h-5 w-5" />
                      ) : (
                        <FlaskConical className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-xl uppercase tracking-tight text-[#111111]">
                        {activeTab === "portfolio"
                          ? "Proposed Regulatory Mandate"
                          : activeTab === "supply-chain"
                          ? "Upstream Disruption Directive"
                          : "Adversarial Synthetic Rule"}
                      </h2>
                      <p className="text-xs text-[#4A4A4A]">
                        {activeTab === "portfolio"
                          ? "Input amendment to calculate direct portfolio blast radius"
                          : activeTab === "supply-chain"
                          ? "Input rule to trace 3-hop supplier breach & frustration risks"
                          : "Input hypothetical statutory decree to test isolated contract fragility"}
                      </p>
                    </div>
                  </div>

                  {text && (
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={currentLoading}
                      className="brio-btn-secondary !py-1.5 !px-3 !text-xs inline-flex items-center gap-1.5 cursor-pointer"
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
                    className="brio-input w-full resize-none !rounded-2xl p-4 text-sm leading-relaxed text-[#111111] placeholder:text-[#4A4A4A] font-sans"
                  />
                  {text && (
                    <span className="absolute bottom-3 right-3 font-mono text-[10px] font-bold select-none px-2.5 py-0.5 rounded-full border border-[#111111] bg-[#FFF08A] text-[#111111]">
                      {text.length} chars &middot; ~{Math.ceil(text.split(/\s+/).length)} words
                    </span>
                  )}
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-5 pt-4 border-t-2 border-[#111111]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[#4A4A4A] font-mono">
                    <span className="inline-block h-2 w-2 rounded-full bg-[#0B7A4B] shrink-0" />
                    <span>
                      {activeTab === "portfolio"
                        ? "Deterministic semantic vector mapping"
                        : activeTab === "supply-chain"
                        ? "Recursive multi-tier cascade traversal"
                        : "Isolated sandbox execution (zero filing impact)"}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={!text.trim() || currentLoading}
                    className="brio-btn-green w-full sm:w-auto inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {currentLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.2} />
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
                  <div className="mt-4 flex items-center gap-2.5 rounded-2xl border-2 border-[#111111] bg-[#FFD1E3] px-4 py-3 text-xs font-medium text-[#111111]">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-[#D9391E]" strokeWidth={2.2} />
                    <span>{currentError}</span>
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Top Right (6 cols): Result or Idle based on activeTab */}
          <div className="lg:col-span-6 flex flex-col">
            {activeTab === "portfolio" || activeTab === "what-if" ? (
              portResult ? (
                /* Direct Portfolio / What-If Sandbox Result */
                <aside
                  data-copilot-context={JSON.stringify({
                    type: "simulation_run",
                    id: "active-simulation-result",
                    title: activeTab === "what-if" ? "What-If Shockwave Assessment" : "Direct Portfolio Blast Assessment",
                    content: `Direct Capital Exposure: ${formatUSD(totalExposure)} (${exposurePercentage.toFixed(1)}% of portfolio). Impacted Contracts: ${sortedImpacts.length} (${highSeverityCount} High, ${mediumSeverityCount} Medium). Executive Diagnosis: ${portResult.summary || "Evaluation completed."}`,
                    metadata: { totalExposure, exposurePercentage, highSeverityCount, mediumSeverityCount, impactsCount: sortedImpacts.length },
                  })}
                  className="brio-card flex flex-col h-full p-5 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] pb-3.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D9391E]" />
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#D9391E]">
                        {activeTab === "what-if" ? "What-If Shockwave Assessment" : "Portfolio Blast Assessment"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeTab === "what-if" && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] border-2 border-[#111111] rounded-full px-2.5 py-0.5 bg-[#FFF08A]">
                          Isolated Sandbox
                        </span>
                      )}
                      {portResult.fallback && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] border-2 border-[#111111] rounded-full px-2.5 py-0.5 bg-[#FBF6E6]">
                          Evaluation Seed
                        </span>
                      )}
                      <span className="font-mono text-[10px] font-bold text-[#111111] border-2 border-[#111111] rounded-full px-2.5 py-0.5 bg-[#8FE3B8]">
                        Evaluated Live
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border-2 border-[#111111] bg-[#FFD1E3] p-5">
                    <div className="sm:col-span-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#111111] font-bold">
                        Direct Capital Exposure
                      </p>
                      <p className="mt-1 font-display text-3xl sm:text-4xl tracking-tight text-[#D9391E] tabular-nums">
                        {formatUSD(totalExposure)}
                      </p>
                      <p className="text-xs text-[#111111] mt-1">
                        Represents <span className="font-bold font-mono">{exposurePercentage.toFixed(1)}%</span> of active portfolio value
                      </p>
                    </div>
                    <div className="flex flex-col justify-center sm:items-end border-t-2 sm:border-t-0 sm:border-l-2 border-[#111111] pt-3 sm:pt-0 sm:pl-4">
                      <span className="font-mono text-2xl font-bold text-[#111111] tabular-nums">
                        {sortedImpacts.length}
                      </span>
                      <span className="text-xs font-medium text-[#111111]">Impacted Contracts</span>
                      <div className="flex items-center gap-1.5 mt-1.5 font-mono text-[10px] font-bold">
                        <span className="text-[#D9391E]">{highSeverityCount} High</span>
                        <span className="text-[#4A4A4A]">&middot;</span>
                        <span className="text-[#111111]">{mediumSeverityCount} Med</span>
                      </div>
                    </div>
                  </div>

                  {portResult.summary && (
                    <div className="rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] p-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#0B7A4B] font-bold">
                          Executive Diagnosis
                        </p>
                        <span className="text-[10px] font-mono text-[#4A4A4A]">Vector Alignment</span>
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[#111111] line-clamp-3">
                        {portResult.summary}
                      </p>
                    </div>
                  )}

                  <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#4A4A4A] font-bold">
                        Ranked Exposure ({sortedImpacts.length})
                      </p>
                      <a href="#portfolio-table" className="font-mono text-[10px] font-bold text-[#0B7A4B] hover:underline">
                        View Breakdown &darr;
                      </a>
                    </div>

                    <ul className="flex flex-col gap-2 max-h-[190px] overflow-y-auto pr-1">
                      {sortedImpacts.slice(0, 4).map((i) => {
                        const c = resolveContract(i.contract_id);
                        if (!c) return null;
                        return (
                          <li key={i.contract_id} className="rounded-xl border-2 border-[#111111] bg-[#FFFFFF] p-2.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono font-bold text-[#0B7A4B] truncate">{c.id}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border-2 shrink-0 ${SEV_BADGE[i.severity]}`}>
                                {SEV_LABEL[i.severity]}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#111111] truncate mt-0.5">{c.name}</p>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </aside>
              ) : activeTab === "what-if" ? (
                /* What-If Idle State */
                <div className="flex flex-col items-center justify-center h-full rounded-[24px] border-2 border-dashed border-[#111111] bg-[#FFFFFF] p-6 sm:p-10 text-center min-h-[360px]">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111] mb-4">
                    <FlaskConical className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-xl uppercase tracking-tight text-[#111111]">
                    What-If Sandbox Lab Ready
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#4A4A4A]">
                    Select a synthetic scenario above or formulate your own rule on the left. Runs in an isolated sandbox with zero filings impact.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(PRESET_SCENARIOS[2])}
                    className="brio-btn-secondary mt-5 cursor-pointer"
                  >
                    <span>Load AI Act Tightening Scenario &rarr;</span>
                  </button>
                </div>
              ) : (
                /* Portfolio Idle State */
                <div className="flex flex-col items-center justify-center h-full rounded-[24px] border-2 border-dashed border-[#111111] bg-[#FFFFFF] p-6 sm:p-10 text-center min-h-[360px]">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-[#111111] bg-[#8FE3B8] text-[#111111] mb-4">
                    <Zap className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-xl uppercase tracking-tight text-[#111111]">
                    Direct Portfolio Engine Ready
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#4A4A4A]">
                    Click a preset scenario above or paste statutory text to compute direct contractual blast radius.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(PRESET_SCENARIOS[0])}
                    className="brio-btn-secondary mt-5 cursor-pointer"
                  >
                    <span>Load Basel IV Scenario &rarr;</span>
                  </button>
                </div>
              )
            ) : (
              /* Supply Chain Result or Idle */
              chainResult ? (
                <aside className="brio-card flex flex-col h-full p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] pb-3.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D9391E]" />
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#D9391E]">
                        Upstream Cascade Blast
                      </p>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-[#111111] border-2 border-[#111111] rounded-full px-2.5 py-0.5 bg-[#8FE3B8]">
                      Evaluated Live
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border-2 border-[#111111] bg-[#FFD1E3] p-5">
                    <div className="sm:col-span-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#111111] font-bold">
                        Indirect Exposure at Risk
                      </p>
                      <p className="mt-1 font-display text-3xl sm:text-4xl tracking-tight text-[#D9391E] tabular-nums">
                        {formatUSD(chainResult.total_indirect_exposure)}
                      </p>
                      <p className="text-xs text-[#111111] mt-1">
                        Propagating backward across upstream SLAs
                      </p>
                    </div>
                    <div className="flex flex-col justify-center sm:items-end border-t-2 sm:border-t-0 sm:border-l-2 border-[#111111] pt-3 sm:pt-0 sm:pl-4">
                      <span className="font-mono text-2xl font-bold text-[#111111] tabular-nums">
                        {orderedHits.length}
                      </span>
                      <span className="text-xs font-medium text-[#111111]">Impacted Nodes</span>
                      <div className="flex items-center gap-1.5 mt-1.5 font-mono text-[10px] font-bold">
                        <span className="text-[#D9391E]">{highSeverityHitsCount} High Risk</span>
                      </div>
                    </div>
                  </div>

                  {chainResult.summary && (
                    <div className="rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] p-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#0B7A4B] font-bold">
                          Cascade Diagnostic
                        </p>
                        <span className="text-[10px] font-mono text-[#4A4A4A]">Hop Propagation</span>
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[#111111] line-clamp-3">
                        {chainResult.summary}
                      </p>
                    </div>
                  )}

                  <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#4A4A4A] font-bold">
                        Cascade Trace ({orderedHits.length})
                      </p>
                      <a href="#cascade-table" className="font-mono text-[10px] font-bold text-[#0B7A4B] hover:underline">
                        View Full Breakdown &darr;
                      </a>
                    </div>

                    <ul className="flex flex-col gap-2 max-h-[190px] overflow-y-auto pr-1">
                      {orderedHits.slice(0, 4).map((h) => {
                        const n = nodesById.get(h.node_id);
                        if (!n) return null;
                        return (
                          <li key={h.node_id} className="rounded-xl border-2 border-[#111111] bg-[#FFFFFF] p-2.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono text-[10px] text-[#0B7A4B] uppercase font-bold">Hop {h.hop} &middot; Tier {n.tier}</span>
                              <span className="text-[10px] font-mono text-[#D9391E] uppercase font-bold">{h.severity}</span>
                            </div>
                            <p className="text-xs font-semibold text-[#111111] truncate mt-0.5">{n.name}</p>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </aside>
              ) : (
                /* Supply Chain Idle State */
                <div className="flex flex-col items-center justify-center h-full rounded-[24px] border-2 border-dashed border-[#111111] bg-[#FFFFFF] p-6 sm:p-10 text-center min-h-[360px]">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-[#111111] bg-[#7EC8F5] text-[#111111] mb-4">
                    <Network className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-xl uppercase tracking-tight text-[#111111]">
                    Supply Chain Cascade Engine Ready
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#4A4A4A]">
                    Select an upstream supplier scenario above to trace recursive SLA breaches.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(PRESET_SCENARIOS[5])}
                    className="brio-btn-secondary mt-5 cursor-pointer"
                  >
                    <span>Run EU Data Center Test &rarr;</span>
                  </button>
                </div>
              )
            )}
          </div>
        </div>

        {/* SECTION 1: DIRECT PORTFOLIO & WHAT-IF SANDBOX VIEW */}
        {(activeTab === "portfolio" || activeTab === "what-if") && (
          <>
            {/* Detailed Direct Contracts Breakdown (Table ⟷ Cards) */}
            {portResult && sortedImpacts.length > 0 && (
              <div id="portfolio-table" className="space-y-4 pt-6 border-t-2 border-[#111111]">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl uppercase tracking-tight text-[#111111] flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-[#D9391E]" />
                      Direct Contract Blast Breakdown ({filteredImpacts.length})
                    </h3>
                    <p className="text-xs text-[#4A4A4A] mt-0.5">
                      Agreements directly impacted by the simulated regulation, ordered by severity and capital exposure.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Severity Filters */}
                    <div className="inline-flex flex-wrap items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("all")}
                        className={`rounded-full px-3 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          severityFilter === "all"
                            ? "bg-[#0B7A4B] text-white font-bold"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        All ({sortedImpacts.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("high")}
                        className={`rounded-full px-3 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          severityFilter === "high"
                            ? "bg-[#D9391E] text-white font-bold"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        High ({highSeverityCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("medium")}
                        className={`rounded-full px-3 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          severityFilter === "medium"
                            ? "bg-[#FFF08A] text-[#111111] font-bold border border-[#111111]"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        Med ({mediumSeverityCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeverityFilter("low")}
                        className={`rounded-full px-3 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          severityFilter === "low"
                            ? "bg-[#7EC8F5] text-[#111111] font-bold border border-[#111111]"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        Low ({lowSeverityCount})
                      </button>
                    </div>

                    {/* View Switcher */}
                    <div className="inline-flex items-center rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
                      <button
                        type="button"
                        onClick={() => setPortViewMode("table")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          portViewMode === "table"
                            ? "bg-[#0B7A4B] text-white font-bold"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        <LayoutList className="h-3.5 w-3.5" />
                        <span>Table</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPortViewMode("cards")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          portViewMode === "cards"
                            ? "bg-[#0B7A4B] text-white font-bold"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>Cards</span>
                      </button>
                    </div>
                  </div>
                </div>

                {portViewMode === "table" ? (
                  <div className="brio-card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b-2 border-[#111111] bg-[#FBF6E6] font-mono text-[10px] uppercase tracking-wider text-[#111111] font-bold">
                            <th className="py-3.5 px-4">Contract ID</th>
                            <th className="py-3.5 px-4">Title &amp; Type</th>
                            <th className="py-3.5 px-4">Severity</th>
                            <th className="py-3.5 px-4 text-right">Exposure Value</th>
                            <th className="py-3.5 px-4">Suggested Action / Amendment</th>
                            <th className="py-3.5 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-[#111111] bg-[#FFFFFF]">
                          {filteredImpacts.map((i) => {
                            const c = resolveContract(i.contract_id);
                            if (!c) return null;
                            return (
                              <tr key={i.contract_id} className="group hover:bg-[#FBF6E6] transition-colors">
                                <td className="py-3.5 px-4 font-mono font-bold text-[#0B7A4B] whitespace-nowrap">
                                  <Link to="/contracts/$contractId" params={{ contractId: c.id }} className="hover:underline">
                                    {c.id}
                                  </Link>
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-[#111111] text-[13px]">{c.name}</div>
                                  <div className="font-mono text-[10px] text-[#4A4A4A] uppercase">{c.type || "Commercial Agreement"}</div>
                                </td>
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border-2 ${SEV_BADGE[i.severity]}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${SEV_DOT[i.severity]}`} />
                                    {SEV_LABEL[i.severity]}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono font-bold text-[#111111] whitespace-nowrap tabular-nums">
                                  {formatUSD(c.value)}
                                </td>
                                <td className="py-3.5 px-4 max-w-md text-[#4A4A4A] leading-relaxed">
                                  {i.suggested_amendment}
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                  <Link
                                    to="/contracts/$contractId"
                                    params={{ contractId: c.id }}
                                    className="brio-btn-secondary !py-1.5 !px-3 !text-[11px] inline-flex items-center gap-1"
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
                        <div key={i.contract_id} className="brio-card flex flex-col justify-between p-5">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <Link
                                to="/contracts/$contractId"
                                params={{ contractId: c.id }}
                                className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B7A4B] hover:underline inline-flex items-center gap-1"
                              >
                                {c.id}
                              </Link>
                              <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border-2 ${SEV_BADGE[i.severity]}`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${SEV_DOT[i.severity]}`} />
                                {SEV_LABEL[i.severity]}
                              </span>
                            </div>
                            <h4 className="font-display text-base uppercase text-[#111111]">{c.name}</h4>
                            <div className="mt-1 flex items-center justify-between font-mono text-xs">
                              <span className="text-[#4A4A4A]">{c.type || "Commercial"}</span>
                              <span className="font-bold text-[#111111]">{formatUSD(c.value)}</span>
                            </div>
                            <div className="mt-3 rounded-xl border-2 border-[#111111] bg-[#FBF6E6] p-3 text-xs text-[#111111]">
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
            <div className="brio-card flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden">
              {/* Cockpit Status Header */}
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#111111] pb-4 mb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#0B7A4B]" />
                    <h2 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#0B7A4B]">
                      Simulated Blast Topology
                    </h2>
                  </div>
                  <p className="text-xs text-[#4A4A4A]">
                    Live propagation network connecting statutory mandates to affected commercial agreements.
                  </p>
                </div>

                {/* Dynamic State Indicator */}
                <div className="flex items-center gap-2 shrink-0">
                  {portStatus === "loading" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Scanning Topology...
                    </span>
                  ) : impactMap.size > 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFD1E3] px-3 py-1 font-mono text-[11px] font-bold text-[#D9391E]">
                      <span className="h-2 w-2 rounded-full bg-[#D9391E]" />
                      {impactMap.size} Contracts In Blast Radius
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                      <span className="h-2 w-2 rounded-full bg-[#0B7A4B]" />
                      Topology Baseline Stable
                    </span>
                  )}
                </div>
              </div>

              {/* Informational Guidance Chips */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 py-2.5 px-3.5 rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] text-[11px] font-mono text-[#111111] mb-4">
                <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#0B7A4B]" />
                    Inner Ring: <strong>{contracts.length} Contracts</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#7EC8F5]" />
                    Outer Ring: <strong>{regulations.length} Regulations</strong>
                  </span>
                  <span className="text-[#4A4A4A] hidden md:inline">&middot;</span>
                  <span className="hidden md:inline text-[#4A4A4A]">
                    Hover nodes to trace citation paths
                  </span>
                </div>

                <div className="text-[11px] font-bold text-[#0B7A4B]">
                  {impactMap.size > 0 ? `${impactMap.size} agreements require amendment` : "Run simulation above to test exposure"}
                </div>
              </div>

              <div className="relative flex items-center justify-center w-full py-2 overflow-hidden">
                <GraphMedallion
                  contracts={contracts}
                  regulations={regulations}
                  impacts={impactMap.size > 0 ? impactMap : undefined}
                  pulsing={portStatus === "loading"}
                  hideHeader={true}
                />
              </div>
            </div>

            {/* Stale Citation Detection & Legal Verification Panel */}
            {portStatus === "done" && portResult?.citation_verification && (
              <StaleCitationVerificationPanel verification={portResult.citation_verification} />
            )}

            {/* Action Plan Panel (shown on completed run) */}
            {portStatus === "done" && portResult && (
              <div className="pt-4 border-t-2 border-[#111111]">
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
              <div id="cascade-table" className="space-y-4 pt-6 border-t-2 border-[#111111]">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl uppercase tracking-tight text-[#111111] flex items-center gap-2">
                      <Layers className="h-5 w-5 text-[#0B7A4B]" />
                      Upstream Disruption &amp; SLA Breakdown ({filteredHits.length})
                    </h3>
                    <p className="text-xs text-[#4A4A4A] mt-0.5">
                      Comprehensive mapping of vendor nodes, broken clauses, and cascaded financial exposure.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Hop Filters */}
                    <div className="inline-flex flex-wrap items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
                      <button
                        type="button"
                        onClick={() => setHopFilter("all")}
                        className={`rounded-full px-3 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          hopFilter === "all"
                            ? "bg-[#0B7A4B] text-white font-bold"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        All Hops ({orderedHits.length})
                      </button>
                      {[1, 2, 3].map((hop) => (
                        <button
                          key={hop}
                          type="button"
                          onClick={() => setHopFilter(hop)}
                          className={`rounded-full px-3 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                            hopFilter === hop
                              ? "bg-[#0B7A4B] text-white font-bold"
                              : "text-[#111111] hover:bg-[#FFFFFF]"
                          }`}
                        >
                          Hop {hop}
                        </button>
                      ))}
                    </div>

                    {/* View Mode Switcher */}
                    <div className="inline-flex items-center rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
                      <button
                        type="button"
                        onClick={() => setChainViewMode("table")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          chainViewMode === "table"
                            ? "bg-[#0B7A4B] text-white font-bold"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        <LayoutList className="h-3.5 w-3.5" />
                        <span>Table</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setChainViewMode("cards")}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[36px] font-mono text-xs transition-colors cursor-pointer ${
                          chainViewMode === "cards"
                            ? "bg-[#0B7A4B] text-white font-bold"
                            : "text-[#111111] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>Cards</span>
                      </button>
                    </div>
                  </div>
                </div>

                {chainViewMode === "table" ? (
                  <div className="brio-card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b-2 border-[#111111] bg-[#FBF6E6] font-mono text-[10px] uppercase tracking-wider text-[#111111] font-bold">
                            <th className="py-3.5 px-4">Cascade Distance</th>
                            <th className="py-3.5 px-4">Entity &amp; Tier</th>
                            <th className="py-3.5 px-4">Vulnerability / Broken Clause</th>
                            <th className="py-3.5 px-4">Diagnosis &amp; Cause</th>
                            <th className="py-3.5 px-4 text-right">Exposure at Risk</th>
                            <th className="py-3.5 px-4 text-right">Inspect Node</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-[#111111] bg-[#FFFFFF]">
                          {filteredHits.map((h) => {
                            const n = nodesById.get(h.node_id);
                            if (!n) return null;
                            const isSelected = selectedChainNode?.id === n.id;
                            return (
                              <tr
                                key={h.node_id}
                                onClick={() => setSelectedChainNode(n)}
                                className={`group cursor-pointer transition-colors ${
                                  isSelected ? "bg-[#8FE3B8]" : "hover:bg-[#FBF6E6]"
                                }`}
                              >
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                                    Hop {h.hop}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-[#111111] text-[13px]">{n.name}</div>
                                  <div className="font-mono text-[10px] text-[#4A4A4A] uppercase">
                                    Tier {n.tier} &middot; {n.jurisdiction ?? "Global"}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 font-mono text-[11px] font-bold text-[#D9391E]">
                                  {h.broken_clause || "SLA Non-Compliance"}
                                </td>
                                <td className="py-3.5 px-4 max-w-sm text-[#4A4A4A] leading-relaxed">
                                  {h.reason}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono font-bold text-[#111111] whitespace-nowrap tabular-nums">
                                  {h.indirect_exposure_usd > 0 ? formatUSD(h.indirect_exposure_usd) : "—"}
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedChainNode(n);
                                    }}
                                    className="brio-btn-secondary !py-1.5 !px-3 !text-[11px] inline-flex items-center gap-1 cursor-pointer"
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
                          className={`brio-card flex flex-col justify-between p-5 cursor-pointer transition-all ${
                            isSelected ? "bg-[#8FE3B8] shadow-[4px_4px_0_#111111]" : "hover:shadow-[4px_4px_0_#111111]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111] px-2.5 py-0.5 rounded-full bg-[#FFF08A] border-2 border-[#111111]">
                                Hop {h.hop} Propagation
                              </span>
                              <span
                                className={`font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border-2 border-[#111111] ${
                                  h.severity === "high"
                                    ? "text-[#D9391E] bg-[#FFD1E3]"
                                    : "text-[#111111] bg-[#FFF08A]"
                                }`}
                              >
                                {h.severity}
                              </span>
                            </div>

                            <h4 className="font-display text-base uppercase text-[#111111]">
                              {n.name}
                            </h4>
                            <div className="mt-1 flex items-center justify-between font-mono text-xs">
                              <span className="text-[#4A4A4A]">Tier {n.tier} &middot; {n.jurisdiction ?? "Global"}</span>
                              {h.indirect_exposure_usd > 0 && (
                                <span className="font-bold text-[#111111]">{formatUSD(h.indirect_exposure_usd)}</span>
                              )}
                            </div>

                            <div className="mt-3 rounded-xl border-2 border-[#111111] bg-[#FBF6E6] p-3 text-xs text-[#111111] leading-relaxed">
                              <span className="font-mono text-[10px] uppercase text-[#0B7A4B] font-bold block mb-0.5">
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
            <div className="brio-card flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden">
              <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b-2 border-[#111111] pb-4 mb-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#0B7A4B] font-bold">
                    Multi-Hop Supply Chain Dependency Architecture
                  </span>
                  <p className="text-xs text-[#4A4A4A] mt-0.5">
                    Upstream Tier-3 suppliers through Tier-1 prime vendors propagating to your organization
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold text-[#111111]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#FFF08A]" /> Healthy Node
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#D9391E]" /> Cascade Impact
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#8FE3B8]" /> Organization (You)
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
                <div className="mt-4 w-full rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] p-4 sm:p-5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base uppercase text-[#111111]">{selectedChainNode.name}</span>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] border-2 border-[#111111] rounded-full px-2.5 py-0.5 bg-[#FFFFFF]">
                          Tier {selectedChainNode.tier}
                        </span>
                      </div>
                      <p className="text-[#4A4A4A] mt-0.5 font-mono text-[11px] flex items-center gap-1.5">
                        <Globe2 className="h-3.5 w-3.5" /> {selectedChainNode.jurisdiction ?? "Global Jurisdiction"} &middot; Node ID: {selectedChainNode.id}
                      </p>
                    </div>
                  </div>

                  {chainHitMap.get(selectedChainNode.id) ? (
                    <div className="sm:text-right">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#D9391E] bg-[#FFD1E3] border-2 border-[#111111] px-3 py-1 rounded-full">
                        <span className="h-2 w-2 rounded-full bg-[#D9391E]" />
                        Cascade Hop {chainHitMap.get(selectedChainNode.id)?.hop} ({chainHitMap.get(selectedChainNode.id)?.severity.toUpperCase()} RISK)
                      </span>
                      <p className="font-mono text-[11px] font-semibold text-[#111111] mt-1">
                        At risk: {formatUSD(chainHitMap.get(selectedChainNode.id)?.indirect_exposure_usd ?? 0)}
                      </p>
                    </div>
                  ) : (
                    <div className="sm:text-right">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#111111] bg-[#8FE3B8] border-2 border-[#111111] px-3 py-1 rounded-full">
                        <span className="h-2 w-2 rounded-full bg-[#0B7A4B]" />
                        Zero Direct Impact Detected
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Remediation Action Panel */}
            {chainResult && chainResult.remediation.length > 0 && (
              <div className="brio-card p-5 sm:p-6">
                <p className="mb-3.5 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#0B7A4B]">
                  <ShieldAlert className="h-4 w-4" strokeWidth={2} /> Recommended Remediation &amp; SLA Re-Negotiation
                </p>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {chainResult.remediation.map((r, i) => (
                    <li
                      key={i}
                      className="rounded-2xl border-2 border-[#111111] bg-[#FBF6E6] p-3.5 text-xs leading-relaxed text-[#111111] flex items-start gap-2.5"
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-[#111111] bg-[#FFF08A] text-[#111111] font-mono text-[10px] font-bold">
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
              <div className="pt-4 border-t-2 border-[#111111]">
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
