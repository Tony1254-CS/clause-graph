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
      <div className="w-full max-w-[1160px] mx-auto space-y-6 pb-16">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Enterprise plan &amp; quota
            </h1>
            <p className="mt-1.5 text-[14px] text-[#082738]/70">
              Live workspace consumption and active early-access entitlements.
            </p>
          </div>

          <span className="rounded-full border border-[#DEDBD1] bg-[#C7E3DE] px-4 py-1.5 font-mono text-[12px] font-medium text-[#082738] self-start md:self-auto">
            Active Tier: Pro (Complimentary)
          </span>
        </div>

        {/* Early Access Showcase Banner */}
        <div className="on-navy rounded-[14px] border border-[#082738] bg-[#082738] text-[#FDF8EC] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#DEDBD1]/30 bg-[#F4E5C3] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#082738]">
                  Founder Tier &middot; Early Access
                </span>
                <span className="font-mono text-[12px] font-medium text-[#C7E3DE]">
                  Zero financial obligation
                </span>
              </div>
              <h2 className="font-editorial text-[24px] sm:text-[28px] leading-[1.15] tracking-tight text-[#FDF8EC]">
                All systems fully unlocked for your team
              </h2>
              <p className="text-[13px] sm:text-[14px] leading-relaxed text-[#FDF8EC]/85">
                Payment infrastructure is integrated into our architecture. Prior to commercial launch, you will receive advance notification with complete transition details. No credit card or surprise charges will ever occur.
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-start md:items-end gap-1.5 p-4 rounded-[12px] border border-[#DEDBD1]/25 bg-[#FDF8EC] text-[#082738]">
              <span className="text-[11px] font-medium text-[#082738]/65">
                Billing cadence
              </span>
              <span className="stat-number text-[26px] text-[#082738]">
                $0.00 <span className="text-[12px] text-[#082738]/65 font-normal">/ month</span>
              </span>
              <span className="font-mono text-[11px] font-medium text-[#082738]/80">
                Guaranteed through Early Access
              </span>
            </div>
          </div>
        </div>

        {/* Monthly Quota Consumption Meters */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#082738]">
              Live workspace metering (current cycle)
            </span>
            <span className="font-mono text-[12px] font-medium text-[#082738]">
              Limits: Uncapped (&infin;)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="coastal-card p-5 space-y-2.5">
              <span className="text-[12px] font-medium text-[#082738]/70">
                Indexed contracts
              </span>
              <div className="flex items-baseline justify-between">
                <span className="stat-number text-[30px] text-[#082738]">
                  {usage.data?.contracts ?? 0}
                </span>
                <span className="font-mono text-[12px] text-[#082738]/65">/ Unlimited</span>
              </div>
              <div className="h-2 w-full rounded-full border border-[#DEDBD1] bg-[#EEEBE5] overflow-hidden">
                <div className="h-full bg-[#082738] w-full" />
              </div>
            </div>

            <div className="coastal-card p-5 space-y-2.5">
              <span className="text-[12px] font-medium text-[#082738]/70">
                Executed simulations
              </span>
              <div className="flex items-baseline justify-between">
                <span className="stat-number text-[30px] text-[#082738]">
                  {usage.data?.simulations ?? 0}
                </span>
                <span className="font-mono text-[12px] text-[#082738]/65">/ Unlimited</span>
              </div>
              <div className="h-2 w-full rounded-full border border-[#DEDBD1] bg-[#EEEBE5] overflow-hidden">
                <div className="h-full bg-[#BDE1F5] w-full" />
              </div>
            </div>

            <div className="coastal-card p-5 space-y-2.5">
              <span className="text-[12px] font-medium text-[#082738]/70">
                Active organization seats
              </span>
              <div className="flex items-baseline justify-between">
                <span className="stat-number text-[30px] text-[#082738]">
                  {usage.data?.members ?? 0}
                </span>
                <span className="font-mono text-[12px] text-[#082738]/65">/ Unlimited</span>
              </div>
              <div className="h-2 w-full rounded-full border border-[#DEDBD1] bg-[#EEEBE5] overflow-hidden">
                <div className="h-full bg-[#C7E3DE] w-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Included Capabilities Feature Matrix */}
        <div className="coastal-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DEDBD1] pb-4">
            <div>
              <h2 className="font-editorial text-[22px] text-[#082738]">
                Enterprise feature suite included
              </h2>
              <p className="text-[13px] text-[#082738]/70">
                All production-grade intelligence engines are currently available to your workspace.
              </p>
            </div>
            <span className="rounded-full border border-[#DEDBD1] bg-[#C7E3DE] px-3 py-1 text-[12px] font-medium text-[#082738] self-start sm:self-auto">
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
                className="flex items-center gap-3 rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3.5 text-[13px] font-medium text-[#082738]"
              >
                <div className="h-6 w-6 rounded-full bg-[#C7E3DE] border border-[#DEDBD1] grid place-items-center shrink-0">
                  <Check className="h-3.5 w-3.5 text-[#082738]" strokeWidth={2.25} />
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
      <div className="w-full max-w-[1100px] flex flex-col gap-6 pb-12">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDBD1] pb-5">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Plan &amp; usage
            </h1>
          </div>
          {hasSubscription && (
            <button
              type="button"
              onClick={handleManage}
              disabled={portalLoading}
              className="coastal-pill-outline px-5 py-2.5 text-[12px] font-medium min-h-[44px] inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {portalLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
              Manage subscription
            </button>
          )}
        </header>

        {error && (
          <div className="rounded-[12px] border border-[#082738]/25 bg-[#F4E5C3] text-[#082738] p-4 text-[13px] font-medium">{error}</div>
        )}
        {notice && (
          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] p-4 text-[13px] font-medium text-[#082738] flex items-center gap-2">
            {polling && <Loader2 className="h-4 w-4 animate-spin text-[#082738]" />}
            {notice}
          </div>
        )}

        <section className="coastal-card p-6">
          <p className="text-[12px] font-semibold text-[#082738]/70">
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
          <p className="font-mono text-[12px] font-medium text-[#082738] bg-[#F4E5C3] border border-[#DEDBD1] rounded-full px-4 py-2 inline-block self-start">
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

        <p className="text-center font-mono text-[12px] text-[#082738]/65">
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
    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
      <p className="text-[11px] font-medium text-[#082738]/65">
        {label}
      </p>
      <p className="mt-2 stat-number text-[28px] text-[#082738]">
        {value}
        <span className="ml-1 font-mono text-[12px] font-normal text-[#082738]/65">/ {formatLimit(limit)}</span>
      </p>
      {!unlimited && (
        <div className="mt-2.5 h-2 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden">
          <div className="h-full bg-[#082738]" style={{ width: `${pct}%` }} />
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
      className={`rounded-[14px] border p-6 flex flex-col gap-4 ${
        current
          ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
          : "bg-[#FDF8EC] text-[#082738] border-[#DEDBD1]"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-[24px]">{plan.name}</h3>
          {current && (
            <span className="rounded-full border border-[#DEDBD1]/30 bg-[#F4E5C3] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#082738]">
              {trialing ? "Trial" : "Current"}
            </span>
          )}
        </div>
        <p className={`mt-1 text-[13px] ${current ? "text-[#FDF8EC]/80" : "text-[#082738]/70"}`}>{plan.tagline}</p>
      </div>
      <div>
        <span className="stat-number text-[34px]">${plan.priceUsd}</span>
        <span className={`ml-1 font-mono text-[12px] ${current ? "text-[#FDF8EC]/75" : "text-[#082738]/65"}`}>/ month</span>
      </div>
      <ul className="flex flex-col gap-2">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-[13px]">
            <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${current ? "text-[#C7E3DE]" : "text-[#082738]"}`} strokeWidth={2} />
            {f}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onSelect}
        disabled={locked || disabled}
        className={`mt-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
          current
            ? "bg-[#F4E5C3] text-[#082738] border-[#F4E5C3] hover:opacity-90"
            : plan.priceId
              ? "bg-[#082738] text-[#FDF8EC] border-[#082738] hover:opacity-90"
              : "bg-[#EEEBE5] text-[#082738]/65 border-[#DEDBD1]"
        }`}
      >
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {label}
      </button>
    </div>
  );
}
