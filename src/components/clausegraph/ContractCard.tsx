import { Link } from "@tanstack/react-router";
import { Building2 } from "lucide-react";
import type { Contract } from "@/data/types";
import { formatUSD } from "@/data/queries";

export function formatContractTitle(name: string): string {
  const parts = name.split(/\s+[—–]\s+/);
  if (parts.length < 2) return name;
  const base = parts[0].trim();
  const suffix = parts.slice(1).join(" — ");
  const tagMatch = suffix.match(/(\([^)]+\))\s*$/);
  return tagMatch ? `${base} ${tagMatch[1]}` : base;
}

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
      <div className="min-w-0">
        <h3
          className="font-editorial text-xl leading-snug text-[#082738] group-hover:underline underline-offset-4"
          title={contract.name}
        >
          {formatContractTitle(contract.name)}
        </h3>
        <p className="mt-2 min-w-0 flex items-center gap-1.5 text-sm text-[#082738]/70">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{contract.counterparty}</span>
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#DEDBD1] pt-4">
        <div className="stat-number !text-2xl !leading-none">
          {formatUSD(contract.value)}
        </div>
        <div className="shrink-0">
          <StatusBadge contract={contract} />
        </div>
      </div>
    </Link>
  );
}

function StatusBadge({ contract }: { contract: Contract }) {
  const s = contract.extraction_status;
  if (s === "complete") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#C7E3DE] px-3 py-1 text-xs font-medium text-[#082738]">
        Active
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
