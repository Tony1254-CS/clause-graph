import { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type {
  CitationVerificationFinding,
  CitationVerificationStatus,
  CitationVerificationSummary,
} from "@/lib/citation-verify.types";

const STATUS_CONFIG: Record<
  CitationVerificationStatus,
  {
    label: string;
    badgeClass: string;
    icon: typeof ShieldCheck;
    description: string;
  }
> = {
  VERIFIED: {
    label: "VERIFIED",
    badgeClass: "bg-[#8FE3B8] text-[#111111] border-[#111111]",
    icon: CheckCircle2,
    description: "Statute confirmed in active force in official gazette/records.",
  },
  AMENDED: {
    label: "AMENDED",
    badgeClass: "bg-[#FFF08A] text-[#111111] border-[#111111]",
    icon: Clock,
    description: "Subsequent legislative amendments enacted. Review current amendment text.",
  },
  REPEALED: {
    label: "REPEALED",
    badgeClass: "bg-[#D9391E] text-white border-[#111111]",
    icon: XCircle,
    description: "Statute formally repealed or rescinded. High legal liability risk.",
  },
  SUPERSEDED: {
    label: "SUPERSEDED",
    badgeClass: "bg-[#D9B8F5] text-[#111111] border-[#111111]",
    icon: AlertTriangle,
    description: "Replaced by a successor legal instrument or court decision.",
  },
  UNVERIFIED: {
    label: "UNVERIFIED",
    badgeClass: "bg-[#FBF6E6] text-[#111111] border-[#111111]",
    icon: HelpCircle,
    description: "No authoritative official gazette record found. Verify before reliance.",
  },
};

export function CitationVerificationBadge({
  status,
  className = "",
}: {
  status: CitationVerificationStatus;
  className?: string;
}) {
  const conf = STATUS_CONFIG[status] ?? STATUS_CONFIG.UNVERIFIED;
  const Icon = conf.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border uppercase tracking-wider ${conf.badgeClass} ${className}`}
      title={conf.description}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2} />
      {conf.label}
    </span>
  );
}

export function CitationFindingCard({
  finding,
}: {
  finding: CitationVerificationFinding;
}) {
  const [expanded, setExpanded] = useState(false);
  const { citation, status, matchedAuthority, warningMessage, reasons, officialSourceUrl } =
    finding;

  return (
    <div
      className={`rounded-[18px] border-2 border-[#111111] p-4 transition-colors ${
        status === "REPEALED" || status === "SUPERSEDED"
          ? "bg-[#FFD1E3]"
          : status === "AMENDED"
            ? "bg-[#FFF08A]"
            : status === "UNVERIFIED"
              ? "bg-[#FBF6E6]"
              : "bg-[#8FE3B8]"
      }`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <CitationVerificationBadge status={status} />
            <h4 className="text-sm font-bold text-[#111111]">
              {citation.actTitle}
              {citation.section && (
                <span className="ml-1.5 text-[#0B7A4B] font-mono text-xs">
                  ({citation.section})
                </span>
              )}
            </h4>
            {citation.jurisdiction && (
              <span className="font-mono text-[10px] font-bold text-[#111111] uppercase border border-[#111111] bg-[#FFFFFF] px-2 py-0.5 rounded-full">
                {citation.jurisdiction}
              </span>
            )}
          </div>

          {warningMessage && (
            <p className="mt-2.5 text-xs font-bold text-[#111111] leading-relaxed bg-[#FFFFFF] p-3 rounded-xl border-2 border-[#111111]">
              {warningMessage}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="min-h-[36px] rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-3 py-1 text-xs font-mono font-bold text-[#111111] hover:bg-[#FBF6E6] inline-flex items-center gap-1 cursor-pointer"
        >
          {expanded ? "Hide Audit" : "Audit Details"}
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3.5 pt-3.5 border-t-2 border-[#111111] space-y-2.5 text-xs text-[#111111] rounded-xl bg-[#FFFFFF] p-3.5 border-2">
          {citation.contextSnippet && (
            <div>
              <span className="font-mono text-[10px] font-bold uppercase text-[#4A4A4A] block mb-1">
                Cited in context:
              </span>
              <p className="italic text-[#111111] bg-[#FBF6E6] p-2.5 rounded-lg border border-[#111111]/30">
                &ldquo;{citation.contextSnippet}&rdquo;
              </p>
            </div>
          )}

          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#4A4A4A] block mb-1">
              Verification Evidence:
            </span>
            <ul className="list-disc pl-4 space-y-1">
              {reasons.map((r, i) => (
                <li key={i} className="text-[#111111]">
                  {r}
                </li>
              ))}
            </ul>
          </div>

          {matchedAuthority && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
              {matchedAuthority.effectiveDate && (
                <div>
                  <span className="text-[#4A4A4A]">Effective Date: </span>
                  <span className="font-bold text-[#111111]">{matchedAuthority.effectiveDate}</span>
                </div>
              )}
              {matchedAuthority.amendedDate && (
                <div>
                  <span className="text-[#0B7A4B] font-bold">Last Amended: </span>
                  <span className="font-bold text-[#111111]">{matchedAuthority.amendedDate}</span>
                </div>
              )}
              {matchedAuthority.repealedDate && (
                <div>
                  <span className="text-[#D9391E] font-bold">Repealed Date: </span>
                  <span className="font-bold text-[#111111]">{matchedAuthority.repealedDate}</span>
                </div>
              )}
              {matchedAuthority.supersededBy && (
                <div className="sm:col-span-2">
                  <span className="text-[#0B7A4B] font-bold">Superseded By: </span>
                  <span className="text-[#111111] font-bold">{matchedAuthority.supersededBy}</span>
                </div>
              )}
            </div>
          )}

          {(officialSourceUrl || citation.sourceUrl) && (
            <div className="pt-2 flex flex-wrap items-center gap-3">
              {officialSourceUrl && (
                <a
                  href={officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#0B7A4B] font-bold hover:underline font-mono text-[11px]"
                >
                  <ExternalLink className="h-3 w-3" />
                  Official Legislative Gazette
                </a>
              )}
              {citation.sourceUrl && citation.sourceUrl !== officialSourceUrl && (
                <a
                  href={citation.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#4A4A4A] hover:underline font-mono text-[11px]"
                >
                  <ExternalLink className="h-3 w-3" />
                  Cited Source Link
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function StaleCitationVerificationPanel({
  verification,
  className = "",
}: {
  verification?: CitationVerificationSummary;
  className?: string;
}) {
  if (!verification || verification.totalCitations === 0) return null;

  return (
    <div
      className={`rounded-[20px] border-2 border-[#111111] bg-[#FFFFFF] p-5 space-y-4 ${className}`}
    >
      <div className="flex items-center justify-between gap-4 flex-wrap pb-3 border-b-2 border-[#111111]">
        <div className="flex items-center gap-3">
          <div
            className={`grid h-10 w-10 place-items-center rounded-xl border-2 border-[#111111] ${
              verification.requiresHumanReview
                ? "bg-[#FFF08A] text-[#111111]"
                : "bg-[#8FE3B8] text-[#0B7A4B]"
            }`}
          >
            {verification.requiresHumanReview ? (
              <ShieldAlert className="h-5 w-5" strokeWidth={2} />
            ) : (
              <ShieldCheck className="h-5 w-5" strokeWidth={2} />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base uppercase tracking-wide text-[#111111]">
                Legal Citation Verification Audit
              </h3>
              {verification.requiresHumanReview && (
                <span className="font-mono text-[10px] uppercase font-bold text-[#111111] bg-[#FFF08A] border border-[#111111] px-2.5 py-0.5 rounded-full">
                  Human Review Required
                </span>
              )}
            </div>
            <p className="text-xs text-[#4A4A4A]">
              Automated cross-check against authoritative legal gazettes and versioned statutes
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
          {verification.verifiedCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#8FE3B8] text-[#111111] border border-[#111111]">
              {verification.verifiedCount} Verified
            </span>
          )}
          {verification.amendedCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#FFF08A] text-[#111111] border border-[#111111]">
              {verification.amendedCount} Amended
            </span>
          )}
          {verification.repealedCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#D9391E] text-white border border-[#111111]">
              {verification.repealedCount} Repealed
            </span>
          )}
          {verification.supersededCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#D9B8F5] text-[#111111] border border-[#111111]">
              {verification.supersededCount} Superseded
            </span>
          )}
          {verification.unverifiedCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#FBF6E6] text-[#111111] border border-[#111111]">
              {verification.unverifiedCount} Unverified
            </span>
          )}
        </div>
      </div>

      {verification.requiresHumanReview && (
        <div className="rounded-[16px] border-2 border-[#111111] bg-[#FFF08A] p-3.5 flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-[#111111] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-[#111111]">
            <strong>Legal Notice:</strong> This AI response contains references to legal
            authorities that are repealed, superseded, or not positively verified in the official
            repository. Do not execute contract clauses relying on these citations without formal
            counsel review.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {verification.findings.map((f, i) => (
          <CitationFindingCard key={`${f.citation.normalizedKey}-${i}`} finding={f} />
        ))}
      </div>
    </div>
  );
}
