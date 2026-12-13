import { Link } from "@tanstack/react-router";
import { FileText, Building2, ArrowUpRight, Layers } from "lucide-react";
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
      className="group flex flex-col justify-between rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 text-[#082738] transition-colors hover:border-[#082738]"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge contract={contract} />

          <span className="inline-flex items-center gap-1 rounded-full bg-[#C4E0EB] px-3 py-1 text-xs font-medium text-[#082738]">
            <Layers className="h-3 w-3" />
            {contract.clauses.length} clause{contract.clauses.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-5 flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F4E5C3] text-[#082738]">
            <FileText className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-editorial text-xl leading-snug text-[#082738] group-hover:underline underline-offset-4">
              {contract.name}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-[#082738]/70">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{contract.counterparty}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[#DEDBD1] pt-4">
        <div className="stat-number !text-2xl !leading-none">
          {formatUSD(contract.value)}
        </div>

        <span className="on-navy inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC] transition-transform duration-200 group-hover:rotate-45">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

function StatusBadge({ contract }: { contract: Contract }) {
  const s = contract.extraction_status;
  if (s === "complete") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C7E3DE] px-3 py-1 text-xs font-medium text-[#082738]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#082738]" />
        Active &amp; indexed
      </span>
    );
  }
  const map = {
    processing: { label: "Extracting...", bg: "bg-[#BDE1F5]" },
    pending: { label: "Pending", bg: "bg-[#EEEBE5]" },
    failed: { label: "Failed", bg: "bg-[#F4E5C3]" },
  } as const;
  const cfg = map[s];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[#082738] ${cfg.bg}`}>
      {cfg.label}
    </span>
  );
}
