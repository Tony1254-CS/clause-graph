import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Layers,
  Zap,
  Copy,
  Check,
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
      <div className="mx-auto max-w-md rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#EEEBE5] text-[#082738]">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-medium text-[#082738]/70">
          Contract unavailable
        </p>
        <p className="font-editorial mt-2 text-2xl text-[#082738]">
          This contract no longer exists in your workspace.
        </p>
        <p className="mt-2 text-sm leading-6 text-[#082738]/75">
          It may have been removed, or the sample corpus was re-seeded and this link is now stale.
        </p>
        <p className="mt-3 font-mono text-xs text-[#082738]/60 break-all">
          {contractId}
        </p>
        <Link
          to="/contracts"
          className="coastal-pill-outline mt-6"
        >
          Back to contracts portfolio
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
          className="coastal-pill-outline min-h-[44px] px-4 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All contracts</span>
        </Link>

        <Link
          to="/simulate"
          className="coastal-pill-btn min-h-[44px] px-5 text-sm"
        >
          <Zap className="h-4 w-4" />
          Simulate blast radius
        </Link>
      </div>

      {/* Hero Instrument Header Card */}
      <header className="rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyId}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#EEEBE5] px-3.5 py-1 font-mono text-xs font-medium text-[#082738] hover:bg-[#C4E0EB] transition-colors cursor-pointer"
              title="Click to copy full contract ID"
            >
              <span>ID: {contract.id}</span>
              {idCopied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C4E0EB] px-3.5 py-1 text-xs font-medium text-[#082738]">
              <Layers className="h-3.5 w-3.5" />
              {contract.clauses.length} clause{contract.clauses.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl text-[#082738]">
          {contract.name}
        </h1>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#DEDBD1] pt-6 sm:grid-cols-3">
          <div className="flex items-center rounded-[20px] bg-[#EEEBE5]/60 p-4">
            <div className="text-base font-medium text-[#082738]">
              {contract.counterparty}
            </div>
          </div>

          <div className="flex items-center rounded-[20px] bg-[#EEEBE5]/60 p-4">
            <div className="stat-number !text-2xl">
              {formatUSD(contract.value)}
            </div>
          </div>

          <div className="flex items-center rounded-[20px] bg-[#EEEBE5]/60 p-4">
            <div className="text-base font-medium text-[#082738]">
              {uniqueRegs.length} framework{uniqueRegs.length === 1 ? "" : "s"}
            </div>
          </div>
        </div>
      </header>

      {/* Regulatory Simulation Callout Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] bg-[#C7E3DE] p-6">
        <div className="flex items-start gap-4">
          <div className="on-navy grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#082738] text-[#FDF8EC]">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-editorial text-xl text-[#082738]">
              Simulate Regulatory Shock &amp; Blast Radius
            </h3>
            <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-[#082738]/80">
              Evaluate how amendments in governing frameworks (such as GDPR, DORA, or the EU AI Act)
              cascade financial risk into this contract and generate automated redlines.
            </p>
          </div>
        </div>

        <Link
          to="/simulate"
          className="coastal-pill-btn min-h-[48px] px-6 text-sm"
        >
          <Zap className="h-4 w-4" />
          Launch simulation
        </Link>
      </section>

      {/* Clauses & Obligations Section */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-[#082738]/75">
            Contractual clauses
          </span>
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
    <div className="mx-auto max-w-md rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#F4E5C3] text-[#082738]">
        <AlertCircle className="h-6 w-6" />
      </div>
      <p className="mt-4 text-xs font-medium text-[#082738]/70">
        Couldn&apos;t load contract
      </p>
      <p className="font-editorial mt-2 text-2xl text-[#082738]">
        This agreement isn&apos;t responding right now.
      </p>
      <p className="mt-2 text-sm leading-6 text-[#082738]/75">
        {error.message}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="coastal-pill-btn min-h-[44px] px-5 text-sm"
        >
          Retry
        </button>
        <Link
          to="/contracts"
          className="coastal-pill-outline min-h-[44px] px-5 text-sm"
        >
          Back to list
        </Link>
      </div>
    </div>
  );
}

