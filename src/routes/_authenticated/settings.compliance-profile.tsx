import { useState, useEffect, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ShieldCheck,
  Building2,
  Globe2,
  CheckCircle2,
  Save,
  Scale,
  CreditCard,
  HeartPulse,
  Users,
  Cpu,
  Server,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { RouteError } from "@/components/clausegraph/RouteError";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { complianceProfileQuery } from "@/data/queries";
import {
  saveComplianceProfileFn,
  deduceApplicableFrameworks,
  type SaveComplianceProfileInput,
} from "@/lib/compliance-profile.functions";

export const Route = createFileRoute("/_authenticated/settings/compliance-profile")({
  head: () => ({
    meta: [
      { title: "Compliance Profile — ClauseGraph" },
      { name: "description", content: "Configure enterprise legal jurisdiction, data footprint, and active regulatory ontology." },
    ],
  }),
  component: ComplianceProfilePage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Compliance Profile unavailable" error={error} reset={reset} />
  ),
});

const COUNTRIES = [
  { code: "BD", name: "Bangladesh 🇧🇩" },
  { code: "US", name: "United States 🇺🇸" },
  { code: "DE", name: "Germany (EU) 🇩🇪" },
  { code: "FR", name: "France (EU) 🇫🇷" },
  { code: "NL", name: "Netherlands (EU) 🇳🇱" },
  { code: "IE", name: "Ireland (EU) 🇮🇪" },
  { code: "GB", name: "United Kingdom 🇬🇧" },
  { code: "SG", name: "Singapore 🇸🇬" },
];

const INDUSTRIES = [
  { id: "saas", name: "B2B SaaS & Cloud Software" },
  { id: "fintech", name: "FinTech & Digital Payments" },
  { id: "healthcare", name: "HealthTech & Life Sciences" },
  { id: "ai", name: "AI & Machine Learning Provider" },
  { id: "ecommerce", name: "E-Commerce & Consumer Retail" },
  { id: "manufacturing", name: "Manufacturing & Export" },
];

const FRAMEWORK_DESCRIPTIONS: Record<string, { title: string; citation: string; jurisdiction: string }> = {
  "REG-BD-CSO-2025": {
    title: "Cyber Security Ordinance 2025",
    citation: "Ordinance No. 25 of 2025",
    jurisdiction: "Bangladesh",
  },
  "REG-BD-LA-2006": {
    title: "Labour Act 2006 (§26 Notice & Dues)",
    citation: "Act No. 42 of 2006",
    jurisdiction: "Bangladesh",
  },
  "REG-BB-DPS-2023": {
    title: "Digital Payment Security Guidelines",
    citation: "PSD Circular (2FA/Tokenisation)",
    jurisdiction: "Bangladesh Bank",
  },
  "REG-GDPR-5": {
    title: "GDPR Article 5 (Principles / Minimization)",
    citation: "Regulation (EU) 2016/679",
    jurisdiction: "European Union",
  },
  "REG-GDPR-33": {
    title: "GDPR Article 33 (72h Breach Notification)",
    citation: "Regulation (EU) 2016/679",
    jurisdiction: "European Union",
  },
  "REG-GDPR-44": {
    title: "GDPR Article 44 (Cross-Border Transfers)",
    citation: "Regulation (EU) 2016/679",
    jurisdiction: "European Union",
  },
  "REG-EU-AIACT-2024": {
    title: "EU Artificial Intelligence Act 2024",
    citation: "Regulation (EU) 2024/1689",
    jurisdiction: "European Union",
  },
  "REG-EU-DIGITAL-OMNIBUS-2026": {
    title: "Digital Omnibus on AI 2026",
    citation: "Regulation (EU) 2026/1744",
    jurisdiction: "European Union",
  },
  "REG-HIPAA-SEC": {
    title: "HIPAA Security Rule (Technical Safeguards)",
    citation: "45 CFR §164.312",
    jurisdiction: "United States",
  },
  "REG-CCPA-1798.120": {
    title: "CCPA / CPRA Consumer Privacy",
    citation: "Cal. Civ. Code §1798.120",
    jurisdiction: "California, US",
  },
  "REG-SEC-17A4": {
    title: "SEC Rule 17a-4 (Electronic Records)",
    citation: "17 CFR §240.17a-4",
    jurisdiction: "US SEC",
  },
  "REG-SOX-302": {
    title: "Sarbanes-Oxley Internal Controls (§302/§404)",
    citation: "15 U.S.C. §7262",
    jurisdiction: "US Federal",
  },
};

function ComplianceProfilePage() {
  const qc = useQueryClient();
  const { data: profile, isLoading } = useQuery(complianceProfileQuery);

  const [entityName, setEntityName] = useState("");
  const [hqCountry, setHqCountry] = useState("BD");
  const [isPublic, setIsPublic] = useState(false);
  const [industry, setIndustry] = useState("saas");

  const [processesEu, setProcessesEu] = useState(false);
  const [processesHealth, setProcessesHealth] = useState(false);
  const [processesUsConsumer, setProcessesUsConsumer] = useState(false);
  const [processesPayments, setProcessesPayments] = useState(false);
  const [developsAi, setDevelopsAi] = useState(false);
  const [cloudProviders, setCloudProviders] = useState<string[]>(["aws"]);

  useEffect(() => {
    if (profile) {
      setEntityName(profile.entity_name || "");
      setHqCountry(profile.headquarters_country || "BD");
      setIsPublic(profile.is_publicly_traded || false);
      setIndustry(profile.industry_vertical || "saas");
      setProcessesEu(profile.processes_eu_data || false);
      setProcessesHealth(profile.processes_us_health_data || false);
      setProcessesUsConsumer(profile.processes_us_consumer_data || false);
      setProcessesPayments(profile.processes_digital_payments || false);
      setDevelopsAi(profile.develops_or_uses_ai || false);
      setCloudProviders(profile.cloud_providers?.length ? profile.cloud_providers : ["aws"]);
    }
  }, [profile]);

  const deducedFrameworkIds = useMemo(() => {
    return deduceApplicableFrameworks({
      headquarters_country: hqCountry,
      is_publicly_traded: isPublic,
      industry_vertical: industry,
      processes_eu_data: processesEu,
      processes_us_health_data: processesHealth,
      processes_us_consumer_data: processesUsConsumer,
      processes_digital_payments: processesPayments,
      develops_or_uses_ai: developsAi,
    });
  }, [hqCountry, isPublic, industry, processesEu, processesHealth, processesUsConsumer, processesPayments, developsAi]);

  const saveMutation = useMutation({
    mutationFn: async (payload: SaveComplianceProfileInput) => {
      return await saveComplianceProfileFn({ data: payload });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["compliance-profile"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["contracts"] });
      toast.success("Compliance profile updated successfully!");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update compliance profile");
    },
  });

  const handleSave = () => {
    if (!entityName.trim()) {
      toast.error("Entity name is required");
      return;
    }
    saveMutation.mutate({
      entity_name: entityName.trim(),
      headquarters_country: hqCountry,
      is_publicly_traded: isPublic,
      industry_vertical: industry,
      processes_eu_data: processesEu,
      processes_us_health_data: processesHealth,
      processes_us_consumer_data: processesUsConsumer,
      processes_digital_payments: processesPayments,
      develops_or_uses_ai: developsAi,
      cloud_providers: cloudProviders,
    });
  };

  const toggleCloud = (provider: string) => {
    setCloudProviders((prev) =>
      prev.includes(provider)
        ? prev.length > 1
          ? prev.filter((p) => p !== provider)
          : prev
        : [...prev, provider]
    );
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-5xl pb-12">
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DEDBD1] pb-5">
          <div className="space-y-1.5">
            {profile?.is_onboarded && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#DEDBD1] bg-[#C7E3DE] px-3 py-0.5 font-mono text-[11px] font-medium text-[#082738]">
                  Onboarded &middot; Active Scope
                </span>
              </div>
            )}
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Compliance scope &amp; statutory profile
            </h1>
          </div>

          <button
            onClick={handleSave}
            disabled={saveMutation.isPending || isLoading}
            className="coastal-pill-btn px-5 py-2.5 text-[13px] font-medium min-h-[44px] inline-flex items-center gap-2 shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {saveMutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: Configuration Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Entity & Incorporation */}
            <div className="coastal-card p-6 space-y-5">
              <h2 className="font-editorial text-[20px] text-[#082738] flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#082738]" /> Entity &amp; domicile
              </h2>

              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[#082738]">
                  Legal entity name
                </label>
                <input
                  type="text"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  placeholder="e.g. Apex FinTech Ltd."
                  className="coastal-input w-full"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[#082738]">
                    Primary incorporation (HQ)
                  </label>
                  <select
                    value={hqCountry}
                    onChange={(e) => setHqCountry(e.target.value)}
                    className="coastal-input w-full"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[#082738]">
                    Industry sector
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="coastal-input w-full"
                  >
                    {INDUSTRIES.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-[#082738]" />
                    <span className="text-[13px] font-semibold text-[#082738]">Publicly traded / listed entity</span>
                  </div>
                  <p className="text-[12px] text-[#082738]/70">
                    Enforces Sarbanes-Oxley (SOX &sect;302/&sect;404) internal audit controls and officer certifications.
                  </p>
                </div>
                <Switch checked={isPublic} onCheckedChange={setIsPublic} />
              </div>
            </div>

            {/* 2. Operational Footprint & Data Subjects */}
            <div className="coastal-card p-6 space-y-4">
              <h2 className="font-editorial text-[20px] text-[#082738] flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[#082738]" /> Data operations &amp; statutory triggers
              </h2>
              <p className="text-[13px] text-[#082738]/70">
                Toggling these switches dynamically activates statutory frameworks and reconfigures contract extraction checks:
              </p>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-[#082738]">Process European (EU/EEA) Residents&apos; Data</span>
                      <Badge className="text-[10px] font-mono border border-[#DEDBD1] bg-[#C4E0EB] text-[#082738]">EU GDPR</Badge>
                    </div>
                    <p className="text-[12px] text-[#082738]/70">
                      Triggers Article 5 Data Minimization, Article 33 72-hour breach notices, and Article 44 transfer safeguards.
                    </p>
                  </div>
                  <Switch checked={processesEu} onCheckedChange={setProcessesEu} />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-[#082738]">Process Digital Payments &amp; Transactions</span>
                      <Badge className="text-[10px] font-mono border border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]">BB DPS 2023</Badge>
                    </div>
                    <p className="text-[12px] text-[#082738]/70">
                      Mandates 2FA above BDT 5,000, card tokenization, and 6-hour incident disclosure.
                    </p>
                  </div>
                  <Switch checked={processesPayments} onCheckedChange={setProcessesPayments} />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-[#082738]">Handle US Protected Health Information (ePHI)</span>
                      <Badge className="text-[10px] font-mono border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">HIPAA</Badge>
                    </div>
                    <p className="text-[12px] text-[#082738]/70">
                      Enforces Business Associate Agreement (BAA) safeguards and 45 CFR &sect;164 encryption audits.
                    </p>
                  </div>
                  <Switch checked={processesHealth} onCheckedChange={setProcessesHealth} />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-[#082738]">Serve California / US Retail Consumers</span>
                      <Badge className="text-[10px] font-mono border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">CCPA/CPRA</Badge>
                    </div>
                    <p className="text-[12px] text-[#082738]/70">
                      Mandates opt-out sale disclosure, Global Privacy Control signals, and consumer data rights.
                    </p>
                  </div>
                  <Switch checked={processesUsConsumer} onCheckedChange={setProcessesUsConsumer} />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-[#082738]">Develop, Train, or Deploy AI / LLMs</span>
                      <Badge className="text-[10px] font-mono border border-[#DEDBD1] bg-[#C4E0EB] text-[#082738]">EU AI Act</Badge>
                    </div>
                    <p className="text-[12px] text-[#082738]/70">
                      Enforces High-Risk classification, model evaluation benchmarks, and training transparency.
                    </p>
                  </div>
                  <Switch checked={developsAi} onCheckedChange={setDevelopsAi} />
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <label className="text-[12px] font-medium text-[#082738]">
                  Active cloud infrastructure providers
                </label>
                <div className="flex flex-wrap gap-2">
                  {["aws", "gcp", "azure", "onprem"].map((provider) => {
                    const active = cloudProviders.includes(provider);
                    return (
                      <button
                        key={provider}
                        type="button"
                        onClick={() => toggleCloud(provider)}
                        className={`min-h-[40px] rounded-full border px-4 py-1.5 text-[12px] font-mono font-medium transition-colors cursor-pointer ${
                          active
                            ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                            : "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1] hover:bg-[#F4E5C3]/60"
                        }`}
                      >
                        {provider.toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Active Frameworks */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[14px] border border-[#DEDBD1] bg-[#C7E3DE] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#082738]/15 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="on-navy flex h-9 w-9 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC]">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-[20px] text-[#082738]">
                      Active legal frameworks
                    </h3>
                    <p className="text-[12px] text-[#082738]/75">
                      {deducedFrameworkIds.length} statutes currently in-scope
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#082738]">
                  Live Mapping
                </span>
              </div>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {deducedFrameworkIds.map((id) => {
                  const meta = FRAMEWORK_DESCRIPTIONS[id] || {
                    title: id,
                    citation: "Statutory Instrument",
                    jurisdiction: "International",
                  };
                  return (
                    <div
                      key={id}
                      className="rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] p-3.5 space-y-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#082738] shrink-0" />
                          <span className="text-[13px] font-semibold text-[#082738]">
                            {meta.title}
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] font-mono text-[#082738]/65 pl-6">
                        {meta.citation} &middot; {meta.jurisdiction}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-4 text-[12px] text-[#082738] leading-relaxed">
                <span className="font-semibold">Auto-wiring logic:</span> When you save changes, contract clause extraction, Federal Register alerts, and blast radius simulations automatically prioritize these frameworks.
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
