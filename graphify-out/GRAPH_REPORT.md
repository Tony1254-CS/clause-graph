# Graph Report - clause-graph  (2026-12-25)

## Corpus Check
- 266 files · ~207,151 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 34 file(s) not represented in the graph (top: .csv 21, (none) 6, .toml 2)

## Summary
- 1651 nodes · 3790 edges · 99 communities (70 shown, 29 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `810533b1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ClauseGraph — Architecture Reference
- queries.ts
- ClauseGraph ⚖️⚡
- citation-verifier.ts
- cn
- sidebar.tsx
- index.tsx
- OnboardingModal.tsx
- routeTree.gen.ts
- @tanstack/react-query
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
- settings.billing.tsx
- predictive.$regulationId.tsx
- carousel.tsx
- voice.context.tsx
- supply-chain.functions.ts
- docs.tsx
- server.ts
- ActionPlanPanel.tsx
- legal-update-backup.test.ts
- db.server.ts
- components.json
- compilerOptions
- auth.server.ts
- ComplianceCodePanel.tsx
- copilot.server.ts
- AppShell
- dashboard.tsx
- handlePlanLimitError
- form.tsx
- __root.tsx
- actions.tsx
- docs.server.ts
- class-variance-authority
- FileRoutesByPath
- lucide-react
- scripts
- chart.tsx
- @tanstack/react-start
- predict.functions.ts
- drawer.tsx
- Sidebar.tsx
- vite.config.ts
- DESIGN.md: AI home rental and roommate matching
- jobs.tsx
- 📑 Chronological Feature Breakdown
- command.tsx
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
- breadcrumb.tsx
- 2. Detailed Module Breakdown
- pricing.tsx
- 3. Phase 2: How Decisions Are Formulated (The Autonomous Decision Engine)
- @radix-ui/react-context-menu
- 2. Architecture & Core Components
- Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine
- pg
- 📚 Documentation Index
- @radix-ui/react-dialog
- navigation-menu.tsx
- @radix-ui/react-progress
- ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯
- doc/README.md
- react-resizable-panels
- input-otp.tsx
- ClauseGraph — Complete Master Feature Changelog & Architecture Inventory
- @radix-ui/react-select
- @radix-ui/react-slider
- @radix-ui/react-toggle-group
- Routes
- AGENTS.md
- vite-tsconfig-paths@^6.0.2
- cmdk
- input-otp
- @radix-ui/react-avatar
- @radix-ui/react-checkbox
- @radix-ui/react-hover-card
- @radix-ui/react-dropdown-menu
- @radix-ui/react-tooltip
- @tanstack/router-plugin@^1.170.1
- recharts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 92 edges
3. `lucide-react` - 67 edges
4. `AppShell()` - 55 edges
5. `@tanstack/react-router` - 50 edges
6. `@tanstack/react-start` - 41 edges
7. `FileRoutesByPath` - 37 edges
8. `@tanstack/react-query` - 28 edges
9. `query()` - 27 edges
10. `requireAuth` - 22 edges

## Surprising Connections (you probably didn't know these)
- `5.4 Quota + Trial Downgrade` --references--> `PlanLimitDialog()`  [INFERRED]
  ARCHITECTURE.md → src/components/PlanLimitDialog.tsx
- `The two switches` --references--> `PlanLimitDialog()`  [INFERRED]
  ARCHITECTURE.md → src/components/PlanLimitDialog.tsx
- `4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Dynamic Controls` --references--> `GlobalCopilot()`  [INFERRED]
  doc/ALL_IMPLEMENTED_FEATURES_CHRONOLOGY.md → src/components/clausegraph/GlobalCopilot.tsx
- `Voice Command Routing` --references--> `GlobalCopilot()`  [INFERRED]
  doc/ENTERPRISE_SHOCK_REDLINE_AND_DOSSIER.md → src/components/clausegraph/GlobalCopilot.tsx
- `2. Direct Portfolio Blast-Radius Simulator (`/simulate?tab=portfolio`)` --references--> `simulateImpact`  [EXTRACTED]
  README.md → src/lib/simulate.functions.ts

## Import Cycles
- None detected.

## Communities (99 total, 29 thin omitted)

### Community 0 - "ClauseGraph — Architecture Reference"
Cohesion: 0.04
Nodes (47): 10. Design System — Obsidian & Mint, 11. Routing Map, 12. Environment & Secrets, 13. Build, Dev, Deploy, 14. Known Constraints, 15. Portability, 1. Overview, 2. Tech Stack (+39 more)

### Community 1 - "queries.ts"
Cohesion: 0.14
Nodes (19): ClauseRow, ComplianceArtifactRow, ContractRow, contractsQuery, FederalRegisterResult, humanizeSlug(), mapContract(), mapObligations() (+11 more)

### Community 2 - "ClauseGraph ⚖️⚡"
Cohesion: 0.07
Nodes (28): 10. Enterprise Notification Center, Global Toast & Slack Webhook Dispatch, 11. Historical Backtesting Validation Engine (`/backtest`), 12. Autonomous Statutory Onboarding Wizard, 1. Central Mission Control & Portfolio Medallion (`/dashboard`), 2. Direct Portfolio Blast-Radius Simulator (`/simulate?tab=portfolio`), 3. Cross-Enterprise Multi-Tier Supply Chain Cascade (`/simulate?tab=supply-chain`), 4. Simulate Live Statutory Shock Engine, 5. Multi-Modal Inspect Lens (🎯) & Sub-200ms Groq LPU Copilot (+20 more)

### Community 3 - "citation-verifier.ts"
Cohesion: 0.09
Nodes (40): CitationFindingCard(), CitationVerificationBadge(), StaleCitationVerificationPanel(), STATUS_CONFIG, AUTHORITATIVE_LEGAL_CORPUS, CITATION_PATTERNS, extractCitations(), normalizeActName() (+32 more)

### Community 4 - "cn"
Cohesion: 0.06
Nodes (46): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, ContextMenuCheckboxItem, ContextMenuContent (+38 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (40): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+32 more)

### Community 6 - "index.tsx"
Cohesion: 0.10
Nodes (30): clearSession(), getCurrentUser(), getToken(), saveSession(), signInDemo(), signInWithPassword(), signUpWithPassword(), getCurrentUserFn (+22 more)

### Community 7 - "OnboardingModal.tsx"
Cohesion: 0.09
Nodes (36): sonner, LiveShockSimulatorModal(), LiveShockSimulatorModalProps, PRESET_SHOCK_SCENARIOS, ShockScenario, COUNTRIES, FRAMEWORK_DESCRIPTIONS, INDUSTRIES (+28 more)

### Community 8 - "routeTree.gen.ts"
Cohesion: 0.04
Nodes (53): getRouter(), Route, ApiDocsOpenapiRoute, ApiDocsRoute, ApiDocsStreamRoute, ApiPublicHealthRoute, ApiPublicPaymentsWebhookRoute, ApiPublicVerifyCitationsRoute (+45 more)

### Community 9 - "@tanstack/react-query"
Cohesion: 0.18
Nodes (11): @tanstack/react-query, JurisdictionChip(), federalRegisterQuery, regulationQuery(), FeedError(), FeedPage(), Route, shortenText() (+3 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, bcryptjs@^2.4.3, class-variance-authority@^0.7.1, clsx@^2.1.1, @hookform/resolvers@^5.2.2, jose@^5.9.6, lucide-react@^0.575.0, @radix-ui/react-alert-dialog@^1.1.15 (+28 more)

### Community 11 - "document-update.server.ts"
Cohesion: 0.14
Nodes (26): approveCandidateVersionFn, getBackupsListFn, getCandidateVersionsFn, getLegalSourcesFn, rejectCandidateVersionFn, runRestoreTestFn, triggerBackupRunFn, triggerSourceCheckFn (+18 more)

### Community 12 - "devDependencies"
Cohesion: 0.07
Nodes (31): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+23 more)

### Community 13 - "review-queue.tsx"
Cohesion: 0.14
Nodes (27): assignReviewTaskFn, createManualReviewTaskFn, getReviewStatsFn, getReviewTaskFn, listReviewTasksFn, submitReviewDecisionFn, ALLOWED_TRANSITIONS, assignReviewTask() (+19 more)

### Community 14 - "jobs.server.ts"
Cohesion: 0.16
Nodes (24): getPool(), query(), acquireNextJobs(), cancelJob(), completeJob(), enqueueJob(), failJob(), getJobById() (+16 more)

### Community 15 - "postgres"
Cohesion: 0.07
Nodes (29): context, dockerfile, postgres, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries (+21 more)

### Community 16 - "contracts.index.tsx"
Cohesion: 0.21
Nodes (12): ContractCard(), formatContractTitle(), StatusBadge(), Props, UploadContract(), formatUSD(), profileQuery, Contract (+4 more)

### Community 17 - "simulate.tsx"
Cohesion: 0.13
Nodes (18): BacktestCard(), formatFine(), SEV_LABEL, BacktestCaseRow, backtestCasesQuery, SEVERITIES, ImpactEntry, RunType (+10 more)

### Community 18 - "package.json"
Cohesion: 0.07
Nodes (26): @paddle/paddle-node-sdk@^3.8.0, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-navigation-menu@^1.2.14, @radix-ui/react-popover@^1.1.15, @radix-ui/react-radio-group@^1.3.8, @radix-ui/react-scroll-area@^1.2.10, @radix-ui/react-separator@^1.1.8, @radix-ui/react-switch@^1.2.6 (+18 more)

### Community 19 - "react"
Cohesion: 0.08
Nodes (20): react, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, Checkbox (+12 more)

### Community 20 - "settings.billing.tsx"
Cohesion: 0.06
Nodes (55): 8. Billing & Entitlements — currently PARKED, Kept for later (dormant, still correct), Plan matrix (applies only once billing is enabled), The two switches, Banner(), BillingStatusBanner(), DeletionBanner(), fmtDate() (+47 more)

### Community 21 - "predictive.$regulationId.tsx"
Cohesion: 0.18
Nodes (15): ForecastEntry, predictAmendmentRisk, BAND_STYLE, forecastsQuery(), predictAmendmentRiskFetcher(), PredictiveError(), PredictiveLayout(), PredictiveNotFound() (+7 more)

### Community 22 - "carousel.tsx"
Cohesion: 0.08
Nodes (34): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle (+26 more)

### Community 23 - "voice.context.tsx"
Cohesion: 0.09
Nodes (30): 1. Zero-Cost Natural Voice Hierarchy, 2. Voice Sanitization & Audio Chunking Engine, 3. Executive Morning Compliance Briefing (Podcast Card), 4. Notification Bell Voice Narration, 5. Voice Copilot (STT Dictation & Read Aloud), 6. Holographic Obsidian-Mint Waveform Visualizer, 7. Headless & Restricted Audio Fallback Engine, 8. Supported Neural Personas & Localization (+22 more)

### Community 24 - "supply-chain.functions.ts"
Cohesion: 0.18
Nodes (11): Props, SEV_COLOR, SupplyChainGraph(), CascadeHit, CascadeResult, ChainEdge, ChainNode, getSupplyChain (+3 more)

### Community 25 - "docs.tsx"
Cohesion: 0.12
Nodes (25): DocsFlowDiagram(), DocsLiveMetricsBlock(), buildDocsMarkdown(), DOCS_CHANGELOG, DOCS_EXTERNAL_APIS, DOCS_FEATURE_MATRIX, DOCS_SECTIONS, DOCS_SERVER_FUNCTIONS (+17 more)

### Community 26 - "server.ts"
Cohesion: 0.15
Nodes (14): attachAuth, consumeLastCapturedError(), describeError(), describeStatus(), originalConsoleError, safeStringify(), renderErrorPage(), fetch() (+6 more)

### Community 27 - "ActionPlanPanel.tsx"
Cohesion: 0.16
Nodes (15): onCopy(), planToMarkdown(), PRIORITY_DOT, Props, fallbackActionPlan, generateActionPlan, coerceActionPlan(), PRIORITIES (+7 more)

### Community 28 - "legal-update-backup.test.ts"
Cohesion: 0.11
Nodes (18): 1. Authoritative Source Connectors & Background Worker, 2. Cryptographic Hashing & Idempotency Safeguards, 2. Phase 1: How Autonomous Statutory Ingestion Operates (The Ingestion Pipeline), 3. Fault-Tolerant Connectors & Safe Failure Handling, 4. Deontic NLP Extraction & Version Diff Engine, 5. Auditable Candidate Queue & ACID Ontology Promotion, approveDocumentVersion(), computeDocumentHash() (+10 more)

### Community 29 - "db.server.ts"
Cohesion: 0.18
Nodes (14): cancelWorkspaceDeletion, getBacktestCasesFn, getComplianceArtifactsFn, getContractByIdFn, getContractsFn, getMyRoleFn, getProfileFn, getRegulationByIdFn (+6 more)

### Community 30 - "components.json"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 31 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+10 more)

### Community 32 - "auth.server.ts"
Cohesion: 0.20
Nodes (18): demoLoginFn, signInWithPasswordFn, signUpWithPasswordFn, updatePasswordFn, AuthUser, ensureAndLoginDemoJudge(), getUserDetails(), hashPassword() (+10 more)

### Community 33 - "ComplianceCodePanel.tsx"
Cohesion: 0.17
Nodes (10): CodeBlock(), ComplianceCodePanel(), EXT, Props, useTyping(), CodeArtifact, ComplianceCode, generateComplianceCode (+2 more)

### Community 34 - "copilot.server.ts"
Cohesion: 0.08
Nodes (35): 3. Architecture & File Structure, react-dom, CopilotContext, CopilotContextType, useCopilot(), GlobalCopilot(), InspectLensOverlay(), NotificationBell() (+27 more)

### Community 35 - "AppShell"
Cohesion: 0.17
Nodes (14): @tanstack/react-router, AppShell(), CopilotProvider(), complianceProfileQuery, myRoleQuery, Route, AccountPage(), Field() (+6 more)

### Community 36 - "dashboard.tsx"
Cohesion: 0.20
Nodes (11): AudioWaveform(), ExecutiveBriefingCard(), ExecutiveBriefingProps, GraphMedallion(), Node, Props, SEV_COLOR, useReducedMotion() (+3 more)

### Community 37 - "handlePlanLimitError"
Cohesion: 0.24
Nodes (8): ActionPlanPanel(), handlePlanLimitError(), ForecastDetail(), onSimulate(), SimulatePage(), handleSimulatePortfolio(), handleSimulateSupplyChain(), onSubmit()

### Community 38 - "form.tsx"
Cohesion: 0.20
Nodes (12): FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext, FormItemContextValue, FormLabel (+4 more)

### Community 39 - "__root.tsx"
Cohesion: 0.19
Nodes (7): Theme, ThemeContext, ThemeContextValue, ThemeProvider(), useTheme(), ThemeToggle(), RootComponent()

### Community 40 - "actions.tsx"
Cohesion: 0.31
Nodes (9): complianceArtifactsQuery, SimulationRunRow, ActionsPage(), ArtifactConsoleCard(), CopyButton(), FILTERS, RUN_META, SEV_BADGE (+1 more)

### Community 41 - "docs.server.ts"
Cohesion: 0.23
Nodes (9): DOCS_HTTP_ENDPOINTS, DocsLiveSnapshot, getPublicDocs, buildDocsOpenApiSpec(), buildLastSevenUtcDays(), getPublicDocsSnapshot(), Route, Route (+1 more)

### Community 42 - "class-variance-authority"
Cohesion: 0.18
Nodes (11): class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, BadgeProps, ToggleGroup, ToggleGroupContext (+3 more)

### Community 43 - "FileRoutesByPath"
Cohesion: 0.18
Nodes (14): RouteError(), Route, Route, Route, Route, Route, Route, Route (+6 more)

### Community 44 - "lucide-react"
Cohesion: 0.29
Nodes (6): lucide-react, ClauseRow(), RegulationPill(), contractQuery(), ContractDetail(), Route

### Community 45 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, build:dev, dev, eval, eval:live, format, lint (+3 more)

### Community 46 - "chart.tsx"
Cohesion: 0.27
Nodes (10): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartStyle(), ChartTooltipContent, getPayloadConfigFromPayload() (+2 more)

### Community 47 - "@tanstack/react-start"
Cohesion: 0.15
Nodes (15): @tanstack/react-start, chatCompletion(), ChatCompletionOptions, ChatMessage, AuthContext, requireAuth, BacktestRow, simulateBacktest (+7 more)

### Community 48 - "predict.functions.ts"
Cohesion: 0.25
Nodes (4): Amendment, generateHypotheticalAmendment, HypotheticalAmendment, ProbabilityBand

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
Cohesion: 0.13
Nodes (20): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, cancelJobFn (+12 more)

### Community 54 - "📑 Chronological Feature Breakdown"
Cohesion: 0.12
Nodes (16): 1. ⚡ Simulate Live Statutory Shock (Interactive Scenario Injector), 2. 📝 Autonomous Redline Diff & Contract Addendum Generator, 3. 📊 Board-Ready Executive Compliance Dossier (Client-Side Cryptographic PDF), 4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Dynamic Controls, 📑 Chronological Feature Breakdown, 🏛️ Phase 1: Enterprise Onboarding & Statutory Deduction Engine, ⚡ Phase 2: Groq LPU Legal Copilot & Multi-Modal Inspect Lens (🎯), 🔔 Phase 3: Enterprise Notification Center, Global Toast System & Slack Webhooks (+8 more)

### Community 55 - "command.tsx"
Cohesion: 0.22
Nodes (9): Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator (+1 more)

### Community 56 - "jspdf"
Cohesion: 0.67
Nodes (3): jspdf@^4.2.1, jspdf, exportPdf()

### Community 64 - "2. Detailed Technical Breakdown of Each AI Feature"
Cohesion: 0.15
Nodes (12): 1. Autonomous Contract Segmentation & Regulatory Linking, 1. Overview of AI Features, 2. Detailed Technical Breakdown of Each AI Feature, 2. Zero-Hallucination Verbatim Verification Pipeline, 3. AI Gateway & Resilient Fallback Architecture (`src/lib/ai.server.ts`), 3. Regulatory Blast Radius & Financial Exposure Simulator, 4. Recursive Upstream Supply Chain Cascade Engine, 5. Predictive Regulatory Radar & Adversarial What-If Formulator (+4 more)

### Community 67 - "breadcrumb.tsx"
Cohesion: 0.22
Nodes (8): @radix-ui/react-slot, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator()

### Community 68 - "2. Detailed Module Breakdown"
Cohesion: 0.15
Nodes (12): 1. Enterprise Onboarding & Workspace Initialization, 1. Executive Summary, 2. Compliance Scope Settings, 2. Detailed Module Breakdown, 3. Contract Portfolio & PDF Ingestion, 3. Potential Future Enhancements, 4. What-If & Adversarial Simulation Engine, 5. Human-in-the-Loop Review Queue (+4 more)

### Community 69 - "pricing.tsx"
Cohesion: 0.25
Nodes (8): COMPARISON_ROWS, FAQS, formatPrice(), PRICING_PLANS, PricingPage(), PricingPlan, Region, Route

### Community 70 - "3. Phase 2: How Decisions Are Formulated (The Autonomous Decision Engine)"
Cohesion: 0.17
Nodes (11): 1. Directed Knowledge Graph Traversal, 1. End-to-End System Architecture, 2. Citation Verification & Repeal Detection, 3. Contagion Simulation & Blast Radius Calculation, 3. Phase 2: How Decisions Are Formulated (The Autonomous Decision Engine), 4. End-to-End Operational Lifecycle: Statutory Amendment Scenario, 4. Prescriptive Remediation Drafting (AI Auto-Remediation), 5. Enterprise Comparative Advantage (Pitching Matrix) (+3 more)

### Community 72 - "2. Architecture & Core Components"
Cohesion: 0.18
Nodes (11): 1. Overview, 2. Architecture & Core Components, 3. Database Schema & Automated Trigger Logic, 4. Code File Architecture Map, ClauseGraph: Enterprise Onboarding & Statutory Scope Engine, Component 1: 3-Step Enterprise Onboarding Wizard (`src/components/clausegraph/OnboardingModal.tsx`), Component 2: Dynamic Statutory Scope Deduction Engine (`src/lib/compliance-profile.functions.ts`), Component 3: Clean Activation Dashboard (`src/routes/_authenticated/dashboard.tsx`) (+3 more)

### Community 73 - "Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine"
Cohesion: 0.13
Nodes (15): 1. ⚡ Live Statutory Shock Simulator (Interactive Scenario Injector), 2. 📝 Autonomous Redline Diff & Contract Addendum Generator, 3. 📊 Board-Ready Executive Dossier & Cryptographic PDF Report, 4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Command Engine, Architecture (`src/lib/pdf-dossier.ts`), Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine, Key Capabilities, Preset Scenarios (+7 more)

### Community 75 - "📚 Documentation Index"
Cohesion: 0.12
Nodes (17): 1. [Autonomous Statutory Update & Decision Engine](./AUTONOMOUS_STATUTORY_UPDATE_AND_DECISION_ENGINE.md), 2. [Natural Neural Voice System & Voice Copilot Architecture](./NATURAL_VOICE_SYSTEM_ARCHITECTURE.md), 3. [Groq LPU Copilot & Multi-Modal Inspect Lens (🎯)](./GROQ_COPILOT_AND_INSPECT_LENS.md), 4. [Enterprise Notification & Alert System](./ENTERPRISE_NOTIFICATION_AND_ALERT_SYSTEM.md), 5. [Enterprise Onboarding & Statutory Deduction Engine](./ENTERPRISE_ONBOARDING_AND_STATUTORY_ENGINE.md), 6. [AI Features & Core Architecture](./AI_FEATURES_AND_ARCHITECTURE.md), 7. [Manual Input System Audit](./MANUAL_INPUT_SYSTEM_AUDIT.md), 8. [Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine](./ENTERPRISE_SHOCK_REDLINE_AND_DOSSIER.md) (+9 more)

### Community 77 - "navigation-menu.tsx"
Cohesion: 0.32
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 79 - "ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯"
Cohesion: 0.25
Nodes (8): 1. Executive Summary & AI Competition Positioning, 2. Core Architectural Pillars, 3. Token & Cost Optimization (Graph-RAG), 4. Agentic Chain-of-Thought (CoT) Verification, 5. Live Architecture & Files Implemented, ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯, Mode A: Global Copilot Assistant ⚡, Mode B: Context Inspect Lens (🎯) — Point & Ask

### Community 80 - "doc/README.md"
Cohesion: 0.27
Nodes (4): 1. Key Capabilities of the Notification Center, 2. Notification Typology & Severity Hierarchy, 4. Live Video & Demonstrations, ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center

### Community 82 - "input-otp.tsx"
Cohesion: 0.40
Nodes (4): InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot

### Community 83 - "ClauseGraph — Complete Master Feature Changelog & Architecture Inventory"
Cohesion: 0.50
Nodes (4): ClauseGraph — Complete Master Feature Changelog & Architecture Inventory, 🧭 Executive Summary of Built Capabilities, 📊 Summary Feature Inventory Matrix, 🛠️ Verification & Build Status

## Knowledge Gaps
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `citation-verifier.ts`, `cn`, `sidebar.tsx`, `index.tsx`, `OnboardingModal.tsx`, `@tanstack/react-query`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `contracts.index.tsx`, `simulate.tsx`, `package.json`, `settings.billing.tsx`, `predictive.$regulationId.tsx`, `carousel.tsx`, `voice.context.tsx`, `supply-chain.functions.ts`, `docs.tsx`, `ActionPlanPanel.tsx`, `auth.server.ts`, `ComplianceCodePanel.tsx`, `copilot.server.ts`, `AppShell`, `dashboard.tsx`, `form.tsx`, `__root.tsx`, `actions.tsx`, `class-variance-authority`, `lucide-react`, `chart.tsx`, `drawer.tsx`, `Sidebar.tsx`, `jobs.tsx`, `command.tsx`, `breadcrumb.tsx`, `pricing.tsx`, `navigation-menu.tsx`, `input-otp.tsx`?**
  _High betweenness centrality (0.215) - this node is a cross-community bridge._
- **Should `ClauseGraph — Architecture Reference` be split into smaller, more focused modules?**
  _Cohesion score 0.04081632653061224 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `citation-verifier.ts`, `cn`, `sidebar.tsx`, `index.tsx`, `OnboardingModal.tsx`, `@tanstack/react-query`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `contracts.index.tsx`, `simulate.tsx`, `package.json`, `react`, `settings.billing.tsx`, `predictive.$regulationId.tsx`, `carousel.tsx`, `docs.tsx`, `ActionPlanPanel.tsx`, `auth.server.ts`, `ComplianceCodePanel.tsx`, `copilot.server.ts`, `AppShell`, `dashboard.tsx`, `__root.tsx`, `actions.tsx`, `Sidebar.tsx`, `jobs.tsx`, `command.tsx`, `breadcrumb.tsx`, `pricing.tsx`, `navigation-menu.tsx`, `input-otp.tsx`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `queries.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1380952380952381 - nodes in this community are weakly interconnected._
- **Why does `@tanstack/react-start` connect `@tanstack/react-start` to `citation-verifier.ts`, `OnboardingModal.tsx`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `contracts.index.tsx`, `simulate.tsx`, `package.json`, `settings.billing.tsx`, `predictive.$regulationId.tsx`, `supply-chain.functions.ts`, `docs.tsx`, `server.ts`, `ActionPlanPanel.tsx`, `db.server.ts`, `auth.server.ts`, `ComplianceCodePanel.tsx`, `copilot.server.ts`, `AppShell`, `docs.server.ts`, `predict.functions.ts`, `vite.config.ts`, `jobs.tsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `ClauseGraph ⚖️⚡` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `citation-verifier.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09468147282291058 - nodes in this community are weakly interconnected._