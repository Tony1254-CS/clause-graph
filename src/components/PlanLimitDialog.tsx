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
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
              Upgrade
            </span>
            <h2 className="font-editorial mt-3 text-2xl leading-snug text-[#082738]">
              {copy.title}
            </h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-6 text-[#082738]/75">{copy.body}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setReason(null)}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEEBE5] text-[#082738] hover:bg-[#C4E0EB] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {(Object.keys(PLANS) as PlanId[]).map((id) => (
            <PlanMini key={id} planId={id} />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#DEDBD1] pt-5">
          <button
            type="button"
            onClick={() => setReason(null)}
            className="coastal-pill-outline px-5 text-sm"
          >
            Not now
          </button>
          <Link
            to="/settings/billing"
            onClick={() => setReason(null)}
            className="coastal-pill-btn px-5 text-sm"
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
      className={`rounded-[24px] p-5 flex flex-col gap-3 ${
        featured
          ? "on-navy bg-[#082738] text-[#FDF8EC]"
          : "border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-editorial text-xl">{p.name}</p>
        {featured && (
          <span className="rounded-full bg-[#BDE1F5] px-2.5 py-0.5 text-xs font-medium text-[#082738]">
            Popular
          </span>
        )}
      </div>
      <div>
        <span className="stat-number !text-inherit">${p.priceUsd}</span>
        <span className={`ml-1 text-xs ${featured ? "text-[#FDF8EC]/75" : "text-[#082738]/70"}`}>/ mo</span>
      </div>
      <ul className={`flex flex-col gap-2 text-xs ${featured ? "text-[#FDF8EC]/90" : "text-[#082738]"}`}>
        <li className="flex items-start gap-2">
          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${featured ? "text-[#BDE1F5]" : "text-[#082738]"}`} strokeWidth={2} />
          {formatLimit(p.contracts)} contracts
        </li>
        <li className="flex items-start gap-2">
          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${featured ? "text-[#BDE1F5]" : "text-[#082738]"}`} strokeWidth={2} />
          {formatLimit(p.simulationsPerMonth)} simulations / mo
        </li>
        <li className="flex items-start gap-2">
          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${featured ? "text-[#C7E3DE]" : "text-[#082738]"}`} strokeWidth={2.25} />
          {formatLimit(p.seats)} seats
        </li>
      </ul>
    </div>
  );
}
