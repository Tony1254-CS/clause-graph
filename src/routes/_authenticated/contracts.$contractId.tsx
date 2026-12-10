import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  DollarSign,
  Layers,
  ShieldCheck,
  Zap,
  Copy,
  Check,
  Sparkles,
  FileText,
  AlertCircle,
} from "lucide-react";
import { ClauseRow } from "@/components/clausegraph/ClauseRow";
import { contractQuery, formatUSD } from "@/data/queries";

export const Route = createFileRoute("/_authenticated/contracts/$contractId")({
  head: ({ loaderData }) => {
    const data = loaderData as { name: string; counterparty: string; clauses: unknown[] } | undefined;
    const name = data?.name ?? "Contract";
    const desc = data
      ? `${data.name} with ${data.counterparty}. ${data.clauses.length} clauses mapped to regulatory obligations.`
      : "Contract detail";
    return {
      meta: [
        { title: `${name} — ClauseGraph` },
        { name: "description", content: desc },
        { property: "og:title", content: `${name} — ClauseGraph` },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(contractQuery(params.contractId)),
  component: ContractDetail,
  errorComponent: DetailError,
  notFoundComponent: () => {
    const { contractId } = Route.useParams();
    return (
      <div className="glass-panel mx-auto max-w-md p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/5 bg-white/[0.04] text-muted-foreground">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Contract unavailable
        </p>
        <p className="mt-2 font-display text-[20px] leading-[1.25] text-foreground">
          This contract no longer exists in your workspace.
        </p>
        <p className="mt-2 text-[13px] leading-[1.55] text-muted-foreground">
          It may have been removed, or the sample corpus was re-seeded and this link is now stale.
        </p>
        <p className="mt-3 font-mono text-[10px] text-muted-foreground break-all">
          {contractId}
        </p>
        <Link
          to="/contracts"
          className="mt-5 inline-block rounded-full border border-[var(--hairline-strong)] bg-white/[0.04] px-5 py-2 text-sm font-semibold text-[var(--brass)] transition-all hover:bg-[color-mix(in_oklab,var(--brass)_12%,transparent)]"
        >
          Back to Contracts Portfolio
        </Link>
      </div>
    );
  },
});

function ContractDetail() {
  const { contractId } = Route.useParams();
  const { data: contract } = useSuspenseQuery(contractQuery(contractId));
  const [idCopied, setIdCopied] = useState(false);

  function handleCopyId() {
    navigator.clipboard.writeText(contract.id);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 2000);
  }

  // Count unique regulations cited across all clauses
  const uniqueRegs = Array.from(
    new Set(contract.clauses.flatMap((c) => c.linked_regs || []))
  );

  return (
    <div className="w-full max-w-[1080px] pb-12 space-y-7">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/contracts"
          className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Contracts</span>
        </Link>

        <Link
          to="/simulate"
          className="brio-btn-green px-5 py-2 text-xs min-h-[44px]"
        >
          <Zap className="h-3.5 w-3.5" />
          Simulate Blast Radius
        </Link>
      </div>

      {/* Hero Instrument Header Card */}
      <header className="brio-card p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyId}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-3 py-1 font-mono text-[11px] font-bold text-[#111111] hover:bg-[#FFF08A] transition-colors cursor-pointer"
              title="Click to copy full contract ID"
            >
              <span>ID: {contract.id}</span>
              {idCopied ? (
                <Check className="h-3.5 w-3.5 text-[#0B7A4B]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            {contract.is_sample && (
              <span className="brio-sticker bg-[#FFF08A] text-[#111111]">
                <Sparkles className="h-3 w-3 mr-1 inline" />
                Sample Instrument
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#111111]">
              <span className="h-2 w-2 rounded-full bg-[#0B7A4B]" />
              Active &amp; Monitored
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-3 py-1 font-mono text-[10px] font-bold text-[#111111]">
              <Layers className="h-3 w-3 text-[#0B7A4B]" />
              {contract.clauses.length} clause{contract.clauses.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl uppercase leading-[1.1] tracking-tight text-[#111111]">
          {contract.name}
        </h1>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t-2 border-[#111111] pt-6 sm:grid-cols-3">
          <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4A4A]">
              <Building2 className="h-3.5 w-3.5 text-[#0B7A4B]" />
              Counterparty Entity
            </div>
            <div className="mt-2 text-base font-bold text-[#111111]">
              {contract.counterparty}
            </div>
            <div className="mt-0.5 text-xs text-[#4A4A4A]">
              Verified bilateral signatory
            </div>
          </div>

          <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4A4A]">
              <DollarSign className="h-3.5 w-3.5 text-[#0B7A4B]" />
              Notional Exposure
            </div>
            <div className="mt-2 font-mono text-xl font-bold text-[#0B7A4B]">
              {formatUSD(contract.value)}
            </div>
            <div className="mt-0.5 text-xs text-[#4A4A4A]">
              Aggregate contract face value
            </div>
          </div>

          <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4A4A]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0B7A4B]" />
              Governing Frameworks
            </div>
            <div className="mt-2 text-base font-bold text-[#111111]">
              {uniqueRegs.length} Framework{uniqueRegs.length === 1 ? "" : "s"}
            </div>
            <div className="mt-0.5 text-xs text-[#4A4A4A]">
              Mapped into compliance ontology
            </div>
          </div>
        </div>
      </header>

      {/* Regulatory Simulation Callout Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border-2 border-[#111111] bg-[#8FE3B8] p-5 sm:p-6 shadow-[4px_4px_0_#111111]">
        <div className="flex items-start gap-3.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#111111] bg-[#0B7A4B] text-white">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg uppercase text-[#111111]">
              Simulate Regulatory Shock &amp; Blast Radius
            </h3>
            <p className="mt-0.5 max-w-[60ch] text-xs leading-relaxed text-[#111111]/85">
              Evaluate how amendments in governing frameworks (such as GDPR, DORA, or the EU AI Act)
              cascade financial risk into this contract and generate automated redlines.
            </p>
          </div>
        </div>

        <Link
          to="/simulate"
          className="brio-btn-primary px-5 py-2.5 text-xs min-h-[44px]"
        >
          <Zap className="h-3.5 w-3.5" />
          Launch Simulation
        </Link>
      </section>

      {/* Clauses & Obligations Section */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#0B7A4B]">
                Contractual Clauses
              </span>
              <span className="rounded-full border border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                {contract.clauses.length} Indexed
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4A4A4A]">
              Segmented legal commitments cross-referenced with your regulatory obligations.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {contract.clauses.map((cl, i) => (
            <ClauseRow key={cl.id} clause={cl} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

function DetailError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="brio-card mx-auto max-w-md p-8 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border-2 border-[#111111] bg-[#FFD1E3] text-[#D9391E]">
        <AlertCircle className="h-6 w-6" />
      </div>
      <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9391E]">
        Couldn't Load Contract
      </p>
      <p className="mt-2 font-display text-2xl uppercase leading-[1.15] text-[#111111]">
        This agreement isn't responding right now.
      </p>
      <p className="mt-2 text-xs leading-[1.55] text-[#4A4A4A]">
        {error.message}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="brio-btn-green px-5 py-2.5 text-xs min-h-[44px]"
        >
          Retry
        </button>
        <Link
          to="/contracts"
          className="brio-btn-secondary px-5 py-2.5 text-xs min-h-[44px]"
        >
          Back to List
        </Link>
      </div>
    </div>
  );
}

