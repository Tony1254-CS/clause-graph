import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { profileQuery } from "@/data/queries";
import {
  getOrgUsage,
  createBillingPortalSession,
  changeSubscriptionPlan,
} from "@/lib/billing.functions";
import { PLANS, formatLimit, BILLING_ENABLED, UNLIMITED, type PlanId } from "@/lib/plans";
import { usePaddleCheckout } from "@/hooks/usePaddleCheckout";
import { getPaddleEnvironment } from "@/lib/paddle";
import { RouteError } from "@/components/clausegraph/RouteError";

export const Route = createFileRoute("/_authenticated/settings/billing")({
  head: () => ({
    meta: [
      { title: "Billing — ClauseGraph" },
      { name: "description", content: "Manage your ClauseGraph plan, usage, and invoices." },
      { property: "og:title", content: "Billing — ClauseGraph" },
      { property: "og:description", content: "Manage your ClauseGraph plan and usage." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BillingPage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Billing unavailable" error={error} reset={reset} />
  ),
});

function BillingPage() {
  // Paid subscriptions are parked (see BILLING_ENABLED in src/lib/plans.ts).
  // The full paid experience below is left intact for reactivation.
  return BILLING_ENABLED ? <PaidBillingPage /> : <ParkedBillingPage />;
}

/** Billing parked: full Pro access for every workspace, nothing to pay. */
function ParkedBillingPage() {
  const getUsage = useServerFn(getOrgUsage);
  const usage = useQuery({ queryKey: ["org-usage"], queryFn: () => getUsage() });

  return (
    <AppShell>
      <div className="w-full max-w-[1200px] mx-auto space-y-7 pb-16">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              Subscription &amp; Capacity Ledger
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Enterprise Plan &amp; Quota
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Every workspace currently operates under unrestricted <strong className="text-[#111111]">Pro Early Access</strong>.
              Enjoy limitless neural simulations, unlimited contractual parsing, and automated compliance pipelines.
            </p>
          </div>

          <span className="rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-4 py-1.5 font-mono text-xs font-bold text-[#111111] self-start md:self-auto">
            Active Tier: Pro (Complimentary)
          </span>
        </div>

        {/* Early Access Showcase Banner */}
        <div className="brio-card bg-[#0B7A4B] text-white p-6 sm:p-8 shadow-[4px_4px_0_#111111]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border-2 border-[#111111] bg-[#FFF08A] px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold text-[#111111]">
                  Founder Tier &middot; Early Access
                </span>
                <span className="font-mono text-xs font-bold text-[#8FE3B8]">
                  Zero Financial Obligation
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display uppercase tracking-tight text-white">
                All Systems Fully Unlocked For Your Team
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-white/90">
                Payment infrastructure is integrated into our architecture. Prior to commercial launch, you will receive advance notification with complete transition details. No credit card or surprise charges will ever occur.
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-start md:items-end gap-1.5 p-4 rounded-[18px] border-2 border-[#111111] bg-[#FFFFFF] text-[#111111]">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Billing Cadence
              </span>
              <span className="text-2xl font-bold font-mono text-[#0B7A4B]">
                $0.00 <span className="text-xs text-[#4A4A4A] font-normal">/ month</span>
              </span>
              <span className="font-mono text-[10px] font-bold text-[#111111]">
                Guaranteed through Early Access
              </span>
            </div>
          </div>
        </div>

        {/* Monthly Quota Consumption Meters */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
              Live Workspace Metering (Current Cycle)
            </span>
            <span className="font-mono text-xs font-bold text-[#0B7A4B]">
              Limits: Uncapped (&infin;)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="brio-card p-5 space-y-2.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Indexed Contracts
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bold font-mono text-[#111111]">
                  {usage.data?.contracts ?? 0}
                </span>
                <span className="font-mono text-xs font-bold text-[#4A4A4A]">/ Unlimited</span>
              </div>
              <div className="h-2.5 w-full rounded-full border border-[#111111] bg-[#FBF6E6] overflow-hidden">
                <div className="h-full bg-[#0B7A4B] w-full" />
              </div>
            </div>

            <div className="brio-card p-5 space-y-2.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Executed Simulations
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bold font-mono text-[#111111]">
                  {usage.data?.simulations ?? 0}
                </span>
                <span className="font-mono text-xs font-bold text-[#4A4A4A]">/ Unlimited</span>
              </div>
              <div className="h-2.5 w-full rounded-full border border-[#111111] bg-[#FBF6E6] overflow-hidden">
                <div className="h-full bg-[#7EC8F5] w-full" />
              </div>
            </div>

            <div className="brio-card p-5 space-y-2.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Active Organization Seats
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bold font-mono text-[#111111]">
                  {usage.data?.members ?? 0}
                </span>
                <span className="font-mono text-xs font-bold text-[#4A4A4A]">/ Unlimited</span>
              </div>
              <div className="h-2.5 w-full rounded-full border border-[#111111] bg-[#FBF6E6] overflow-hidden">
                <div className="h-full bg-[#FFF08A] w-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Included Capabilities Feature Matrix */}
        <div className="brio-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-[#111111] pb-4">
            <div>
              <h2 className="font-display text-xl uppercase text-[#111111]">
                Enterprise Feature Suite Included
              </h2>
              <p className="text-xs text-[#4A4A4A]">
                All production-grade intelligence engines are currently available to your workspace.
              </p>
            </div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              Full Suite Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {[
              "Unlimited contracts & multi-clause graph extraction",
              "Unlimited blast-radius simulations & impact modeling",
              "Unlimited collaborative team seats & role controls",
              "Executive compliance action plans & audit-trail logs",
              "Compliance-as-code autopilot & programmatic verification scripts",
              "Predictive regulatory radar & what-if sandbox stress tests",
              "Cross-enterprise supply-chain cascading contagion risk",
              "Federal Register live feed & empirical backtested benchmarks",
            ].map((feat, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-3.5 text-xs font-semibold text-[#111111]"
              >
                <div className="h-6 w-6 rounded-full bg-[#8FE3B8] border border-[#111111] grid place-items-center shrink-0">
                  <Check className="h-3.5 w-3.5 text-[#0B7A4B]" strokeWidth={2.5} />
                </div>
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}


function PaidBillingPage() {
  const qc = useQueryClient();
  const profile = useQuery(profileQuery);
  const getUsage = useServerFn(getOrgUsage);
  const portal = useServerFn(createBillingPortalSession);
  const changePlan = useServerFn(changeSubscriptionPlan);
  const usage = useQuery({ queryKey: ["org-usage"], queryFn: () => getUsage() });
  const { openCheckout, loading: coLoading } = usePaddleCheckout();
  const [portalLoading, setPortalLoading] = useState(false);
  const [changing, setChanging] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("checkout") !== "success") return;
    // Poll usage query for up to 12s while the webhook lands.
    setPolling(true);
    setNotice("Finalizing your subscription…");
    let attempts = 0;
    const startPlan = usage.data?.plan ?? "free";
    const iv = window.setInterval(async () => {
      attempts += 1;
      const fresh = await qc.fetchQuery({ queryKey: ["org-usage"], queryFn: () => getUsage() });
      if (fresh?.plan && fresh.plan !== startPlan) {
        window.clearInterval(iv);
        setPolling(false);
        setNotice("Subscription active. Welcome aboard.");
        // Clean up the query string
        url.searchParams.delete("checkout");
        window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
      } else if (attempts >= 12) {
        window.clearInterval(iv);
        setPolling(false);
        setNotice("Payment received — plan should reflect shortly.");
      }
    }, 1000);
    return () => window.clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentPlan = (usage.data?.plan ?? "free") as PlanId;
  const userId = profile.data?.id;
  const orgId = profile.data?.org?.id;
  const onTrial = !!usage.data?.on_trial;
  const hasSubscription = !!usage.data?.has_subscription;

  async function handleSelect(planId: PlanId) {
    setError(null);
    setNotice(null);
    const price = PLANS[planId].priceId;
    if (!price || !userId || !orgId) return;
    // On a trial (or any state without a real subscription) the user must be
    // able to buy the plan they're trialling — never treat it as "current".
    if (planId === currentPlan && hasSubscription) return;

    // Only swap items when a real paid subscription exists.
    if (hasSubscription) {
      setChanging(planId);
      try {
        const res = await changePlan({
          data: { newPlanId: planId, environment: getPaddleEnvironment() },
        });
        if (res.changed) {
          setNotice(
            res.upgraded
              ? "Upgrade applied — pro-rated charge on your card now."
              : "Downgrade scheduled — takes effect on your next renewal.",
          );
        }
        await qc.invalidateQueries({ queryKey: ["org-usage"] });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not change plan");
      } finally {
        setChanging(null);
      }
      return;
    }

    // Free or trialling → open a fresh checkout.
    try {
      await openCheckout({
        priceId: price,
        userId,
        orgId,
        customerEmail: profile.data?.email ?? undefined,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
    }
  }

  async function handleManage() {
    setError(null);
    setPortalLoading(true);
    try {
      const { url } = await portal({ data: { environment: getPaddleEnvironment() } });
      window.open(url, "_blank", "noopener");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open portal");
    } finally {
      setPortalLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="w-full max-w-[1100px] flex flex-col gap-7 pb-12">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#111111] pb-5">
          <div>
            <span className="brio-sticker bg-[#FFF08A] text-[#111111]">Billing</span>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl uppercase leading-tight text-[#111111]">
              Plan &amp; Usage
            </h1>
            <p className="mt-2 text-sm text-[#4A4A4A] max-w-[60ch]">
              Manage your subscription, monitor quota, and download invoices. Billing runs through
              our merchant of record — receipts show Paddle alongside ClauseGraph.
            </p>
          </div>
          {hasSubscription && (
            <button
              type="button"
              onClick={handleManage}
              disabled={portalLoading}
              className="brio-btn-secondary px-5 py-2.5 text-xs min-h-[44px] disabled:opacity-60"
            >
              {portalLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
              Manage subscription
            </button>
          )}
        </header>

        {error && (
          <div className="rounded-[18px] border-2 border-[#111111] bg-[#FFD1E3] text-[#D9391E] p-4 text-xs font-bold">{error}</div>
        )}
        {notice && (
          <div className="rounded-[18px] border-2 border-[#111111] bg-[#8FE3B8] p-4 text-xs font-bold text-[#111111] flex items-center gap-2">
            {polling && <Loader2 className="h-4 w-4 animate-spin text-[#0B7A4B]" />}
            {notice}
          </div>
        )}

        <section className="brio-card p-6">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
            This month
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-3">
            <UsageStat
              label="Contracts"
              value={usage.data?.contracts ?? 0}
              limit={PLANS[currentPlan].contracts}
            />
            <UsageStat
              label="Simulations"
              value={usage.data?.simulations ?? 0}
              limit={PLANS[currentPlan].simulationsPerMonth}
            />
            <UsageStat
              label="Seats"
              value={usage.data?.members ?? 0}
              limit={PLANS[currentPlan].seats}
            />
          </div>
        </section>

        {onTrial && (
          <p className="font-mono text-xs font-bold text-[#111111] bg-[#FFF08A] border-2 border-[#111111] rounded-full px-4 py-2 inline-block self-start">
            You&apos;re on a Pro trial
            {usage.data?.trial_days_left != null
              ? ` — ${usage.data.trial_days_left} day${usage.data.trial_days_left === 1 ? "" : "s"} left`
              : ""}
            . Subscribe below to keep Pro features after it ends.
          </p>
        )}

        <section className="grid gap-6 md:grid-cols-3">
          {(Object.keys(PLANS) as PlanId[]).map((id) => (
            <PlanCard
              key={id}
              plan={PLANS[id]}
              current={currentPlan === id}
              trialing={onTrial && currentPlan === id}
              purchasable={!hasSubscription}
              disabled={coLoading || changing !== null || !PLANS[id].priceId}
              busy={changing === id}
              onSelect={() => handleSelect(id)}
            />
          ))}
        </section>

        <p className="text-center font-mono text-xs text-[#4A4A4A]">
          Payments are processed by Paddle, our merchant of record. Cancel anytime from the
          subscription portal.
        </p>
      </div>
    </AppShell>
  );
}

function UsageStat({ label, value, limit }: { label: string; value: number; limit: number }) {
  const unlimited = limit >= UNLIMITED;
  const pct = unlimited ? 0 : Math.max(0, Math.min(100, limit > 0 ? Math.round((value / limit) * 100) : 0));
  return (
    <div className="rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-4">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4A4A]">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl text-[#111111]">
        {value}
        <span className="ml-1 font-mono text-xs text-[#4A4A4A]">/ {formatLimit(limit)}</span>
      </p>
      {!unlimited && (
        <div className="mt-2.5 h-2 rounded-full border border-[#111111] bg-[#FFFFFF] overflow-hidden">
          <div className="h-full bg-[#0B7A4B]" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

function PlanCard({
  plan,
  current,
  trialing,
  purchasable,
  disabled,
  busy,
  onSelect,
}: {
  plan: (typeof PLANS)[PlanId];
  current: boolean;
  trialing?: boolean;
  purchasable?: boolean;
  disabled: boolean;
  busy?: boolean;
  onSelect: () => void;
}) {
  const locked = current && !trialing && !(purchasable && plan.priceId);
  const label = !plan.priceId
    ? current
      ? "Current plan"
      : "Included"
    : trialing
      ? `Subscribe to ${plan.name}`
      : current
        ? "Current plan"
        : purchasable
          ? `Subscribe to ${plan.name}`
          : `Switch to ${plan.name}`;

  return (
    <div
      className={`rounded-[24px] border-2 border-[#111111] p-6 flex flex-col gap-4 ${
        current
          ? "bg-[#0B7A4B] text-white shadow-[4px_4px_0_#111111]"
          : "bg-[#FFFFFF] text-[#111111]"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-2xl uppercase">{plan.name}</h3>
          {current && (
            <span className="rounded-full border-2 border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111]">
              {trialing ? "Trial" : "Current"}
            </span>
          )}
        </div>
        <p className={`mt-1 text-xs ${current ? "text-white/85" : "text-[#4A4A4A]"}`}>{plan.tagline}</p>
      </div>
      <div>
        <span className="font-display text-4xl">${plan.priceUsd}</span>
        <span className={`ml-1 font-mono text-xs ${current ? "text-white/80" : "text-[#4A4A4A]"}`}>/ month</span>
      </div>
      <ul className="flex flex-col gap-2">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-xs font-medium">
            <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${current ? "text-[#8FE3B8]" : "text-[#0B7A4B]"}`} strokeWidth={2.5} />
            {f}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onSelect}
        disabled={locked || disabled}
        className={`mt-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#111111] px-4 py-2 text-xs font-bold transition-transform cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
          current
            ? "bg-[#FFF08A] text-[#111111] hover:-translate-y-0.5"
            : plan.priceId
              ? "bg-[#0B7A4B] text-white hover:-translate-y-0.5"
              : "bg-[#FBF6E6] text-[#4A4A4A]"
        }`}
      >
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {label}
      </button>
    </div>
  );
}
