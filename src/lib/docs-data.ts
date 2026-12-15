export type DocsCategory = "All" | "Pitch" | "Product" | "Engineering" | "Company";

export interface DocsSectionMeta {
  id: string;
  title: string;
  category: Exclude<DocsCategory, "All">;
  keywords: string;
}

export interface DocsTeamMember {
  initials: string;
  name: string;
  role: string;
  email: string;
}

export interface DocsFeatureRow {
  capability: string;
  detail: string;
  route: string;
  status: "Current" | "Parked" | "Upcoming" | "Planned";
}

export interface DocsExternalApi {
  title: string;
  endpoint: string;
  access: string;
  description: string;
  requestExample?: string;
  responseExample?: string;
}

export interface DocsHttpEndpoint {
  method: "GET" | "POST";
  path: string;
  description: string;
  access: string;
  requestExample?: string;
  responseExample?: string;
  note: string;
}

export interface DocsServerOp {
  name: string;
  module: string;
  method: "GET" | "POST";
  auth: string;
  input: string;
}

export interface DocsLiveSnapshot {
  available: boolean;
  sampledAt: string;
  billingMode: string;
  metrics: {
    workspaceMembers: number | null;
    contractRecords: number | null;
    simulationEvents: number | null;
    openHumanReviews: number | null;
    queuedJobs: number | null;
    completedJobs: number | null;
    failedJobs: number | null;
  };
  dailySimulations: Array<{ date: string; label: string; count: number }>;
  components: Array<{
    name: string;
    state: string;
    evidence: string;
  }>;
}

export const DOCS_SECTIONS: DocsSectionMeta[] = [
  {
    id: "problem",
    title: "Compliance changes. Contracts stand still.",
    category: "Pitch",
    keywords:
      "legal obligations contracts regulations third parties fragmented evidence slow reviews remediation",
  },
  {
    id: "solution",
    title: "One connected view of legal risk",
    category: "Pitch",
    keywords:
      "map contractual clauses regulatory obligations simulate rule change downstream exposure action plan",
  },
  {
    id: "why-now",
    title: "Why now",
    category: "Pitch",
    keywords:
      "cross-border suppliers dora central bank ireland 17 january 2025 operational resilience ict",
  },
  {
    id: "demo",
    title: "Three minutes inside ClauseGraph",
    category: "Pitch",
    keywords:
      "auth demo workspace contracts simulate impact supply-chain human review evaluation data",
  },
  {
    id: "market",
    title: "Market opportunity",
    category: "Pitch",
    keywords:
      "eurostat 34.0 million eu enterprises 2024 tam sam som legal compliance security teams",
  },
  {
    id: "business-model",
    title: "Business model",
    category: "Pitch",
    keywords: "free early access subscription tiers portfolio collaboration billing switch",
  },
  {
    id: "traction",
    title: "Evidence you can inspect",
    category: "Pitch",
    keywords:
      "live analytics operational signals workspace members contracts simulation runs review tasks jobs",
  },
  {
    id: "competition",
    title: "Where we fit",
    category: "Pitch",
    keywords:
      "ironclad onetrust contract lifecycle management third-party risk connected exposure remediation",
  },
  {
    id: "advantage",
    title: "Our unique advantage",
    category: "Pitch",
    keywords: "evidence graph recursive supply-chain dependencies proposed fixes",
  },
  {
    id: "go-to-market",
    title: "Go to market",
    category: "Pitch",
    keywords: "compliance legal pilots regulatory-change workflow security procurement teams",
  },
  {
    id: "team",
    title: "The people behind the product",
    category: "Pitch",
    keywords:
      "quintessence minus infinity international ai builders congress team members contacts",
  },
  {
    id: "vision",
    title: "An operating layer for compliance",
    category: "Pitch",
    keywords:
      "traceable affected agreements responsible reviewers continuous explainable compliance",
  },
  {
    id: "overview",
    title: "Product overview",
    category: "Product",
    keywords:
      "legal-compliance intelligence workspace contract ingestion regulation discovery scenario analysis remediation",
  },
  {
    id: "features",
    title: "Feature matrix",
    category: "Product",
    keywords:
      "routes capabilities actions backtest contracts dashboard feed jobs legal-sources predictive review-queue simulate supply-chain what-if",
  },
  {
    id: "architecture",
    title: "Architecture",
    category: "Engineering",
    keywords:
      "react routes tanstack start server functions domain services postgresql background worker",
  },
  {
    id: "data-flow",
    title: "From input to evidence",
    category: "Engineering",
    keywords:
      "documents legal sources extraction parsing clauses regulatory metadata ai synthesis human review",
  },
  {
    id: "stack",
    title: "Technology stack",
    category: "Engineering",
    keywords:
      "react 19 typescript tanstack router query start tailwind radix lucide vite postgresql groq openai docker",
  },
  {
    id: "apis",
    title: "API reference",
    category: "Engineering",
    keywords: "http contracts openapi federal register openai groq paddle server functions rpc jwt",
  },
  {
    id: "data",
    title: "Data layer & privacy",
    category: "Engineering",
    keywords:
      "relational model organizations contracts simulations ingestion quality boundaries privacy",
  },
  {
    id: "ai",
    title: "AI, retrieval & explainability",
    category: "Engineering",
    keywords:
      "gpt-4o gpt-4o-mini groq graph-grounded retrieval personalization explainability evaluation harness",
  },
  {
    id: "roadmap",
    title: "Product roadmap",
    category: "Product",
    keywords: "short term mid term long term design partners integrations continuous compliance",
  },
  {
    id: "performance",
    title: "Performance & scalability",
    category: "Engineering",
    keywords:
      "postgresql pool 20 connections read path polling 15 seconds render path scale path measurement",
  },
  {
    id: "security",
    title: "Security & access control",
    category: "Engineering",
    keywords: "jwt sessions bcrypt password hashes organization boundaries tls secrets audit",
  },
  {
    id: "analytics",
    title: "Live system analytics",
    category: "Engineering",
    keywords: "aggregate counts simulation runs postgresql ai completion provider groq copilot",
  },
  {
    id: "contributors",
    title: "Team & contributors",
    category: "Company",
    keywords: "team contributors public profiles avatar email editorial workflow",
  },
  {
    id: "changelog",
    title: "Publication changelog",
    category: "Company",
    keywords: "publication v7 publication v1 release notes history",
  },
  {
    id: "sources",
    title: "Sources & verification",
    category: "Engineering",
    keywords: "eurostat central bank of ireland dora ironclad onetrust verified sources",
  },
];

export const DOCS_TEAM_MEMBERS: DocsTeamMember[] = [
  {
    initials: "SA",
    name: "Sabbir Ahmed",
    role: "Team Lead",
    email: "sabbirahmed12546@gmail.com",
  },
  {
    initials: "MST",
    name: "MD Sanjid Talukder",
    role: "Full-Stack Developer",
    email: "sanjidtalukder02@gmail.com",
  },
  {
    initials: "MMR",
    name: "Md. Mosfiqur Rahman",
    role: "Product/UX Designer",
    email: "mosfiqqq@gmail.com",
  },
  {
    initials: "SAS",
    name: "Sanjida Afroze Shayla",
    role: "Product/UX Designer",
    email: "hellobye125679@gmail.com",
  },
  {
    initials: "SHS",
    name: "Sakibul Hassan Shovon",
    role: "AI/ML Engineer",
    email: "sakibulhassan.shovon@gmail.com",
  },
];

export const DOCS_FEATURE_MATRIX: DocsFeatureRow[] = [
  {
    capability: "Compliance action plans",
    detail: "Reviewable amendments, technical checklists and exports.",
    route: "/actions",
    status: "Current",
  },
  {
    capability: "Enforcement backtests",
    detail: "Labeled historical enforcement scenarios.",
    route: "/backtest",
    status: "Current",
  },
  {
    capability: "Contract ingestion & clause evidence",
    detail: "Document upload, extraction, clause-to-regulation links.",
    route: "/contracts",
    status: "Current",
  },
  {
    capability: "Portfolio dashboard",
    detail: "Contract valuation, exposure and citation coverage.",
    route: "/dashboard",
    status: "Current",
  },
  {
    capability: "Regulatory feed",
    detail: "Curated regulation metadata and the Federal Register feed.",
    route: "/feed",
    status: "Current",
  },
  {
    capability: "Background jobs",
    detail: "Durable job execution, retries, progress and cancellation.",
    route: "/jobs",
    status: "Current",
  },
  {
    capability: "Legal source monitoring",
    detail: "Source checks, document version review and backups.",
    route: "/legal-sources",
    status: "Current",
  },
  {
    capability: "Predictive radar",
    detail: "Amendment scenarios and forward-looking impact hypotheses.",
    route: "/predictive",
    status: "Current",
  },
  {
    capability: "Human review",
    detail: "Reviewer assignment, approval decisions and audit trail.",
    route: "/review-queue",
    status: "Current",
  },
  {
    capability: "Account settings",
    detail: "Account credentials and workspace lifecycle.",
    route: "/settings/account",
    status: "Current",
  },
  {
    capability: "Subscriptions",
    detail: "Paddle integration; parked while free access is enabled.",
    route: "/settings/billing",
    status: "Parked",
  },
  {
    capability: "Compliance scope",
    detail: "Organization-specific jurisdictions and frameworks.",
    route: "/settings/compliance-profile",
    status: "Current",
  },
  {
    capability: "Workspace roles",
    detail: "Organization-scoped admin and member collaboration.",
    route: "/settings/team",
    status: "Current",
  },
  {
    capability: "Impact simulation",
    detail: "Regulatory scenario analysis with contract exposure.",
    route: "/simulate",
    status: "Current",
  },
  {
    capability: "Supply-chain exposure",
    detail: "Recursive supplier dependencies and compliance-as-code proposals.",
    route: "/supply-chain",
    status: "Current",
  },
  {
    capability: "What-if sandbox",
    detail: "User-authored hypothetical regulatory scenarios.",
    route: "/what-if",
    status: "Current",
  },
  {
    capability: "Design-partner workflow validation",
    detail: "Proposed: evaluate ingestion and reviewer workflows with design partners.",
    route: "Short term · no committed date",
    status: "Upcoming",
  },
  {
    capability: "Continuous cross-enterprise intelligence",
    detail: "Proposed: continuous monitoring with traceable remediation.",
    route: "Long term · no committed date",
    status: "Planned",
  },
];

export const DOCS_EXTERNAL_APIS: DocsExternalApi[] = [
  {
    title: "Federal Register feed",
    endpoint: "GET https://www.federalregister.gov/api/v1/documents",
    access: "Public feed; no application secret",
    description:
      "The feed query requests five newest documents and selected fields. HTTP/network failures are returned as feed error state; curated regulation data remains separate.",
    requestExample:
      "?per_page=5&order=newest&fields[]=document_number&fields[]=title&fields[]=publication_date&fields[]=agencies&fields[]=html_url&fields[]=type",
    responseExample:
      '{"results":[{"document_number":"example","title":"Illustrative filing","publication_date":"2026-11-20","agencies":[],"html_url":"https://www.federalregister.gov/"}]}',
  },
  {
    title: "OpenAI-compatible completion service",
    endpoint: "POST {OPENAI_BASE_URL or https://api.openai.com/v1}/chat/completions",
    access: "Server-held Bearer credential; the Lovable fallback uses Lovable-API-Key",
    description:
      "Model, messages, temperature and optional response_format are set per operation. The general timeout defaults to 60 seconds; extraction overrides it. Non-OK, empty or timed-out responses are not evidence of a successful analysis. A custom provider must support the requested model and response format.",
    requestExample:
      '{"model":"gpt-4o-mini","messages":[{"role":"user","content":"Illustrative selected demo text"}],"temperature":0.1,"response_format":{"type":"json_object"}}',
    responseExample: '{"choices":[{"message":{"content":"Illustrative generated content"}}]}',
  },
  {
    title: "Groq copilot",
    endpoint: "POST https://api.groq.com/openai/v1/chat/completions",
    access: "Server GROQ_API_KEY or an explicitly provided user credential; never included in docs",
    description:
      "The operation chooses a model and optional tools. The client tries its configured fallback candidates on failure. Provider availability is not inferred from a key being configured.",
    requestExample:
      '{"model":"<operation-selected model>","messages":[{"role":"user","content":"Illustrative scoped context"}],"temperature":0.2,"max_tokens":2048}',
    responseExample:
      '{"model":"<actual provider model>","choices":[{"message":{"content":"Illustrative answer"}}],"usage":{"prompt_tokens":0,"completion_tokens":0,"total_tokens":0}}',
  },
  {
    title: "Paddle billing integration",
    endpoint:
      "SDK calls and signed webhooks Sandbox or live Paddle service selected by deployment; inbound /api/public/payments/webhook",
    access: "Server API key for outbound SDK calls; Paddle-Signature for inbound events",
    description:
      "Optional checkout/subscription/portal integration. Billing is parked while BILLING_ENABLED is false. The public webhook contract is documented separately; a configured key does not mean monetization is enabled.",
  },
];

export const DOCS_HTTP_ENDPOINTS: DocsHttpEndpoint[] = [
  {
    method: "GET",
    path: "/api/docs-openapi",
    description: "See the endpoint implementation for request and response details.",
    access: "Public",
    responseExample: '{"openapi":"3.1.0","info":{},"paths":{}}',
    note: "Downloads the OpenAPI 3.1 HTTP route inventory as JSON. Does not query the database.",
  },
  {
    method: "GET",
    path: "/api/docs-stream",
    description: "See the endpoint implementation for request and response details.",
    access: "Public",
    responseExample: `event: snapshot\ndata: {"available":true,"version":7,"live":{}}\n\nevent: unavailable\ndata: {}`,
    note: "text/event-stream with snapshots every 15 seconds. Closes after one minute; reconnect after disconnect. Unpublished or unavailable analytics have available:false.",
  },
  {
    method: "GET",
    path: "/api/docs",
    description:
      "Returns documentation version metadata and an optional aggregate analytics snapshot. Unpublished or unavailable analytics have available:false.",
    access: "Public",
    responseExample:
      '{"available":true,"source":"published","live":{},"version":7,"publishedAt":"ISO timestamp","validUntil":null}',
    note: "200 with available:false when analytics are unpublished or unavailable. Cache-Control: private, no-store.",
  },
  {
    method: "GET",
    path: "/api/public/health",
    description:
      "Returns database connectivity, db_ms, engine and timestamp. Database failure returns ok:false.",
    access: "Public",
    responseExample:
      '{"ok":true,"db_connected":true,"db_ms":12,"engine":"PostgreSQL 16+","uptime_ms":12,"ts":"ISO timestamp"}',
    note: "200 with ok:false when the database probe fails. Values here are illustrative, not live measurements.",
  },
  {
    method: "POST",
    path: "/api/public/payments/webhook",
    description:
      "Paddle events; signature verification and event deduplication. Optional billing integration.",
    access: "Paddle signature",
    requestExample: '{"event_id":"evt_…","event_type":"subscription.updated","data":{}}',
    responseExample: '{"received":true}',
    note: "Requires a valid Paddle-Signature header over the raw body. Invalid signatures are rejected; repeated event IDs are deduplicated.",
  },
  {
    method: "POST",
    path: "/api/public/verify-citations",
    description:
      'POST accepts {"text":"..."}, up to 50,000 characters. Returns {ok,data}; 400 for invalid text.',
    access: "Public",
    requestExample: '{"text":"GDPR Article 44 governs international transfers."}',
    responseExample: '{"ok":true,"data":{"…":"citation verification result"}}',
    note: "400: missing/empty text or more than 50,000 characters. 500: processing failure. Evidence must still be reviewed.",
  },
  {
    method: "GET",
    path: "/api/public/verify-citations",
    description: "Returns the authoritative citation verification corpus metadata.",
    access: "Public",
    responseExample: '{"ok":true,"corpus_size":0,"corpus":[{"id":"…","officialSourceUrl":"…"}]}',
    note: "Example shape only; actual corpus counts and entries come from the endpoint.",
  },
];

export const DOCS_SERVER_FUNCTIONS: DocsServerOp[] = [
  {
    name: "requestWorkspaceDeletion",
    module: "account.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "cancelWorkspaceDeletion",
    module: "account.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "generateActionPlan",
    module: "action-plan.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "ActionPlanInput",
  },
  {
    name: "signInWithPasswordFn",
    module: "auth.functions.ts",
    method: "POST",
    auth: "Public",
    input: "{ email: string; password: string }",
  },
  {
    name: "signUpWithPasswordFn",
    module: "auth.functions.ts",
    method: "POST",
    auth: "Public",
    input: "{ email: string; password: string; fullName?: string }",
  },
  {
    name: "demoLoginFn",
    module: "auth.functions.ts",
    method: "POST",
    auth: "Public",
    input: "No request data.",
  },
  {
    name: "getCurrentUserFn",
    module: "auth.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "updatePasswordFn",
    module: "auth.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ password: string }",
  },
  {
    name: "simulateBacktest",
    module: "backtest.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ caseId: string }",
  },
  {
    name: "resolvePaddlePrice",
    module: "billing.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "createBillingPortalSession",
    module: "billing.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "getOrgUsage",
    module: "billing.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "changeSubscriptionPlan",
    module: "billing.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "verifyCitationText",
    module: "citation.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ text: string }",
  },
  {
    name: "getAuthoritativeCorpus",
    module: "citation.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "generateComplianceCode",
    module: "compliance-code.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Input",
  },
  {
    name: "getComplianceProfileFn",
    module: "compliance-profile.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "saveComplianceProfileFn",
    module: "compliance-profile.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "SaveComplianceProfileInput",
  },
  {
    name: "chatWithCopilotFn",
    module: "copilot.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "CopilotQueryInput",
  },
  {
    name: "getContractsFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "getContractByIdFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "{ id: string }",
  },
  {
    name: "getRegulationsFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Public",
    input: "No request data.",
  },
  {
    name: "getRegulationByIdFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Public",
    input: "{ id: string }",
  },
  {
    name: "getProfileFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "getBacktestCasesFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Public",
    input: "No request data.",
  },
  {
    name: "getSimulationRunsFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "getComplianceArtifactsFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "getTeamMembersFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "getMyRoleFn",
    module: "data.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "getPublicDocs",
    module: "docs.functions.ts",
    method: "GET",
    auth: "Public",
    input: "No request data.",
  },
  {
    name: "getLegalSourcesFn",
    module: "document-update.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "getCandidateVersionsFn",
    module: "document-update.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "triggerSourceCheckFn",
    module: "document-update.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "approveCandidateVersionFn",
    module: "document-update.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "rejectCandidateVersionFn",
    module: "document-update.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "getBackupsListFn",
    module: "document-update.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "triggerBackupRunFn",
    module: "document-update.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "runRestoreTestFn",
    module: "document-update.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "Validated input; see the operation's module contract.",
  },
  {
    name: "listJobsFn",
    module: "jobs.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "JobFilter",
  },
  {
    name: "getJobFn",
    module: "jobs.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "{ jobId: string }",
  },
  {
    name: "enqueueCitationAuditFn",
    module: "jobs.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ contractId?: string }",
  },
  {
    name: "enqueueBatchEvalFn",
    module: "jobs.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: '{ mode?: "offline" | "live" }',
  },
  {
    name: "retryJobFn",
    module: "jobs.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ jobId: string }",
  },
  {
    name: "cancelJobFn",
    module: "jobs.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ jobId: string }",
  },
  {
    name: "getJobMetricsFn",
    module: "jobs.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "predictAmendmentRisk",
    module: "predict.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "generateHypotheticalAmendment",
    module: "predict.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ regulationId: string }",
  },
  {
    name: "listReviewTasksFn",
    module: "review.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "ReviewTaskFilter",
  },
  {
    name: "getReviewTaskFn",
    module: "review.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "{ id: string }",
  },
  {
    name: "getReviewStatsFn",
    module: "review.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "assignReviewTaskFn",
    module: "review.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ taskId: string; assigneeId?: string | null }",
  },
  {
    name: "submitReviewDecisionFn",
    module: "review.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input:
      "{ taskId: string; action: ReviewDecisionAction; reason: string; proposedCorrections?: string; reviewNotes?: string; }",
  },
  {
    name: "createManualReviewTaskFn",
    module: "review.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input:
      '{ title: string; description?: string; sourceType?: "simulation" | "action_plan" | "contract_clause" | "compliance_code" | "manual"; sourceId?: string; contentToReview: string; riskLevel?: ReviewRiskLevel; }',
  },
  {
    name: "simulateImpact",
    module: "simulate.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "SimulateInput",
  },
  {
    name: "getSupplyChain",
    module: "supply-chain.functions.ts",
    method: "GET",
    auth: "Workspace session",
    input: "No request data.",
  },
  {
    name: "simulateSupplyChainImpact",
    module: "supply-chain.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ regulationText: string }",
  },
  {
    name: "inviteTeammate",
    module: "team.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ email: string; fullName?: string }",
  },
  {
    name: "removeTeammate",
    module: "team.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ userId: string }",
  },
  {
    name: "startContractExtraction",
    module: "upload.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input:
      "{ name: string; counterparty: string; value: number; rawText: string; sourceFilePath?: string | null; }",
  },
  {
    name: "deleteContract",
    module: "upload.functions.ts",
    method: "POST",
    auth: "Workspace session",
    input: "{ id: string }",
  },
];

export const DOCS_VERIFIED_SOURCES = [
  {
    label: "Eurostat · EU businesses in 2024 (published September 2026)",
    href: "https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20260930-1",
    checked: "2026-11-20",
  },
  {
    label: "Central Bank of Ireland · Digital Operational Resilience Act",
    href: "https://www.centralbank.ie/regulation/digital-operational-resilience-act-dora",
    checked: "2026-11-20",
  },
  {
    label: "Ironclad · Products overview",
    href: "https://support.ironcladapp.com/hc/en-us/articles/12615001356567-Ironclad-Products-Overview",
    checked: "2026-11-20",
  },
  {
    label: "OneTrust · Third-party risk management",
    href: "https://www.onetrust.com/products/third-party-risk-management/",
    checked: "2026-11-20",
  },
];

export const DOCS_CHANGELOG = [
  {
    version: "Publication v7",
    datetime: "2026-11-20T16:26:54.960Z",
    label: "2026-11-20 16:26 UTC",
  },
  {
    version: "Publication v1",
    datetime: "2026-11-20T15:52:11.930Z",
    label: "2026-11-20 15:52 UTC",
  },
];

export function buildDocsMarkdown(snapshot?: DocsLiveSnapshot | null): string {
  const m = snapshot?.metrics;
  const fmt = (v: number | null | undefined) => (v === null || v === undefined ? "—" : String(v));

  return [
    "# ClauseGraph · Product & engineering documentation (Publication v7)",
    "",
    "> Know what changes. Know what breaks.",
    "> ClauseGraph connects regulations, contracts, and supply chains so teams can understand exposure and move from legal insight to action.",
    "",
    "---",
    "",
    "## Pitch",
    "",
    "### Compliance changes. Contracts stand still.",
    "Legal obligations live across contracts, regulations, and third parties. When a rule changes, teams must manually discover which clauses and dependencies are exposed.",
    "The cost is fragmented evidence, slow reviews, and remediation that arrives after the risk.",
    "",
    "### One connected view of legal risk",
    "Map contractual clauses to regulatory obligations. Simulate a rule change, trace its direct and downstream exposure, and produce a reviewable action plan in the same workspace.",
    "",
    "### Why now",
    "Cross-border operations and interconnected suppliers create more dependencies to review. DORA has applied since 17 January 2025, according to the Central Bank of Ireland, creating a concrete operational-resilience context for financial-sector ICT and supplier oversight.",
    "Our product inference: connect changed obligations to the agreements and suppliers a reviewer already manages. Language models assist extraction and synthesis; structured evidence and human review make outputs actionable.",
    "",
    "### Three minutes inside ClauseGraph",
    "1. Open `/auth` and choose the labeled demo workspace, or sign in to your own workspace.",
    "2. Open `/contracts` to inspect clauses and their regulatory references. In `/simulate`, choose a scenario and review the exposure analysis.",
    "3. Follow supply-chain dependencies, generate an action plan, and send the proposed change through human review. Demo records are evaluation data, not customer traction.",
    "",
    "### Market opportunity",
    "Initial customer profile: legal, compliance and security teams managing cross-border agreements and critical suppliers.",
    "Market context (not TAM): Eurostat reports about 34.0 million EU enterprises in 2024; 0.8% were medium-sized and 0.2% large. TAM = qualified organizations × validated annual contract value; SAM narrows to supported jurisdictions and integrations; SOM narrows to accounts reachable through sales capacity.",
    "",
    "### Business model",
    `Current billing switch: ${snapshot?.billingMode ?? "Free early access"}.`,
    "",
    "### Evidence you can inspect",
    `- Sampled: ${snapshot?.sampledAt ?? "Offline / not sampled"}`,
    `- Workspace members: ${fmt(m?.workspaceMembers)}`,
    `- Contract records: ${fmt(m?.contractRecords)}`,
    `- Simulation events: ${fmt(m?.simulationEvents)}`,
    `- Open human reviews: ${fmt(m?.openHumanReviews)}`,
    `- Queued jobs: ${fmt(m?.queuedJobs)} | Completed jobs: ${fmt(m?.completedJobs)} | Failed jobs: ${fmt(m?.failedJobs)}`,
    "",
    "### Where we fit",
    "Ironclad describes contract lifecycle management across creation, approvals, execution and storage. OneTrust describes third-party inventory, assessments, monitoring and reporting. ClauseGraph focuses on a connected regulation -> clause -> supplier exposure -> reviewed remediation workflow.",
    "",
    "### Team — Quintessence Minus Infinity (International AI Builders Congress)",
    ...DOCS_TEAM_MEMBERS.map((t) => `- **${t.name}** (${t.role}) — ${t.email}`),
    "",
    "---",
    "",
    "## Product",
    "",
    "### Feature matrix",
    "| Capability | Route / milestone | Status |",
    "| --- | --- | --- |",
    ...DOCS_FEATURE_MATRIX.map((r) => `| ${r.capability} | \`${r.route}\` | ${r.status} |`),
    "",
    "### Product roadmap",
    "- Short term · Proposed: validate ingestion quality and reviewer workflows with design partners.",
    "- Mid term · Proposed: strengthen integrations, retrieval evaluation, and operational reporting.",
    "- Long term · Proposed: continuous cross-enterprise compliance intelligence with traceable remediation.",
    "",
    "---",
    "",
    "## Engineering",
    "",
    "### Architecture",
    "React UI -> Start server functions -> Domain services -> PostgreSQL (+ background worker).",
    "",
    "### From input to evidence",
    "Document / legal source -> Extract & link clauses -> AI analysis -> Plan & citations -> Human review.",
    "",
    "### Technology stack",
    "- Frontend: React 19, TypeScript, TanStack Router and Query, Tailwind CSS, Radix UI, Lucide.",
    "- Backend: TanStack Start server functions and HTTP routes; Vite build. Storage: PostgreSQL via node-postgres.",
    "- AI: OpenAI-compatible chat completion service and Groq copilot integration. Infrastructure: Docker + background worker.",
    "",
    "### HTTP Endpoints",
    ...DOCS_HTTP_ENDPOINTS.map(
      (e) => `- \`${e.method} ${e.path}\` (${e.access}) — ${e.description}`,
    ),
    "",
    "### Sources & verification",
    ...DOCS_VERIFIED_SOURCES.map((s) => `- [${s.label}](${s.href}) · checked ${s.checked}`),
    "",
  ].join("\n");
}
