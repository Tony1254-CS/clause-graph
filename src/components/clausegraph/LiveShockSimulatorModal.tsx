import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Zap, ShieldAlert, ArrowRight, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { useVoice } from "@/lib/voice.context";

export interface ShockScenario {
  id: string;
  jurisdiction: "BD" | "EU" | "US";
  flag: string;
  title: string;
  actName: string;
  statutoryInstrument: string;
  exposureDelta: string;
  affectedContracts: number;
  severity: "critical" | "regulatory";
  summary: string;
  voiceAnnouncement: string;
}

export const PRESET_SHOCK_SCENARIOS: ShockScenario[] = [
  {
    id: "bd-csa-sec8",
    jurisdiction: "BD",
    flag: "🇧🇩",
    title: "Bangladesh Cyber Security Act 2023 — Sec 8 Cloud Sovereignty Order",
    actName: "Cyber Security Act 2023 (Act No. 38 of 2023)",
    statutoryInstrument: "B.G. Press S.R.O. No. 248-Law/2023",
    exposureDelta: "+$450,000 USD",
    affectedContracts: 3,
    severity: "critical",
    summary:
      "ICT Division gazetted an emergency binding directive mandating in-country mirrored data residency for all Critical Information Infrastructure (CII). 3 active vendor MSAs cite the repealed Digital Security Act 2018 or lack localization warranties.",
    voiceAnnouncement:
      "Critical regulatory alert detected from Bangladesh. The Cyber Security Act 2023 Section 8 Emergency Order requires immediate contract remediation. 3 enterprise agreements violated with 450 thousand dollars in direct financial exposure.",
  },
  {
    id: "eu-dora-art30",
    jurisdiction: "EU",
    flag: "🇪🇺",
    title: "EU DORA Article 30 — ICT Subcontracting Restrictions (Candidate)",
    actName: "Digital Operational Resilience Act (Regulation (EU) 2022/2554)",
    statutoryInstrument: "EUR-Lex COM(2022) 540 final",
    exposureDelta: "+$180,000 USD",
    affectedContracts: 2,
    severity: "regulatory",
    summary:
      "EUR-Lex candidate version discovered introducing strict chained subcontractor oversight and supervisory exit audit clauses for cloud hosting providers.",
    voiceAnnouncement:
      "European Union regulatory update. EUR-Lex has published a candidate amendment for DORA Article 30. 2 subcontracting agreements require compliance review before audit cutoff.",
  },
  {
    id: "us-sec-24h",
    jurisdiction: "US",
    flag: "🇺🇸",
    title: "US SEC 24-Hour Material Incident Disclosure Directive",
    actName: "SEC Cybersecurity Risk Governance (17 CFR Part 229)",
    statutoryInstrument: "Release Nos. 33-11216; 34-97989",
    exposureDelta: "+$320,000 USD",
    affectedContracts: 4,
    severity: "critical",
    summary:
      "SEC enforcement update reduces material incident disclosure window from 72 hours to 24 hours. 4 vendor master agreements specifying 72h notification are now in direct statutory conflict.",
    voiceAnnouncement:
      "United States SEC compliance shock. Mandatory incident disclosure window reduced to 24 hours. 4 commercial agreements are now in direct SLA breach.",
  },
];

interface LiveShockSimulatorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShockInjected?: (scenario: ShockScenario) => void;
}

export function LiveShockSimulatorModal({
  open,
  onOpenChange,
  onShockInjected,
}: LiveShockSimulatorModalProps) {
  const [selectedId, setSelectedId] = useState<string>("bd-csa-sec8");
  const [injecting, setInjecting] = useState(false);
  const { speak } = useVoice();

  const selectedScenario =
    PRESET_SHOCK_SCENARIOS.find((s) => s.id === selectedId) || PRESET_SHOCK_SCENARIOS[0];

  const handleExecuteShock = () => {
    setInjecting(true);

    setTimeout(() => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("clausegraph:regulatory_shock", {
            detail: selectedScenario,
          })
        );
      }

      toast.error(`BREAKING REGULATORY AMENDMENT [${selectedScenario.jurisdiction}]`, {
        description: `${selectedScenario.title} — Exposure Increased by ${selectedScenario.exposureDelta}!`,
        duration: 8000,
      });

      speak(selectedScenario.voiceAnnouncement, {
        id: `shock-${selectedScenario.id}`,
        rate: 1.04,
      });

      onShockInjected?.(selectedScenario);
      setInjecting(false);
      onOpenChange(false);
    }, 600);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-0 shadow-[6px_6px_0_#111111]">
        {/* Header */}
        <div className="border-b-2 border-[#111111] bg-[#FFF08A] px-5 pt-5 pb-4 sm:px-6 shrink-0">
          <DialogHeader className="space-y-2 text-left">
            <div className="flex items-center gap-3 pr-8">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFFFFF] text-[#111111]">
                <Zap className="h-5 w-5 fill-[#FFF08A]" />
              </div>
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A4A4A]">
                  Live Demonstration Engine
                </span>
                <DialogTitle className="font-display text-xl tracking-wide text-[#111111] uppercase sm:text-2xl">
                  Simulate Live Statutory Shock
                </DialogTitle>
              </div>
            </div>
            <DialogDescription className="text-xs leading-relaxed text-[#111111]/85">
              Select an overnight regulatory gazette to inject into the live portfolio. Demonstrates real-time autonomous detection, blast radius recalculation, notification dispatch, and voice advisory.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 sm:px-6 space-y-4 bg-[#FFFFFF]">
          <div className="space-y-2.5">
            {PRESET_SHOCK_SCENARIOS.map((scenario) => {
              const isSelected = scenario.id === selectedId;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => setSelectedId(scenario.id)}
                  className={`w-full min-h-[48px] text-left rounded-[18px] border-2 border-[#111111] p-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#FFD1E3] shadow-[4px_4px_0_#111111]"
                      : "bg-[#FBF6E6] hover:bg-[#FFFFFF]"
                  }`}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="text-lg shrink-0" aria-hidden="true">{scenario.flag}</span>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[#111111] leading-snug">
                          {scenario.title}
                        </h4>
                        <p className="font-mono text-[10px] text-[#4A4A4A] truncate mt-0.5">
                          {scenario.statutoryInstrument}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 sm:text-right flex items-center justify-between sm:block">
                      <span className="inline-block rounded-full border-2 border-[#111111] bg-[#D9391E] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                        {scenario.exposureDelta}
                      </span>
                      <p className="font-mono text-[10px] font-semibold text-[#4A4A4A] sm:mt-1">
                        {scenario.affectedContracts} contracts
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-[#D9391E]" /> Expected Cascade Reaction
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                <Volume2 className="h-3 w-3" /> Voice Narration Active
              </span>
            </div>
            <p className="text-xs text-[#4A4A4A] leading-relaxed">
              {selectedScenario.summary}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 sm:px-6 border-t-2 border-[#111111] bg-[#FBF6E6] flex flex-wrap items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={injecting}
            onClick={handleExecuteShock}
            className="brio-btn-primary px-5 py-2 text-xs min-h-[44px] disabled:opacity-50"
          >
            {injecting ? (
              <>Injecting Telemetry...</>
            ) : (
              <>
                <Zap className="h-3.5 w-3.5 fill-current" />
                Execute Live Shock
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
