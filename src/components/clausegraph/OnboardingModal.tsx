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

const FRAMEWORK_DESCRIPTIONS: Record<
  string,
  { title: string; citation: string; jurisdiction: string }
> = {
  "REG-BD-CSO-2025": {
    title: "Cyber Security Act 2026",
    citation: "Act No. 81 of 2026",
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
  const [processesHealth, setProcessesHealth] = useState(
    profile?.processes_us_health_data || false,
  );
  const [processesUsConsumer, setProcessesUsConsumer] = useState(
    profile?.processes_us_consumer_data || false,
  );
  const [processesPayments, setProcessesPayments] = useState(
    profile?.processes_digital_payments || false,
  );
  const [developsAi, setDevelopsAi] = useState(profile?.develops_or_uses_ai || false);
  const [cloudProviders, setCloudProviders] = useState<string[]>(
    profile?.cloud_providers || ["aws"],
  );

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
  }, [
    hqCountry,
    isPublic,
    industry,
    processesEu,
    processesHealth,
    processesUsConsumer,
    processesPayments,
    developsAi,
  ]);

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
        : [...prev, provider],
    );
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onComplete()}>
      <DialogContent className="max-w-2xl max-h-[92vh] w-[95vw] flex flex-col overflow-hidden rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-0 sm:max-w-2xl">
        <div className="relative overflow-y-auto max-h-[92vh] flex flex-col justify-between space-y-4">
          <div>
            {/* Header */}
            <DialogHeader className="border-b border-[#DEDBD1] bg-[#BDE1F5] p-6 space-y-2 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
                <div className="flex items-center gap-3">
                  <div className="on-navy flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-[#082738]/75">Workspace setup</span>
                    <DialogTitle className="font-editorial text-xl text-[#082738] sm:text-2xl">
                      Configure compliance profile
                    </DialogTitle>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#082738]">
                  <span
                    className={`px-3 py-1 rounded-full ${step >= 1 ? "bg-[#082738] text-[#FDF8EC]" : "bg-[#FDF8EC] text-[#082738]"}`}
                  >
                    1
                  </span>
                  <span>/</span>
                  <span
                    className={`px-3 py-1 rounded-full ${step >= 2 ? "bg-[#082738] text-[#FDF8EC]" : "bg-[#FDF8EC] text-[#082738]"}`}
                  >
                    2
                  </span>
                  <span>/</span>
                  <span
                    className={`px-3 py-1 rounded-full ${step >= 3 ? "bg-[#082738] text-[#FDF8EC]" : "bg-[#FDF8EC] text-[#082738]"}`}
                  >
                    3
                  </span>
                </div>
              </div>
              <DialogDescription className="text-sm text-[#082738]/80">
                ClauseGraph tailors statutory ontology, contract extraction, and blast radius
                calculations to your business.
              </DialogDescription>
            </DialogHeader>

            <div className="p-6">
              {/* Step 1: Entity & Base Location */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#082738]">
                      Legal entity or organization name *
                    </label>
                    <input
                      type="text"
                      value={entityName}
                      onChange={(e) => setEntityName(e.target.value)}
                      placeholder="e.g. Acme FinTech Technologies Ltd."
                      className="coastal-input w-full"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-[#082738]">
                        Headquarters / incorporation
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
                      <label className="text-sm font-medium text-[#082738]">
                        Primary industry vertical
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

                  <div className="rounded-[24px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Scale className="h-4 w-4 text-[#082738]" />
                          <span className="text-sm font-medium text-[#082738]">
                            Publicly traded / exchange-listed entity
                          </span>
                        </div>
                        <p className="text-xs text-[#082738]/75">
                          Enable if your company is listed on stock exchanges (triggers
                          Sarbanes-Oxley SOX §302/§404 internal control audits).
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
                  <p className="text-sm text-[#082738]/75">
                    Select your company&apos;s operational footprint and data processing activities:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      onClick={() => setProcessesEu(!processesEu)}
                      className={`flex items-start justify-between gap-3 rounded-[24px] border p-4 transition-colors cursor-pointer ${
                        processesEu
                          ? "border-[#082738] bg-[#C4E0EB]"
                          : "border-[#DEDBD1] bg-[#FDF8EC] hover:bg-[#EEEBE5]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Globe2 className="h-4 w-4 text-[#082738] shrink-0" />
                          <span className="text-sm font-medium text-[#082738] leading-tight">
                            EU/EEA Data
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            GDPR
                          </Badge>
                        </div>
                        <p className="text-xs text-[#082738]/75 leading-normal">
                          72h breach notices &amp; transfer restrictions.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={processesEu} onCheckedChange={setProcessesEu} />
                      </div>
                    </div>

                    <div
                      onClick={() => setProcessesPayments(!processesPayments)}
                      className={`flex items-start justify-between gap-3 rounded-[24px] border p-4 transition-colors cursor-pointer ${
                        processesPayments
                          ? "border-[#082738] bg-[#C7E3DE]"
                          : "border-[#DEDBD1] bg-[#FDF8EC] hover:bg-[#EEEBE5]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <CreditCard className="h-4 w-4 text-[#082738] shrink-0" />
                          <span className="text-sm font-medium text-[#082738] leading-tight">
                            Digital Payments
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            BB 2023
                          </Badge>
                        </div>
                        <p className="text-xs text-[#082738]/75 leading-normal">
                          2FA, tokenisation, fraud detection compliance.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch
                          checked={processesPayments}
                          onCheckedChange={setProcessesPayments}
                        />
                      </div>
                    </div>

                    <div
                      onClick={() => setProcessesHealth(!processesHealth)}
                      className={`flex items-start justify-between gap-3 rounded-[24px] border p-4 transition-colors cursor-pointer ${
                        processesHealth
                          ? "border-[#082738] bg-[#F4E5C3]"
                          : "border-[#DEDBD1] bg-[#FDF8EC] hover:bg-[#EEEBE5]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <HeartPulse className="h-4 w-4 text-[#082738] shrink-0" />
                          <span className="text-sm font-medium text-[#082738] leading-tight">
                            US Health Info (ePHI)
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            HIPAA
                          </Badge>
                        </div>
                        <p className="text-xs text-[#082738]/75 leading-normal">
                          BAA agreements &amp; encrypted health storage.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={processesHealth} onCheckedChange={setProcessesHealth} />
                      </div>
                    </div>

                    <div
                      onClick={() => setProcessesUsConsumer(!processesUsConsumer)}
                      className={`flex items-start justify-between gap-3 rounded-[24px] border p-4 transition-colors cursor-pointer ${
                        processesUsConsumer
                          ? "border-[#082738] bg-[#BDE1F5]"
                          : "border-[#DEDBD1] bg-[#FDF8EC] hover:bg-[#EEEBE5]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Users className="h-4 w-4 text-[#082738] shrink-0" />
                          <span className="text-sm font-medium text-[#082738] leading-tight">
                            California / US Retail
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            CCPA
                          </Badge>
                        </div>
                        <p className="text-xs text-[#082738]/75 leading-normal">
                          Do-Not-Sell opt-out &amp; consumer disclosures.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch
                          checked={processesUsConsumer}
                          onCheckedChange={setProcessesUsConsumer}
                        />
                      </div>
                    </div>

                    <div
                      onClick={() => setDevelopsAi(!developsAi)}
                      className={`sm:col-span-2 flex items-start justify-between gap-3 rounded-[24px] border p-4 transition-colors cursor-pointer ${
                        developsAi
                          ? "border-[#082738] bg-[#C4E0EB]"
                          : "border-[#DEDBD1] bg-[#FDF8EC] hover:bg-[#EEEBE5]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Cpu className="h-4 w-4 text-[#082738] shrink-0" />
                          <span className="text-sm font-medium text-[#082738] leading-tight">
                            AI &amp; LLM Model Deployment
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            EU AI Act 2024
                          </Badge>
                        </div>
                        <p className="text-xs text-[#082738]/75 leading-normal">
                          High-Risk AI conformity assessments and human-in-the-loop oversight
                          checks.
                        </p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0 pt-0.5">
                        <Switch checked={developsAi} onCheckedChange={setDevelopsAi} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="text-sm font-medium text-[#082738]">
                      Primary cloud infrastructure
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {["aws", "gcp", "azure", "onprem"].map((provider) => {
                        const active = cloudProviders.includes(provider);
                        return (
                          <button
                            key={provider}
                            type="button"
                            onClick={() => toggleCloud(provider)}
                            className={`min-h-[44px] rounded-full px-5 py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer ${
                              active
                                ? "bg-[#082738] text-[#FDF8EC]"
                                : "border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#EEEBE5]"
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
                  <div className="rounded-[24px] bg-[#C7E3DE] p-5">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#082738] text-[#FDF8EC]">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-editorial text-lg text-[#082738]">
                          Applicable regulatory scope discovered
                        </h4>
                        <p className="text-xs text-[#082738]/80 mt-0.5">
                          Automatically mapped to your operational footprint and contract blast
                          radius engine.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#082738]/15 pt-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF8EC] px-3 py-1 text-xs font-medium text-[#082738]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {deducedFrameworkIds.length} laws enforced
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
                        Continuous audit sync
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
                        if (lower.includes("bangladesh"))
                          return { label: "BD National", flag: "🇧🇩", bg: "bg-[#C7E3DE]" };
                        if (
                          lower.includes("united states") ||
                          lower.includes("us") ||
                          lower.includes("california")
                        )
                          return { label: "US Federal", flag: "🇺🇸", bg: "bg-[#BDE1F5]" };
                        if (lower.includes("european"))
                          return { label: "EU Statutory", flag: "🇪🇺", bg: "bg-[#C4E0EB]" };
                        return { label: j, flag: "🌐", bg: "bg-[#F4E5C3]" };
                      };

                      const jBadge = getJurisdictionBadge(meta.jurisdiction);

                      return (
                        <div
                          key={id}
                          className="flex flex-col justify-between rounded-[20px] border border-[#DEDBD1] bg-[#FDF8EC] p-4"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-medium text-xs text-[#082738] line-clamp-1">
                                {meta.title}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 text-[#082738] ${jBadge.bg}`}
                              >
                                <span>{jBadge.flag}</span>
                                <span>{jBadge.label}</span>
                              </span>
                            </div>
                            <p className="font-mono text-[11px] text-[#082738]/70 line-clamp-1">
                              {meta.citation}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-[#DEDBD1] pt-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#082738]">
                              <span className="h-2 w-2 rounded-full bg-[#082738] inline-block" />
                              Live enforcement
                            </span>
                            <CheckCircle2 className="h-4 w-4 text-[#082738] shrink-0" />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs text-[#082738]/70 text-center">
                    Your workspace starts with a clean portfolio. You can customize regulatory scope
                    anytime in Settings.
                  </p>
                </div>
              )}

              {/* Footer Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DEDBD1] pt-5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                    className="coastal-pill-outline min-h-[44px] px-5 text-sm"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onComplete}
                    className="text-sm font-medium text-[#082738]/70 hover:text-[#082738] underline underline-offset-4 min-h-[44px] px-2 cursor-pointer"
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
                    className="coastal-pill-btn min-h-[44px] px-6 text-sm"
                  >
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={saveMutation.isPending}
                    onClick={handleFinish}
                    className="coastal-pill-btn min-h-[44px] px-6 text-sm"
                  >
                    {saveMutation.isPending ? "Configuring..." : "Launch workspace"}
                    <CheckCircle2 className="h-4 w-4" />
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
