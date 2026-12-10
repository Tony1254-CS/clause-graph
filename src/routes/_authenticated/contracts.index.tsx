import { useMemo, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Upload,
  Search,
  X,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Building2,
  FileText,
  DollarSign,
  Layers,
  TrendingUp,
  Scale,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  ArrowUpDown,
} from "lucide-react";
import { ContractCard } from "@/components/clausegraph/ContractCard";
import { UploadContract } from "@/components/clausegraph/UploadContract";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { contractsQuery, formatUSD } from "@/data/queries";
import type { Contract } from "@/data/types";

export const Route = createFileRoute("/_authenticated/contracts/")({
  head: () => ({
    meta: [
      { title: "Contracts — ClauseGraph" },
      {
        name: "description",
        content: "Active contract portfolio with AI-extracted clauses and regulatory links.",
      },
      { property: "og:title", content: "Contracts — ClauseGraph" },
      {
        property: "og:description",
        content: "Active contract portfolio with AI-extracted clauses and regulatory links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(contractsQuery),
  component: ContractsIndex,
  errorComponent: ContractsError,
});

type FilterTab = "all" | "high" | "standard" | "multi";
type SortOption = "value-desc" | "value-asc" | "clauses-desc" | "name-asc";
type ViewMode = "grid" | "table";

function ContractsIndex() {
  const { data: contracts } = useSuspenseQuery(contractsQuery);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("value-desc");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Portfolio KPI calculations
  const totalNotional = useMemo(() => contracts.reduce((s, c) => s + c.value, 0), [contracts]);
  const totalClauses = useMemo(
    () => contracts.reduce((s, c) => s + c.clauses.length, 0),
    [contracts],
  );
  const avgNotional = useMemo(
    () => (contracts.length > 0 ? totalNotional / contracts.length : 0),
    [contracts, totalNotional],
  );
  const totalUniqueRegs = useMemo(() => {
    const regs = new Set<string>();
    contracts.forEach((c) => {
      c.clauses.forEach((cl) => {
        cl.linked_regs?.forEach((r) => regs.add(r));
      });
    });
    return regs.size;
  }, [contracts]);

  // Filtering & Search
  const filteredContracts = useMemo(() => {
    let result = [...contracts];

    // Search query filter
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter((c) => {
        const nameMatch = c.name.toLowerCase().includes(q);
        const partyMatch = c.counterparty.toLowerCase().includes(q);
        const idMatch = c.id.toLowerCase().includes(q);
        const regMatch = c.clauses.some((cl) =>
          cl.linked_regs?.some((r) => r.toLowerCase().includes(q)),
        );
        return nameMatch || partyMatch || idMatch || regMatch;
      });
    }

    // Category / value tier filter
    if (filterTab === "high") {
      result = result.filter((c) => c.value >= 10_000_000);
    } else if (filterTab === "standard") {
      result = result.filter((c) => c.value < 10_000_000);
    } else if (filterTab === "multi") {
      result = result.filter((c) => c.clauses.length >= 2);
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === "value-desc") return b.value - a.value;
      if (sortBy === "value-asc") return a.value - b.value;
      if (sortBy === "clauses-desc") return b.clauses.length - a.clauses.length;
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      return 0;
    });

    return result;
  }, [contracts, searchQuery, filterTab, sortBy]);

  return (
    <div className="w-full max-w-[1340px] pb-12 space-y-6">
      {/* Top Header & Upload CTA */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#111111] pb-5">
        <div>
          <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
            Portfolio Intelligence &middot; {contracts.length} Active Instruments
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl uppercase leading-[1.08] tracking-tight text-[#111111]">
            Contracts Portfolio
          </h1>
          <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#4A4A4A]">
            Monitor enterprise SLAs and bilateral agreements with AI-parsed clauses, direct
            regulatory mapping, and continuous blast-radius simulation.
          </p>
        </div>

        <button
          onClick={() => setUploadOpen(true)}
          className="brio-btn-green px-5 py-2.5 text-xs min-h-[44px]"
        >
          <Upload className="h-4 w-4" strokeWidth={2} />
          Upload New Contract
        </button>
      </header>

      {/* 4 Executive KPI Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="brio-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
              Total Portfolio Value
            </span>
            <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#8FE3B8] text-[#111111]">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tracking-tight text-[#0B7A4B]">
            {formatUSD(totalNotional)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4A4A4A]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0B7A4B]" />
            Active notional exposure
          </div>
        </div>

        <div className="brio-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
              Instruments Indexed
            </span>
            <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tracking-tight text-[#111111]">
            {contracts.length}{" "}
            <span className="text-sm font-normal text-[#4A4A4A]">contracts</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4A4A4A]">
            <Building2 className="h-3.5 w-3.5" />
            Counterparties &amp; SLAs
          </div>
        </div>

        <div className="brio-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
              Indexed Obligations
            </span>
            <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#7EC8F5] text-[#111111]">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tracking-tight text-[#111111]">
            {totalClauses}{" "}
            <span className="text-sm font-normal text-[#4A4A4A]">clauses</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4A4A4A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0B7A4B]" />
            Linked to regulatory rules
          </div>
        </div>

        <div className="brio-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
              Average Instrument
            </span>
            <div className="grid h-8 w-8 place-items-center rounded-xl border-2 border-[#111111] bg-[#FFD1E3] text-[#111111]">
              <Scale className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tracking-tight text-[#111111]">
            {formatUSD(avgNotional)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4A4A4A]">
            <TrendingUp className="h-3.5 w-3.5" />
            {totalUniqueRegs} distinct regulations
          </div>
        </div>
      </section>

      {/* Interactive Filter & Search Controls Bar */}
      <section className="brio-card flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="relative min-w-[220px] flex-1 sm:max-w-[380px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A4A4A]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search contract name, counterparty, or regulation..."
            className="brio-input pl-10 pr-9 text-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#4A4A4A] hover:text-[#111111] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
          <button
            onClick={() => setFilterTab("all")}
            className={`min-h-[36px] rounded-full px-3.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
              filterTab === "all"
                ? "bg-[#111111] text-white"
                : "text-[#111111] hover:bg-[#FFF08A]"
            }`}
          >
            All ({contracts.length})
          </button>
          <button
            onClick={() => setFilterTab("high")}
            className={`min-h-[36px] rounded-full px-3.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
              filterTab === "high"
                ? "bg-[#111111] text-white"
                : "text-[#111111] hover:bg-[#FFF08A]"
            }`}
          >
            High (&gt;$10M)
          </button>
          <button
            onClick={() => setFilterTab("standard")}
            className={`min-h-[36px] rounded-full px-3.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
              filterTab === "standard"
                ? "bg-[#111111] text-white"
                : "text-[#111111] hover:bg-[#FFF08A]"
            }`}
          >
            Core (&lt;$10M)
          </button>
          <button
            onClick={() => setFilterTab("multi")}
            className={`min-h-[36px] rounded-full px-3.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
              filterTab === "multi"
                ? "bg-[#111111] text-white"
                : "text-[#111111] hover:bg-[#FFF08A]"
            }`}
          >
            Multi-Clause
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 font-mono text-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-[#4A4A4A]" />
            <Select value={sortBy} onValueChange={(val) => setSortBy(val as SortOption)}>
              <SelectTrigger className="min-h-[40px] min-w-[165px] rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-3.5 font-mono text-xs font-bold text-[#111111] cursor-pointer">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent className="border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] font-mono text-xs shadow-[4px_4px_0_#111111]">
                <SelectItem value="value-desc" className="cursor-pointer focus:bg-[#FFF08A]">
                  Highest Notional
                </SelectItem>
                <SelectItem value="value-asc" className="cursor-pointer focus:bg-[#FFF08A]">
                  Lowest Notional
                </SelectItem>
                <SelectItem value="clauses-desc" className="cursor-pointer focus:bg-[#FFF08A]">
                  Most Clauses
                </SelectItem>
                <SelectItem value="name-asc" className="cursor-pointer focus:bg-[#FFF08A]">
                  Alphabetical (A–Z)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#111111] text-white"
                  : "text-[#111111] hover:bg-[#FFF08A]"
              }`}
              title="Grid View"
              aria-label="Grid View"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#111111] text-white"
                  : "text-[#111111] hover:bg-[#FFF08A]"
              }`}
              title="Table View"
              aria-label="Table View"
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>
        </div>
      </section>

      {/* Content View Rendering */}
      {contracts.length === 0 ? (
        <div className="brio-card mx-auto max-w-[680px] p-8 sm:p-10 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border-2 border-[#111111] bg-[#8FE3B8] text-[#111111]">
            <FileText className="h-7 w-7" />
          </div>
          <p className="mt-4 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B7A4B]">
            Portfolio Empty
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl uppercase tracking-tight text-[#111111]">
            No contracts in your workspace yet.
          </h2>
          <p className="mx-auto mt-2.5 max-w-[50ch] text-sm leading-relaxed text-[#4A4A4A]">
            Upload a legal instrument to allow ClauseGraph to automatically extract clauses, link
            them to our regulatory ontology, and model potential compliance blast radius.
          </p>
          <button
            onClick={() => setUploadOpen(true)}
            className="mt-6 brio-btn-green px-6 py-3 text-xs min-h-[48px]"
          >
            <Upload className="h-4 w-4" strokeWidth={2} />
            Upload Your First Contract
          </button>
        </div>
      ) : filteredContracts.length === 0 ? (
        <div className="brio-card mx-auto max-w-[580px] p-8 sm:p-10 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-2xl uppercase text-[#111111]">
            No matching contracts found
          </h3>
          <p className="mt-2 text-xs text-[#4A4A4A]">
            No instruments matched "{searchQuery || filterTab}". Try adjusting your filters or search keywords.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setFilterTab("all");
            }}
            className="mt-5 brio-btn-secondary px-5 py-2.5 text-xs min-h-[44px]"
          >
            Clear Filters &amp; Search
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredContracts.map((c) => (
            <ContractCard key={c.id} contract={c} />
          ))}
        </div>
      ) : (
        <div className="brio-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-[#111111] bg-[#FFF08A] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                  <th className="px-5 py-3.5">Instrument Name</th>
                  <th className="px-5 py-3.5">Counterparty</th>
                  <th className="px-4 py-3.5">Clauses &amp; Regs</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Notional Value</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                {filteredContracts.map((c) => {
                  const uniqueRegs = Array.from(
                    new Set(c.clauses.flatMap((cl) => cl.linked_regs || [])),
                  );
                  return (
                    <tr
                      key={c.id}
                      data-copilot-context={JSON.stringify({
                        type: "contract",
                        id: c.id,
                        title: c.name,
                        content: `Contract '${c.name}' with ${c.counterparty}. Value: ${formatUSD(c.value)}. Clauses: ${c.clauses.length}. Applicable statutes: ${uniqueRegs.join(", ") || "None"}.`,
                        metadata: { contract_id: c.id, counterparty: c.counterparty, value: c.value },
                      })}
                      className="group transition-colors hover:bg-[#FBF6E6]"
                    >
                      <td className="px-5 py-4">
                        <Link
                          to="/contracts/$contractId"
                          params={{ contractId: c.id }}
                          className="font-bold text-[#111111] group-hover:text-[#0B7A4B]"
                        >
                          {c.name}
                        </Link>
                        <div className="font-mono text-[10px] text-[#4A4A4A]">
                          ID: {c.id.slice(0, 8)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#4A4A4A]">
                        <div className="flex items-center gap-1.5 font-medium text-[#111111]">
                          <Building2 className="h-3.5 w-3.5 text-[#4A4A4A]" />
                          <span>{c.counterparty}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-[#111111] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                            {c.clauses.length} clause{c.clauses.length === 1 ? "" : "s"}
                          </span>
                          {uniqueRegs.length > 0 && (
                            <span className="rounded-full border border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                              {uniqueRegs.length} regs
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {c.extraction_status === "complete" ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#0B7A4B]">
                            <span className="h-2 w-2 rounded-full bg-[#0B7A4B]" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#111111]">
                            <span className="h-2 w-2 rounded-full bg-[#FFF08A] border border-[#111111]" />
                            {c.extraction_status}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-bold text-[#0B7A4B]">
                        {formatUSD(c.value)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to="/contracts/$contractId"
                          params={{ contractId: c.id }}
                          className="brio-btn-secondary inline-flex px-3.5 py-1.5 text-[11px] min-h-[36px]"
                        >
                          Inspect
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {uploadOpen ? <UploadContract onClose={() => setUploadOpen(false)} /> : null}
    </div>
  );
}

function ContractsError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="brio-card mx-auto max-w-md p-8 text-center">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9391E]">
        Error Loading Contracts
      </p>
      <p className="mt-2 font-display text-2xl uppercase leading-[1.2] text-[#111111]">
        Something got in the way of reading the portfolio.
      </p>
      <p className="mt-2 text-xs leading-[1.55] text-[#4A4A4A]">{error.message}</p>
      <button
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="mt-5 brio-btn-green px-5 py-2.5 text-xs min-h-[44px]"
      >
        Retry Loading
      </button>
    </div>
  );
}
