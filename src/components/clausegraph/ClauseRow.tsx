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
    <div className="brio-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {typeof index === "number" && (
            <span className="rounded-full border-2 border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#111111]">
              Clause #{index + 1}
            </span>
          )}
          <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2.5 py-0.5 font-mono text-[11px] text-[#4A4A4A]">
            {clause.id.slice(0, 12)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#111111] bg-[#FBF6E6] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
            <Scale className="h-3 w-3 text-[#0B7A4B]" />
            {clause.linked_regs.length} citation{clause.linked_regs.length === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border-2 border-[#111111] bg-white px-3 py-1 text-[11px] font-bold text-[#111111] hover:bg-[#8FE3B8] cursor-pointer"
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

      <blockquote className="mt-4 border-l-4 border-[#0B7A4B] pl-4 text-[15.5px] leading-[1.65] text-[#111111]">
        &ldquo;{clause.text}&rdquo;
      </blockquote>

      {clause.linked_regs.length > 0 && (
        <div className="mt-4 border-t-2 border-[#111111]/15 pt-4">
          <p className="type-label mb-2.5 text-[#4A4A4A]">Governing Frameworks</p>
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
