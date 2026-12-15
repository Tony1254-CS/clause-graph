import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Activity, BookOpen, Check, Download, Menu, Search, Share2, X } from "lucide-react";
import docsCss from "../docs.css?url";
import { getPublicDocs } from "@/lib/docs.functions";
import {
  DOCS_CHANGELOG,
  DOCS_EXTERNAL_APIS,
  DOCS_FEATURE_MATRIX,
  DOCS_HTTP_ENDPOINTS,
  DOCS_SECTIONS,
  DOCS_SERVER_FUNCTIONS,
  DOCS_TEAM_MEMBERS,
  DOCS_VERIFIED_SOURCES,
  buildDocsMarkdown,
  type DocsCategory,
  type DocsLiveSnapshot,
} from "@/lib/docs-data";
import { DocsFlowDiagram, DocsLiveMetricsBlock } from "@/components/clausegraph/DocsVisuals";

export const Route = createFileRoute("/docs")({
  head: () => ({
    links: [{ rel: "stylesheet", href: docsCss }],
    meta: [
      { title: "ClauseGraph · Product & engineering documentation" },
      {
        name: "description",
        content:
          "Simulate the blast radius of proposed regulations across your contract portfolio. Purpose-built for compliance officers and general counsel.",
      },
      { property: "og:title", content: "ClauseGraph · Product & engineering documentation" },
      {
        property: "og:description",
        content:
          "ClauseGraph connects regulations, contracts, and supply chains so teams can understand exposure and move from legal insight to action.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: DocsPage,
});

const CATEGORIES: DocsCategory[] = ["All", "Pitch", "Product", "Engineering", "Company"];

const EMPTY_SNAPSHOT: DocsLiveSnapshot = {
  available: false,
  sampledAt: "",
  billingMode: "Free early access",
  metrics: {
    workspaceMembers: null,
    contractRecords: null,
    simulationEvents: null,
    openHumanReviews: null,
    queuedJobs: null,
    completedJobs: null,
    failedJobs: null,
  },
  dailySimulations: [],
  components: [
    {
      name: "PostgreSQL",
      state: "Checking…",
      evidence: "Waiting for live snapshot response.",
    },
  ],
};

function DocsSection({
  id,
  label,
  title,
  visible,
  children,
}: {
  id: string;
  label: Exclude<DocsCategory, "All">;
  title: string;
  visible: boolean;
  children: ReactNode;
}) {
  return (
    <section className={`docs-section ${visible ? "" : "hidden print:block"}`} id={id}>
      <div className="docs-section-label">{label}</div>
      <h2>
        <a href={`#${id}`}>{title}</a>
      </h2>
      {children}
    </section>
  );
}

function DocsPage() {
  const fetchDocs = useServerFn(getPublicDocs);
  const { data: snapshot = EMPTY_SNAPSHOT, isFetching } = useQuery({
    queryKey: ["public-docs-snapshot"],
    queryFn: () => fetchDocs(),
    refetchInterval: 15_000,
    staleTime: 10_000,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<DocsCategory>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>("problem");
  const [notice, setNotice] = useState<string>("");

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOCS_SECTIONS.filter((sec) => {
      if (activeCategory !== "All" && sec.category !== activeCategory) return false;
      if (!q) return true;
      return (
        sec.title.toLowerCase().includes(q) ||
        sec.category.toLowerCase().includes(q) ||
        sec.keywords.toLowerCase().includes(q) ||
        sec.id.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory]);

  const visibleIds = useMemo(() => new Set(filteredSections.map((s) => s.id)), [filteredSections]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = DOCS_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: "-90px 0px -65% 0px", threshold: 0.01 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [filteredSections]);

  function showNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 3000);
  }

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "ClauseGraph · Product & engineering documentation",
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      showNotice("Documentation link copied to clipboard.");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        showNotice("Documentation link copied to clipboard.");
      } catch {
        showNotice("Copy link from the browser address bar.");
      }
    }
  }

  function handleDownloadMarkdown() {
    const md = buildDocsMarkdown(snapshot);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clausegraph-docs-v7.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice("Downloaded Markdown export.");
  }

  return (
    <div className="docs-root">
      <header className="docs-header">
        <div className="docs-brand-group">
          <Link to="/" className="docs-brand">
            <span className="on-navy">
              <BookOpen size={17} strokeWidth={2} aria-hidden="true" />
            </span>
            ClauseGraph
          </Link>
          <Link to="/docs" className="docs-brand-sub">
            / docs
          </Link>
        </div>

        <div className="docs-actions">
          <button type="button" onClick={handleShare}>
            <Share2 size={16} strokeWidth={2} aria-hidden="true" />
            <span>Share</span>
          </button>
          <Link to="/dashboard" className="docs-workspace on-navy">
            Open workspace
          </Link>
          <button
            type="button"
            aria-label="Toggle section menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="docs-navigation"
            className="docs-menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <div className="docs-layout">
        <aside id="docs-navigation" className={`docs-sidebar ${mobileMenuOpen ? "open" : ""}`}>
          <label className="docs-search">
            <Search size={16} strokeWidth={2} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search documentation"
              aria-label="Search documentation"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <div className="docs-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <nav aria-label="Documentation sections">
            {filteredSections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className={activeSectionId === sec.id ? "active" : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{sec.title}</span>
                <small>{sec.category}</small>
              </a>
            ))}
          </nav>

          <div className="docs-sidebar-foot">
            <span>
              <Activity size={14} strokeWidth={2} aria-hidden="true" />
              Live system snapshots
            </span>
            <p>
              {snapshot.available
                ? "Connected · polling every 15 seconds"
                : "Polling fallback · every 15 seconds"}
            </p>
          </div>
        </aside>

        <main className="docs-main" id="docs-main">
          <div className="docs-hero">
            <div className="docs-eyebrow">
              <span className="docs-badge current">Product & engineering · v7</span>
            </div>
            <h1>Know what changes. Know what breaks.</h1>
            <p className="docs-lead">
              ClauseGraph connects regulations, contracts, and supply chains so teams can understand
              exposure and move from legal insight to action.
            </p>
            <div className="docs-hero-actions">
              <a
                className="docs-primary on-navy"
                href="#problem"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
              >
                The two-minute pitch
              </a>
              <a
                href="#architecture"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
              >
                Explore the engineering
              </a>
            </div>
            <div className="docs-summary">
              <div>
                <strong>Understand</strong>
                <span>Contracts linked to regulations</span>
              </div>
              <div>
                <strong>Evaluate</strong>
                <span>Direct &amp; supplier exposure</span>
              </div>
              <div>
                <strong>Verify</strong>
                <span>Evidence &amp; reviewed remediation</span>
              </div>
            </div>
          </div>

          <div className="docs-toolbar">
            <span>
              <Check size={16} strokeWidth={2} aria-hidden="true" />
              Published content · explicit evidence
            </span>
            <div>
              <button type="button" onClick={handleDownloadMarkdown}>
                <Download size={15} strokeWidth={2} aria-hidden="true" />
                Markdown
              </button>
              <button type="button" onClick={() => window.print()}>
                PDF export
              </button>
            </div>
          </div>

          <p role="status" className="docs-notice">
            {notice}
          </p>

          {filteredSections.length === 0 && (
            <div className="docs-empty" role="status">
              <h2>No sections found</h2>
              <p>Try a different search or clear the filters to explore the documentation.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}

          <DocsSection
            id="problem"
            label="Pitch"
            title="Compliance changes. Contracts stand still."
            visible={visibleIds.has("problem")}
          >
            <div className="docs-block paragraph">
              Legal obligations live across contracts, regulations, and third parties. When a rule
              changes, teams must manually discover which clauses and dependencies are exposed.
            </div>
            <div className="docs-block paragraph">
              The cost is fragmented evidence, slow reviews, and remediation that arrives after the
              risk.
            </div>
          </DocsSection>

          <DocsSection
            id="solution"
            label="Pitch"
            title="One connected view of legal risk"
            visible={visibleIds.has("solution")}
          >
            <div className="docs-block paragraph">
              Map contractual clauses to regulatory obligations. Simulate a rule change, trace its
              direct and downstream exposure, and produce a reviewable action plan in the same
              workspace.
            </div>
          </DocsSection>

          <DocsSection
            id="why-now"
            label="Pitch"
            title="Why now"
            visible={visibleIds.has("why-now")}
          >
            <div className="docs-block paragraph">
              Cross-border operations and interconnected suppliers create more dependencies to
              review. DORA has applied since 17 January 2025, according to the Central Bank of
              Ireland, creating a concrete operational-resilience context for financial-sector ICT
              and supplier oversight.
            </div>
            <div className="docs-block paragraph">
              Our product inference: connect changed obligations to the agreements and suppliers a
              reviewer already manages. Language models assist extraction and synthesis; structured
              evidence and human review make outputs actionable. See Sources &amp; verification for
              the primary reference.
            </div>
            <div className="docs-block paragraph">
              <span>Verified source: </span>
              <span>
                <a
                  className="docs-inline-link"
                  href="https://www.centralbank.ie/regulation/digital-operational-resilience-act-dora"
                  target="_blank"
                  rel="noreferrer"
                >
                  Central Bank of Ireland · Digital Operational Resilience Act
                </a>
              </span>
            </div>
          </DocsSection>

          <DocsSection
            id="demo"
            label="Pitch"
            title="Three minutes inside ClauseGraph"
            visible={visibleIds.has("demo")}
          >
            <div className="docs-block paragraph">
              1. Open /auth and choose the labeled demo workspace, or sign in to your own workspace.
            </div>
            <div className="docs-block paragraph">
              2. Open Contracts to inspect clauses and their regulatory references. In Simulate
              Impact, choose a scenario and review the exposure analysis.
            </div>
            <div className="docs-block paragraph">
              3. Follow supply-chain dependencies, generate an action plan, and send the proposed
              change through human review. Demo records are evaluation data, not customer traction.
            </div>
            <Link className="docs-inline-link" to="/auth">
              Open the product demo
            </Link>
          </DocsSection>

          <DocsSection
            id="market"
            label="Pitch"
            title="Market opportunity"
            visible={visibleIds.has("market")}
          >
            <div className="docs-block paragraph">
              Initial customer profile: legal, compliance and security teams managing cross-border
              agreements and critical suppliers. Start with a regulatory-change assessment on an
              existing portfolio, then expand into supplier risk and remediation.
            </div>
            <div className="docs-block paragraph">
              Market context, not our TAM: Eurostat reports about 34.0 million EU enterprises in
              2024; 0.8% were medium-sized and 0.2% large. These are broad economic populations, not
              qualified buyers or measured demand for ClauseGraph.
            </div>
            <div className="docs-block paragraph">
              Sizing method: TAM = qualified organizations × validated annual contract value; SAM
              narrows that group to supported jurisdictions and integrations; SOM narrows again to
              accounts reachable through our sales capacity. Buyer counts, willingness to pay and
              conversion rates remain unvalidated, so we do not publish a fabricated dollar-market
              estimate. See the Eurostat source below.
            </div>
            <div className="docs-block paragraph">
              <span>Verified source: </span>
              <span>
                <a
                  className="docs-inline-link"
                  href="https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20260930-1"
                  target="_blank"
                  rel="noreferrer"
                >
                  Eurostat · EU businesses in 2024 (published September 2026)
                </a>
              </span>
            </div>
          </DocsSection>

          <DocsSection
            id="business-model"
            label="Pitch"
            title="Business model"
            visible={visibleIds.has("business-model")}
          >
            <div className="docs-block paragraph">
              The product is currently in free early access. A workspace subscription with portfolio
              and collaboration tiers is the intended business model. Billing is implemented but its
              current switch is reflected in the live system panel. Revenue and paid customer claims
              require separately verified financial evidence.
            </div>
            <p className="docs-note">
              Current billing switch: <strong>{snapshot.billingMode}</strong>
            </p>
          </DocsSection>

          <DocsSection
            id="traction"
            label="Pitch"
            title="Evidence you can inspect"
            visible={visibleIds.has("traction")}
          >
            <div className="docs-block paragraph">
              Use the live analytics panel to inspect voluntarily shared deployment activity counts.
              Seeded or demo activity may be included. These are operational signals, not
              independently verified customer, revenue, or adoption claims.
            </div>
            <DocsLiveMetricsBlock snapshot={snapshot} isFetching={isFetching} />
          </DocsSection>

          <DocsSection
            id="competition"
            label="Pitch"
            title="Where we fit"
            visible={visibleIds.has("competition")}
          >
            <div className="docs-block paragraph">
              Ironclad&apos;s own product documentation describes contract lifecycle management
              across creation, approvals, execution and storage. OneTrust describes third-party
              inventory, assessments, monitoring and reporting. Both address adjacent, established
              workflows; their own documentation is linked below.
            </div>
            <div className="docs-block paragraph">
              ClauseGraph&apos;s demo emphasis is a connected regulation → clause → supplier
              exposure → reviewed remediation workflow, including hypothetical shock simulation and
              proposed engineering artifacts. This is product positioning, not a claim that
              competitors lack these capabilities. No independent head-to-head accuracy, cost or
              performance benchmark has been run.
            </div>
            <div className="docs-block paragraph">
              <span>Verified source: </span>
              <span>
                <a
                  className="docs-inline-link"
                  href="https://support.ironcladapp.com/hc/en-us/articles/12615001356567-Ironclad-Products-Overview"
                  target="_blank"
                  rel="noreferrer"
                >
                  Ironclad · Products overview
                </a>
              </span>
            </div>
            <div className="docs-block paragraph">
              <span>Verified source: </span>
              <span>
                <a
                  className="docs-inline-link"
                  href="https://www.onetrust.com/products/third-party-risk-management/"
                  target="_blank"
                  rel="noreferrer"
                >
                  OneTrust · Third-party risk management
                </a>
              </span>
            </div>
          </DocsSection>

          <DocsSection
            id="advantage"
            label="Pitch"
            title="Our unique advantage"
            visible={visibleIds.has("advantage")}
          >
            <div className="docs-block paragraph">
              The same workspace connects regulatory evidence, individual clauses, recursive
              supply-chain dependencies, and proposed fixes. The opportunity is a compounding
              evidence graph that helps reviewers explain why a change matters and decide what to
              do.
            </div>
          </DocsSection>

          <DocsSection
            id="go-to-market"
            label="Pitch"
            title="Go to market"
            visible={visibleIds.has("go-to-market")}
          >
            <div className="docs-block paragraph">
              Proposed approach: start with focused compliance and legal pilots, validate one
              regulatory-change workflow on a real portfolio, and measure review time and evidence
              quality. Expand through internal security and procurement teams after the pilot proves
              useful.
            </div>
          </DocsSection>

          <DocsSection
            id="team"
            label="Pitch"
            title="The people behind the product"
            visible={visibleIds.has("team")}
          >
            <div className="docs-block paragraph">
              Team members are explicitly curated for public display by the publisher. Workspace
              membership and private account emails are never automatically disclosed.
            </div>
            <h3>Quintessence Minus Infinity</h3>
            <p className="docs-note">International AI Builders Congress</p>
            <div className="docs-team">
              {DOCS_TEAM_MEMBERS.map((member) => (
                <article key={member.email} className="docs-person">
                  <div className="docs-avatar">
                    <span aria-label={`${member.name} avatar`}>{member.initials}</span>
                  </div>
                  <h3>{member.name}</h3>
                  <p>{member.role}</p>
                  <a href={`mailto:${member.email}`}>{member.email}</a>
                </article>
              ))}
            </div>
          </DocsSection>

          <DocsSection
            id="vision"
            label="Pitch"
            title="An operating layer for compliance"
            visible={visibleIds.has("vision")}
          >
            <div className="docs-block paragraph">
              Make every material regulatory change traceable to its affected agreements,
              responsible reviewers, and actionable fixes. The long-term vision is continuous,
              explainable compliance across enterprise boundaries.
            </div>
          </DocsSection>

          <DocsSection
            id="overview"
            label="Product"
            title="Product overview"
            visible={visibleIds.has("overview")}
          >
            <div className="docs-block paragraph">
              ClauseGraph is a legal-compliance intelligence workspace for contract ingestion,
              regulation discovery, scenario analysis, supplier exposure, and remediation. Its
              target users work together across legal, compliance, security, and engineering. AI
              outputs support review; they do not replace professional decisions.
            </div>
          </DocsSection>

          <DocsSection
            id="features"
            label="Product"
            title="Feature matrix"
            visible={visibleIds.has("features")}
          >
            <div className="docs-block paragraph">
              Current modules below are discovered from application routes at build time.
              Availability confirms a route exists, not that external services are healthy. Planned
              items are proposals, with no delivery commitment.
            </div>
            <div className="docs-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Capability</th>
                    <th>Route / milestone</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {DOCS_FEATURE_MATRIX.map((row) => (
                    <tr key={row.capability}>
                      <td>
                        {row.capability}
                        <small className="docs-feature-detail">{row.detail}</small>
                      </td>
                      <td>
                        <code>{row.route}</code>
                      </td>
                      <td>
                        <span className={`docs-badge ${row.status === "Current" ? "current" : ""}`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DocsSection>

          <DocsSection
            id="architecture"
            label="Engineering"
            title="Architecture"
            visible={visibleIds.has("architecture")}
          >
            <div className="docs-block paragraph">
              React routes render the experience. TanStack Start server functions authenticate
              requests and call service modules. Services execute parameterized PostgreSQL queries
              or provider requests. The background worker handles queued work.
            </div>
            <DocsFlowDiagram
              steps={["React UI", "Start server functions", "Domain services", "PostgreSQL"]}
              ariaLabel="Architecture: React UI to Start server functions to Domain services to PostgreSQL"
            />
          </DocsSection>

          <DocsSection
            id="data-flow"
            label="Engineering"
            title="From input to evidence"
            visible={visibleIds.has("data-flow")}
          >
            <div className="docs-block paragraph">
              Documents and selected legal sources enter extraction and parsing. Clauses link to
              regulatory metadata. AI synthesizes scoped context into impact analysis and proposed
              remediation. Human feedback is recorded through the review workflow.
            </div>
            <DocsFlowDiagram
              steps={[
                "Document / legal source",
                "Extract & link clauses",
                "AI analysis",
                "Plan & citations",
                "Human review",
              ]}
              ariaLabel="From input to evidence: Document / legal source to Extract & link clauses to AI analysis to Plan & citations to Human review"
            />
          </DocsSection>

          <DocsSection
            id="stack"
            label="Engineering"
            title="Technology stack"
            visible={visibleIds.has("stack")}
          >
            <div className="docs-block paragraph">
              Frontend: React 19, TypeScript, TanStack Router and Query, Tailwind CSS, Radix UI, and
              Lucide.
            </div>
            <div className="docs-block paragraph">
              Backend: TanStack Start server functions and HTTP routes; Vite build. Storage:
              PostgreSQL through node-postgres, with SQL migrations.
            </div>
            <div className="docs-block paragraph">
              AI: OpenAI-compatible chat completion service and a Groq copilot integration.
              Infrastructure: Docker configuration, application server, and a separate queue worker.
              Actual hosting and capacity depend on the deployment.
            </div>
          </DocsSection>

          <DocsSection
            id="apis"
            label="Engineering"
            title="API reference"
            visible={visibleIds.has("apis")}
          >
            <div className="docs-block paragraph">
              HTTP contracts: expand each endpoint below for illustrative requests, responses,
              access rules and failure behavior. Download the OpenAPI reference for the deployed
              HTTP route inventory. Examples describe shape; they are not recorded customer results.
            </div>
            <div className="docs-block paragraph">
              Application operations: the server-function catalog lists names, methods, module
              contracts and authentication requirements discovered from this build. Generated
              TanStack Start RPC URLs are deployment-specific, so clients should import the named
              operation rather than hard-code a generated URL.
            </div>
            <div className="docs-block paragraph">
              Session model: protected functions accept clausegraph_token or Authorization: Bearer
              &lt;JWT&gt;, verify the signature, load the current account and scope queries by
              organization. Documentation routes are public; protected workspace operations continue
              to require a valid session. Generated RPC POST requests use TanStack Start&apos;s
              same-origin protections.
            </div>
            <div className="docs-block paragraph">
              External integrations: Federal Register retrieval, the configured OpenAI-compatible
              completion provider, Groq, and optional Paddle. Configuration presence is shown in
              live system state; it does not prove provider health. Credentials are server-side
              configuration, not documentation data.
            </div>

            <div className="docs-api-list">
              <details>
                <summary>
                  External APIs used by the application · {DOCS_EXTERNAL_APIS.length} integrations
                </summary>
                {DOCS_EXTERNAL_APIS.map((api) => (
                  <article key={api.title}>
                    <h3>{api.title}</h3>
                    <p>
                      <code>{api.endpoint}</code>
                    </p>
                    <small>Access: {api.access}</small>
                    <p>{api.description}</p>
                    {api.requestExample && (
                      <details>
                        <summary>Illustrative request</summary>
                        <pre>
                          <code>{api.requestExample}</code>
                        </pre>
                      </details>
                    )}
                    {api.responseExample && (
                      <details>
                        <summary>Illustrative response</summary>
                        <pre>
                          <code>{api.responseExample}</code>
                        </pre>
                      </details>
                    )}
                  </article>
                ))}
              </details>

              <a
                className="docs-inline-link"
                href="/api/docs-openapi"
                download="clausegraph-openapi.json"
              >
                Download OpenAPI reference
              </a>

              {DOCS_HTTP_ENDPOINTS.map((ep) => (
                <article key={`${ep.method}-${ep.path}`}>
                  <div>
                    <span className="docs-badge current">{ep.method}</span> <code>{ep.path}</code>
                  </div>
                  <p>{ep.description}</p>
                  <small>Access: {ep.access}</small>
                  {ep.requestExample && (
                    <details>
                      <summary>Request example</summary>
                      <pre>
                        <code>{ep.requestExample}</code>
                      </pre>
                    </details>
                  )}
                  {ep.responseExample && (
                    <details>
                      <summary>Response example</summary>
                      <pre>
                        <code>{ep.responseExample}</code>
                      </pre>
                    </details>
                  )}
                  <p className="docs-note">{ep.note}</p>
                </article>
              ))}

              <details>
                <summary>
                  Application server functions · {DOCS_SERVER_FUNCTIONS.length} operations
                </summary>
                <p className="docs-note">
                  Generated RPC URLs are build-specific. Invoke these named operations through the
                  app&apos;s TanStack Start client. Workspace sessions use the clausegraph_token
                  cookie or a Bearer token. Every protected operation resolves the current user
                  server-side; individual module authorization and quota checks still apply.
                </p>
                {DOCS_SERVER_FUNCTIONS.map((op) => (
                  <article key={`${op.module}-${op.name}`}>
                    <h3>{op.name}</h3>
                    <p>
                      <code>{op.module}</code> · {op.method} · {op.auth}
                    </p>
                    <pre>
                      <code>{op.input}</code>
                    </pre>
                  </article>
                ))}
              </details>
            </div>
          </DocsSection>

          <DocsSection
            id="data"
            label="Engineering"
            title="Data layer & privacy"
            visible={visibleIds.has("data")}
          >
            <div className="docs-block paragraph">
              Relational model: organizations own profiles, contracts, simulations, review tasks and
              background jobs. Clauses reference their parent contract and linked regulation
              identifiers. Supply-chain nodes and edges capture indirect dependencies; legal-source
              and document-version records preserve the update lifecycle.
            </div>
            <div className="docs-block paragraph">
              Ingestion: a background extraction operation loads the regulatory ontology, asks the
              configured model to segment raw contract text, filters returned links against known
              regulation IDs, and commits extracted clauses with their completion status in one
              transaction. Failure records an extraction error for retry/review. Source checks and
              document approval remain separate from accepted current-law metadata.
            </div>
            <div className="docs-block paragraph">
              Quality boundaries: model-linked regulations are candidates for review, and a stored
              extraction confidence value is not a calibrated probability of legal correctness.
              Source version, jurisdiction, effective dates and citation-verification results must
              be considered together.
            </div>
            <div className="docs-block paragraph">
              Privacy: only curated team contacts and operator-enabled aggregate counts enter this
              documentation. Raw contracts, private account profiles, prompts, review notes and
              event payloads are excluded. The application can send selected document/context text
              to configured AI providers; retention, vendor agreements, encryption at rest and
              backup access remain deployment responsibilities.
            </div>
          </DocsSection>

          <DocsSection
            id="ai"
            label="Engineering"
            title="AI, retrieval & explainability"
            visible={visibleIds.has("ai")}
          >
            <div className="docs-block paragraph">
              Model routing: the general chat service defaults to gpt-4o; contract clause extraction
              requests gpt-4o-mini. The Groq client supports operation-selected models and a
              fallback candidate list. A provider can reject an unavailable model, so the actual
              model must be inspected in the operation result rather than inferred from this page.
              Runtime configuration state is shown in analytics without exposing keys.
            </div>
            <div className="docs-block paragraph">
              Retrieval: clauses link to regulatory metadata and supplier dependencies. The copilot
              assembles either organization-scoped portfolio context or the selected
              component&apos;s metadata. This is structured graph-grounded retrieval; the current
              application does not require a vector database or claim a separately evaluated
              embedding pipeline.
            </div>
            <div className="docs-block paragraph">
              Personalization: authenticated organization, compliance profile and selected item
              constrain the context. This is workspace/context personalization, not a claim of a
              trained per-user model.
            </div>
            <div className="docs-block paragraph">
              Explainability: citations are extracted and checked against the authoritative corpus
              plus database metadata. Surface source identity, jurisdiction, dates and uncertainty
              next to generated proposals. Reviewer decisions preserve a human audit trail;
              generated reasoning summaries are explanations, not proof of correctness.
            </div>
            <div className="docs-block paragraph">
              Evaluation: the repository has citation/pipeline tests and an offline/live evaluation
              harness. Accuracy, hallucination rate, latency and cost require a dated dataset and
              run report; no unsupported improvement percentage is shown in the pitch.
            </div>
          </DocsSection>

          <DocsSection
            id="roadmap"
            label="Product"
            title="Product roadmap"
            visible={visibleIds.has("roadmap")}
          >
            <div className="docs-block paragraph">
              Short term · Proposed: validate ingestion quality and reviewer workflows with design
              partners.
            </div>
            <div className="docs-block paragraph">
              Mid term · Proposed: strengthen integrations, retrieval evaluation, and operational
              reporting.
            </div>
            <div className="docs-block paragraph">
              Long term · Proposed: continuous cross-enterprise compliance intelligence with
              traceable remediation. These are planning hypotheses, not shipped capabilities or
              promised dates.
            </div>
          </DocsSection>

          <DocsSection
            id="performance"
            label="Engineering"
            title="Performance & scalability"
            visible={visibleIds.has("performance")}
          >
            <div className="docs-block paragraph">
              Planning envelope: a small judging panel and demo visitors are the initial load, not a
              validated enterprise SLA. Production concurrency must be set from measured database
              capacity, worker throughput and provider limits. The PostgreSQL pool allows 20
              connections per process, so connection budgets must be shared across application
              instances and the worker.
            </div>
            <div className="docs-block paragraph">
              Read path: documentation is served as a public route. The page refreshes its optional
              analytics snapshot every 15 seconds. The snapshot API also supports a one-minute event
              stream with updates every 15 seconds; clients can reconnect after it closes.
            </div>
            <div className="docs-block paragraph">
              Render path: documentation styles and content load with this route. Search and
              category filters narrow the visible sections. Markdown download and browser printing
              export the documentation; printing includes every section regardless of active
              filters.
            </div>
            <div className="docs-block paragraph">
              Scale path: keep long-running extraction/evaluation in the durable queue, bound
              simultaneous provider requests, index org/time lookup paths, coalesce metrics
              collection and monitor pool wait time. For larger audiences, move fan-out to a shared
              event broker and preserve the uncached access gate before delivery.
            </div>
            <div className="docs-block paragraph">
              Measurement policy: any local benchmark is labeled with date, workload and
              environment. It does not establish production throughput, an AI latency guarantee or a
              legal accuracy claim.
            </div>
          </DocsSection>

          <DocsSection
            id="security"
            label="Engineering"
            title="Security & access control"
            visible={visibleIds.has("security")}
          >
            <div className="docs-block paragraph">
              The existing auth system uses signed JWT sessions and bcrypt password hashes.
              Server-side checks resolve the current user; workspace operations must enforce
              organization boundaries. Deployment secrets, TLS, secure cookie policy, and
              operational review remain operator responsibilities.
            </div>
            <div className="docs-block paragraph">
              Documentation content is maintained in the application repository and deployed with
              the site. Public analytics are disabled by default and require explicit operator
              opt-in. Public responses contain no raw contracts, account identities or credentials.
              Downloaded exports cannot be revoked.
            </div>
          </DocsSection>

          <DocsSection
            id="analytics"
            label="Engineering"
            title="Live system analytics"
            visible={visibleIds.has("analytics")}
          >
            <div className="docs-block paragraph">
              The deployment operator can opt in to publishing aggregate activity counts. Sources
              and sample times are displayed; unpublished or unavailable data appears as a dash.
              Simulation runs include seeded activity and do not represent customer traction. No
              user identities or event payloads are exposed.
            </div>
            <DocsLiveMetricsBlock snapshot={snapshot} isFetching={isFetching} />
          </DocsSection>

          <DocsSection
            id="contributors"
            label="Company"
            title="Team & contributors"
            visible={visibleIds.has("contributors")}
          >
            <div className="docs-block paragraph">
              Meet the team in the Team section. Names, roles and public contact details are curated
              in the documentation source and updated through the same repository review process.
            </div>
            <a className="docs-inline-link" href="#team">
              Meet the team
            </a>
          </DocsSection>

          <DocsSection
            id="changelog"
            label="Company"
            title="Publication changelog"
            visible={visibleIds.has("changelog")}
          >
            <div className="docs-block paragraph">
              This record lists curated documentation versions shipped with the application.
              Documentation updates are reviewed and versioned in the repository alongside the
              product.
            </div>
            <ul className="docs-history">
              {DOCS_CHANGELOG.map((entry) => (
                <li key={entry.version}>
                  <strong>{entry.version}</strong>
                  <time dateTime={entry.datetime}>{entry.label}</time>
                </li>
              ))}
            </ul>
          </DocsSection>

          <DocsSection
            id="sources"
            label="Engineering"
            title="Sources & verification"
            visible={visibleIds.has("sources")}
          >
            {DOCS_VERIFIED_SOURCES.map((source) => (
              <div key={source.href} className="docs-block paragraph">
                <span>
                  <a
                    className="docs-inline-link"
                    href={source.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {source.label}
                  </a>
                </span>
                <span> · checked {source.checked}</span>
              </div>
            ))}
          </DocsSection>

          <footer className="docs-footer">
            <span>ClauseGraph · A living product record</span>
            <Link to="/privacy">Privacy</Link>
            <Link to="/">Back to product</Link>
          </footer>
        </main>
      </div>
    </div>
  );
}
