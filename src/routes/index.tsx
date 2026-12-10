import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  FileSearch,
  Menu,
  Network,
  Plus,
  Scale,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { getToken } from "@/lib/auth-client";
import { PLANS, BILLING_ENABLED, type PlanId } from "@/lib/plans";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClauseGraph — Legal Compliance Blast Radius" },
      {
        name: "description",
        content:
          "Simulate the blast radius of proposed regulations across your contract portfolio. Purpose-built for compliance officers and general counsel.",
      },
      { property: "og:title", content: "ClauseGraph — Legal Compliance Blast Radius" },
      {
        property: "og:description",
        content:
          "Simulate the blast radius of proposed regulations across your contract portfolio. Purpose-built for compliance officers and general counsel.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const PROCESS_STEPS = [
  {
    step: "01 / INGEST",
    title: "Extract Clauses",
    body: "Upload bilateral agreements or MSAs. ClauseGraph segments obligations and links every clause to governing statutes.",
    bg: "bg-[#FFD1E3]",
    icon: FileSearch,
    offset: "lg:translate-y-0",
  },
  {
    step: "02 / SIMULATE",
    title: "Trace Blast Radius",
    body: "Paste a proposed rule. Immediately see which contracts break, ranked by dollar exposure and severity.",
    bg: "bg-[#FFF08A]",
    icon: Zap,
    offset: "lg:translate-y-6",
  },
  {
    step: "03 / CASCADE",
    title: "Map Supply Chain",
    body: "Follow multi-hop upstream failures from Tier-1 cloud providers to Tier-3 utilities before SLAs fracture.",
    bg: "bg-[#7EC8F5]",
    icon: Network,
    offset: "lg:translate-y-0",
  },
  {
    step: "04 / VERIFY",
    title: "Ship Redlines & Code",
    body: "Verify every citation against official gazettes, route flagged drafts to human review, and export IaC fixes.",
    bg: "bg-[#D9B8F5]",
    icon: ShieldCheck,
    offset: "lg:translate-y-6",
  },
];

const STANDARDS = [
  {
    num: "01",
    title: "Zero Silent Statute Overwrites",
    body: "Candidate legal updates are hashed and diffed before human counsel promotes them into active law.",
    proof: "SHA-256 content hashes + immutable approval logs in legal_document_versions.",
  },
  {
    num: "02",
    title: "Repealed & Superseded Detection",
    body: "Automatically catches citations to repealed instruments like DSA 2018, Directive 95/46/EC, or Privacy Shield.",
    proof: "Verified deterministically against 16 authoritative statutory records + live DB ontology.",
  },
  {
    num: "03",
    title: "Human-in-the-Loop Governance",
    body: "Every unverified or repealed citation routes straight to an audited review queue requiring counsel sign-off.",
    proof: "FOR UPDATE transactional state machine with mandatory rationale in review_decisions.",
  },
  {
    num: "04",
    title: "Backtested Against Real Fines",
    body: "Stress-tested against reconstructed clauses from landmark GDPR and FTC enforcement actions.",
    proof: "Live benchmark suite scoring citation F1, stale detection, and abstention accuracy.",
  },
];

const FAQS = [
  {
    id: "faq-1",
    q: "How fast does ClauseGraph analyze a contract portfolio?",
    a: "Impact simulations return ranked exposure, clause severity, and one-sentence amendment drafts in seconds, backed by deterministic citation verification.",
  },
  {
    id: "faq-2",
    q: "Which jurisdictions and statutory frameworks are supported?",
    a: "Built-in coverage spans EU (GDPR, DORA, EU AI Act), United States (SEC Rule 17a-4, CCPA/CPRA, HIPAA, SOX), and Bangladesh (Cyber Security Act 2023, Labour Act 2006, Bangladesh Bank Circulars), including Bangla citations.",
  },
  {
    id: "faq-3",
    q: "Does ClauseGraph replace qualified legal counsel?",
    a: "Never. Every generated policy draft, amendment, and Compliance-as-Code script is marked for legal review, with high-risk citations routed automatically to the Human Review Queue.",
  },
  {
    id: "faq-4",
    q: "Is a credit card required to get started?",
    a: "No. Paid plans are currently parked during Early Access, so every workspace gets full Pro capabilities and instant 1-click demo evaluation access.",
  },
];

function Landing() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<string>("faq-1");
  const [billingMode, setBillingMode] = useState<"early" | "standard">("early");

  useEffect(() => {
    if (getToken()) {
      navigate({ to: "/dashboard", replace: true });
    } else {
      setChecking(false);
    }
  }, [navigate]);

  if (checking) {
    return <div className="min-h-screen bg-[#FBF6E6]" aria-hidden="true" />;
  }

  return (
    <div className="min-h-screen bg-[#FBF6E6] text-[#111111]">
      {/* ── 1. HERO (--green-deep) ─────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-b-[32px] border-b-2 border-[#111111] bg-[#0B7A4B] px-6 pt-5 pb-16 text-white md:px-10 md:pb-24">
        {/* Floating White Pill Nav */}
        <header className="mx-auto max-w-[1200px]">
          <nav
            aria-label="Primary"
            className="flex items-center justify-between gap-4 rounded-full border-2 border-[#111111] bg-white px-4 py-2 text-[#111111] shadow-[4px_4px_0_#111111] md:px-6"
          >
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#111111] bg-[#8FE3B8]">
                <Scale className="h-4 w-4 text-[#111111]" strokeWidth={2.2} />
              </span>
              <span className="font-display text-[20px] uppercase tracking-wide text-[#111111]">
                ClauseGraph
              </span>
            </Link>

            <div className="hidden items-center gap-6 text-[14px] font-semibold md:flex">
              <a href="#process" className="hover:underline underline-offset-4">
                How it works
              </a>
              <a href="#standards" className="hover:underline underline-offset-4">
                Standards
              </a>
              <a href="#pricing" className="hover:underline underline-offset-4">
                Plans
              </a>
              <a href="#faq" className="hover:underline underline-offset-4">
                FAQ
              </a>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                className="brio-btn-primary hidden sm:inline-flex"
              >
                Sign in
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
                className="grid h-11 w-11 place-items-center rounded-full border-2 border-[#111111] bg-[#FFF08A] text-[#111111] md:hidden cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </nav>

          {mobileMenuOpen && (
            <div className="mt-3 flex flex-col gap-2 rounded-[24px] border-2 border-[#111111] bg-white p-4 text-[#111111] shadow-[4px_4px_0_#111111] md:hidden">
              <a
                href="#process"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-semibold hover:bg-[#FBF6E6]"
              >
                How it works
              </a>
              <a
                href="#standards"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-semibold hover:bg-[#FBF6E6]"
              >
                Standards
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-semibold hover:bg-[#FBF6E6]"
              >
                Plans
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-semibold hover:bg-[#FBF6E6]"
              >
                FAQ
              </a>
              <Link
                to="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="brio-btn-primary mt-1 w-full"
              >
                Sign in
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </Link>
            </div>
          )}
        </header>

        {/* Hero Grid */}
        <div className="mx-auto mt-10 max-w-[1200px] md:mt-14">
          <div className="flex flex-wrap items-center gap-3">
            <span
              aria-hidden="true"
              className="brio-sticker bg-[#FFF08A] animate-pop-in"
              style={{ ["--sticker-rot" as string]: "-3deg" }}
            >
              &lt; 8S PORTFOLIO SCAN
            </span>
            <span
              aria-hidden="true"
              className="brio-sticker bg-[#FFD1E3] animate-pop-in"
              style={{ ["--sticker-rot" as string]: "2deg" }}
            >
              EU · US · BD ONTOLOGY
            </span>
          </div>

          <div className="mt-6 grid items-end gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
            <div>
              <h1 className="font-display-xl text-white">
                See the blast radius before the rule ships.
              </h1>
              <p className="mt-6 max-w-[56ch] text-[17px] leading-[1.6] text-white/95 md:text-[18px]">
                Paste a proposed regulation. ClauseGraph maps it across your contracts and
                multi-tier supply chain in seconds — surfacing broken clauses, dollar exposure,
                and verified redlines.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/auth"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#111111] bg-white px-7 py-3 text-[15px] font-bold text-[#111111] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#111111] active:translate-y-0"
                >
                  Get started free
                  <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-white bg-transparent px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-white hover:text-[#111111]"
                >
                  1-Click Judge Demo
                </Link>
              </div>
            </div>

            {/* Flat Geometric Vector Illustration + Rotating Seal */}
            <div className="relative mx-auto w-full max-w-[380px]">
              <div className="rounded-[24px] border-2 border-[#111111] bg-[#FBF6E6] p-6 text-[#111111] shadow-[6px_6px_0_#111111] animate-float">
                <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3">
                  <span className="type-label">LIVE TOPOLOGY</span>
                  <span className="rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 text-[11px] font-bold uppercase">
                    Verified
                  </span>
                </div>

                {/* Simple geometric node diagram (flat vector, 2px stroke) */}
                <svg
                  viewBox="0 0 280 160"
                  className="mt-4 w-full h-auto"
                  role="img"
                  aria-label="Illustration of contracts connected to regulatory statutes"
                >
                  <line x1="65" y1="44" x2="140" y2="80" stroke="#111111" strokeWidth="2.5" />
                  <line x1="65" y1="116" x2="140" y2="80" stroke="#111111" strokeWidth="2.5" />
                  <line x1="140" y1="80" x2="218" y2="44" stroke="#111111" strokeWidth="2.5" />
                  <line x1="140" y1="80" x2="218" y2="116" stroke="#111111" strokeWidth="2.5" strokeDasharray="5 4" />

                  <rect x="20" y="24" width="60" height="38" rx="12" fill="#FFD1E3" stroke="#111111" strokeWidth="2.5" />
                  <text x="50" y="47" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111111">MSA</text>

                  <rect x="20" y="96" width="60" height="38" rx="12" fill="#7EC8F5" stroke="#111111" strokeWidth="2.5" />
                  <text x="50" y="119" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111111">DPA</text>

                  <circle cx="140" cy="80" r="28" fill="#FFF08A" stroke="#111111" strokeWidth="2.5" />
                  <text x="140" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#111111">RULE</text>

                  <rect x="196" y="24" width="64" height="38" rx="12" fill="#8FE3B8" stroke="#111111" strokeWidth="2.5" />
                  <text x="228" y="47" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111111">GDPR</text>

                  <rect x="196" y="96" width="64" height="38" rx="12" fill="#D9B8F5" stroke="#111111" strokeWidth="2.5" />
                  <text x="228" y="119" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111111">CSA 23</text>
                </svg>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t-2 border-[#111111] pt-3 text-center">
                  <div>
                    <div className="font-display text-[22px] leading-none">10</div>
                    <div className="type-label mt-1 text-[#4A4A4A]">Statutes</div>
                  </div>
                  <div>
                    <div className="font-display text-[22px] leading-none">3</div>
                    <div className="type-label mt-1 text-[#4A4A4A]">Regions</div>
                  </div>
                  <div>
                    <div className="font-display text-[22px] leading-none text-[#D9391E]">24H</div>
                    <div className="type-label mt-1 text-[#4A4A4A]">Alerting</div>
                  </div>
                </div>
              </div>

              {/* Rotating Badge */}
              <div
                aria-hidden="true"
                className="absolute -top-4 -right-3 hidden h-16 w-16 items-center justify-center rounded-full border-2 border-[#111111] bg-[#D9391E] text-white shadow-[2px_2px_0_#111111] animate-spin-slow sm:flex"
              >
                <span className="text-center font-display text-[11px] leading-tight tracking-wider">
                  AUDIT
                  <br />
                  READY
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. PROCESS CARDS (--cream) ──────────────────────────────────── */}
      <section id="process" className="mx-auto max-w-[1200px] px-6 py-16 md:px-10 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span
              aria-hidden="true"
              className="brio-sticker bg-[#8FE3B8] mb-3"
              style={{ ["--sticker-rot" as string]: "-2deg" }}
            >
              4-STEP WORKFLOW
            </span>
            <h2 className="font-display-lg text-[#111111]">
              From raw contract to verified fix.
            </h2>
          </div>
          <p className="max-w-[42ch] text-[16px] text-[#4A4A4A]">
            Every step preserves full statutory provenance—no silent overwrites, no unverified legal claims.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((card, i) => {
            const Icon = card.icon;
            return (
              <article
                key={card.step}
                style={{ ["--i" as string]: i }}
                className={`stagger-item relative flex min-h-[260px] flex-col justify-between rounded-[24px] border-2 border-[#111111] p-6 transition-transform duration-150 hover:-translate-y-1 hover:shadow-[4px_4px_0_#111111] ${card.bg} ${card.offset}`}
              >
                <div>
                  <span className="type-label text-[#111111]">{card.step}</span>
                  <h3 className="font-display-md mt-3 text-[#111111]">{card.title}</h3>
                  <p className="mt-3 text-[15px] leading-[1.55] text-[#111111]/90">{card.body}</p>
                </div>
                <div className="mt-6 flex justify-end">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-[#111111] bg-white">
                    <Icon className="h-7 w-7 text-[#111111]" strokeWidth={2} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 3. STANDARDS LIST (--pink) ──────────────────────────────────── */}
      <section
        id="standards"
        className="mx-auto max-w-[1200px] px-4 md:px-10"
      >
        <div className="rounded-[32px] border-2 border-[#111111] bg-[#FFD1E3] px-6 py-14 md:px-10 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
            <div>
              <span
                aria-hidden="true"
                className="brio-sticker bg-[#FFF08A]"
                style={{ ["--sticker-rot" as string]: "3deg" }}
              >
                RESPONSIBLE LEGAL AI
              </span>
              <h2 className="font-display-lg mt-4 text-[#111111]">
                Built for general counsel, not black boxes.
              </h2>
              <p className="mt-4 max-w-[40ch] text-[16px] text-[#111111]/85">
                ClauseGraph combines fast LLM drafting with deterministic citation checks, ACID audit logs, and human-in-the-loop review gates.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {STANDARDS.map((item) => (
                <div
                  key={item.num}
                  className="rounded-[24px] border-2 border-[#111111] bg-white p-6"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-[24px] text-[#0B7A4B]">{item.num}</span>
                    <h3 className="font-display text-[22px] uppercase tracking-wide text-[#111111]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[15px] text-[#4A4A4A]">{item.body}</p>
                  <p className="mt-3 border-l-4 border-[#0B7A4B] pl-3 text-[13px] font-semibold text-[#111111]">
                    Proof: {item.proof}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. PRICING TIERS (--cream) ──────────────────────────────────── */}
      <section id="pricing" className="mx-auto max-w-[1200px] px-6 py-16 md:px-10 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span
              aria-hidden="true"
              className="brio-sticker bg-[#7EC8F5] mb-3"
              style={{ ["--sticker-rot" as string]: "-2deg" }}
            >
              SIMPLE PRICING
            </span>
            <h2 className="font-display-lg text-[#111111]">
              {BILLING_ENABLED ? "Choose your workspace tier." : "Everything included. No card."}
            </h2>
          </div>

          <div
            role="group"
            aria-label="Pricing view"
            className="inline-flex rounded-full border-2 border-[#111111] bg-white p-1"
          >
            <button
              type="button"
              onClick={() => setBillingMode("early")}
              className={`min-h-[40px] rounded-full px-4 text-[13px] font-bold transition-colors cursor-pointer ${
                billingMode === "early" ? "bg-[#111111] text-white" : "text-[#111111]"
              }`}
            >
              Early Access
            </button>
            <button
              type="button"
              onClick={() => setBillingMode("standard")}
              className={`min-h-[40px] rounded-full px-4 text-[13px] font-bold transition-colors cursor-pointer ${
                billingMode === "standard" ? "bg-[#111111] text-white" : "text-[#111111]"
              }`}
            >
              Standard Rates
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {(["free", "pro", "team"] as PlanId[]).map((id) => {
            const p = PLANS[id];
            const isFeatured = id === "pro";
            const showZero = !BILLING_ENABLED && billingMode === "early";
            return (
              <div
                key={id}
                className={`relative flex flex-col justify-between rounded-[24px] border-2 border-[#111111] p-6 transition-transform duration-150 hover:-translate-y-1 hover:shadow-[4px_4px_0_#111111] ${
                  isFeatured ? "bg-[#0B7A4B] text-white" : "bg-white text-[#111111]"
                }`}
              >
                {isFeatured && (
                  <span
                    aria-hidden="true"
                    className="brio-sticker absolute -top-3.5 right-5 bg-[#FFF08A]"
                    style={{ ["--sticker-rot" as string]: "4deg" }}
                  >
                    MOST LOVED
                  </span>
                )}

                <div>
                  <h3 className="font-display-md">{p.name}</h3>
                  <p className={`mt-1 text-[14px] ${isFeatured ? "text-white/90" : "text-[#4A4A4A]"}`}>
                    {p.tagline}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-display text-[44px] leading-none">
                      ${showZero ? 0 : p.priceUsd}
                    </span>
                    <span className={`text-[14px] font-medium ${isFeatured ? "text-white/85" : "text-[#4A4A4A]"}`}>
                      {showZero ? "/ early access" : "/ month"}
                    </span>
                  </div>

                  <ul className="mt-6 flex flex-col gap-2.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[14px]">
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#111111] ${
                            isFeatured ? "bg-[#8FE3B8] text-[#111111]" : "bg-[#FFF08A] text-[#111111]"
                          }`}
                        >
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/auth"
                  className={`mt-8 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#111111] px-5 py-3 text-[14px] font-bold transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#111111] ${
                    isFeatured
                      ? "bg-white text-[#111111]"
                      : "bg-[#111111] text-white"
                  }`}
                >
                  Start {p.name}
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 5. FAQ ACCORDION (--cream, max 720px) ───────────────────────── */}
      <section id="faq" className="mx-auto max-w-[720px] px-6 py-12 md:py-16">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display-lg text-[#111111]">Questions? Answered.</h2>
          <span
            aria-hidden="true"
            className="brio-sticker bg-[#D9B8F5]"
            style={{ ["--sticker-rot" as string]: "4deg" }}
          >
            NO FLUFF
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          {FAQS.map((item) => {
            const isOpen = openFaq === item.id;
            const panelId = `${item.id}-panel`;
            return (
              <div
                key={item.id}
                className="rounded-[24px] border-2 border-[#111111] bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(isOpen ? "" : item.id)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
                >
                  <span className="font-display text-[19px] uppercase tracking-wide text-[#111111]">
                    {item.q}
                  </span>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#111111] bg-[#FFF08A] transition-transform duration-300 ${
                      isOpen ? "rotate-45" : "rotate-0"
                    }`}
                  >
                    <Plus className="h-4 w-4 text-[#111111]" strokeWidth={2.5} />
                  </span>
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="border-t-2 border-[#111111] bg-[#FBF6E6] px-6 py-4 text-[15px] leading-[1.6] text-[#4A4A4A]"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 6. STICKER CTA ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-[1200px] px-6 py-16 text-center md:py-24">
        <div className="relative mx-auto max-w-[720px] rounded-[32px] border-2 border-[#111111] bg-[#FFF08A] px-6 py-12 shadow-[6px_6px_0_#111111] md:px-12">
          <span
            aria-hidden="true"
            className="brio-sticker bg-[#FFD1E3] mb-4"
            style={{ ["--sticker-rot" as string]: "-4deg" }}
          >
            READY IN 30 SECONDS
          </span>
          <h2 className="font-display-lg text-[#111111]">
            Stress-test your portfolio right now.
          </h2>
          <p className="mx-auto mt-3 max-w-[44ch] text-[16px] text-[#111111]/85">
            Launch a clean workspace or jump straight into the pre-seeded enterprise evaluation portfolio.
          </p>
          <div className="mt-7 flex justify-center">
            <Link to="/auth" className="brio-btn-primary">
              Launch ClauseGraph
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 7. POSTER FOOTER (--green-deep) ─────────────────────────────── */}
      <footer className="rounded-t-[32px] border-t-2 border-[#111111] bg-[#0B7A4B] px-6 pt-14 pb-8 text-white md:px-10">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <p className="type-label text-[#8FE3B8]">Platform</p>
              <ul className="mt-3 flex flex-col gap-2 text-[14px]">
                <li><Link to="/auth" className="hover:underline">Workspace Sign In</Link></li>
                <li><a href="#process" className="hover:underline">How It Works</a></li>
                <li><a href="#standards" className="hover:underline">Responsible AI</a></li>
                <li><a href="#pricing" className="hover:underline">Plans</a></li>
              </ul>
            </div>
            <div>
              <p className="type-label text-[#8FE3B8]">Legal</p>
              <ul className="mt-3 flex flex-col gap-2 text-[14px]">
                <li><Link to="/terms" className="hover:underline">Terms of Service</Link></li>
                <li><Link to="/privacy" className="hover:underline">Privacy Notice</Link></li>
                <li><Link to="/refund" className="hover:underline">Refund Policy</Link></li>
              </ul>
            </div>
            <div>
              <p className="type-label text-[#8FE3B8]">Contact</p>
              <div className="mt-3 flex flex-col items-start gap-3 text-[14px]">
                <a
                  href="mailto:support@clausegraph.app"
                  className="brio-sticker bg-[#FFD1E3] text-[#111111]"
                  style={{ ["--sticker-rot" as string]: "-2deg" }}
                >
                  support@clausegraph.app
                </a>
                <p className="text-white/85">
                  © {new Date().getFullYear()} ClauseGraph. Legal compliance intelligence.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 overflow-hidden border-t-2 border-white/25 pt-6">
            <p className="font-display text-center text-[clamp(48px,13vw,160px)] leading-[0.88] tracking-tight text-white uppercase select-none">
              CLAUSEGRAPH
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
