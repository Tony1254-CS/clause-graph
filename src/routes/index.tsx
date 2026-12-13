import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Check,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Star,
  User,
  X,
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
          "AI-powered regulatory blast-radius and contract compliance matching for modern legal teams.",
      },
      { property: "og:title", content: "ClauseGraph — Legal Compliance Blast Radius" },
      {
        property: "og:description",
        content:
          "AI-powered regulatory blast-radius and contract compliance matching for modern legal teams.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

interface RadarScenario {
  id: string;
  rule: string;
  exposure: string;
  contractsLabel: string;
  severity: string;
  hitsLabel: string;
  region: string;
  arcStartDeg: number;
  arcEndDeg: number;
  activeNodes: number[];
}

const RADAR_SCENARIOS: RadarScenario[] = [
  {
    id: "gdpr",
    rule: "GDPR Art. 22",
    exposure: "$4.2M",
    contractsLabel: "EXPOSURE · 3 CONTRACTS",
    severity: "HIGH",
    hitsLabel: "3 hits",
    region: "European Union",
    arcStartDeg: 132,
    arcEndDeg: 228,
    activeNodes: [1, 3],
  },
  {
    id: "dora",
    rule: "DORA Art. 28",
    exposure: "$1.15M",
    contractsLabel: "EXPOSURE · 2 CONTRACTS",
    severity: "MEDIUM",
    hitsLabel: "2 hits",
    region: "European Union",
    arcStartDeg: 145,
    arcEndDeg: 245,
    activeNodes: [0, 5],
  },
  {
    id: "sec",
    rule: "SEC Rule 17a-4",
    exposure: "$840K",
    contractsLabel: "EXPOSURE · 4 CONTRACTS",
    severity: "HIGH",
    hitsLabel: "4 hits",
    region: "United States",
    arcStartDeg: 120,
    arcEndDeg: 215,
    activeNodes: [2, 6],
  },
];

// 8 orbital contract node polar coordinates (inside r=88..164 band of 400x400 SVG)
const RADAR_NODES = [
  { r: 128, angle: 36 },  // 0
  { r: 108, angle: 62 },  // 1 (default active)
  { r: 146, angle: 94 },  // 2
  { r: 126, angle: 118 }, // 3 (default active)
  { r: 118, angle: 168 }, // 4
  { r: 138, angle: 214 }, // 5
  { r: 122, angle: 252 }, // 6
  { r: 136, angle: 300 }, // 7
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

const CAPABILITIES = [
  {
    step: "01",
    title: "Extract Clauses",
    body: "Segment bilateral agreements and MSAs into structured obligations linked directly to governing statutes.",
    accent: "#F4E5C3",
  },
  {
    step: "02",
    title: "Trace Blast Radius",
    body: "Simulate a proposed statutory change and see which contracts break first, ranked by dollar exposure.",
    accent: "#C7E3DE",
  },
  {
    step: "03",
    title: "Map Supply Chain",
    body: "Follow multi-hop vendor dependencies from Tier-1 cloud infrastructure to Tier-3 utilities before SLAs drift.",
    accent: "#C4E0EB",
  },
  {
    step: "04",
    title: "Verify & Redline",
    body: "Check every statutory citation against official gazettes, route flagged drafts to counsel, and export clean fixes.",
    accent: "#BDE1F5",
  },
];

const WORKFLOW_STANDARDS = [
  {
    num: "01",
    title: "Zero Silent Statute Overwrites",
    body: "Candidate legal updates are hashed and diffed before human counsel promotes them into active law.",
    meta: "SHA-256 content hashes & immutable approval logs",
  },
  {
    num: "02",
    title: "Repealed & Superseded Detection",
    body: "Deterministically flags citations to repealed instruments including DSA 2018, Directive 95/46/EC, or Privacy Shield.",
    meta: "Verified against authoritative statutory records",
  },
  {
    num: "03",
    title: "Human-in-the-Loop Governance",
    body: "Every unverified or stale citation routes to an audited review queue requiring explicit counsel sign-off.",
    meta: "Transactional review state with mandatory rationale",
  },
  {
    num: "04",
    title: "Backtested Against Real Fines",
    body: "Benchmarked on reconstructed clauses from landmark GDPR and FTC enforcement actions.",
    meta: "Live scoring for citation F1 & abstention accuracy",
  },
];

const FAQS = [
  {
    id: "faq-1",
    q: "How fast does ClauseGraph analyze a contract portfolio?",
    a: "Impact simulations return ranked dollar exposure, clause severity, and one-sentence amendment drafts in seconds, backed by deterministic citation verification.",
  },
  {
    id: "faq-2",
    q: "Which jurisdictions and statutory frameworks are supported?",
    a: "Built-in coverage spans EU (GDPR, DORA, EU AI Act), United States (SEC Rule 17a-4, CCPA/CPRA, HIPAA, SOX), and Bangladesh (Cyber Security Act 2023, Labour Act 2006, Bangladesh Bank Circulars).",
  },
  {
    id: "faq-3",
    q: "Does ClauseGraph replace qualified legal counsel?",
    a: "Never. Every generated policy draft, amendment, and Compliance-as-Code script is marked for legal review, with high-risk citations routed automatically to the Human Review Queue.",
  },
  {
    id: "faq-4",
    q: "Is a credit card required to get started?",
    a: "No. Paid plans are parked during Early Access, so every workspace gets full Pro capabilities and instant 1-click evaluation access.",
  },
];

function CoastalLogoMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="10" height="20" rx="2" fill="#082738" />
      <rect x="16" y="4" width="12" height="24" rx="2" fill="#082738" fillOpacity="0.82" />
      <rect x="7" y="12" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="7" y="18" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="20" y="9" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="20" y="15" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="20" y="21" width="4" height="3" rx="0.5" fill="#FDF8EC" />
    </svg>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function useAnimatedStat(target: number, decimals: number, durationMs = 960, reduced = false) {
  const [val, setVal] = useState(reduced ? target : 0);
  useEffect(() => {
    if (reduced) {
      setVal(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Number((target * eased).toFixed(decimals)));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, decimals, durationMs, reduced]);
  return decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
}

function Landing() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [checking, setChecking] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<string>("faq-1");
  const [billingMode, setBillingMode] = useState<"early" | "standard">("early");
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);

  const statAudit = useAnimatedStat(100, 0, 960, reducedMotion);
  const statRating = useAnimatedStat(4.89, 2, 960, reducedMotion);
  const statStatutes = useAnimatedStat(120, 0, 960, reducedMotion);

  useEffect(() => {
    if (getToken()) {
      navigate({ to: "/dashboard", replace: true });
    } else {
      setChecking(false);
    }
  }, [navigate]);

  if (checking) {
    return <div className="min-h-screen bg-[#FDF8EC]" aria-hidden="true" />;
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const matchedIdx = RADAR_SCENARIOS.findIndex(
        (s) =>
          s.rule.toLowerCase().includes(q) ||
          s.region.toLowerCase().includes(q) ||
          s.id.includes(q),
      );
      if (matchedIdx !== -1) {
        setActiveScenarioIdx(matchedIdx);
        return;
      }
    }
    navigate({ to: "/auth" });
  }

  const activeScenario = RADAR_SCENARIOS[activeScenarioIdx] ?? RADAR_SCENARIOS[0];
  const sweepArcPath = describeArc(200, 200, 184, activeScenario.arcStartDeg, activeScenario.arcEndDeg);

  return (
    <div className="min-h-screen bg-[#FDF8EC] text-[#082738]">
      {/* ── 1. SKY HEADER BAND (192px desktop) ─────────────────────────── */}
      <header className="bg-[#BDE1F5] px-4 pt-6 pb-8 sm:px-8 lg:h-[192px] lg:px-20 lg:pt-8 lg:pb-0">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
          {/* Logo (32px simple navy building mark) */}
          <Link
            to="/"
            className="inline-flex min-h-[48px] items-center gap-3 rounded-full py-1 text-[#082738]"
          >
            <CoastalLogoMark />
            <span className="font-editorial text-xl tracking-tight text-[#082738]">
              ClauseGraph
            </span>
          </Link>

          {/* Centered Nav Pill (desktop / tablet >= 640px) */}
          <nav
            aria-label="Primary"
            className="on-navy hidden h-12 items-center gap-4 rounded-full bg-[#082738] px-8 text-base font-normal text-[#FDF8EC] sm:inline-flex"
          >
            <a href="#top" className="px-1 py-1 transition-opacity hover:opacity-75">
              Home
            </a>
            <a href="#capabilities" className="px-1 py-1 transition-opacity hover:opacity-75">
              Explore
            </a>
            <a href="#workflow" className="px-1 py-1 transition-opacity hover:opacity-75">
              Workflow
            </a>
            <a href="#plans" className="px-1 py-1 transition-opacity hover:opacity-75">
              Plans
            </a>
          </nav>

          {/* Right controls: two 48px cream circles on >= 640px + menu button < 640px */}
          <div className="flex items-center gap-2">
            <Link
              to="/auth"
              aria-label="Launch evaluation copilot"
              className="grid h-12 w-12 place-items-center rounded-full bg-[#FDF8EC] text-[#082738] transition-opacity hover:opacity-85"
            >
              <MessageSquare className="h-5 w-5" strokeWidth={1.75} />
            </Link>
            <Link
              to="/auth"
              aria-label="Sign in to workspace"
              className="grid h-12 w-12 place-items-center rounded-full bg-[#FDF8EC] text-[#082738] transition-opacity hover:opacity-85"
            >
              <User className="h-5 w-5" strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="on-navy grid h-12 w-12 place-items-center rounded-full bg-[#082738] text-[#FDF8EC] cursor-pointer sm:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="mx-auto mt-4 flex max-w-[1280px] flex-col gap-1 rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-3 sm:hidden"
          >
            {[
              { label: "Home", href: "#top" },
              { label: "Explore", href: "#capabilities" },
              { label: "Workflow", href: "#workflow" },
              { label: "Plans", href: "#plans" },
              { label: "FAQ", href: "#faq" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center rounded-2xl px-4 text-base font-medium text-[#082738] hover:bg-[#EEEBE5]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="coastal-pill-btn mt-2 w-full justify-between"
            >
              <span>Sign in</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </nav>
        )}
      </header>

      {/* ── 2. HERO SPLIT (overlapping sky / cream boundary) ───────────── */}
      <main id="top">
        <section
          className="mx-auto max-w-[1280px] overflow-x-clip px-4 pt-10 pb-16 sm:px-8 sm:pt-12 lg:px-20 lg:pt-16 lg:pb-24"
        >
          <div className="flex flex-col items-start justify-between gap-12 lg:flex-row lg:items-start lg:gap-12">
            {/* Left column (~45%) */}
            <div className="w-full lg:w-[45%]">
              <h1 className="m-0">
                <span className="hero-line-sans hero-rise-line block">
                  Trace Every Clause
                </span>
                <span className="hero-line-serif hero-rise-line hero-rise-delay-1 block">
                  Match With the Right
                </span>
                <span className="hero-line-sans hero-rise-line hero-rise-delay-2 block">
                  Regulation.
                </span>
              </h1>

              <p className="hero-rise-line hero-rise-delay-3 mt-6 max-w-[344px] text-base leading-6 text-[#082738]/80">
                AI-powered compliance blast-radius and contract matching for modern legal teams.
              </p>

              {/* Search field: 336x56 desktop, full width mobile, #EEEBE5, 40px navy circle inside left */}
              <form
                onSubmit={handleSearchSubmit}
                className="hero-rise-line hero-rise-delay-4 relative mt-8 w-full sm:w-[336px]"
              >
                <button
                  type="submit"
                  aria-label="Search clauses or statutes"
                  className="on-navy absolute top-2 left-2 grid h-10 w-10 place-items-center rounded-full bg-[#082738] text-[#FDF8EC] cursor-pointer transition-opacity hover:opacity-90"
                >
                  <Search className="h-4 w-4" strokeWidth={2} />
                </button>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clauses or statutes..."
                  aria-label="Search clauses or statutes"
                  className="h-14 w-full rounded-full bg-[#EEEBE5] pr-5 pl-14 text-base text-[#082738] placeholder:text-[#082738]/55 focus:outline-2 focus:outline-[#082738]"
                />
              </form>

              {/* Stats box: 408x80 desktop, transparent, 1px #DEDBD1 border, 3 equal columns */}
              <div className="mt-8 grid w-full grid-cols-3 rounded-[24px] border border-[#DEDBD1] sm:w-[408px] sm:min-h-[80px]">
                <div className="flex flex-col items-center justify-center px-3 py-3 text-center">
                  <span className="stat-number">{statAudit}%</span>
                  <span className="text-sm text-[#082738]/75">Audit Trail</span>
                </div>
                <div className="flex flex-col items-center justify-center border-x border-[#DEDBD1] px-3 py-3 text-center">
                  <span className="stat-number">{statRating}</span>
                  <span
                    className="mt-0.5 flex items-center gap-0.5 text-[#082738]"
                    aria-label="4.89 out of 5 stars"
                  >
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <Star
                        key={idx}
                        className="h-3.5 w-3.5 fill-[#082738] text-[#082738]"
                      />
                    ))}
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center px-3 py-3 text-center">
                  <span className="stat-number">{statStatutes}</span>
                  <span className="text-sm text-[#082738]/75">Statutes</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/auth" className="coastal-pill-btn">
                  <span>Open workspace</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link to="/auth" className="coastal-pill-outline">
                  1-Click Demo
                </Link>
              </div>
            </div>

            {/* Right column (~50%): Coastal Radar Medallion positioned cleanly beside hero copy */}
            <div className="flex w-full flex-col items-center lg:w-[50%] lg:mt-4 lg:items-end">
              <div
                className="relative w-full max-w-[336px] sm:max-w-[490px] lg:max-w-[520px]"
                aria-label="Interactive compliance blast radius radar"
              >
                {/* Top-left RULE floating badge */}
                <button
                  type="button"
                  onClick={() => setActiveScenarioIdx((prev) => (prev + 1) % RADAR_SCENARIOS.length)}
                  className="absolute top-1 left-0 z-20 rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 py-2 text-left transition-colors hover:border-[#082738]/40 hover:bg-[#F4E5C3]/40 cursor-pointer sm:top-3 sm:-left-2"
                  title="Click to cycle statute scenario"
                >
                  <span className="block font-mono text-[10px] tracking-[0.14em] text-[#082738]/60 uppercase">
                    Rule
                  </span>
                  <span className="mt-0.5 block font-mono text-[13px] font-semibold text-[#082738]">
                    {activeScenario.rule}
                  </span>
                </button>

                {/* Concentric Coastal Radar SVG */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveScenarioIdx((prev) => (prev + 1) % RADAR_SCENARIOS.length)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveScenarioIdx((prev) => (prev + 1) % RADAR_SCENARIOS.length);
                    }
                  }}
                  aria-label={`${activeScenario.rule}, ${activeScenario.exposure} exposure, ${activeScenario.severity}. Click to cycle scenario.`}
                  className="relative mx-auto aspect-square w-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082738] rounded-full"
                >
                  <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
                    {/* Flat concentric Coastal surface discs (zero gradients) */}
                    <circle
                      cx="200"
                      cy="200"
                      r="184"
                      fill="#FDF8EC"
                      stroke="#DEDBD1"
                      strokeWidth="1.25"
                    />
                    <circle
                      cx="200"
                      cy="200"
                      r="158"
                      fill="#C4E0EB"
                      fillOpacity="0.4"
                      stroke="#082738"
                      strokeOpacity="0.14"
                      strokeWidth="1"
                    />
                    <circle
                      cx="200"
                      cy="200"
                      r="124"
                      fill="#C7E3DE"
                      fillOpacity="0.52"
                      stroke="#082738"
                      strokeOpacity="0.22"
                      strokeWidth="1"
                      strokeDasharray="3 5"
                    />
                    <circle
                      cx="200"
                      cy="200"
                      r="88"
                      fill="#FDF8EC"
                      fillOpacity="0.94"
                      stroke="#082738"
                      strokeOpacity="0.28"
                      strokeWidth="1"
                    />

                    {/* 36 calibrated perimeter tick marks */}
                    {Array.from({ length: 36 }).map((_, idx) => {
                      const angle = idx * 10;
                      const isCardinal = idx % 9 === 0;
                      const isMajor = idx % 3 === 0;
                      const innerR = isCardinal ? 168 : isMajor ? 172 : 176;
                      const p1 = polarToCartesian(200, 200, innerR, angle);
                      const p2 = polarToCartesian(200, 200, 182, angle);
                      return (
                        <line
                          key={idx}
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke="#082738"
                          strokeOpacity={isCardinal ? 0.55 : isMajor ? 0.35 : 0.18}
                          strokeWidth={isCardinal ? 1.5 : 1}
                          strokeLinecap="round"
                        />
                      );
                    })}

                    {/* Calibrated perimeter progress arc */}
                    <path
                      d={sweepArcPath}
                      fill="none"
                      stroke="#082738"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {/* Continuously orbiting radar sweep arc inside tick ring (r=160) */}
                    <g transform="translate(200, 200)">
                      <g className={reducedMotion ? undefined : "radar-sweep-orbit"}>
                        <path
                          d={describeArc(0, 0, 160, 118, 152)}
                          fill="none"
                          stroke="#082738"
                          strokeOpacity="0.3"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                        <path
                          d={describeArc(0, 0, 160, 148, 232)}
                          fill="none"
                          stroke="#082738"
                          strokeOpacity="0.88"
                          strokeWidth="2.25"
                          strokeLinecap="round"
                        />
                        <circle
                          cx={polarToCartesian(0, 0, 160, 232).x}
                          cy={polarToCartesian(0, 0, 160, 232).y}
                          r="2.75"
                          fill="#082738"
                        />
                      </g>
                    </g>

                    {/* Dotted propagation lines radiating from inner ring edge (r=88) to active nodes */}
                    {activeScenario.activeNodes.map((nodeIdx) => {
                      const node = RADAR_NODES[nodeIdx];
                      if (!node) return null;
                      const edgeStart = polarToCartesian(200, 200, 88, node.angle);
                      const edgeEnd = polarToCartesian(200, 200, node.r, node.angle);
                      return (
                        <line
                          key={`edge-${nodeIdx}`}
                          x1={edgeStart.x}
                          y1={edgeStart.y}
                          x2={edgeEnd.x}
                          y2={edgeEnd.y}
                          stroke="#082738"
                          strokeOpacity="0.55"
                          strokeWidth="1.25"
                          strokeDasharray="3 4"
                        />
                      );
                    })}

                    {/* Orbital contract nodes */}
                    {RADAR_NODES.map((node, idx) => {
                      const pt = polarToCartesian(200, 200, node.r, node.angle);
                      const isActive = activeScenario.activeNodes.includes(idx);
                      return isActive ? (
                        <g key={`node-${idx}`}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="11"
                            fill="#F4E5C3"
                            fillOpacity="0.9"
                            stroke="#082738"
                            strokeOpacity="0.25"
                            strokeWidth="1"
                          />
                          <circle cx={pt.x} cy={pt.y} r="5" fill="#082738" />
                        </g>
                      ) : (
                        <circle
                          key={`node-${idx}`}
                          cx={pt.x}
                          cy={pt.y}
                          r="3.2"
                          fill="#082738"
                          fillOpacity="0.3"
                        />
                      );
                    })}
                  </svg>

                  {/* Center KPI readout overlay fitted cleanly inside r=88 ring */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#082738]/70 uppercase sm:text-[11px]">
                      Impact
                    </span>
                    <span className="stat-number mt-0.5 text-[28px] leading-none text-[#082738] sm:text-[38px] lg:text-[42px]">
                      {activeScenario.exposure}
                    </span>
                    <span className="mt-1.5 font-mono text-[8px] tracking-[0.06em] text-[#082738]/70 uppercase sm:text-[10px] sm:tracking-[0.1em]">
                      {activeScenario.contractsLabel}
                    </span>
                  </div>
                </div>

                {/* Bottom-right SEVERITY floating badge */}
                <Link
                  to="/auth"
                  className="absolute right-0 bottom-1 z-20 rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] px-3.5 py-2 text-left transition-colors hover:border-[#082738]/40 sm:right-0 sm:bottom-3"
                >
                  <span className="block font-mono text-[10px] tracking-[0.14em] text-[#082738]/65 uppercase">
                    Severity
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 font-mono text-[13px] font-semibold text-[#082738]">
                    <span className="h-2 w-2 rounded-full bg-[#082738]" />
                    <span>
                      {activeScenario.severity} &middot; {activeScenario.hitsLabel}
                    </span>
                  </span>
                </Link>
              </div>

              {/* Subtle scenario selector pills beneath medallion */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 lg:justify-end">
                {RADAR_SCENARIOS.map((sc, idx) => {
                  const selected = idx === activeScenarioIdx;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setActiveScenarioIdx(idx)}
                      className={`min-h-[36px] rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                        selected
                          ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                          : "border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#EEEBE5]"
                      }`}
                    >
                      {sc.rule}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. FEATURED CAPABILITIES (--cream) ────────────────────────── */}
        <section
          id="capabilities"
          className="mx-auto max-w-[1280px] px-4 py-16 sm:px-8 lg:px-20 lg:py-24"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-[#082738]/70">Portfolio coverage</p>
              <h2 className="font-editorial mt-2 text-[32px] leading-[1.2] text-[#082738] sm:text-[40px]">
                From raw agreement to verified fix.
              </h2>
            </div>
            <p className="max-w-[40ch] text-base leading-6 text-[#082738]/75">
              Every step preserves statutory provenance—zero silent overwrites, zero unverified legal claims.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((item) => (
              <article
                key={item.step}
                style={{ backgroundColor: item.accent }}
                className="flex min-h-[264px] flex-col justify-between rounded-[32px] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#082738]/75">{item.step}</span>
                    <Link
                      to="/auth"
                      aria-label={`Explore ${item.title}`}
                      className="on-navy group grid h-12 w-12 place-items-center rounded-full bg-[#082738] text-[#FDF8EC]"
                    >
                      <ArrowUpRight className="h-5 w-5 transition-transform duration-240 group-hover:rotate-45" />
                    </Link>
                  </div>
                  <h3 className="card-title-serif mt-6">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#082738]/80">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── 4. WORKFLOW & STANDARDS (--mint pastel block) ─────────────── */}
        <section
          id="workflow"
          className="mx-auto max-w-[1280px] px-4 sm:px-8 lg:px-20"
        >
          <div className="rounded-[32px] bg-[#C7E3DE] px-6 py-16 sm:px-12 lg:py-20">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
              <div>
                <p className="text-sm font-medium text-[#082738]/75">Responsible legal AI</p>
                <h2 className="font-editorial mt-2 text-[32px] leading-[1.2] text-[#082738] sm:text-[40px]">
                  Built for general counsel, not black boxes.
                </h2>
                <p className="mt-4 max-w-[38ch] text-base leading-6 text-[#082738]/80">
                  ClauseGraph pairs rapid impact drafting with deterministic citation verification, immutable audit logs, and counsel sign-off gates.
                </p>
                <div className="mt-8">
                  <Link to="/auth" className="coastal-pill-btn">
                    <span>Inspect verification suite</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {WORKFLOW_STANDARDS.map((item) => (
                  <div
                    key={item.num}
                    className="flex flex-col justify-between rounded-[24px] bg-[#FDF8EC] p-6"
                  >
                    <div>
                      <span className="text-sm font-medium text-[#082738]/65">{item.num}</span>
                      <h3 className="font-editorial mt-2 text-xl leading-snug text-[#082738]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[#082738]/75">{item.body}</p>
                    </div>
                    <p className="mt-4 border-t border-[#DEDBD1] pt-3 text-xs font-medium text-[#082738]/75">
                      {item.meta}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. PLANS (--cream) ─────────────────────────────────────────── */}
        <section
          id="plans"
          className="mx-auto max-w-[1280px] px-4 py-16 sm:px-8 lg:px-20 lg:py-24"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-[#082738]/70">Workspace plans</p>
              <h2 className="font-editorial mt-2 text-[32px] leading-[1.2] text-[#082738] sm:text-[40px]">
                {BILLING_ENABLED ? "Choose your workspace tier." : "Everything included during Early Access."}
              </h2>
            </div>

            <div
              role="group"
              aria-label="Pricing view"
              className="inline-flex rounded-full bg-[#EEEBE5] p-1"
            >
              <button
                type="button"
                onClick={() => setBillingMode("early")}
                className={`min-h-[44px] rounded-full px-5 text-sm font-medium transition-colors cursor-pointer ${
                  billingMode === "early"
                    ? "bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738]"
                }`}
              >
                Early Access
              </button>
              <button
                type="button"
                onClick={() => setBillingMode("standard")}
                className={`min-h-[44px] rounded-full px-5 text-sm font-medium transition-colors cursor-pointer ${
                  billingMode === "standard"
                    ? "bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738]"
                }`}
              >
                Standard Rates
              </button>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {(["free", "pro", "team"] as PlanId[]).map((id) => {
              const p = PLANS[id];
              const isFeatured = id === "pro";
              const showZero = !BILLING_ENABLED && billingMode === "early";

              return (
                <div
                  key={id}
                  className={`flex flex-col justify-between rounded-[32px] p-8 ${
                    isFeatured
                      ? "on-navy bg-[#082738] text-[#FDF8EC]"
                      : "border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-editorial text-2xl">{p.name}</h3>
                      {isFeatured && (
                        <span className="rounded-full bg-[#BDE1F5] px-3 py-1 text-xs font-medium text-[#082738]">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-2 text-sm leading-6 ${
                        isFeatured ? "text-[#FDF8EC]/80" : "text-[#082738]/75"
                      }`}
                    >
                      {p.tagline}
                    </p>

                    <div className="mt-6 flex items-baseline gap-2">
                      <span className="stat-number !text-[40px] !leading-none !text-inherit">
                        ${showZero ? 0 : p.priceUsd}
                      </span>
                      <span
                        className={`text-sm ${
                          isFeatured ? "text-[#FDF8EC]/75" : "text-[#082738]/70"
                        }`}
                      >
                        {showZero ? "/ early access" : "/ month"}
                      </span>
                    </div>

                    <ul className="mt-8 flex flex-col gap-3">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-3 text-sm leading-6">
                          <span
                            className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                              isFeatured
                                ? "bg-[#C7E3DE] text-[#082738]"
                                : "bg-[#EEEBE5] text-[#082738]"
                            }`}
                          >
                            <Check className="h-3 w-3" strokeWidth={2.2} />
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to="/auth"
                    className={`mt-8 inline-flex min-h-[48px] w-full items-center justify-between rounded-full px-6 text-sm font-medium transition-opacity hover:opacity-90 ${
                      isFeatured
                        ? "bg-[#FDF8EC] text-[#082738]"
                        : "bg-[#082738] text-[#FDF8EC]"
                    }`}
                  >
                    <span>Start {p.name}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 6. REVIEWS & FAQ (--sand pastel block) ─────────────────────── */}
        <section
          id="faq"
          className="mx-auto max-w-[1280px] px-4 pb-16 sm:px-8 lg:px-20 lg:pb-24"
        >
          <div className="rounded-[32px] bg-[#F4E5C3] px-6 py-16 sm:px-12 lg:py-20">
            <div className="mx-auto max-w-[760px]">
              <p className="text-sm font-medium text-[#082738]/75">Counsel questions</p>
              <h2 className="font-editorial mt-2 text-[32px] leading-[1.2] text-[#082738] sm:text-[40px]">
                Clear answers before you begin.
              </h2>

              <div className="mt-10 divide-y divide-[#DEDBD1] rounded-[24px] bg-[#FDF8EC] px-6">
                {FAQS.map((item) => {
                  const isOpen = openFaq === item.id;
                  const panelId = `${item.id}-panel`;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaq(isOpen ? "" : item.id)}
                        className="flex min-h-[64px] w-full items-center justify-between gap-4 py-5 text-left cursor-pointer"
                      >
                        <span className="font-editorial text-lg leading-snug text-[#082738] sm:text-xl">
                          {item.q}
                        </span>
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EEEBE5] text-[#082738] transition-transform duration-240 ${
                            isOpen ? "rotate-45" : "rotate-0"
                          }`}
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} />
                        </span>
                      </button>
                      {isOpen && (
                        <div
                          id={panelId}
                          className="pb-5 text-base leading-6 text-[#082738]/80"
                        >
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── 7. NAVY FOOTER ─────────────────────────────────────────────── */}
      <footer className="on-navy rounded-t-[32px] bg-[#082738] px-4 pt-16 pb-12 text-[#FDF8EC] sm:px-8 lg:px-20">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-10 sm:grid-cols-3">
            <div>
              <p className="text-sm font-medium text-[#BDE1F5]">Platform</p>
              <ul className="mt-4 flex flex-col gap-3 text-base">
                <li>
                  <Link to="/auth" className="hover:underline underline-offset-4">
                    Workspace Sign In
                  </Link>
                </li>
                <li>
                  <a href="#capabilities" className="hover:underline underline-offset-4">
                    Explore Capabilities
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:underline underline-offset-4">
                    Responsible AI
                  </a>
                </li>
                <li>
                  <a href="#plans" className="hover:underline underline-offset-4">
                    Plans
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-medium text-[#BDE1F5]">Legal</p>
              <ul className="mt-4 flex flex-col gap-3 text-base">
                <li>
                  <Link to="/terms" className="hover:underline underline-offset-4">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:underline underline-offset-4">
                    Privacy Notice
                  </Link>
                </li>
                <li>
                  <Link to="/refund" className="hover:underline underline-offset-4">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-medium text-[#BDE1F5]">Contact</p>
              <div className="mt-4 flex flex-col items-start gap-3 text-base">
                <a
                  href="mailto:support@clausegraph.app"
                  className="hover:underline underline-offset-4"
                >
                  support@clausegraph.app
                </a>
                <p className="text-sm text-[#FDF8EC]/70">
                  © {new Date().getFullYear()} ClauseGraph. Legal compliance intelligence.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-16 border-t border-[#FDF8EC]/15 pt-8">
            <p className="font-editorial text-center text-[clamp(36px,9vw,96px)] leading-none tracking-tight text-[#FDF8EC] select-none">
              ClauseGraph
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
