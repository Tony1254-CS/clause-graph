import { useState, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Building2,
  Globe2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Server,
  Cpu,
  CreditCard,
  HeartPulse,
  Scale,
  Users,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  saveComplianceProfileFn,
  deduceApplicableFrameworks,
  type ComplianceProfile,
  type SaveComplianceProfileInput,
} from "@/lib/compliance-profile.functions";

interface OnboardingModalProps {
  open: boolean;
  profile?: ComplianceProfile | null;
  onComplete: () => void;
}

const COUNTRIES = [
  { code: "BD", name: "Bangladesh 🇧🇩", flag: "🇧🇩" },
  { code: "US", name: "United States 🇺🇸", flag: "🇺🇸" },
  { code: "DE", name: "Germany (EU) 🇩🇪", flag: "🇩🇪" },
  { code: "FR", name: "France (EU) 🇫🇷", flag: "🇫🇷" },
  { code: "NL", name: "Netherlands (EU) 🇳🇱", flag: "🇳🇱" },
  { code: "IE", name: "Ireland (EU) 🇮🇪", flag: "🇮🇪" },
  { code: "GB", name: "United Kingdom 🇬🇧", flag: "🇬🇧" },
  { code: "SG", name: "Singapore 🇸🇬", flag: "🇸🇬" },
];

const INDUSTRIES = [
  { id: "saas", name: "B2B SaaS & Cloud Software", icon: Server },
  { id: "fintech", name: "FinTech & Digital Payments", icon: CreditCard },
  { id: "healthcare", name: "HealthTech & Life Sciences", icon: HeartPulse },
  { id: "ai", name: "AI & Machine Learning Provider", icon: Cpu },
  { id: "ecommerce", name: "E-Commerce & Consumer Retail", icon: Users },
  { id: "manufacturing", name: "Manufacturing & Export", icon: Building2 },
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

export function OnboardingModal({ open, profile, onComplete }: OnboardingModalProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [entityName, setEntityName] = useState(profile?.entity_name || "");
  const [hqCountry, setHqCountry] = useState(profile?.headquarters_country || "BD");
  const [isPublic, setIsPublic] = useState(profile?.is_publicly_traded || false);
  const [industry, setIndustry] = useState(profile?.industry_vertical || "saas");

  // Operational triggers
  const [processesEu, setProcessesEu] = useState(profile?.processes_eu_data || false);
  const [processesHealth, setProcessesHealth] = useState(profile?.processes_us_health_data || false);
  const [processesUsConsumer, setProcessesUsConsumer] = useState(profile?.processes_us_consumer_data || false);
  const [processesPayments, setProcessesPayments] = useState(profile?.processes_digital_payments || false);
  const [developsAi, setDevelopsAi] = useState(profile?.develops_or_uses_ai || false);
  const [cloudProviders, setCloudProviders] = useState<string[]>(profile?.cloud_providers || ["aws"]);

  // Dynamically deduced frameworks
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
      queryClient.invalidateQueries({ queryKey: ["compliance-profile"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast.success("Workspace compliance profile configured successfully!");
      onComplete();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save profile");
    },
  });

  const handleFinish = () => {
    const payload: SaveComplianceProfileInput = {
      entity_name: entityName.trim() || "My Organization",
      headquarters_country: hqCountry,
      is_publicly_traded: isPublic,
      industry_vertical: industry,
      processes_eu_data: processesEu,
      processes_us_health_data: processesHealth,
      processes_us_consumer_data: processesUsConsumer,
      processes_digital_payments: processesPayments,
      develops_or_uses_ai: developsAi,
      cloud_providers: cloudProviders,
    };
    saveMutation.mutate(payload);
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
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onComplete()}>
      <DialogContent
        className="max-w-2xl max-h-[92vh] w-[95vw] flex flex-col overflow-hidden rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-0 shadow-[6px_6px_0_#111111] sm:max-w-2xl"
      >
        <div className="relative overflow-y-auto max-h-[92vh] flex flex-col justify-between space-y-4">
          <div>
            {/* Header */}
            <DialogHeader className="border-b-2 border-[#111111] bg-[#FFF08A] p-5 sm:p-6 space-y-2 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#0B7A4B] text-white">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#111111]">
                      Enterprise Workspace Setup
                    </span>
                    <DialogTitle className="font-display text-xl uppercase tracking-wide text-[#111111] sm:text-2xl">
                      Configure Compliance Profile
                    </DialogTitle>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 font-mono text-xs font-bold text-[#111111]">
                    <span className={`px-2.5 py-0.5 rounded-full border-2 border-[#111111] ${step >= 1 ? "bg-[#0B7A4B] text-white" : "bg-[#FFFFFF]"}`}>1</span>
                    <span>/</span>
                    <span className={`px-2.5 py-0.5 rounded-full border-2 border-[#111111] ${step >= 2 ? "bg-[#0B7A4B] text-white" : "bg-[#FFFFFF]"}`}>2</span>
                    <span>/</span>
                    <span className={`px-2.5 py-0.5 rounded-full border-2 border-[#111111] ${step >= 3 ? "bg-[#0B7A4B] text-white" : "bg-[#FFFFFF]"}`}>3</span>
                  </div>
                </div>
              </div>
              <DialogDescription className="text-xs text-[#111111]/85 sm:text-sm">
                ClauseGraph tailors statutory ontology, contract extraction, and blast radius calculations to your business.
              </DialogDescription>
            </DialogHeader>

            <div className="p-5 sm:p-6">
              {/* Step 1: Entity & Base Location */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                      Legal Entity / Organization Name <span className="text-[#D9391E]">*</span>
                    </label>
                    <input
                      type="text"
                      value={entityName}
                      onChange={(e) => setEntityName(e.target.value)}
                      placeholder="e.g. Acme FinTech Technologies Ltd."
                      className="brio-input"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                        Headquarters / Incorporation
                      </label>
                      <select
                        value={hqCountry}
                        onChange={(e) => setHqCountry(e.target.value)}
                        className="brio-input"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                        Primary Industry Vertical
                      </label>
                      <select
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        className="brio-input"
                      >
                        {INDUSTRIES.map((ind) => (
                          <option key={ind.id} value={ind.id}>
                            {ind.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <Scale className="h-4 w-4 text-[#0B7A4B]" />
                          <span className="text-xs font-bold text-[#111111]">Publicly Traded / Exchange-Listed Entity</span>
                        </div>
                        <p className="text-[11px] text-[#4A4A4A]">
                          Enable if your company is listed on stock exchanges (triggers Sarbanes-Oxley SOX §302/§404 internal control audits).
                        </p>
                      </div>
                      <Switch checked={isPublic} onCheckedChange={setIsPublic} />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Industry & Data Footprint */}
              {step === 2 && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-[#4A4A4A]">
                    Select your company's operational footprint and data processing activities:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      onClick={() => setProcessesEu(!processesEu)}
                      className={`flex items-start justify-between gap-3 rounded-[18px] border-2 border-[#111111] p-3 transition-all cursor-pointer ${
                        processesEu
                          ? "bg-[#7EC8F5] shadow-[3px_3px_0_#111111]"
                          : "bg-[#FBF6E6] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Globe2 className="h-3.5 w-3.5 text-[#111111] shrink-0" />
                          <span className="text-xs font-bold text-[#111111] leading-tight">EU/EEA Data</span>
                          <Badge className="text-[9px] px-1.5 py-0 font-mono border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                            GDPR
                          </Badge>
                        </div>
                        <p className="text-[11px] text-[#4A4A4A] leading-normal">
                          72h breach notices &amp; transfer restrictions.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={processesEu} onCheckedChange={setProcessesEu} />
                      </div>
                    </div>

                    <div
                      onClick={() => setProcessesPayments(!processesPayments)}
                      className={`flex items-start justify-between gap-3 rounded-[18px] border-2 border-[#111111] p-3 transition-all cursor-pointer ${
                        processesPayments
                          ? "bg-[#8FE3B8] shadow-[3px_3px_0_#111111]"
                          : "bg-[#FBF6E6] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <CreditCard className="h-3.5 w-3.5 text-[#111111] shrink-0" />
                          <span className="text-xs font-bold text-[#111111] leading-tight">Digital Payments</span>
                          <Badge className="text-[9px] px-1.5 py-0 font-mono border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                            BB 2023
                          </Badge>
                        </div>
                        <p className="text-[11px] text-[#4A4A4A] leading-normal">
                          2FA, tokenisation, fraud detection compliance.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={processesPayments} onCheckedChange={setProcessesPayments} />
                      </div>
                    </div>

                    <div
                      onClick={() => setProcessesHealth(!processesHealth)}
                      className={`flex items-start justify-between gap-3 rounded-[18px] border-2 border-[#111111] p-3 transition-all cursor-pointer ${
                        processesHealth
                          ? "bg-[#FFD1E3] shadow-[3px_3px_0_#111111]"
                          : "bg-[#FBF6E6] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <HeartPulse className="h-3.5 w-3.5 text-[#D9391E] shrink-0" />
                          <span className="text-xs font-bold text-[#111111] leading-tight">US Health Info (ePHI)</span>
                          <Badge className="text-[9px] px-1.5 py-0 font-mono border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                            HIPAA
                          </Badge>
                        </div>
                        <p className="text-[11px] text-[#4A4A4A] leading-normal">
                          BAA agreements &amp; encrypted health storage.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={processesHealth} onCheckedChange={setProcessesHealth} />
                      </div>
                    </div>

                    <div
                      onClick={() => setProcessesUsConsumer(!processesUsConsumer)}
                      className={`flex items-start justify-between gap-3 rounded-[18px] border-2 border-[#111111] p-3 transition-all cursor-pointer ${
                        processesUsConsumer
                          ? "bg-[#FFF08A] shadow-[3px_3px_0_#111111]"
                          : "bg-[#FBF6E6] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Users className="h-3.5 w-3.5 text-[#111111] shrink-0" />
                          <span className="text-xs font-bold text-[#111111] leading-tight">California / US Retail</span>
                          <Badge className="text-[9px] px-1.5 py-0 font-mono border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                            CCPA
                          </Badge>
                        </div>
                        <p className="text-[11px] text-[#4A4A4A] leading-normal">
                          Do-Not-Sell opt-out &amp; consumer disclosures.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={processesUsConsumer} onCheckedChange={setProcessesUsConsumer} />
                      </div>
                    </div>

                    <div
                      onClick={() => setDevelopsAi(!developsAi)}
                      className={`sm:col-span-2 flex items-start justify-between gap-3 rounded-[18px] border-2 border-[#111111] p-3 transition-all cursor-pointer ${
                        developsAi
                          ? "bg-[#D9B8F5] shadow-[3px_3px_0_#111111]"
                          : "bg-[#FBF6E6] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Cpu className="h-3.5 w-3.5 text-[#111111] shrink-0" />
                          <span className="text-xs font-bold text-[#111111] leading-tight">AI &amp; LLM Model Deployment</span>
                          <Badge className="text-[9px] px-1.5 py-0 font-mono border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                            EU AI Act 2024
                          </Badge>
                        </div>
                        <p className="text-[11px] text-[#4A4A4A] leading-normal">
                          High-Risk AI conformity assessments and human-in-the-loop oversight checks.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={developsAi} onCheckedChange={setDevelopsAi} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                      Primary Cloud Infrastructure
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {["aws", "gcp", "azure", "onprem"].map((provider) => {
                        const active = cloudProviders.includes(provider);
                        return (
                          <button
                            key={provider}
                            type="button"
                            onClick={() => toggleCloud(provider)}
                            className={`min-h-[40px] rounded-full border-2 border-[#111111] px-4 py-1.5 text-xs font-mono font-bold transition-all cursor-pointer ${
                              active
                                ? "bg-[#0B7A4B] text-white shadow-[2px_2px_0_#111111]"
                                : "bg-[#FBF6E6] text-[#111111] hover:bg-[#FFF08A]"
                            }`}
                          >
                            {provider.toUpperCase()}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Discovered Statutory Scope */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="rounded-[20px] border-2 border-[#111111] bg-[#8FE3B8] p-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#111111] bg-[#0B7A4B] text-white">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-base uppercase text-[#111111]">
                          Applicable Regulatory Scope Discovered
                        </h4>
                        <p className="text-xs text-[#111111]/85 mt-0.5">
                          Automatically mapped to your operational footprint and contract blast radius engine.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t-2 border-[#111111]">
                      <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                        <ShieldCheck className="h-3 w-3 text-[#0B7A4B]" />
                        {deducedFrameworkIds.length} Laws Enforced
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                        Continuous Audit Sync
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[290px] overflow-y-auto pr-1">
                    {deducedFrameworkIds.map((id) => {
                      const meta = FRAMEWORK_DESCRIPTIONS[id] || {
                        title: id,
                        citation: "Statutory Instrument",
                        jurisdiction: "International",
                      };

                      const getJurisdictionBadge = (j: string) => {
                        const lower = j.toLowerCase();
                        if (lower.includes("bangladesh")) return { label: "BD National", flag: "🇧🇩", bg: "bg-[#8FE3B8]" };
                        if (lower.includes("united states") || lower.includes("us") || lower.includes("california")) return { label: "US Federal", flag: "🇺🇸", bg: "bg-[#7EC8F5]" };
                        if (lower.includes("european")) return { label: "EU Statutory", flag: "🇪🇺", bg: "bg-[#D9B8F5]" };
                        return { label: j, flag: "🌐", bg: "bg-[#FFF08A]" };
                      };

                      const jBadge = getJurisdictionBadge(meta.jurisdiction);

                      return (
                        <div
                          key={id}
                          className="flex flex-col justify-between rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-3.5"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-bold text-xs text-[#111111] line-clamp-1">
                                {meta.title}
                              </span>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[9px] font-bold border border-[#111111] shrink-0 text-[#111111] ${jBadge.bg}`}>
                                <span>{jBadge.flag}</span>
                                <span>{jBadge.label}</span>
                              </span>
                            </div>
                            <p className="font-mono text-[10px] text-[#4A4A4A] line-clamp-1">
                              {meta.citation}
                            </p>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between border-t border-[#111111]/20 pt-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] text-[#0B7A4B] font-bold">
                              <span className="h-2 w-2 rounded-full bg-[#0B7A4B] inline-block" />
                              LIVE ENFORCEMENT
                            </span>
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A4B] shrink-0" />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-[#4A4A4A] text-center">
                    Your workspace starts with a clean portfolio. You can customize regulatory scope anytime in Settings.
                  </p>
                </div>
              )}

              {/* Footer Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#111111] pt-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                    className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onComplete}
                    className="text-xs font-bold text-[#4A4A4A] hover:text-[#111111] underline underline-offset-2 min-h-[44px] px-2 cursor-pointer"
                  >
                    Skip for now
                  </button>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 1 && !entityName.trim()) {
                        toast.error("Please enter your organization name");
                        return;
                      }
                      setStep((s) => (s + 1) as 1 | 2 | 3);
                    }}
                    className="brio-btn-green px-6 py-2 text-xs min-h-[44px]"
                  >
                    Continue <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={saveMutation.isPending}
                    onClick={handleFinish}
                    className="brio-btn-green px-6 py-2 text-xs min-h-[44px] disabled:opacity-50"
                  >
                    {saveMutation.isPending ? "Configuring..." : "Launch Clean Workspace"}
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
