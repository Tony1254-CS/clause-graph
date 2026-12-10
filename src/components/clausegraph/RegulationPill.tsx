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
      className="group inline-flex min-h-[36px] items-center gap-2 rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-3 py-1 text-[12px] font-semibold text-[#111111] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#8FE3B8] hover:shadow-[2px_2px_0_#111111]"
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B7A4B]" strokeWidth={2.2} />
      <span className="font-mono text-[11px] font-bold text-[#0B7A4B]">{regId}</span>
      <span className="h-3 w-[2px] bg-[#111111]/20" />
      <span className="truncate max-w-[28ch]">{title}</span>
    </Link>
  );
}
