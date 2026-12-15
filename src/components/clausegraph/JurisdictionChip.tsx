export function JurisdictionChip({ jurisdiction }: { jurisdiction: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#082738]" />
      {jurisdiction}
    </span>
  );
}
