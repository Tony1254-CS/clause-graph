export function JurisdictionChip({ jurisdiction }: { jurisdiction: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#111111]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
      {jurisdiction}
    </span>
  );
}
