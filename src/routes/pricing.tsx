import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  Globe2,
  Layers3,
  Minus,
  Sparkles,
  X,
} from "lucide-react";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — ClauseGraph" },
      {
        name: "description",
        content:
          "Explore Free, Pro, and Premium plans for contract compliance, with USD and Bangladesh pricing. Start small and find room to grow.",
      },
      { property: "og:title", content: "Pricing — ClauseGraph" },
    ],
  }),
  component: PricingPage,
});

type Region = "international" | "bangladesh";

// Marketing preview only. These offers intentionally do not change live billing
// plans, workspace permissions, or the early-access subscription configuration.
const PRICING_PLANS = [
  {
    id: "free",
    name: "Free",
    description: "A little clarity goes a long way. Start with the essentials.",
    usd: 0,
    bdt: 0,
    contracts: 3,
    simulations: 5,
    users: 1,
    export: false,
    features: [
      "3 contracts",
      "5 impact simulations / month",
      "1 workspace user",
      "Contract & regulatory insights",
    ],
    note: "For individuals exploring compliance.",
    icon: Layers3,
  },
  {
    id: "pro",
    name: "Pro",
    description: "More insight, less busywork. Find your team's next step.",
    usd: 9,
    bdt: 499,
    contracts: 25,
    simulations: 50,
    users: 3,
    export: true,
    features: [
      "25 contracts",
      "50 impact simulations / month",
      "3 workspace users",
      "Compliance action plans",
      "PDF exports",
    ],
    note: "For small teams building momentum.",
    icon: Sparkles,
  },
  {
    id: "premium",
    name: "Premium",
    description: "A wider view for a growing portfolio. Keep everyone aligned.",
    usd: 29,
    bdt: 1499,
    contracts: 100,
    simulations: 200,
    users: 10,
    export: true,
    features: [
      "100 contracts",
      "200 impact simulations / month",
      "10 workspace users",
      "Everything in Pro",
      "More capacity for your portfolio",
    ],
    note: "For teams managing more moving parts.",
    icon: Globe2,
  },
] as const;

type PricingPlan = (typeof PRICING_PLANS)[number];

function formatPrice(plan: PricingPlan, region: Region) {
  return region === "bangladesh" ? `৳${plan.bdt.toLocaleString("en-US")}` : `$${plan.usd}`;
}

const COMPARISON_ROWS = [
  { label: "Contracts in your workspace", values: PRICING_PLANS.map((plan) => plan.contracts) },
  { label: "Impact simulations / month", values: PRICING_PLANS.map((plan) => plan.simulations) },
  { label: "Workspace users", values: PRICING_PLANS.map((plan) => plan.users) },
  { label: "Contract & regulatory insights", values: [true, true, true] },
  { label: "Compliance action plans", values: [false, true, true] },
  { label: "PDF exports", values: PRICING_PLANS.map((plan) => plan.export) },
];

const FAQS = [
  {
    question: "Can I try ClauseGraph for free?",
    answer:
      "Yes. ClauseGraph is currently in early access, with Pro capabilities available for evaluation. The plans on this page preview future offers. Selecting one does not start a paid subscription or require a payment card.",
  },
  {
    question: "What's different about Bangladesh pricing?",
    answer:
      "Bangladesh has a separate local price in BDT. International prices are shown in USD. The features and usage limits are the same in both regions, and the switch shows fixed regional prices rather than a live exchange rate.",
  },
  {
    question: "Is the price per user or per workspace?",
    answer:
      "Each proposed monthly price covers one workspace and its included users: 1 on Free, 3 on Pro, or 10 on Premium. The contract and simulation allowances are shared by everyone in that workspace.",
  },
  {
    question: "How do the usage limits work?",
    answer:
      "Contracts describe the portfolio capacity of a workspace. Simulations are a monthly allowance shared by the team. These are proposed plan limits; this pricing preview does not apply quotas, change your current workspace, or create additional charges.",
  },
];

function PricingPage() {
  const [region, setRegion] = useState<Region>("international");
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const planTrigger = useRef<HTMLButtonElement | null>(null);
  const currency = region === "bangladesh" ? "BDT" : "USD";

  return (
    <div className="min-h-screen bg-cream text-navy">
      <a
        href="#pricing-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-cream"
      >
        Skip to pricing
      </a>

      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2.5"
            aria-label="ClauseGraph home"
          >
            <span
              className="grid size-9 place-items-center rounded-xl bg-navy text-cream"
              aria-hidden="true"
            >
              <Layers3 className="size-5" strokeWidth={1.5} />
            </span>
            <span className="font-editorial text-xl tracking-tight">ClauseGraph</span>
          </Link>
          <nav
            aria-label="Primary"
            className="order-3 flex w-full items-center justify-center gap-1 rounded-full bg-field p-1 text-sm sm:order-none sm:w-auto"
          >
            <Link to="/" className="rounded-full px-5 py-2.5 transition-colors hover:bg-sand">
              Home
            </Link>
            <a
              href="#pricing-content"
              aria-current="page"
              className="rounded-full bg-navy px-5 py-2.5 text-cream"
            >
              Pricing
            </a>
            <Link to="/docs" className="rounded-full px-5 py-2.5 transition-colors hover:bg-sand">
              Docs
            </Link>
          </nav>
          <Link
            to="/auth"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm transition-colors hover:bg-sand sm:px-5"
          >
            Sign in <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="pricing-content">
        <section
          aria-labelledby="pricing-heading"
          className="mx-auto max-w-[1200px] px-5 pt-14 pb-12 sm:px-8 sm:pt-20"
        >
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase">
              <span className="size-2 rounded-full bg-navy" aria-hidden="true" /> A plan for your
              next chapter
            </p>
            <h1
              id="pricing-heading"
              className="font-editorial text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[1.12] tracking-[-0.035em]"
            >
              Clear pricing.
              <br />
              <span className="text-navy/65">Confident compliance.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-navy/75">
              Start with a few contracts. Grow into a clearer view of your entire portfolio. There's
              room for every team.
            </p>

            <div
              role="group"
              aria-label="Pricing region"
              aria-describedby="region-description"
              className="mx-auto mt-8 inline-flex max-w-full rounded-full border border-line bg-field p-1.5"
            >
              {(["international", "bangladesh"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={region === option}
                  onClick={() => setRegion(option)}
                  className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors sm:px-6 ${region === option ? "bg-navy text-cream" : "text-navy/75 hover:bg-sand"}`}
                >
                  {option === "international" ? (
                    <Globe2 className="size-4" aria-hidden="true" />
                  ) : (
                    <span
                      className="grid size-4 place-items-center rounded-full bg-[#006A4E]"
                      aria-hidden="true"
                    >
                      <span className="size-2 rounded-full bg-[#F42A41]" />
                    </span>
                  )}
                  {option === "international" ? "International" : "Bangladesh"}
                </button>
              ))}
            </div>
            <p
              id="region-description"
              role="status"
              className="mt-3 text-xs leading-5 text-navy/70"
            >
              {region === "international"
                ? "Prices in USD · per workspace / month"
                : "Local prices in BDT · per workspace / month"}
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3 md:items-stretch">
            {PRICING_PLANS.map((plan) => {
              const featured = plan.id === "pro";
              const Icon = plan.icon;
              return (
                <article
                  key={plan.id}
                  aria-labelledby={`plan-${plan.id}`}
                  className={`relative flex flex-col rounded-[32px] border p-6 lg:p-8 ${featured ? "on-navy border-navy bg-navy text-cream" : "border-line bg-cream text-navy"}`}
                >
                  <div className="mb-6 flex min-h-9 items-center justify-between gap-2">
                    <span
                      className={`grid size-10 place-items-center rounded-2xl ${featured ? "bg-mint text-navy" : plan.id === "free" ? "bg-sand" : "bg-mist"}`}
                    >
                      <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    {featured && (
                      <span className="rounded-full bg-mint px-3 py-1 text-xs font-medium text-navy">
                        Recommended
                      </span>
                    )}
                  </div>
                  <h2 id={`plan-${plan.id}`} className="font-editorial text-[28px] leading-tight">
                    {plan.name}
                  </h2>
                  <p
                    className={`mt-3 min-h-[72px] text-sm leading-6 ${featured ? "text-cream/80" : "text-navy/75"}`}
                  >
                    {plan.description}
                  </p>
                  <div
                    className="mt-6"
                    aria-label={`${plan.name}: ${formatPrice(plan, region)} ${currency} per workspace per month`}
                  >
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-[48px] leading-[1.15] font-medium tracking-[-0.05em] tabular-nums">
                        {formatPrice(plan, region)}
                      </span>
                      <span className={`text-sm ${featured ? "text-cream/75" : "text-navy/70"}`}>
                        {currency} / mo
                      </span>
                    </div>
                    <p className={`mt-2 text-xs ${featured ? "text-cream/70" : "text-navy/65"}`}>
                      {plan.id === "free"
                        ? "Free plan · no card needed"
                        : "Per workspace, billed monthly"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(event) => {
                      planTrigger.current = event.currentTarget;
                      setSelectedPlan(plan);
                    }}
                    aria-haspopup="dialog"
                    className={`mt-7 inline-flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-full px-5 text-sm font-medium transition-colors ${featured ? "bg-mint text-navy hover:bg-sky" : "border border-navy/25 hover:bg-sand"}`}
                  >
                    Explore {plan.name} <ArrowUpRight className="size-4" aria-hidden="true" />
                  </button>
                  <div
                    className={`my-7 border-t ${featured ? "border-cream/20" : "border-line"}`}
                  />
                  <p
                    className={`text-[11px] font-medium tracking-[0.12em] uppercase ${featured ? "text-cream/70" : "text-navy/65"}`}
                  >
                    What's included
                  </p>
                  <ul className="mt-4 flex-1 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5 text-sm leading-6">
                        <Check
                          className={`mt-1 size-4 shrink-0 ${featured ? "text-mint" : "text-navy"}`}
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <p
                    className={`mt-8 text-xs leading-5 ${featured ? "text-cream/65" : "text-navy/65"}`}
                  >
                    {plan.note}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-sand/60 px-5 py-4 sm:flex-row sm:items-center">
            <p className="max-w-2xl text-xs leading-5 text-navy/80">
              <span className="font-semibold">A note on early access.</span> These are proposed
              plans. You can explore them today; paid subscriptions are not yet available.
            </p>
            <a
              href="#compare-plans"
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full text-xs font-medium"
            >
              Compare plans <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section
          id="compare-plans"
          aria-labelledby="comparison-heading"
          className="mx-auto max-w-[1200px] scroll-mt-8 px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 text-xs font-medium tracking-[0.14em] uppercase text-navy/65">
                The details, at a glance
              </p>
              <h2
                id="comparison-heading"
                className="font-editorial text-3xl leading-tight sm:text-4xl"
              >
                Find your right fit.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-navy/70">
              The same thoughtful tools.
              <br />A little more room as you grow.
            </p>
          </div>
          <div
            className="overflow-x-auto rounded-3xl border border-line"
            role="region"
            aria-label="Plan comparison, scroll horizontally on smaller screens"
            tabIndex={0}
          >
            <table className="w-full min-w-[600px] border-collapse text-sm">
              <caption className="sr-only">
                Proposed ClauseGraph plan features and usage allowances
              </caption>
              <thead>
                <tr className="border-b border-line bg-field/60">
                  <th scope="col" className="w-[40%] px-6 py-6 text-left font-medium">
                    What's included
                  </th>
                  {PRICING_PLANS.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className={`px-4 py-6 text-center font-medium ${plan.id === "pro" ? "bg-mint/40" : ""}`}
                    >
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-0">
                    <th
                      scope="row"
                      className="px-6 py-5 text-left leading-6 font-normal text-navy/80"
                    >
                      {row.label}
                    </th>
                    {row.values.map((value, index) => (
                      <td
                        key={PRICING_PLANS[index].id}
                        className={`px-4 py-5 text-center tabular-nums ${index === 1 ? "bg-mint/20" : ""}`}
                      >
                        {typeof value === "boolean" ? (
                          value ? (
                            <>
                              <Check className="mx-auto size-4" aria-hidden="true" />
                              <span className="sr-only">Included</span>
                            </>
                          ) : (
                            <>
                              <Minus className="mx-auto size-4 text-navy/40" aria-hidden="true" />
                              <span className="sr-only">Not included</span>
                            </>
                          )
                        ) : (
                          value
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="mx-auto grid max-w-[1200px] gap-8 px-5 pt-10 pb-20 sm:px-8 sm:pb-24 md:grid-cols-[1fr_1.4fr] md:gap-16"
        >
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.14em] uppercase text-navy/65">
              A little more clarity
            </p>
            <h2 id="faq-heading" className="font-editorial text-3xl leading-tight sm:text-4xl">
              Good questions.
              <br />
              Clear answers.
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-6 text-navy/70">
              Everything you need to know before choosing your next step.
            </p>
          </div>
          <div className="border-t border-line">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group border-b border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-5 text-sm font-medium [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-xl pr-6 pb-6 text-sm leading-7 text-navy/75">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="on-navy rounded-t-[32px] bg-navy text-cream">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center">
          <div>
            <Link to="/" className="font-editorial inline-block rounded text-2xl">
              ClauseGraph
            </Link>
            <p className="mt-2 text-xs leading-5 text-cream/70">
              A clearer view of what comes next.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-xs text-cream/80">
            <Link to="/docs" className="py-2 hover:underline">
              Documentation
            </Link>
            <Link to="/privacy" className="py-2 hover:underline">
              Privacy
            </Link>
            <Link to="/terms" className="py-2 hover:underline">
              Terms
            </Link>
          </nav>
          <p className="text-xs text-cream/60">Built for legal & compliance teams.</p>
        </div>
      </footer>

      <Dialog.Root
        open={selectedPlan !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedPlan(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/50" />
          <Dialog.Content
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              planTrigger.current?.focus();
            }}
            className="fixed top-1/2 left-1/2 z-50 max-h-[85dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[32px] border border-line bg-cream p-7 text-navy sm:p-8"
          >
            <Dialog.Close
              className="absolute top-5 right-5 grid size-10 cursor-pointer place-items-center rounded-full bg-field hover:bg-sand"
              aria-label="Close plan preview"
            >
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
            {selectedPlan && (
              <>
                <p className="mb-4 text-xs font-medium tracking-[0.14em] uppercase text-navy/65">
                  Your next chapter
                </p>
                <Dialog.Title className="font-editorial pr-9 text-3xl">
                  Explore {selectedPlan.name}
                </Dialog.Title>
                <Dialog.Description className="mt-4 text-sm leading-6 text-navy/75">
                  Here's a preview of {selectedPlan.name} for{" "}
                  {region === "bangladesh" ? "Bangladesh" : "international teams"}. Selecting this
                  plan does not change your workspace or start a subscription.
                </Dialog.Description>
                <p className="mt-6 text-4xl font-medium tracking-tight tabular-nums">
                  {formatPrice(selectedPlan, region)}{" "}
                  <span className="text-sm font-normal tracking-normal text-navy/70">
                    {currency} / month
                  </span>
                </p>
                <p className="mt-2 text-xs text-navy/65">
                  Per workspace · {selectedPlan.users} {selectedPlan.users === 1 ? "user" : "users"}{" "}
                  included
                </p>
                <ul className="my-6 space-y-2">
                  {selectedPlan.features.map((feature) => (
                    <li key={feature} className="flex gap-2 text-sm leading-6">
                      <Check className="mt-1 size-4 shrink-0" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="rounded-2xl bg-sand/70 p-4 text-xs leading-5">
                  Paid plans are not available yet. You can explore ClauseGraph through the current
                  early-access experience, with no payment required.
                </div>
                <Link to="/auth" className="coastal-pill-btn mt-6 w-full text-sm">
                  Explore early access <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
