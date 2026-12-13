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
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDBD1] pb-6">
        <div>
          <p className="text-sm text-[#082738]/70">Active agreements</p>
          <h1 className="font-editorial mt-1 text-3xl sm:text-4xl text-[#082738]">
            Contracts Portfolio
          </h1>
        </div>

        <button
          onClick={() => setUploadOpen(true)}
          className="coastal-pill-btn min-h-[48px] px-6 text-sm"
        >
          <Upload className="h-4 w-4" strokeWidth={1.75} />
          Upload contract
        </button>
      </header>

      {/* 4 Executive KPI Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#082738]/70">
              Total portfolio value
            </span>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#C7E3DE] text-[#082738]">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="stat-number mt-3 !text-2xl">
            {formatUSD(totalNotional)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#082738]/70">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#082738]" />
            Active notional exposure
          </div>
        </div>

        <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#082738]/70">
              Instruments indexed
            </span>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#F4E5C3] text-[#082738]">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="stat-number mt-3 !text-2xl">
            {contracts.length}{" "}
            <span className="text-sm font-normal text-[#082738]/70">contracts</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#082738]/70">
            <Building2 className="h-3.5 w-3.5" />
            Counterparties &amp; SLAs
          </div>
        </div>

        <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#082738]/70">
              Indexed obligations
            </span>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#BDE1F5] text-[#082738]">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="stat-number mt-3 !text-2xl">
            {totalClauses}{" "}
            <span className="text-sm font-normal text-[#082738]/70">clauses</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#082738]/70">
            <ShieldCheck className="h-3.5 w-3.5" />
            Linked to regulatory rules
          </div>
        </div>

        <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#082738]/70">
              Average instrument
            </span>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#C4E0EB] text-[#082738]">
              <Scale className="h-4 w-4" />
            </div>
          </div>
          <div className="stat-number mt-3 !text-2xl">
            {formatUSD(avgNotional)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#082738]/70">
            <TrendingUp className="h-3.5 w-3.5" />
            {totalUniqueRegs} distinct regulations
          </div>
        </div>
      </section>

      {/* Interactive Filter & Search Controls Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-4">
        <div className="relative min-w-[220px] flex-1 sm:max-w-[380px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#082738]/60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search contract, counterparty, or regulation..."
            className="coastal-input w-full rounded-full pl-11 pr-9 text-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#082738]/60 hover:text-[#082738] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#EEEBE5] p-1">
          <button
            onClick={() => setFilterTab("all")}
            className={`min-h-[38px] rounded-full px-4 py-1 text-xs font-medium transition-colors cursor-pointer ${
              filterTab === "all"
                ? "bg-[#082738] text-[#FDF8EC]"
                : "text-[#082738] hover:bg-[#FDF8EC]"
            }`}
          >
            All ({contracts.length})
          </button>
          <button
            onClick={() => setFilterTab("high")}
            className={`min-h-[38px] rounded-full px-4 py-1 text-xs font-medium transition-colors cursor-pointer ${
              filterTab === "high"
                ? "bg-[#082738] text-[#FDF8EC]"
                : "text-[#082738] hover:bg-[#FDF8EC]"
            }`}
          >
            High (&gt;$10M)
          </button>
          <button
            onClick={() => setFilterTab("standard")}
            className={`min-h-[38px] rounded-full px-4 py-1 text-xs font-medium transition-colors cursor-pointer ${
              filterTab === "standard"
                ? "bg-[#082738] text-[#FDF8EC]"
                : "text-[#082738] hover:bg-[#FDF8EC]"
            }`}
          >
            Core (&lt;$10M)
          </button>
          <button
            onClick={() => setFilterTab("multi")}
            className={`min-h-[38px] rounded-full px-4 py-1 text-xs font-medium transition-colors cursor-pointer ${
              filterTab === "multi"
                ? "bg-[#082738] text-[#FDF8EC]"
                : "text-[#082738] hover:bg-[#FDF8EC]"
            }`}
          >
            Multi-clause
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <ArrowUpDown className="h-4 w-4 text-[#082738]/60" />
            <Select value={sortBy} onValueChange={(val) => setSortBy(val as SortOption)}>
              <SelectTrigger className="min-h-[44px] min-w-[165px] rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-4 text-xs font-medium text-[#082738] cursor-pointer">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="value-desc">Highest Notional</SelectItem>
                <SelectItem value="value-asc">Lowest Notional</SelectItem>
                <SelectItem value="clauses-desc">Most Clauses</SelectItem>
                <SelectItem value="name-asc">Alphabetical (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-[#EEEBE5] p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738] hover:bg-[#FDF8EC]"
              }`}
              title="Grid View"
              aria-label="Grid View"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738] hover:bg-[#FDF8EC]"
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
        <div className="mx-auto max-w-[680px] rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 sm:p-10 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#C7E3DE] text-[#082738]">
            <FileText className="h-7 w-7" />
          </div>
          <p className="mt-4 text-xs font-medium text-[#082738]/70">
            Portfolio empty
          </p>
          <h2 className="font-editorial mt-2 text-2xl sm:text-3xl text-[#082738]">
            No contracts in your workspace yet.
          </h2>
          <p className="mx-auto mt-3 max-w-[50ch] text-sm leading-relaxed text-[#082738]/75">
            Upload a legal instrument to allow ClauseGraph to automatically extract clauses, link
            them to our regulatory ontology, and model potential compliance blast radius.
          </p>
          <button
            onClick={() => setUploadOpen(true)}
            className="coastal-pill-btn mt-6 min-h-[48px] px-6 text-sm"
          >
            <Upload className="h-4 w-4" strokeWidth={1.75} />
            Upload your first contract
          </button>
        </div>
      ) : filteredContracts.length === 0 ? (
        <div className="mx-auto max-w-[580px] rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 sm:p-10 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#F4E5C3] text-[#082738]">
            <Search className="h-5 w-5" />
          </div>
          <h3 className="font-editorial mt-4 text-2xl text-[#082738]">
            No matching contracts found
          </h3>
          <p className="mt-2 text-sm text-[#082738]/75">
            No instruments matched &ldquo;{searchQuery || filterTab}&rdquo;. Try adjusting your filters or search keywords.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setFilterTab("all");
            }}
            className="coastal-pill-outline mt-5 min-h-[44px] px-5 text-sm"
          >
            Clear filters &amp; search
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredContracts.map((c) => (
            <ContractCard key={c.id} contract={c} />
          ))}
        </div>
      ) : (
        <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5] text-xs font-medium text-[#082738]">
                  <th className="px-5 py-3.5">Instrument Name</th>
                  <th className="px-5 py-3.5">Counterparty</th>
                  <th className="px-4 py-3.5">Clauses &amp; Regs</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Notional Value</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEDBD1] text-sm">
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
                      className="group transition-colors hover:bg-[#EEEBE5]/40"
                    >
                      <td className="px-5 py-4">
                        <Link
                          to="/contracts/$contractId"
                          params={{ contractId: c.id }}
                          className="font-medium text-[#082738] group-hover:underline underline-offset-4"
                        >
                          {c.name}
                        </Link>
                        <div className="font-mono text-xs text-[#082738]/60">
                          ID: {c.id.slice(0, 8)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#082738]/75">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-[#082738]/60" />
                          <span>{c.counterparty}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-[#EEEBE5] px-2.5 py-0.5 text-xs font-medium text-[#082738]">
                            {c.clauses.length} clause{c.clauses.length === 1 ? "" : "s"}
                          </span>
                          {uniqueRegs.length > 0 && (
                            <span className="rounded-full bg-[#C7E3DE] px-2.5 py-0.5 text-xs font-medium text-[#082738]">
                              {uniqueRegs.length} regs
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {c.extraction_status === "complete" ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#082738]">
                            <span className="h-2 w-2 rounded-full bg-[#082738]" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#082738]/75">
                            <span className="h-2 w-2 rounded-full bg-[#F4E5C3]" />
                            {c.extraction_status}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-medium text-[#082738]">
                        {formatUSD(c.value)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to="/contracts/$contractId"
                          params={{ contractId: c.id }}
                          className="coastal-pill-outline inline-flex min-h-[38px] px-4 text-xs"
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
    <div className="mx-auto max-w-md rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 text-center">
      <p className="text-xs font-medium text-[#082738]/70">
        Error loading contracts
      </p>
      <p className="font-editorial mt-2 text-2xl text-[#082738]">
        Something got in the way of reading the portfolio.
      </p>
      <p className="mt-2 text-sm leading-6 text-[#082738]/75">{error.message}</p>
      <button
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="coastal-pill-btn mt-6 min-h-[44px] px-6 text-sm"
      >
        Retry loading
      </button>
    </div>
  );
}
