import { useState } from "react";
import { Copy, Check, Scale } from "lucide-react";
import type { Clause } from "@/data/types";
import { RegulationPill } from "./RegulationPill";

export function ClauseRow({ clause, index }: { clause: Clause; index?: number }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(clause.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {typeof index === "number" && (
            <span className="rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
              Clause #{index + 1}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEEBE5] px-3 py-1 text-xs font-medium text-[#082738]">
            <Scale className="h-3.5 w-3.5" />
            {clause.linked_regs.length} citation{clause.linked_regs.length === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 py-1 text-xs font-medium text-[#082738] hover:bg-[#C7E3DE] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <blockquote className="mt-4 border-l-2 border-[#082738]/30 pl-4 text-base leading-7 text-[#082738]">
        &ldquo;{clause.text}&rdquo;
      </blockquote>

      {clause.linked_regs.length > 0 && (
        <div className="mt-5 border-t border-[#DEDBD1] pt-4">
          <p className="mb-2.5 text-xs font-medium text-[#082738]/70">Governing frameworks</p>
          <div className="flex flex-wrap gap-2">
            {clause.linked_regs.map((regId) => (
              <RegulationPill key={regId} regId={regId} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
