import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { regulationsQuery } from "@/data/queries";

export function RegulationPill({ regId }: { regId: string }) {
  const { data: regs } = useQuery(regulationsQuery);
  const reg = regs?.find((r) => r.id === regId);
  const title = reg?.title ?? regId;
  return (
    <Link
      to="/regulations/$regId"
      params={{ regId }}
      className="group inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] px-3.5 py-1 text-xs font-medium text-[#082738] transition-colors hover:border-[#082738] hover:bg-[#C4E0EB]"
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#082738]" strokeWidth={1.75} />
      <span className="font-mono text-[11px] font-medium text-[#082738]">{regId}</span>
      <span className="h-3 w-px bg-[#DEDBD1]" />
      <span className="truncate max-w-[28ch]">{title}</span>
    </Link>
  );
}
