import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Loader2,
  Wand2,
  Copy,
  FileDown,
  Check,
  ShieldAlert,
  ClipboardList,
} from "lucide-react";
import { generateActionPlan } from "@/lib/action-plan.functions";
import type { ActionPlan, ActionPlanInput, TechPriority } from "@/lib/action-plan-types";
import { StaleCitationVerificationPanel } from "./StaleCitationVerificationPanel";

const PRIORITY_DOT: Record<TechPriority, string> = {
  P0: "bg-[var(--risk)]",
  P1: "bg-[var(--brass)]",
  P2: "bg-muted-foreground/60",
};

function planToMarkdown(plan: ActionPlan, regulationText: string): string {
  const lines: string[] = [];
  lines.push("# ClauseGraph Compliance Action Plan");
  lines.push("");
  lines.push(`_Generated ${new Date().toISOString()}_`);
  lines.push("");
  lines.push(
    "> Draft output for legal review. Every amendment below is a suggestion, never a final position.",
  );
  lines.push("");
  lines.push("## Proposed regulation");
  lines.push("");
  lines.push(regulationText);
  lines.push("");
  lines.push("## Updated policy draft");
  lines.push("");
  lines.push(plan.policy_draft);
  lines.push("");
  lines.push("## Contract amendments (for legal review)");
  lines.push("");
  plan.amendments.forEach((a) => {
    lines.push(`- **${a.contract_id} — ${a.contract_name}**`);
    lines.push(`  - Suggestion: ${a.suggestion}`);
    if (a.rationale) lines.push(`  - Rationale: ${a.rationale}`);
  });
  lines.push("");
  lines.push("## Technical fix checklist");
  lines.push("");
  plan.tech_fixes.forEach((t) => {
    lines.push(`- [ ] **${t.priority}** — ${t.title}`);
    if (t.detail) lines.push(`      ${t.detail}`);
  });
  return lines.join("\n");
}

async function exportPdf(plan: ActionPlan, regulationText: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const margin = 56;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = margin;

  const ensure = (need: number) => {
    if (y + need > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeWrapped = (
    text: string,
    size: number,
    style: "normal" | "bold" = "normal",
    gap = 4,
  ) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, width);
    for (const line of lines) {
      ensure(size + gap);
      doc.text(line, margin, y);
      y += size + gap;
    }
  };

  writeWrapped("ClauseGraph Compliance Action Plan", 18, "bold", 6);
  writeWrapped(`Generated ${new Date().toLocaleString()}`, 9, "normal", 8);
  y += 6;

  doc.setDrawColor(180);
  doc.line(margin, y, margin + width, y);
  y += 14;

  writeWrapped(
    "Draft output for legal review. Every amendment below is a suggestion, never a final position.",
    10,
    "bold",
    10,
  );

  writeWrapped("Proposed regulation", 12, "bold", 6);
  writeWrapped(regulationText, 10, "normal", 3);
  y += 10;

  writeWrapped("Updated policy draft", 12, "bold", 6);
  writeWrapped(plan.policy_draft, 10, "normal", 3);
  y += 10;

  writeWrapped("Contract amendments (for legal review)", 12, "bold", 6);
  plan.amendments.forEach((a) => {
    writeWrapped(`${a.contract_id} — ${a.contract_name}`, 10, "bold", 2);
    writeWrapped(`Suggestion: ${a.suggestion}`, 10, "normal", 2);
    if (a.rationale) writeWrapped(`Rationale: ${a.rationale}`, 10, "normal", 2);
    y += 4;
  });
  y += 6;

  writeWrapped("Technical fix checklist", 12, "bold", 6);
  plan.tech_fixes.forEach((t) => {
    writeWrapped(`[ ] ${t.priority} — ${t.title}`, 10, "bold", 2);
    if (t.detail) writeWrapped(t.detail, 10, "normal", 2);
    y += 4;
  });

  doc.save(`clausegraph-action-plan-${Date.now()}.pdf`);
}

type Props = {
  regulationText: string;
  summary?: string;
  impacts: ActionPlanInput["impacts"];
  variant?: "reactive" | "forecast";
};

export function ActionPlanPanel({ regulationText, summary, impacts, variant = "reactive" }: Props) {
  const isForecast = variant === "forecast";
  const runPlan = useServerFn(generateActionPlan);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [plan, setPlan] = useState<ActionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [doneFixes, setDoneFixes] = useState<Set<string>>(new Set());


  async function onGenerate() {
    if (status === "loading") return;
    setStatus("loading");
    setError(null);
    setPlan(null);
    try {
      const res = await runPlan({
        data: { regulationText, summary, impacts },
      });
      setPlan(res);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate action plan");
      setStatus("error");
    }
  }

  async function onCopy() {
    if (!plan) return;
    await navigator.clipboard.writeText(planToMarkdown(plan, regulationText));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (status === "idle") {
    return (
      <div className="glass-panel p-5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--brass)]">
            {isForecast ? "Anticipatory step" : "Next step"}
          </p>
          <p className="mt-1 text-[13px] text-foreground">
            {isForecast
              ? "Draft a preemptive remediation plan before this amendment could be enacted."
              : "Turn this simulation into a structured remediation plan."}
          </p>
        </div>
        <button
          onClick={onGenerate}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--brass)] px-4 py-2.5 text-[13px] font-semibold text-[var(--primary-foreground)] shadow-[var(--glow-brass)] transition-all duration-200 ease-out hover:-translate-y-px hover:bg-[var(--brass-strong)] active:scale-[0.98]"
        >
          <Wand2 className="h-3.5 w-3.5" strokeWidth={2} />
          Generate Action Plan
        </button>

      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className="brio-card p-6 flex items-center gap-3">
        <Loader2 className="h-4 w-4 animate-spin text-[#0B7A4B]" strokeWidth={2.5} />
        <p className="text-sm font-medium text-[#4A4A4A]">
          Drafting policy, amendments, and technical checklist...
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="brio-card p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#D9391E]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#D9391E]" />
          {error}
        </p>
        <button
          onClick={onGenerate}
          className="mt-4 brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
        >
          Retry &rarr;
        </button>
      </div>
    );
  }

  if (!plan) return null;

  return (
    <div className="brio-card p-5 sm:p-6 flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#111111] pb-4">
        <div>
          <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
            <ClipboardList className="h-3.5 w-3.5 mr-1 inline" /> Action Plan
          </span>
          <h3 className="mt-2 font-display text-2xl sm:text-3xl uppercase tracking-tight text-[#111111]">
            Draft Remediation
          </h3>
          <p className="mt-1 font-mono text-[11px] text-[#4A4A4A]">
            {new Date().toLocaleString()}
            {plan.fallback && " · demo fallback"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onCopy}
            className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0B7A4B]" strokeWidth={2.5} />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={2} />
                Copy
              </>
            )}
          </button>
          <button
            onClick={() => exportPdf(plan, regulationText)}
            className="brio-btn-green px-4 py-2 text-xs min-h-[44px]"
          >
            <FileDown className="h-3.5 w-3.5" strokeWidth={2} />
            Export PDF
          </button>
        </div>
      </header>

      {/* Stale-Citation Detection & Verification Audit Panel */}
      {plan.citation_verification && (
        <StaleCitationVerificationPanel verification={plan.citation_verification} />
      )}

      <div className="rounded-[18px] border-2 border-[#111111] bg-[#FFF08A] p-4">
        <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#111111]">
          <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2} />
          Draft output — for legal review
        </p>
        <p className="mt-1.5 text-xs leading-[1.6] text-[#111111]/85">
          Every amendment below is a suggestion. Nothing here is a final legal position;
          route through counsel before adopting.
        </p>
      </div>

      <section>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A] mb-2">
          Updated policy draft
        </p>
        <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 text-sm leading-[1.7] text-[#111111]">
          {plan.policy_draft}
        </div>
      </section>

      <section>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A] mb-3">
          Contract amendments
        </p>
        <ul className="flex flex-col gap-3">
          {plan.amendments.map((a, idx) => (
            <li
              key={`${a.contract_id}-${idx}`}
              className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="min-w-0 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#111111] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0B7A4B]">
                    {a.contract_id}
                  </span>
                  <span className="text-sm font-bold text-[#111111]">{a.contract_name}</span>
                </div>
                <span className="rounded-full border border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                  For legal review
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-[1.65] text-[#111111]">
                {a.suggestion}
              </p>
              {a.rationale && (
                <p className="mt-2 text-xs leading-[1.55] text-[#4A4A4A]">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111] mr-1.5">
                    Why:
                  </span>
                  {a.rationale}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A] mb-3">
          Technical fix checklist
        </p>
        <ul className="flex flex-col gap-2.5">
          {plan.tech_fixes.map((t, idx) => {
            const key = `${t.title}-${idx}`;
            const done = doneFixes.has(key);
            return (
              <li
                key={key}
                className={`rounded-[18px] border-2 border-[#111111] bg-[#FFFFFF] p-3.5 flex items-start gap-3 transition-opacity ${
                  done ? "opacity-60" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={(e) =>
                    setDoneFixes((prev) => {
                      const next = new Set(prev);
                      if (e.target.checked) next.add(key);
                      else next.delete(key);
                      return next;
                    })
                  }
                  className="mt-0.5 h-5 w-5 accent-[#0B7A4B] cursor-pointer shrink-0"
                  aria-label={`Mark ${t.title} done`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`h-2 w-2 rounded-full border border-[#111111] ${PRIORITY_DOT[t.priority]}`} />
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B7A4B]">
                      {t.priority}
                    </span>
                    <span
                      className={`text-sm font-bold text-[#111111] ${done ? "line-through" : ""}`}
                    >
                      {t.title}
                    </span>
                  </div>
                  {t.detail && (
                    <p className="mt-1 text-xs leading-[1.55] text-[#4A4A4A]">
                      {t.detail}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
