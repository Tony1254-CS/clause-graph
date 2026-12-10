import { useState, useMemo } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Zap,
  Scale,
  DollarSign,
  FileText,
  Search,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Building2,
  Layers,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { JurisdictionChip } from "@/components/clausegraph/JurisdictionChip";
import { contractsQuery, regulationQuery, formatUSD } from "@/data/queries";

export const Route = createFileRoute("/_authenticated/regulations/$regId")({
  head: ({ loaderData }) => {
    const data = loaderData as { title: string; summary: string } | undefined;
    const title = data?.title ?? "Regulation";
    const summary = data?.summary ?? "Regulation detail";
    return {
      meta: [
        { title: `${title} — ClauseGraph` },
        { name: "description", content: summary },
        { property: "og:title", content: `${title} — ClauseGraph` },
        { property: "og:description", content: summary },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  loader: async ({ context, params }) => {
    context.queryClient.ensureQueryData(contractsQuery);
    return context.queryClient.ensureQueryData(regulationQuery(params.regId));
  },
  component: RegulationDetail,
  errorComponent: DetailError,
  notFoundComponent: () => {
    const { regId } = Route.useParams();
    return (
      <AppShell>
        <div className="glass-panel p-8 text-center max-w-md mx-auto">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Not found
          </p>
          <p className="mt-2 text-foreground">No regulation with ID {regId}.</p>
          <Link
            to="/feed"
            className="mt-4 inline-block rounded-full border border-[var(--hairline-strong)] px-4 py-2 text-sm text-[var(--brass)]"
          >
            Back to regulatory feed
          </Link>
        </div>
      </AppShell>
    );
  },
});

function RegulationDetail() {
  const { regId } = Route.useParams();
  const { data: reg } = useSuspenseQuery(regulationQuery(regId));
  const { data: contracts } = useSuspenseQuery(contractsQuery);

  const [idCopied, setIdCopied] = useState(false);
  const [obligationQueryStr, setObligationQueryStr] = useState("");

  const handleCopyId = () => {
    navigator.clipboard.writeText(reg.id);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 2000);
  };

  const citingContracts = useMemo(() => {
    return contracts.filter((c) =>
      c.clauses.some((cl) => cl.linked_regs.includes(regId))
    );
  }, [contracts, regId]);

  const totalExposure = useMemo(() => {
    return citingContracts.reduce((sum, c) => sum + (Number(c.value) || 0), 0);
  }, [citingContracts]);

  const citingClauses = useMemo(() => {
    return contracts.reduce(
      (acc, c) => acc + c.clauses.filter((cl) => cl.linked_regs.includes(regId)).length,
      0
    );
  }, [contracts, regId]);

  const filteredObligations = useMemo(() => {
    if (!obligationQueryStr.trim()) return reg.obligations;
    const q = obligationQueryStr.toLowerCase();
    return reg.obligations.filter((ob) => ob.text.toLowerCase().includes(q) || ob.id.toLowerCase().includes(q));
  }, [reg.obligations, obligationQueryStr]);

  return (
    <AppShell>
      <div className="w-full max-w-[1080px] pb-14 space-y-7">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Dashboard Topology</span>
          </Link>

          <Link
            to="/simulate"
            search={{ text: `${reg.title}: ${reg.summary}` }}
            className="brio-btn-green px-5 py-2 text-xs min-h-[44px]"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Simulate Blast Radius</span>
          </Link>
        </div>

        {/* Hero Regulation Card */}
        <header className="brio-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <JurisdictionChip jurisdiction={reg.jurisdiction} />
              <button
                onClick={handleCopyId}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] hover:bg-[#FFF08A] transition-colors cursor-pointer"
                title="Click to copy framework ID"
              >
                <span>{reg.id}</span>
                {idCopied ? (
                  <Check className="h-3 w-3 text-[#0B7A4B]" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </div>
            <span className="brio-sticker bg-[#FFF08A] text-[#111111]">
              Statutory Ontology
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl uppercase leading-[1.1] tracking-tight text-[#111111]">
            {reg.title}
          </h1>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4A4A4A] max-w-3xl">
            {reg.summary}
          </p>

          {/* KPI Metrics Grid */}
          <div className="mt-7 grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-3.5 border-t-2 border-[#111111] pt-6 font-mono">
            <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#4A4A4A] tracking-wider block">
                Total Valuation Linked
              </span>
              <p className="text-lg sm:text-xl font-bold text-[#0B7A4B] tracking-tight">
                {formatUSD(totalExposure)}
              </p>
            </div>

            <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#4A4A4A] tracking-wider block">
                Citing Agreements
              </span>
              <p className="text-lg sm:text-xl font-bold text-[#111111] tracking-tight">
                {citingContracts.length} <span className="text-xs text-[#4A4A4A] font-normal">Contracts</span>
              </p>
            </div>

            <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#4A4A4A] tracking-wider block">
                Active Provisions
              </span>
              <p className="text-lg sm:text-xl font-bold text-[#111111] tracking-tight">
                {citingClauses} <span className="text-xs text-[#4A4A4A] font-normal">Clauses</span>
              </p>
            </div>

            <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#4A4A4A] tracking-wider block">
                Mandated Rules
              </span>
              <p className="text-lg sm:text-xl font-bold text-[#111111] tracking-tight">
                {reg.obligations.length} <span className="text-xs text-[#4A4A4A] font-normal">Obligations</span>
              </p>
            </div>
          </div>
        </header>

        {/* Citing Contracts Section */}
        <section className="brio-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#0B7A4B]" />
                <h2 className="text-xs sm:text-sm font-bold text-[#111111] uppercase tracking-wider font-mono">
                  Downstream Agreements Citing This Framework ({citingContracts.length})
                </h2>
              </div>
              <p className="text-xs text-[#4A4A4A] mt-0.5">
                Commercial agreements in your portfolio whose clauses cite {reg.title}.
              </p>
            </div>
            <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
              {citingClauses} citation points mapped
            </span>
          </div>

          {citingContracts.length === 0 ? (
            <div className="rounded-[18px] border-2 border-dashed border-[#111111] bg-[#FBF6E6] p-8 text-center">
              <p className="text-xs font-mono font-bold text-[#4A4A4A]">
                No active contracts in your indexed portfolio currently cite this statutory framework.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {citingContracts.map((c) => {
                const clauseMatches = c.clauses.filter((cl) => cl.linked_regs.includes(regId)).length;
                return (
                  <Link
                    key={c.id}
                    to="/contracts/$contractId"
                    params={{ contractId: c.id }}
                    className="brio-card-interactive bg-[#FBF6E6] p-4 space-y-3 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] border border-[#111111] bg-[#FFFFFF] px-2 py-0.5 rounded-full">
                          {c.id.slice(0, 8)}
                        </span>
                        <h3 className="mt-2 text-sm font-bold text-[#111111] line-clamp-1">
                          {c.name}
                        </h3>
                        <p className="text-xs text-[#4A4A4A] mt-0.5">
                          Counterparty: <strong className="text-[#111111] font-semibold">{c.counterparty}</strong>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono text-xs font-bold text-[#0B7A4B] block">
                          {formatUSD(Number(c.value) || 0)}
                        </span>
                        <span className="font-mono text-[10px] text-[#4A4A4A] mt-0.5 block">
                          {clauseMatches} {clauseMatches === 1 ? "clause" : "clauses"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#111111]/20 text-xs font-mono font-bold text-[#0B7A4B]">
                      <span>Inspect Contract Provisions</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Statutory Obligations Section */}
        <section className="brio-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#0B7A4B]" />
                <h2 className="text-xs sm:text-sm font-bold text-[#111111] uppercase tracking-wider font-mono">
                  Mandated Obligations ({filteredObligations.length})
                </h2>
              </div>
              <p className="text-xs text-[#4A4A4A] mt-0.5">
                Exact statutory requirements parsed from this regulation.
              </p>
            </div>

            <div className="relative w-full sm:w-auto sm:min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A]" />
              <input
                type="text"
                placeholder="Filter obligations..."
                value={obligationQueryStr}
                onChange={(e) => setObligationQueryStr(e.target.value)}
                className="brio-input pl-10 pr-4 text-xs"
              />
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {filteredObligations.map((ob, i) => (
              <div
                key={ob.id}
                className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4"
              >
                <div className="flex items-start gap-3.5">
                  <span className="font-mono text-xs font-bold text-[#111111] bg-[#FFF08A] border-2 border-[#111111] px-2.5 py-0.5 rounded-lg shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#4A4A4A] uppercase tracking-wider">
                        Rule ID: {ob.id}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#111111] bg-[#8FE3B8] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                        <ShieldCheck className="h-3 w-3 text-[#0B7A4B]" /> Mandatory
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#111111]">
                      {ob.text}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function DetailError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <AppShell>
      <div className="brio-card p-8 max-w-md mx-auto text-center">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9391E]">
          Couldn't load regulation
        </p>
        <p className="mt-2 font-display text-2xl uppercase leading-[1.2] text-[#111111]">
          This ontology entry isn't responding right now.
        </p>
        <p className="mt-2 text-xs leading-[1.55] text-[#4A4A4A]">
          {error.message}
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-5 brio-btn-green px-5 py-2.5 text-xs min-h-[44px]"
        >
          Retry
        </button>
      </div>
    </AppShell>
  );
}

