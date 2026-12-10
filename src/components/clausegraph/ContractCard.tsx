import { Link } from "@tanstack/react-router";
import { FileText, Building2, ChevronRight, Layers } from "lucide-react";
import type { Contract } from "@/data/types";
import { formatUSD } from "@/data/queries";

export function ContractCard({ contract }: { contract: Contract }) {
  const uniqueRegs = Array.from(
    new Set(contract.clauses.flatMap((c) => c.linked_regs || [])),
  );

  return (
    <Link
      to="/contracts/$contractId"
      params={{ contractId: contract.id }}
      data-copilot-context={JSON.stringify({
        type: "contract",
        id: contract.id,
        title: contract.name,
        content: `Contract '${contract.name}' with counterparty '${contract.counterparty}'. Notional Value: ${formatUSD(contract.value)}. Contains ${contract.clauses.length} extracted clauses mapped to regulatory frameworks: ${uniqueRegs.join(", ") || "No active links"}.`,
        metadata: {
          contract_id: contract.id,
          counterparty: contract.counterparty,
          value: contract.value,
          clauses_count: contract.clauses.length,
          linked_regs: uniqueRegs,
        },
      })}
      className="brio-card-interactive group flex flex-col justify-between p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#111111]">
              {contract.id.slice(0, 8)}
            </span>
            {contract.is_sample && (
              <span className="rounded-full border border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                Sample
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-[#111111] bg-[#7EC8F5] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
            <Layers className="h-3 w-3" />
            {contract.clauses.length} clause{contract.clauses.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFD1E3] text-[#111111]">
            <FileText className="h-4 w-4" strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-[20px] leading-[1.15] uppercase text-[#111111] group-hover:text-[#0B7A4B]">
              {contract.name}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-medium text-[#4A4A4A]">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{contract.counterparty}</span>
            </p>
          </div>
        </div>

        <div className="mt-3">
          <StatusBadge contract={contract} />
        </div>

        {uniqueRegs.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {uniqueRegs.slice(0, 2).map((regId) => (
              <span
                key={regId}
                className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]"
              >
                {regId}
              </span>
            ))}
            {uniqueRegs.length > 2 && (
              <span className="font-mono text-[11px] font-bold text-[#0B7A4B]">
                +{uniqueRegs.length - 2} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-end justify-between border-t-2 border-[#111111]/15 pt-4">
        <div>
          <span className="type-label text-[#4A4A4A]">Notional Value</span>
          <div className="mt-0.5 font-display text-[24px] leading-none text-[#0B7A4B]">
            {formatUSD(contract.value)}
          </div>
        </div>

        <span className="inline-flex min-h-[36px] items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-3 py-1 text-[12px] font-bold text-[#111111] group-hover:bg-[#111111] group-hover:text-white">
          Inspect
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

function StatusBadge({ contract }: { contract: Contract }) {
  const s = contract.extraction_status;
  if (s === "complete") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#111111]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
        Active &amp; Indexed
      </span>
    );
  }
  const map = {
    processing: { label: "Extracting…", bg: "bg-[#FFF08A]" },
    pending: { label: "Pending", bg: "bg-[#FBF6E6]" },
    failed: { label: "Failed", bg: "bg-[#FFD1E3]" },
  } as const;
  const cfg = map[s];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border border-[#111111] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#111111] ${cfg.bg}`}>
      {cfg.label}
    </span>
  );
}
