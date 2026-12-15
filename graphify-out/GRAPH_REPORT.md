# Graph Report - clause-graph  (2026-12-15)

## Corpus Check
- 265 files · ~205,179 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 34 file(s) not represented in the graph (top: .csv 21, (none) 6, .toml 2)

## Summary
- 1641 nodes · 3773 edges · 97 communities (66 shown, 31 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 61 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `501d7503`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ClauseGraph — Architecture Reference
- queries.ts
- ClauseGraph ⚖️⚡
- citation-verifier.ts
- cn
- sidebar.tsx
- auth-client.ts
- OnboardingModal.tsx
- routeTree.gen.ts
- @tanstack/react-start
- dependencies
- document-update.server.ts
- devDependencies
- review-queue.tsx
- jobs.server.ts
- postgres
- contracts.index.tsx
- simulate.tsx
- package.json
- react
- paddle.server.ts
- predictive.tsx
- button.tsx
- voice.context.tsx
- simulate.tsx
- docs.tsx
- server.ts
- copilot.server.ts
- legal-update-backup.test.ts
- db.server.ts
- components.json
- compilerOptions
- auth.server.ts
- @tanstack/react-start
- lucide-react
- AppShell
- menubar.tsx
- index.tsx
- form.tsx
- __root.tsx
- actions.tsx
- docs.server.ts
- navigation-menu.tsx
- backtest.tsx
- notifications.context.tsx
- scripts
- chart.tsx
- transaction
- reset-password.tsx
- drawer.tsx
- Sidebar.tsx
- vite.config.ts
- DESIGN.md: AI home rental and roommate matching
- jobs.tsx
- 📑 Chronological Feature Breakdown
- router.tsx
- jspdf
- @radix-ui/react-aspect-ratio
- @radix-ui/react-collapsible
- health.ts
- privacy.tsx
- refund.tsx
- terms.tsx
- vercel.json
- 2. Detailed Technical Breakdown of Each AI Feature
- date-fns@^4.1.0
- embla-carousel-react
- jose
- 2. Detailed Module Breakdown
- @paddle/paddle-node-sdk
- 3. Phase 2: How Decisions Are Formulated (The Autonomous Decision Engine)
- @radix-ui/react-context-menu
- 2. Architecture & Core Components
- Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine
- pg
- 📚 Documentation Index
- @radix-ui/react-dialog
- @radix-ui/react-label
- @radix-ui/react-progress
- ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯
- doc/README.md
- react-resizable-panels
- 🚀 Local Runbook & Environment Setup
- @radix-ui/react-radio-group
- @radix-ui/react-select
- @radix-ui/react-slider
- @radix-ui/react-toggle-group
- Routes
- AGENTS.md
- vite-tsconfig-paths@^6.0.2
- clsx
- @hookform/resolvers@^5.2.2
- @radix-ui/react-alert-dialog
- @radix-ui/react-hover-card
- @radix-ui/react-tabs
- react-day-picker
- recharts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 91 edges
3. `lucide-react` - 66 edges
4. `AppShell()` - 55 edges
5. `@tanstack/react-router` - 49 edges
6. `@tanstack/react-start` - 41 edges
7. `FileRoutesByPath` - 36 edges
8. `@tanstack/react-query` - 28 edges
9. `query()` - 27 edges
10. `requireAuth` - 22 edges

## Surprising Connections (you probably didn't know these)
- `5.4 Quota + Trial Downgrade` --references--> `PlanLimitDialog()`  [INFERRED]
  ARCHITECTURE.md → src/components/PlanLimitDialog.tsx
- `The two switches` --references--> `PlanLimitDialog()`  [INFERRED]
  ARCHITECTURE.md → src/components/PlanLimitDialog.tsx
- `3. Architecture & File Structure` --references--> `NotificationChannelsModal()`  [INFERRED]
  doc/ENTERPRISE_NOTIFICATION_AND_ALERT_SYSTEM.md → src/components/clausegraph/NotificationChannelsModal.tsx
- `3. Architecture & File Structure` --references--> `ToastContainer()`  [INFERRED]
  doc/ENTERPRISE_NOTIFICATION_AND_ALERT_SYSTEM.md → src/components/clausegraph/ToastContainer.tsx
- `B. Sentence Chunking (`chunkTextIntoSentences`)` --references--> `chunkTextIntoSentences()`  [INFERRED]
  doc/NATURAL_VOICE_SYSTEM_ARCHITECTURE.md → src/lib/voice.service.ts

## Import Cycles
- None detected.

## Communities (97 total, 31 thin omitted)

### Community 0 - "ClauseGraph — Architecture Reference"
Cohesion: 0.04
Nodes (47): 10. Design System — Obsidian & Mint, 11. Routing Map, 12. Environment & Secrets, 13. Build, Dev, Deploy, 14. Known Constraints, 15. Portability, 1. Overview, 2. Tech Stack (+39 more)

### Community 1 - "queries.ts"
Cohesion: 0.08
Nodes (31): ClauseRow(), ExecutiveBriefingCard(), ExecutiveBriefingProps, RegulationPill(), ClauseRow, ComplianceArtifactRow, complianceProfileQuery, contractQuery() (+23 more)

### Community 2 - "ClauseGraph ⚖️⚡"
Cohesion: 0.07
Nodes (27): 10. Enterprise Notification Center, Global Toast & Slack Webhook Dispatch, 11. Historical Backtesting Validation Engine (`/backtest`), 12. Autonomous Statutory Onboarding Wizard, 1. Central Mission Control & Portfolio Medallion (`/dashboard`), 3. Cross-Enterprise Multi-Tier Supply Chain Cascade (`/simulate?tab=supply-chain`), 4. Simulate Live Statutory Shock Engine, 5. Multi-Modal Inspect Lens (🎯) & Sub-200ms Groq LPU Copilot, 6. Autonomous Redline Diff & SHA-256 Cryptographic Addendum Generator (+19 more)

### Community 3 - "citation-verifier.ts"
Cohesion: 0.06
Nodes (61): 2. Direct Portfolio Blast-Radius Simulator (`/simulate?tab=portfolio`), onCopy(), planToMarkdown(), PRIORITY_DOT, Props, CitationFindingCard(), CitationVerificationBadge(), StaleCitationVerificationPanel() (+53 more)

### Community 4 - "cn"
Cohesion: 0.06
Nodes (50): Avatar, AvatarFallback, AvatarImage, Card, CardContent, CardDescription, CardFooter, CardHeader (+42 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (40): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+32 more)

### Community 6 - "auth-client.ts"
Cohesion: 0.20
Nodes (17): clearSession(), getCurrentUser(), getToken(), saveSession(), signInDemo(), signInWithPassword(), signUpWithPassword(), getCurrentUserFn (+9 more)

### Community 7 - "OnboardingModal.tsx"
Cohesion: 0.07
Nodes (40): sonner, LiveShockSimulatorModal(), LiveShockSimulatorModalProps, PRESET_SHOCK_SCENARIOS, ShockScenario, COUNTRIES, FRAMEWORK_DESCRIPTIONS, INDUSTRIES (+32 more)

### Community 8 - "routeTree.gen.ts"
Cohesion: 0.04
Nodes (50): Route, Route, Route, ApiDocsOpenapiRoute, ApiDocsRoute, ApiDocsStreamRoute, ApiPublicHealthRoute, ApiPublicPaymentsWebhookRoute (+42 more)

### Community 9 - "@tanstack/react-start"
Cohesion: 0.13
Nodes (27): @tanstack/react-query, @tanstack/react-start, Banner(), BillingStatusBanner(), DeletionBanner(), fmtDate(), OrgStatus, PlanStatusBanner() (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, cmdk@^1.1.1, input-otp@^1.4.2, lucide-react@^0.575.0, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-menubar@^1.1.16, @radix-ui/react-scroll-area@^1.2.10 (+25 more)

### Community 11 - "document-update.server.ts"
Cohesion: 0.14
Nodes (26): approveCandidateVersionFn, getBackupsListFn, getCandidateVersionsFn, getLegalSourcesFn, rejectCandidateVersionFn, runRestoreTestFn, triggerBackupRunFn, triggerSourceCheckFn (+18 more)

### Community 12 - "devDependencies"
Cohesion: 0.07
Nodes (31): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+23 more)

### Community 13 - "review-queue.tsx"
Cohesion: 0.15
Nodes (27): assignReviewTaskFn, createManualReviewTaskFn, getReviewStatsFn, getReviewTaskFn, listReviewTasksFn, submitReviewDecisionFn, ALLOWED_TRANSITIONS, assignReviewTask() (+19 more)

### Community 14 - "jobs.server.ts"
Cohesion: 0.15
Nodes (26): getPool(), query(), acquireNextJobs(), cancelJob(), completeJob(), enqueueJob(), failJob(), getJobById() (+18 more)

### Community 15 - "postgres"
Cohesion: 0.07
Nodes (29): context, dockerfile, postgres, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries (+21 more)

### Community 16 - "contracts.index.tsx"
Cohesion: 0.21
Nodes (10): ContractCard(), formatContractTitle(), StatusBadge(), UploadContract(), formatUSD(), ContractsIndex(), FilterTab, Route (+2 more)

### Community 17 - "simulate.tsx"
Cohesion: 0.09
Nodes (30): ActionPlanPanel(), SEV_LABEL, GraphMedallion(), Node, Props, SEV_COLOR, useReducedMotion(), handlePlanLimitError() (+22 more)

### Community 18 - "package.json"
Cohesion: 0.08
Nodes (24): bcryptjs@^2.4.3, @radix-ui/react-checkbox@^1.3.3, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-navigation-menu@^1.2.14, @radix-ui/react-popover@^1.1.15, @radix-ui/react-tooltip@^1.2.8, tailwind-merge@^3.5.0, @tanstack/router-plugin@^1.170.1 (+16 more)

### Community 19 - "react"
Cohesion: 0.08
Nodes (18): react, AccordionContent, AccordionItem, AccordionTrigger, Checkbox, HoverCardContent, InputOTP, InputOTPGroup (+10 more)

### Community 20 - "paddle.server.ts"
Cohesion: 0.12
Nodes (26): 8. Billing & Entitlements — currently PARKED, Kept for later (dormant, still correct), Plan matrix (applies only once billing is enabled), The two switches, PaymentTestModeBanner(), OpenOptions, usePaddleCheckout(), requestWorkspaceDeletion (+18 more)

### Community 21 - "predictive.tsx"
Cohesion: 0.14
Nodes (15): Amendment, ForecastEntry, generateHypotheticalAmendment, HypotheticalAmendment, predictAmendmentRisk, ProbabilityBand, BAND_STYLE, forecastsQuery() (+7 more)

### Community 22 - "button.tsx"
Cohesion: 0.08
Nodes (34): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle (+26 more)

### Community 23 - "voice.context.tsx"
Cohesion: 0.09
Nodes (30): 1. Zero-Cost Natural Voice Hierarchy, 2. Voice Sanitization & Audio Chunking Engine, 3. Executive Morning Compliance Briefing (Podcast Card), 4. Notification Bell Voice Narration, 5. Voice Copilot (STT Dictation & Read Aloud), 6. Holographic Obsidian-Mint Waveform Visualizer, 7. Headless & Restricted Audio Fallback Engine, 8. Supported Neural Personas & Localization (+22 more)

### Community 24 - "simulate.tsx"
Cohesion: 0.18
Nodes (11): Props, SEV_COLOR, SupplyChainGraph(), CascadeHit, CascadeResult, ChainEdge, ChainNode, getSupplyChain (+3 more)

### Community 25 - "docs.tsx"
Cohesion: 0.12
Nodes (25): DocsFlowDiagram(), DocsLiveMetricsBlock(), buildDocsMarkdown(), DOCS_CHANGELOG, DOCS_EXTERNAL_APIS, DOCS_FEATURE_MATRIX, DOCS_SECTIONS, DOCS_SERVER_FUNCTIONS (+17 more)

### Community 26 - "server.ts"
Cohesion: 0.15
Nodes (14): attachAuth, consumeLastCapturedError(), describeError(), describeStatus(), originalConsoleError, safeStringify(), renderErrorPage(), fetch() (+6 more)

### Community 27 - "copilot.server.ts"
Cohesion: 0.20
Nodes (14): CopilotContextType, chatWithCopilotFn, CopilotQueryInput, CopilotChatMessage, CopilotInspectContext, CopilotResponse, executeCopilotQuery(), generateDomainGroundedResponse() (+6 more)

### Community 28 - "legal-update-backup.test.ts"
Cohesion: 0.11
Nodes (18): 1. Authoritative Source Connectors & Background Worker, 2. Cryptographic Hashing & Idempotency Safeguards, 2. Phase 1: How Autonomous Statutory Ingestion Operates (The Ingestion Pipeline), 3. Fault-Tolerant Connectors & Safe Failure Handling, 4. Deontic NLP Extraction & Version Diff Engine, 5. Auditable Candidate Queue & ACID Ontology Promotion, approveDocumentVersion(), computeDocumentHash() (+10 more)

### Community 29 - "db.server.ts"
Cohesion: 0.14
Nodes (16): cancelWorkspaceDeletion, getBacktestCasesFn, getComplianceArtifactsFn, getContractByIdFn, getContractsFn, getMyRoleFn, getProfileFn, getRegulationByIdFn (+8 more)

### Community 30 - "components.json"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 31 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+10 more)

### Community 32 - "auth.server.ts"
Cohesion: 0.23
Nodes (16): demoLoginFn, signInWithPasswordFn, signUpWithPasswordFn, AuthContext, requireAuth, AuthUser, ensureAndLoginDemoJudge(), getUserDetails() (+8 more)

### Community 33 - "@tanstack/react-start"
Cohesion: 0.17
Nodes (10): CodeBlock(), ComplianceCodePanel(), EXT, Props, useTyping(), CodeArtifact, ComplianceCode, generateComplianceCode (+2 more)

### Community 34 - "lucide-react"
Cohesion: 0.14
Nodes (16): 4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Dynamic Controls, Voice Command Routing, lucide-react, react-dom, AudioWaveform(), CopilotContext, CopilotProvider(), useCopilot() (+8 more)

### Community 35 - "AppShell"
Cohesion: 0.12
Nodes (29): @tanstack/react-router, AppShell(), JurisdictionChip(), RouteError(), myRoleQuery, regulationQuery(), teamMembersQuery, Route (+21 more)

### Community 36 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 37 - "index.tsx"
Cohesion: 0.19
Nodes (13): CAPABILITIES, CoastalLogoMark(), describeArc(), FAQS, Landing(), polarToCartesian(), RADAR_NODES, RADAR_SCENARIOS (+5 more)

### Community 38 - "form.tsx"
Cohesion: 0.11
Nodes (20): @radix-ui/react-slot, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator() (+12 more)

### Community 39 - "__root.tsx"
Cohesion: 0.19
Nodes (7): Theme, ThemeContext, ThemeContextValue, ThemeProvider(), useTheme(), ThemeToggle(), RootComponent()

### Community 40 - "actions.tsx"
Cohesion: 0.31
Nodes (9): complianceArtifactsQuery, SimulationRunRow, ActionsPage(), ArtifactConsoleCard(), CopyButton(), FILTERS, RUN_META, SEV_BADGE (+1 more)

### Community 41 - "docs.server.ts"
Cohesion: 0.23
Nodes (9): DOCS_HTTP_ENDPOINTS, DocsLiveSnapshot, getPublicDocs, buildDocsOpenApiSpec(), buildLastSevenUtcDays(), getPublicDocsSnapshot(), Route, Route (+1 more)

### Community 42 - "navigation-menu.tsx"
Cohesion: 0.12
Nodes (18): class-variance-authority@^0.7.1, class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, NavigationMenu, NavigationMenuContent (+10 more)

### Community 43 - "backtest.tsx"
Cohesion: 0.29
Nodes (6): BacktestCard(), formatFine(), BacktestCaseRow, backtestCasesQuery, BacktestPage(), Route

### Community 44 - "notifications.context.tsx"
Cohesion: 0.31
Nodes (11): 3. Architecture & File Structure, DEFAULT_WEBHOOK_CONFIG, INITIAL_NOTIFICATIONS, NotificationContext, NotificationContextValue, NotificationProvider(), LegalNotification, NotificationSeverity (+3 more)

### Community 45 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, build:dev, dev, eval, eval:live, format, lint (+3 more)

### Community 46 - "chart.tsx"
Cohesion: 0.27
Nodes (10): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartStyle(), ChartTooltipContent, getPayloadConfigFromPayload() (+2 more)

### Community 47 - "transaction"
Cohesion: 0.30
Nodes (9): chatCompletion(), queryOne(), transaction(), ExtractedClause, runContractExtraction(), handleSubscriptionCanceled(), handleSubscriptionCreatedOrUpdated(), productToPlan() (+1 more)

### Community 48 - "reset-password.tsx"
Cohesion: 0.60
Nodes (4): updatePasswordFn, ResetPassword(), onSubmit(), Route

### Community 49 - "drawer.tsx"
Cohesion: 0.29
Nodes (6): DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader(), DrawerOverlay, DrawerTitle

### Community 50 - "Sidebar.tsx"
Cohesion: 0.20
Nodes (12): ACTION_PLANS_ITEM, CoastalRailMark(), CollapsibleNavSection(), DASHBOARD_ITEM, isItemActive(), MobileSidebarDrawer(), NAV_GROUPS, NavGroup (+4 more)

### Community 51 - "vite.config.ts"
Cohesion: 0.20
Nodes (9): @tailwindcss/vite@^4.2.1, nitro@3.0.260603-beta, vite@^8.0.16, @vitejs/plugin-react@^5.2.0, nitro, @tailwindcss/vite, vite, @vitejs/plugin-react (+1 more)

### Community 52 - "DESIGN.md: AI home rental and roommate matching"
Cohesion: 0.13
Nodes (14): 10. Accessibility, 11. Extending to other sections, 12. Do and don't, 13. Build prompt, 1. Design intent, 2. Color tokens, 3. Typography, 4. Spacing, shape, depth (+6 more)

### Community 53 - "jobs.tsx"
Cohesion: 0.15
Nodes (19): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, cancelJobFn (+11 more)

### Community 54 - "📑 Chronological Feature Breakdown"
Cohesion: 0.11
Nodes (19): 1. ⚡ Simulate Live Statutory Shock (Interactive Scenario Injector), 2. 📝 Autonomous Redline Diff & Contract Addendum Generator, 3. 📊 Board-Ready Executive Compliance Dossier (Client-Side Cryptographic PDF), 📑 Chronological Feature Breakdown, ClauseGraph — Complete Master Feature Changelog & Architecture Inventory, 🧭 Executive Summary of Built Capabilities, 🏛️ Phase 1: Enterprise Onboarding & Statutory Deduction Engine, ⚡ Phase 2: Groq LPU Legal Copilot & Multi-Modal Inspect Lens (🎯) (+11 more)

### Community 55 - "router.tsx"
Cohesion: 0.40
Nodes (4): getRouter(), Register, routeTree, startInstance

### Community 56 - "jspdf"
Cohesion: 0.67
Nodes (3): jspdf@^4.2.1, jspdf, exportPdf()

### Community 64 - "2. Detailed Technical Breakdown of Each AI Feature"
Cohesion: 0.15
Nodes (12): 1. Autonomous Contract Segmentation & Regulatory Linking, 1. Overview of AI Features, 2. Detailed Technical Breakdown of Each AI Feature, 2. Zero-Hallucination Verbatim Verification Pipeline, 3. AI Gateway & Resilient Fallback Architecture (`src/lib/ai.server.ts`), 3. Regulatory Blast Radius & Financial Exposure Simulator, 4. Recursive Upstream Supply Chain Cascade Engine, 5. Predictive Regulatory Radar & Adversarial What-If Formulator (+4 more)

### Community 68 - "2. Detailed Module Breakdown"
Cohesion: 0.15
Nodes (12): 1. Enterprise Onboarding & Workspace Initialization, 1. Executive Summary, 2. Compliance Scope Settings, 2. Detailed Module Breakdown, 3. Contract Portfolio & PDF Ingestion, 3. Potential Future Enhancements, 4. What-If & Adversarial Simulation Engine, 5. Human-in-the-Loop Review Queue (+4 more)

### Community 70 - "3. Phase 2: How Decisions Are Formulated (The Autonomous Decision Engine)"
Cohesion: 0.17
Nodes (11): 1. Directed Knowledge Graph Traversal, 1. End-to-End System Architecture, 2. Citation Verification & Repeal Detection, 3. Contagion Simulation & Blast Radius Calculation, 3. Phase 2: How Decisions Are Formulated (The Autonomous Decision Engine), 4. End-to-End Operational Lifecycle: Statutory Amendment Scenario, 4. Prescriptive Remediation Drafting (AI Auto-Remediation), 5. Enterprise Comparative Advantage (Pitching Matrix) (+3 more)

### Community 72 - "2. Architecture & Core Components"
Cohesion: 0.18
Nodes (11): 1. Overview, 2. Architecture & Core Components, 3. Database Schema & Automated Trigger Logic, 4. Code File Architecture Map, ClauseGraph: Enterprise Onboarding & Statutory Scope Engine, Component 1: 3-Step Enterprise Onboarding Wizard (`src/components/clausegraph/OnboardingModal.tsx`), Component 2: Dynamic Statutory Scope Deduction Engine (`src/lib/compliance-profile.functions.ts`), Component 3: Clean Activation Dashboard (`src/routes/_authenticated/dashboard.tsx`) (+3 more)

### Community 73 - "Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine"
Cohesion: 0.14
Nodes (14): 1. ⚡ Live Statutory Shock Simulator (Interactive Scenario Injector), 2. 📝 Autonomous Redline Diff & Contract Addendum Generator, 3. 📊 Board-Ready Executive Dossier & Cryptographic PDF Report, 4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Command Engine, Architecture (`src/lib/pdf-dossier.ts`), Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine, Key Capabilities, Preset Scenarios (+6 more)

### Community 75 - "📚 Documentation Index"
Cohesion: 0.20
Nodes (10): 1. [Autonomous Statutory Update & Decision Engine](./AUTONOMOUS_STATUTORY_UPDATE_AND_DECISION_ENGINE.md), 2. [Natural Neural Voice System & Voice Copilot Architecture](./NATURAL_VOICE_SYSTEM_ARCHITECTURE.md), 3. [Groq LPU Copilot & Multi-Modal Inspect Lens (🎯)](./GROQ_COPILOT_AND_INSPECT_LENS.md), 4. [Enterprise Notification & Alert System](./ENTERPRISE_NOTIFICATION_AND_ALERT_SYSTEM.md), 5. [Enterprise Onboarding & Statutory Deduction Engine](./ENTERPRISE_ONBOARDING_AND_STATUTORY_ENGINE.md), 6. [AI Features & Core Architecture](./AI_FEATURES_AND_ARCHITECTURE.md), 7. [Manual Input System Audit](./MANUAL_INPUT_SYSTEM_AUDIT.md), 8. [Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine](./ENTERPRISE_SHOCK_REDLINE_AND_DOSSIER.md) (+2 more)

### Community 79 - "ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯"
Cohesion: 0.25
Nodes (8): 1. Executive Summary & AI Competition Positioning, 2. Core Architectural Pillars, 3. Token & Cost Optimization (Graph-RAG), 4. Agentic Chain-of-Thought (CoT) Verification, 5. Live Architecture & Files Implemented, ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯, Mode A: Global Copilot Assistant ⚡, Mode B: Context Inspect Lens (🎯) — Point & Ask

### Community 80 - "doc/README.md"
Cohesion: 0.27
Nodes (4): 1. Key Capabilities of the Notification Center, 2. Notification Typology & Severity Hierarchy, 4. Live Video & Demonstrations, ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center

### Community 82 - "🚀 Local Runbook & Environment Setup"
Cohesion: 0.29
Nodes (7): ClauseGraph Enterprise Architecture & Technical Documentation, Environment Variables (`.env.local`), 🚀 Local Runbook & Environment Setup, 🗺️ Master Architecture Topology, Prerequisites, Production Build Verification, Running the System

## Knowledge Gaps
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `queries.ts`, `citation-verifier.ts`, `cn`, `sidebar.tsx`, `auth-client.ts`, `OnboardingModal.tsx`, `@tanstack/react-start`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `contracts.index.tsx`, `simulate.tsx`, `package.json`, `paddle.server.ts`, `predictive.tsx`, `button.tsx`, `voice.context.tsx`, `simulate.tsx`, `docs.tsx`, `@tanstack/react-start`, `lucide-react`, `AppShell`, `menubar.tsx`, `index.tsx`, `form.tsx`, `__root.tsx`, `actions.tsx`, `navigation-menu.tsx`, `backtest.tsx`, `notifications.context.tsx`, `chart.tsx`, `reset-password.tsx`, `drawer.tsx`, `Sidebar.tsx`, `jobs.tsx`?**
  _High betweenness centrality (0.219) - this node is a cross-community bridge._
- **Should `ClauseGraph — Architecture Reference` be split into smaller, more focused modules?**
  _Cohesion score 0.04081632653061224 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `queries.ts`, `citation-verifier.ts`, `cn`, `sidebar.tsx`, `auth-client.ts`, `OnboardingModal.tsx`, `@tanstack/react-start`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `contracts.index.tsx`, `simulate.tsx`, `package.json`, `react`, `predictive.tsx`, `button.tsx`, `docs.tsx`, `@tanstack/react-start`, `AppShell`, `menubar.tsx`, `index.tsx`, `form.tsx`, `__root.tsx`, `actions.tsx`, `navigation-menu.tsx`, `backtest.tsx`, `reset-password.tsx`, `Sidebar.tsx`, `jobs.tsx`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Should `queries.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07822410147991543 - nodes in this community are weakly interconnected._
- **Why does `@tanstack/react-start` connect `@tanstack/react-start` to `citation-verifier.ts`, `OnboardingModal.tsx`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `simulate.tsx`, `package.json`, `predictive.tsx`, `simulate.tsx`, `docs.tsx`, `server.ts`, `copilot.server.ts`, `db.server.ts`, `auth.server.ts`, `@tanstack/react-start`, `lucide-react`, `AppShell`, `docs.server.ts`, `vite.config.ts`, `jobs.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `ClauseGraph ⚖️⚡` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Should `citation-verifier.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05542283803153368 - nodes in this community are weakly interconnected._