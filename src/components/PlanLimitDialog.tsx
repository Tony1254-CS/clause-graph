import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, Check, ArrowUpRight } from "lucide-react";
import { PLANS, formatLimit, BILLING_ENABLED, type PlanId } from "@/lib/plans";
import { isPlanLimitError } from "@/lib/plans";

export type PlanLimitReason = "contracts" | "simulations" | "seats" | "generic";

const REASON_COPY: Record<PlanLimitReason, { title: string; body: string }> = {
  contracts: {
    title: "You've hit your contract limit",
    body: "Your current plan doesn't allow more contracts. Upgrade to keep uploading.",
  },
  simulations: {
    title: "You've used all your simulations this month",
    body: "Simulations reset on your next billing cycle. Upgrade for a higher monthly quota.",
  },
  seats: {
    title: "You've reached your seat limit",
    body: "Your current plan caps the number of teammates. Upgrade to invite more.",
  },
  generic: {
    title: "Plan limit reached",
    body: "This action requires a higher plan.",
  },
};

const EVENT = "clausegraph:plan-limit";

export function openPlanLimitDialog(reason: PlanLimitReason = "generic") {
  if (!BILLING_ENABLED) return;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { reason } }));
}

export function handlePlanLimitError(err: unknown, reason: PlanLimitReason = "generic"): boolean {
  if (isPlanLimitError(err)) {
    openPlanLimitDialog(reason);
    return true;
  }
  return false;
}

export function PlanLimitDialog() {
  const [reason, setReason] = useState<PlanLimitReason | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ reason: PlanLimitReason }>).detail;
      setReason(detail?.reason ?? "generic");
    };
    window.addEventListener(EVENT, onOpen);
    return () => window.removeEventListener(EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!reason) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setReason(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reason]);

  if (!reason) return null;
  const copy = REASON_COPY[reason];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
      onClick={() => setReason(null)}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-6 sm:p-8 shadow-[6px_6px_0_#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="brio-sticker bg-[#FFF08A] text-[#111111]">Upgrade</span>
            <h2 className="mt-3 font-display text-[28px] leading-tight uppercase text-[#111111]">
              {copy.title}
            </h2>
            <p className="mt-2 text-sm text-[#4A4A4A] max-w-[62ch]">{copy.body}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setReason(null)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FBF6E6] text-[#111111] hover:bg-[#FFD1E3] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {(Object.keys(PLANS) as PlanId[]).map((id) => (
            <PlanMini key={id} planId={id} />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t-2 border-[#111111] pt-5">
          <button
            type="button"
            onClick={() => setReason(null)}
            className="brio-btn-secondary px-5 py-2.5 text-xs min-h-[44px]"
          >
            Not now
          </button>
          <Link
            to="/settings/billing"
            onClick={() => setReason(null)}
            className="brio-btn-green px-5 py-2.5 text-xs min-h-[44px]"
          >
            View plans <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function PlanMini({ planId }: { planId: PlanId }) {
  const p = PLANS[planId];
  const featured = planId === "pro";
  return (
    <div
      className={`rounded-[20px] border-2 border-[#111111] p-4 flex flex-col gap-3 ${
        featured
          ? "bg-[#0B7A4B] text-white shadow-[4px_4px_0_#111111]"
          : "bg-[#FBF6E6] text-[#111111]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-xl uppercase">{p.name}</p>
        {featured && (
          <span className="rounded-full border-2 border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111]">
            Popular
          </span>
        )}
      </div>
      <div>
        <span className="font-display text-3xl">${p.priceUsd}</span>
        <span className={`ml-1 font-mono text-xs ${featured ? "text-white/80" : "text-[#4A4A4A]"}`}>/ mo</span>
      </div>
      <ul className={`flex flex-col gap-2 text-xs font-medium ${featured ? "text-white/95" : "text-[#111111]"}`}>
        <li className="flex items-start gap-2">
          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${featured ? "text-[#8FE3B8]" : "text-[#0B7A4B]"}`} strokeWidth={2.5} />
          {formatLimit(p.contracts)} contracts
        </li>
        <li className="flex items-start gap-2">
          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${featured ? "text-[#8FE3B8]" : "text-[#0B7A4B]"}`} strokeWidth={2.5} />
          {formatLimit(p.simulationsPerMonth)} simulations / mo
        </li>
        <li className="flex items-start gap-2">
          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${featured ? "text-[#8FE3B8]" : "text-[#0B7A4B]"}`} strokeWidth={2.5} />
          {formatLimit(p.seats)} seats
        </li>
      </ul>
    </div>
  );
}
