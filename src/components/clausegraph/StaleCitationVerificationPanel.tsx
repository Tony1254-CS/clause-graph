import { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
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
    label: "Verified",
    badgeClass: "bg-[#C7E3DE] text-[#082738]",
    icon: CheckCircle2,
    description: "Statute confirmed in active force in official gazette/records.",
  },
  AMENDED: {
    label: "Amended",
    badgeClass: "bg-[#F4E5C3] text-[#082738]",
    icon: Clock,
    description: "Subsequent legislative amendments enacted. Review current amendment text.",
  },
  REPEALED: {
    label: "Repealed",
    badgeClass: "on-navy bg-[#082738] text-[#FDF8EC]",
    icon: XCircle,
    description: "Statute formally repealed or rescinded. High legal liability risk.",
  },
  SUPERSEDED: {
    label: "Superseded",
    badgeClass: "bg-[#C4E0EB] text-[#082738]",
    icon: AlertTriangle,
    description: "Replaced by a successor legal instrument or court decision.",
  },
  UNVERIFIED: {
    label: "Unverified",
    badgeClass: "bg-[#EEEBE5] text-[#082738]",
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
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-medium ${conf.badgeClass} ${className}`}
      title={conf.description}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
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
      className={`rounded-[20px] border border-[#DEDBD1] p-4 transition-colors ${
        status === "REPEALED" || status === "SUPERSEDED" || status === "AMENDED"
          ? "bg-[#F4E5C3]/55"
          : status === "UNVERIFIED"
            ? "bg-[#EEEBE5]/70"
            : "bg-[#C7E3DE]/55"
      }`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <CitationVerificationBadge status={status} />
            <h4 className="text-sm font-medium text-[#082738]">
              {citation.actTitle}
              {citation.section && (
                <span className="ml-1.5 font-mono text-xs text-[#082738]/70">
                  ({citation.section})
                </span>
              )}
            </h4>
            {citation.jurisdiction && (
              <span className="rounded-full bg-[#FDF8EC] px-2.5 py-0.5 text-xs text-[#082738]">
                {citation.jurisdiction}
              </span>
            )}
          </div>

          {warningMessage && (
            <p className="mt-3 rounded-2xl border border-[#DEDBD1] bg-[#FDF8EC] p-3 text-xs leading-relaxed text-[#082738]">
              {warningMessage}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="min-h-[38px] rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 py-1 text-xs font-medium text-[#082738] hover:bg-[#EEEBE5] inline-flex items-center gap-1 cursor-pointer"
        >
          {expanded ? "Hide audit" : "Audit details"}
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3.5 space-y-3 rounded-2xl border border-[#DEDBD1] bg-[#FDF8EC] p-4 text-xs text-[#082738]">
          {citation.contextSnippet && (
            <div>
              <span className="mb-1 block text-xs font-medium text-[#082738]/70">
                Cited in context
              </span>
              <p className="rounded-xl bg-[#EEEBE5] p-3 italic text-[#082738]">
                &ldquo;{citation.contextSnippet}&rdquo;
              </p>
            </div>
          )}

          <div>
            <span className="mb-1 block text-xs font-medium text-[#082738]/70">
              Verification evidence
            </span>
            <ul className="list-disc space-y-1 pl-4">
              {reasons.map((r, i) => (
                <li key={i} className="text-[#082738]">
                  {r}
                </li>
              ))}
            </ul>
          </div>

          {matchedAuthority && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
              {matchedAuthority.effectiveDate && (
                <div>
                  <span className="text-[#082738]/65">Effective date: </span>
                  <span className="font-medium text-[#082738]">{matchedAuthority.effectiveDate}</span>
                </div>
              )}
              {matchedAuthority.amendedDate && (
                <div>
                  <span className="text-[#082738]/65">Last amended: </span>
                  <span className="font-medium text-[#082738]">{matchedAuthority.amendedDate}</span>
                </div>
              )}
              {matchedAuthority.repealedDate && (
                <div>
                  <span className="text-[#082738]/65">Repealed date: </span>
                  <span className="font-medium text-[#082738]">{matchedAuthority.repealedDate}</span>
                </div>
              )}
              {matchedAuthority.supersededBy && (
                <div className="sm:col-span-2">
                  <span className="text-[#082738]/65">Superseded by: </span>
                  <span className="font-medium text-[#082738]">{matchedAuthority.supersededBy}</span>
                </div>
              )}
            </div>
          )}

          {(officialSourceUrl || citation.sourceUrl) && (
            <div className="flex flex-wrap items-center gap-4 pt-2">
              {officialSourceUrl && (
                <a
                  href={officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#082738] underline underline-offset-4 hover:opacity-75"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Official Legislative Gazette
                </a>
              )}
              {citation.sourceUrl && citation.sourceUrl !== officialSourceUrl && (
                <a
                  href={citation.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#082738]/70 underline underline-offset-4 hover:text-[#082738]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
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
      className={`space-y-4 rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5 sm:p-6 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DEDBD1] pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`grid h-10 w-10 place-items-center rounded-full ${
              verification.requiresHumanReview
                ? "bg-[#F4E5C3] text-[#082738]"
                : "bg-[#C7E3DE] text-[#082738]"
            }`}
          >
            {verification.requiresHumanReview ? (
              <ShieldAlert className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-editorial text-lg text-[#082738]">
                Legal Citation Verification Audit
              </h3>
              {verification.requiresHumanReview && (
                <span className="rounded-full bg-[#F4E5C3] px-3 py-0.5 text-xs font-medium text-[#082738]">
                  Human review required
                </span>
              )}
            </div>
            <p className="text-xs text-[#082738]/70">
              Automated cross-check against authoritative legal gazettes and versioned statutes
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
          {verification.verifiedCount > 0 && (
            <span className="rounded-full bg-[#C7E3DE] px-3 py-1 text-[#082738]">
              {verification.verifiedCount} Verified
            </span>
          )}
          {verification.amendedCount > 0 && (
            <span className="rounded-full bg-[#F4E5C3] px-3 py-1 text-[#082738]">
              {verification.amendedCount} Amended
            </span>
          )}
          {verification.repealedCount > 0 && (
            <span className="on-navy rounded-full bg-[#082738] px-3 py-1 text-[#FDF8EC]">
              {verification.repealedCount} Repealed
            </span>
          )}
          {verification.supersededCount > 0 && (
            <span className="rounded-full bg-[#C4E0EB] px-3 py-1 text-[#082738]">
              {verification.supersededCount} Superseded
            </span>
          )}
          {verification.unverifiedCount > 0 && (
            <span className="rounded-full bg-[#EEEBE5] px-3 py-1 text-[#082738]">
              {verification.unverifiedCount} Unverified
            </span>
          )}
        </div>
      </div>

      {verification.requiresHumanReview && (
        <div className="flex items-start gap-3 rounded-[20px] bg-[#F4E5C3] p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#082738]" />
          <p className="text-xs leading-relaxed text-[#082738]">
            <strong>Legal notice:</strong> This AI response contains references to legal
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
