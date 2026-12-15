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
        <div className="rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 text-center max-w-md mx-auto">
          <p className="text-xs font-medium text-[#082738]/70">
            Not found
          </p>
          <p className="mt-2 font-editorial text-xl text-[#082738]">No regulation with ID {regId}.</p>
          <Link
            to="/feed"
            className="coastal-pill-outline mt-5"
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
            className="coastal-pill-outline min-h-[44px] px-4 text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard topology</span>
          </Link>

          <Link
            to="/simulate"
            search={{ text: `${reg.title}: ${reg.summary}` }}
            className="coastal-pill-btn min-h-[44px] px-5 text-sm"
          >
            <Zap className="h-4 w-4" />
            <span>Simulate blast radius</span>
          </Link>
        </div>

        {/* Hero Regulation Card */}
        <header className="rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <JurisdictionChip jurisdiction={reg.jurisdiction} />
              <button
                onClick={handleCopyId}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#EEEBE5] px-3.5 py-1 font-mono text-xs font-medium text-[#082738] hover:bg-[#C4E0EB] transition-colors cursor-pointer"
                title="Click to copy framework ID"
              >
                <span>{reg.id}</span>
                {idCopied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl text-[#082738]">
            {reg.title}
          </h1>

          <p className="mt-4 text-base leading-7 text-[#082738]/75 max-w-3xl">
            {reg.summary}
          </p>

          {/* KPI Metrics Grid */}
          <div className="mt-7 grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-3.5 border-t border-[#DEDBD1] pt-6">
            <div className="rounded-[20px] bg-[#EEEBE5]/60 p-4 space-y-1">
              <span className="text-xs font-medium text-[#082738]/70 block">
                Total valuation linked
              </span>
              <p className="stat-number !text-xl">
                {formatUSD(totalExposure)}
              </p>
            </div>

            <div className="rounded-[20px] bg-[#EEEBE5]/60 p-4 space-y-1">
              <span className="text-xs font-medium text-[#082738]/70 block">
                Citing agreements
              </span>
              <p className="stat-number !text-xl">
                {citingContracts.length} <span className="text-xs text-[#082738]/70 font-normal">contracts</span>
              </p>
            </div>

            <div className="rounded-[20px] bg-[#EEEBE5]/60 p-4 space-y-1">
              <span className="text-xs font-medium text-[#082738]/70 block">
                Active provisions
              </span>
              <p className="stat-number !text-xl">
                {citingClauses} <span className="text-xs text-[#082738]/70 font-normal">clauses</span>
              </p>
            </div>

            <div className="rounded-[20px] bg-[#EEEBE5]/60 p-4 space-y-1">
              <span className="text-xs font-medium text-[#082738]/70 block">
                Mandated rules
              </span>
              <p className="stat-number !text-xl">
                {reg.obligations.length} <span className="text-xs text-[#082738]/70 font-normal">obligations</span>
              </p>
            </div>
          </div>
        </header>

        {/* Citing Contracts Section */}
        <section className="rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDBD1] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#082738]" />
                <h2 className="font-editorial text-xl text-[#082738]">
                  Downstream Agreements Citing This Framework ({citingContracts.length})
                </h2>
              </div>
              <p className="text-xs text-[#082738]/70 mt-1">
                Commercial agreements in your portfolio whose clauses cite {reg.title}.
              </p>
            </div>
            <span className="rounded-full bg-[#C7E3DE] px-3 py-1 text-xs font-medium text-[#082738]">
              {citingClauses} citation points mapped
            </span>
          </div>

          {citingContracts.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-[#DEDBD1] bg-[#EEEBE5]/50 p-8 text-center">
              <p className="text-sm text-[#082738]/70">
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
                    className="group rounded-[20px] border border-[#DEDBD1] bg-[#EEEBE5]/40 hover:border-[#082738] p-5 space-y-3 flex flex-col justify-between transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono text-xs text-[#082738]/70 bg-[#FDF8EC] px-2.5 py-0.5 rounded-full">
                          {c.id.slice(0, 8)}
                        </span>
                        <h3 className="mt-2 font-editorial text-lg text-[#082738] line-clamp-1">
                          {c.name}
                        </h3>
                        <p className="text-xs text-[#082738]/70 mt-0.5">
                          Counterparty: <strong className="text-[#082738] font-medium">{c.counterparty}</strong>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono text-sm font-medium text-[#082738] block">
                          {formatUSD(Number(c.value) || 0)}
                        </span>
                        <span className="text-xs text-[#082738]/65 mt-0.5 block">
                          {clauseMatches} {clauseMatches === 1 ? "clause" : "clauses"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#DEDBD1] text-xs font-medium text-[#082738]">
                      <span className="group-hover:underline underline-offset-4">Inspect contract provisions</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Statutory Obligations Section */}
        <section className="rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDBD1] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#082738]" />
                <h2 className="font-editorial text-xl text-[#082738]">
                  Mandated Obligations ({filteredObligations.length})
                </h2>
              </div>
              <p className="text-xs text-[#082738]/70 mt-1">
                Exact statutory requirements parsed from this regulation.
              </p>
            </div>

            <div className="relative w-full sm:w-auto sm:min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/60" />
              <input
                type="text"
                placeholder="Filter obligations..."
                value={obligationQueryStr}
                onChange={(e) => setObligationQueryStr(e.target.value)}
                className="coastal-input w-full rounded-full pl-10 pr-4 text-sm"
              />
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {filteredObligations.map((ob, i) => (
              <div
                key={ob.id}
                className="rounded-[20px] border border-[#DEDBD1] bg-[#EEEBE5]/40 p-4"
              >
                <div className="flex items-start gap-3.5">
                  <span className="font-mono text-xs font-medium text-[#082738] bg-[#F4E5C3] px-2.5 py-1 rounded-full shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[#082738]/65">
                        Rule ID: {ob.id}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C7E3DE] px-2.5 py-0.5 text-xs font-medium text-[#082738]">
                        <ShieldCheck className="h-3.5 w-3.5" /> Mandatory
                      </span>
                    </div>
                    <p className="text-sm leading-6 text-[#082738]">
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
      <div className="rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 max-w-md mx-auto text-center">
        <p className="text-xs font-medium text-[#082738]/70">
          Couldn&apos;t load regulation
        </p>
        <p className="font-editorial mt-2 text-2xl text-[#082738]">
          This ontology entry isn&apos;t responding right now.
        </p>
        <p className="mt-2 text-sm leading-6 text-[#082738]/75">
          {error.message}
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="coastal-pill-btn mt-6 min-h-[44px] px-6 text-sm"
        >
          Retry
        </button>
      </div>
    </AppShell>
  );
}

