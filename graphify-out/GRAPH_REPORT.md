# Graph Report - wt  (2026-12-25)

## Corpus Check
- 282 files · ~214,509 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .csv 21, (none) 7, .toml 2)

## Summary
- 1765 nodes · 4073 edges · 113 communities (83 shown, 30 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 66 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2cb90ec7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Leaving Lovable Cloud — Self-Hosting ClauseGraph
- queries.ts
- ClauseGraph ⚖️⚡
- citation-verifier.ts
- cn
- sidebar.tsx
- auth.server.ts
- OnboardingModal.tsx
- routeTree.gen.ts
- AppShell
- dependencies
- legal-sources.tsx
- devDependencies
- review-queue.tsx
- jobs.server.ts
- postgres
- contracts.index.tsx
- simulate.server.ts
- package.json
- react
- paddle.ts
- predictive.$regulationId.tsx
- button.tsx
- voice.context.tsx
- simulate.tsx
- docs.tsx
- server.ts
- ActionPlanPanel.tsx
- document-update.server.ts
- db.server.ts
- components.json
- compilerOptions
- transaction
- ComplianceCodePanel.tsx
- notifications.context.tsx
- settings.account.tsx
- AppShell.tsx
- copilot.server.ts
- form.tsx
- __root.tsx
- actions.tsx
- docs.server.ts
- class-variance-authority
- FileRoutesByPath
- lucide-react
- scripts
- chart.tsx
- ai.server.ts
- predict.functions.ts
- drawer.tsx
- Sidebar.tsx
- vite.config.ts
- DESIGN.md: AI home rental and roommate matching
- jobs.tsx
- 📑 Chronological Feature Breakdown
- settings.billing.tsx
- jspdf
- @radix-ui/react-aspect-ratio
- @radix-ui/react-collapsible
- health.ts
- privacy.tsx
- menubar.tsx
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
- carousel.tsx
- 📚 Documentation Index
- environment
- navigation-menu.tsx
- @radix-ui/react-progress
- ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯
- doc/README.md
- react-resizable-panels
- ClauseGraph — Architecture Reference
- worker
- 6. Database — Full Reference
- web
- 🚀 Local Runbook & Environment Setup
- Routes
- AGENTS.md
- PlanStatusBanner.tsx
- federal-register.ts
- input-otp
- 2. Tech Stack
- 5. Data-Flow Walk-throughs
- postgres
- healthcheck
- 8. Billing & Entitlements — currently PARKED
- @tanstack/router-plugin@^1.170.1
- recharts
- bcryptjs
- @hookform/resolvers@^5.2.2
- @paddle/paddle-node-sdk
- @radix-ui/react-accordion
- @radix-ui/react-alert-dialog
- @radix-ui/react-label
- @radix-ui/react-popover
- @radix-ui/react-radio-group
- @radix-ui/react-switch
- @radix-ui/react-toggle
- react-hook-form
- tailwind-merge
- tw-animate-css@^1.3.4
- zod

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 93 edges
3. `lucide-react` - 66 edges
4. `AppShell()` - 55 edges
5. `@tanstack/react-router` - 51 edges
6. `@tanstack/react-start` - 45 edges
7. `FileRoutesByPath` - 38 edges
8. `@tanstack/react-query` - 30 edges
9. `query()` - 28 edges
10. `requireAuth` - 24 edges

## Surprising Connections (you probably didn't know these)
- `5.4 Quota + Trial Downgrade` --references--> `PlanLimitDialog()`  [INFERRED]
  ARCHITECTURE.md → src/components/PlanLimitDialog.tsx
- `The two switches` --references--> `PlanLimitDialog()`  [INFERRED]
  ARCHITECTURE.md → src/components/PlanLimitDialog.tsx
- `Kept for later (dormant, still correct)` --references--> `usePaddleCheckout()`  [INFERRED]
  ARCHITECTURE.md → src/hooks/usePaddleCheckout.ts
- `2. Direct Portfolio Blast-Radius Simulator (`/simulate?tab=portfolio`)` --references--> `simulateImpact`  [EXTRACTED]
  README.md → src/lib/simulate.functions.ts
- `B. Sentence Chunking (`chunkTextIntoSentences`)` --references--> `chunkTextIntoSentences()`  [INFERRED]
  doc/NATURAL_VOICE_SYSTEM_ARCHITECTURE.md → src/lib/voice.service.ts

## Import Cycles
- None detected.

## Communities (113 total, 30 thin omitted)

### Community 0 - "Leaving Lovable Cloud — Self-Hosting ClauseGraph"
Cohesion: 0.13
Nodes (13): 0. Before you start, 1. Create the new Supabase project, 2. Recreate the schema, 3. Move the reference data, 4. Auth configuration, 5. AI provider, 6. Paddle (only if you switch billing on), 7. Environment variables (+5 more)

### Community 1 - "queries.ts"
Cohesion: 0.08
Nodes (32): ExecutiveBriefingCard(), ExecutiveBriefingProps, GraphMedallion(), Node, Props, SEV_COLOR, useReducedMotion(), ClauseRow (+24 more)

### Community 2 - "ClauseGraph ⚖️⚡"
Cohesion: 0.07
Nodes (28): 10. Enterprise Notification Center, Global Toast & Slack Webhook Dispatch, 11. Historical Backtesting Validation Engine (`/backtest`), 12. Autonomous Statutory Onboarding Wizard, 1. Central Mission Control & Portfolio Medallion (`/dashboard`), 2. Direct Portfolio Blast-Radius Simulator (`/simulate?tab=portfolio`), 3. Cross-Enterprise Multi-Tier Supply Chain Cascade (`/simulate?tab=supply-chain`), 4. Simulate Live Statutory Shock Engine, 5. Multi-Modal Inspect Lens (🎯) & Sub-200ms Groq LPU Copilot (+20 more)

### Community 3 - "citation-verifier.ts"
Cohesion: 0.09
Nodes (43): client, migrations, root, CitationFindingCard(), CitationVerificationBadge(), StaleCitationVerificationPanel(), STATUS_CONFIG, AUTHORITATIVE_LEGAL_CORPUS (+35 more)

### Community 4 - "cn"
Cohesion: 0.06
Nodes (50): Avatar, AvatarFallback, AvatarImage, Card, CardContent, CardDescription, CardFooter, CardHeader (+42 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (40): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+32 more)

### Community 6 - "auth.server.ts"
Cohesion: 0.05
Nodes (60): clearSession(), getCurrentUser(), getToken(), saveSession(), signInDemo(), signInWithPassword(), signUpWithPassword(), demoLoginFn (+52 more)

### Community 7 - "OnboardingModal.tsx"
Cohesion: 0.09
Nodes (35): sonner, LiveShockSimulatorModal(), LiveShockSimulatorModalProps, PRESET_SHOCK_SCENARIOS, ShockScenario, COUNTRIES, FRAMEWORK_DESCRIPTIONS, INDUSTRIES (+27 more)

### Community 8 - "routeTree.gen.ts"
Cohesion: 0.04
Nodes (54): getRouter(), Route, Route, ApiDocsOpenapiRoute, ApiDocsRoute, ApiDocsStreamRoute, ApiPublicHealthRoute, ApiPublicPaymentsWebhookRoute (+46 more)

### Community 9 - "AppShell"
Cohesion: 0.23
Nodes (13): @tanstack/react-router, AppShell(), JurisdictionChip(), regulationQuery(), Route, FeedError(), FeedPage(), shortenText() (+5 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, cmdk@^1.1.1, jose@^5.9.6, lucide-react@^0.575.0, pg@^8.13.3, @radix-ui/react-checkbox@^1.3.3 (+28 more)

### Community 11 - "legal-sources.tsx"
Cohesion: 0.40
Nodes (10): approveCandidateVersionFn, getBackupsListFn, getCandidateVersionsFn, getLegalSourcesFn, rejectCandidateVersionFn, runRestoreTestFn, triggerBackupRunFn, triggerSourceCheckFn (+2 more)

### Community 12 - "devDependencies"
Cohesion: 0.07
Nodes (33): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+25 more)

### Community 13 - "review-queue.tsx"
Cohesion: 0.15
Nodes (27): assignReviewTaskFn, createManualReviewTaskFn, getReviewStatsFn, getReviewTaskFn, listReviewTasksFn, submitReviewDecisionFn, ALLOWED_TRANSITIONS, assignReviewTask() (+19 more)

### Community 14 - "jobs.server.ts"
Cohesion: 0.16
Nodes (22): acquireNextJobs(), completeJob(), enqueueJob(), getJobById(), getJobQueueMetrics(), listJobs(), RETRY_DELAYS_SEC, updateJobProgress() (+14 more)

### Community 15 - "postgres"
Cohesion: 0.20
Nodes (10): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, container_name, environment, image, ports, restart (+2 more)

### Community 16 - "contracts.index.tsx"
Cohesion: 0.15
Nodes (15): ContractCard(), formatContractTitle(), StatusBadge(), Props, UploadContract(), onFileChange(), formatUSD(), profileQuery (+7 more)

### Community 17 - "simulate.server.ts"
Cohesion: 0.12
Nodes (26): backtestCasesQuery, BacktestRow, BacktestTotals, getBacktestTotalsFn, simulateBacktest, scoreBacktest(), simulateImpact, batchBySize() (+18 more)

### Community 18 - "package.json"
Cohesion: 0.08
Nodes (24): @radix-ui/react-avatar@^1.1.11, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-menubar@^1.1.16, @radix-ui/react-navigation-menu@^1.2.14, @radix-ui/react-scroll-area@^1.2.10, @radix-ui/react-select@^2.2.6, @radix-ui/react-separator@^1.1.8, @radix-ui/react-slider@^1.3.6 (+16 more)

### Community 19 - "react"
Cohesion: 0.09
Nodes (18): react, AccordionContent, AccordionItem, AccordionTrigger, Checkbox, HoverCardContent, InputOTP, InputOTPGroup (+10 more)

### Community 20 - "paddle.ts"
Cohesion: 0.21
Nodes (14): PaymentTestModeBanner(), OpenOptions, usePaddleCheckout(), resolvePaddlePrice, clientToken, getPaddleEnvironment(), getPaddlePriceId(), initializePaddle() (+6 more)

### Community 21 - "predictive.$regulationId.tsx"
Cohesion: 0.11
Nodes (23): ActionPlanPanel(), handlePlanLimitError(), openPlanLimitDialog(), BAND_STYLE, forecastsQuery(), predictAmendmentRiskFetcher(), PredictiveError(), PredictiveLayout() (+15 more)

### Community 22 - "button.tsx"
Cohesion: 0.13
Nodes (21): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle (+13 more)

### Community 23 - "voice.context.tsx"
Cohesion: 0.09
Nodes (30): 1. Zero-Cost Natural Voice Hierarchy, 2. Voice Sanitization & Audio Chunking Engine, 3. Executive Morning Compliance Briefing (Podcast Card), 4. Notification Bell Voice Narration, 5. Voice Copilot (STT Dictation & Read Aloud), 6. Holographic Obsidian-Mint Waveform Visualizer, 7. Headless & Restricted Audio Fallback Engine, 8. Supported Neural Personas & Localization (+22 more)

### Community 24 - "simulate.tsx"
Cohesion: 0.14
Nodes (18): Props, SEV_COLOR, SupplyChainGraph(), CascadeHit, CascadeResult, ChainEdge, ChainNode, getSupplyChain (+10 more)

### Community 25 - "docs.tsx"
Cohesion: 0.12
Nodes (26): DocsFlowDiagram(), DocsLiveMetricsBlock(), buildDocsMarkdown(), DOCS_CHANGELOG, DOCS_EXTERNAL_APIS, DOCS_FEATURE_MATRIX, DOCS_SECTIONS, DOCS_SERVER_FUNCTIONS (+18 more)

### Community 26 - "server.ts"
Cohesion: 0.15
Nodes (14): attachAuth, consumeLastCapturedError(), describeError(), describeStatus(), originalConsoleError, safeStringify(), renderErrorPage(), fetch() (+6 more)

### Community 27 - "ActionPlanPanel.tsx"
Cohesion: 0.13
Nodes (15): onCopy(), planToMarkdown(), PRIORITY_DOT, Props, fallbackActionPlan, generateActionPlan, coerceActionPlan(), PRIORITIES (+7 more)

### Community 28 - "document-update.server.ts"
Cohesion: 0.08
Nodes (38): 1. Authoritative Source Connectors & Background Worker, 2. Cryptographic Hashing & Idempotency Safeguards, 2. Phase 1: How Autonomous Statutory Ingestion Operates (The Ingestion Pipeline), 3. Fault-Tolerant Connectors & Safe Failure Handling, 4. Deontic NLP Extraction & Version Diff Engine, 5. Auditable Candidate Queue & ACID Ontology Promotion, getPool(), query() (+30 more)

### Community 29 - "db.server.ts"
Cohesion: 0.18
Nodes (15): @tanstack/react-start, AuthContext, requireAuth, getBacktestCasesFn, getContractByIdFn, getContractsFn, getMyRoleFn, getProfileFn (+7 more)

### Community 30 - "components.json"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 31 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+10 more)

### Community 32 - "transaction"
Cohesion: 0.19
Nodes (14): queryOne(), transaction(), cancelJob(), extractionContractId(), failJob(), retryJob(), assertLegalDataAdmin(), acceptWorkspaceInvitation() (+6 more)

### Community 33 - "ComplianceCodePanel.tsx"
Cohesion: 0.17
Nodes (10): CodeBlock(), ComplianceCodePanel(), EXT, Props, useTyping(), CodeArtifact, ComplianceCode, generateComplianceCode (+2 more)

### Community 34 - "notifications.context.tsx"
Cohesion: 0.20
Nodes (17): 3. Architecture & File Structure, NotificationChannelsModal(), ToastCard(), ToastContainer(), getStoredUser(), DEFAULT_WEBHOOK_CONFIG, loadSeen(), NotificationContext (+9 more)

### Community 35 - "settings.account.tsx"
Cohesion: 0.15
Nodes (20): handleSignOut(), myRoleQuery, cancelWorkspaceDeletion, requestWorkspaceDeletion, signOut(), changeSubscriptionPlan, createBillingPortalSession, getOrgUsage (+12 more)

### Community 36 - "AppShell.tsx"
Cohesion: 0.13
Nodes (15): 4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Dynamic Controls, Voice Command Routing, react-dom, AudioWaveform(), CopilotContext, CopilotProvider(), useCopilot(), GlobalCopilot() (+7 more)

### Community 37 - "copilot.server.ts"
Cohesion: 0.20
Nodes (14): CopilotContextType, chatWithCopilotFn, CopilotQueryInput, CopilotChatMessage, CopilotInspectContext, CopilotResponse, executeCopilotQuery(), generateSuggestedActions() (+6 more)

### Community 38 - "form.tsx"
Cohesion: 0.20
Nodes (12): FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext, FormItemContextValue, FormLabel (+4 more)

### Community 39 - "__root.tsx"
Cohesion: 0.16
Nodes (9): Theme, ThemeContext, ThemeContextValue, ThemeProvider(), useTheme(), ThemeToggle(), RootComponent(), Route (+1 more)

### Community 40 - "actions.tsx"
Cohesion: 0.31
Nodes (9): SimulationRunRow, simulationRunsQuery, ActionsPage(), ArtifactConsoleCard(), CopyButton(), FILTERS, RUN_META, SEV_BADGE (+1 more)

### Community 41 - "docs.server.ts"
Cohesion: 0.29
Nodes (7): DOCS_HTTP_ENDPOINTS, buildDocsOpenApiSpec(), buildLastSevenUtcDays(), getPublicDocsSnapshot(), Route, Route, Route

### Community 42 - "class-variance-authority"
Cohesion: 0.22
Nodes (10): class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, ToggleGroup, ToggleGroupContext, ToggleGroupItem (+2 more)

### Community 43 - "FileRoutesByPath"
Cohesion: 0.17
Nodes (15): RouteError(), Route, Route, Route, Route, Route, Route, Route (+7 more)

### Community 44 - "lucide-react"
Cohesion: 0.16
Nodes (13): lucide-react, @tanstack/react-query, BACKTEST_TOTALS_KEY, BacktestCard(), formatFine(), SEV_LABEL, ClauseRow(), RegulationPill() (+5 more)

### Community 45 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, build:dev, db:migrate, dev, eval, eval:live, format (+5 more)

### Community 46 - "chart.tsx"
Cohesion: 0.27
Nodes (10): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartStyle(), ChartTooltipContent, getPayloadConfigFromPayload() (+2 more)

### Community 47 - "ai.server.ts"
Cohesion: 0.16
Nodes (17): chatCompletion(), ChatCompletionOptions, ChatMessage, Provider, resolveProvider(), retryDelayMs(), isHeadingOnly(), MAX_CLAUSES (+9 more)

### Community 48 - "predict.functions.ts"
Cohesion: 0.21
Nodes (6): Amendment, ForecastEntry, generateHypotheticalAmendment, HypotheticalAmendment, predictAmendmentRisk, ProbabilityBand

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
Cohesion: 0.16
Nodes (18): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, cancelJobFn (+10 more)

### Community 54 - "📑 Chronological Feature Breakdown"
Cohesion: 0.11
Nodes (19): 1. ⚡ Simulate Live Statutory Shock (Interactive Scenario Injector), 2. 📝 Autonomous Redline Diff & Contract Addendum Generator, 3. 📊 Board-Ready Executive Compliance Dossier (Client-Side Cryptographic PDF), 📑 Chronological Feature Breakdown, ClauseGraph — Complete Master Feature Changelog & Architecture Inventory, 🧭 Executive Summary of Built Capabilities, 🏛️ Phase 1: Enterprise Onboarding & Statutory Deduction Engine, ⚡ Phase 2: Groq LPU Legal Copilot & Multi-Modal Inspect Lens (🎯) (+11 more)

### Community 55 - "settings.billing.tsx"
Cohesion: 0.21
Nodes (13): PlanLimitDialog(), PlanLimitReason, PlanMini(), REASON_COPY, BILLING_ENABLED, formatLimit(), isPlanLimitError(), Plan (+5 more)

### Community 56 - "jspdf"
Cohesion: 0.67
Nodes (3): jspdf@^4.2.1, jspdf, exportPdf()

### Community 61 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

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
Cohesion: 0.14
Nodes (14): 1. ⚡ Live Statutory Shock Simulator (Interactive Scenario Injector), 2. 📝 Autonomous Redline Diff & Contract Addendum Generator, 3. 📊 Board-Ready Executive Dossier & Cryptographic PDF Report, 4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Command Engine, Architecture (`src/lib/pdf-dossier.ts`), Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine, Key Capabilities, Preset Scenarios (+6 more)

### Community 74 - "carousel.tsx"
Cohesion: 0.19
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 75 - "📚 Documentation Index"
Cohesion: 0.20
Nodes (10): 1. [Autonomous Statutory Update & Decision Engine](./AUTONOMOUS_STATUTORY_UPDATE_AND_DECISION_ENGINE.md), 2. [Natural Neural Voice System & Voice Copilot Architecture](./NATURAL_VOICE_SYSTEM_ARCHITECTURE.md), 3. [Groq LPU Copilot & Multi-Modal Inspect Lens (🎯)](./GROQ_COPILOT_AND_INSPECT_LENS.md), 4. [Enterprise Notification & Alert System](./ENTERPRISE_NOTIFICATION_AND_ALERT_SYSTEM.md), 5. [Enterprise Onboarding & Statutory Deduction Engine](./ENTERPRISE_ONBOARDING_AND_STATUTORY_ENGINE.md), 6. [AI Features & Core Architecture](./AI_FEATURES_AND_ARCHITECTURE.md), 7. [Manual Input System Audit](./MANUAL_INPUT_SYSTEM_AUDIT.md), 8. [Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine](./ENTERPRISE_SHOCK_REDLINE_AND_DOSSIER.md) (+2 more)

### Community 76 - "environment"
Cohesion: 0.28
Nodes (13): DATABASE_URL, GEMINI_API_KEY, GROQ_API_KEY, GROQ_MODEL, JWT_SECRET, LEGAL_DATA_ADMIN_ORG_ID, LEGAL_DATA_ADMIN_USER_IDS, NODE_ENV (+5 more)

### Community 77 - "navigation-menu.tsx"
Cohesion: 0.32
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 79 - "ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯"
Cohesion: 0.25
Nodes (8): 1. Executive Summary & AI Competition Positioning, 2. Core Architectural Pillars, 3. Token & Cost Optimization (Graph-RAG), 4. Agentic Chain-of-Thought (CoT) Verification, 5. Live Architecture & Files Implemented, ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯, Mode A: Global Copilot Assistant ⚡, Mode B: Context Inspect Lens (🎯) — Point & Ask

### Community 80 - "doc/README.md"
Cohesion: 0.27
Nodes (4): 1. Key Capabilities of the Notification Center, 2. Notification Typology & Severity Hierarchy, 4. Live Video & Demonstrations, ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center

### Community 82 - "ClauseGraph — Architecture Reference"
Cohesion: 0.17
Nodes (12): 10. Design System — Obsidian & Mint, 11. Routing Map, 12. Environment & Secrets, 13. Build, Dev, Deploy, 14. Known Constraints, 15. Portability, 1. Overview, 3. Folder Structure (+4 more)

### Community 83 - "worker"
Cohesion: 0.18
Nodes (10): services, worker, volumes, backup_data, postgres_data, command, container_name, image (+2 more)

### Community 84 - "6. Database — Full Reference"
Cohesion: 0.20
Nodes (10): 6.1 ER Diagram, 6.2 Table inventory, 6.3 Enum + shared trigger helper, 6.4 Tables — DDL, 6.5 GRANTs (mandatory — RLS alone is not enough), 6.6 RLS — every policy, verbatim, 6.7 Functions — full source, 6.8 Signup trigger (+2 more)

### Community 85 - "web"
Cohesion: 0.20
Nodes (10): context, dockerfile, web, build, command, container_name, image, ports (+2 more)

### Community 86 - "🚀 Local Runbook & Environment Setup"
Cohesion: 0.29
Nodes (7): ClauseGraph Enterprise Architecture & Technical Documentation, Environment Variables (`.env.local`), 🚀 Local Runbook & Environment Setup, 🗺️ Master Architecture Topology, Prerequisites, Production Build Verification, Running the System

### Community 89 - "PlanStatusBanner.tsx"
Cohesion: 0.57
Nodes (6): Banner(), BillingStatusBanner(), DeletionBanner(), fmtDate(), OrgStatus, PlanStatusBanner()

### Community 90 - "federal-register.ts"
Cohesion: 0.33
Nodes (6): FEDERAL_REGISTER_SOURCE_ID, FederalRegisterDocument, fetchFederalRegisterUpdates(), pickLatestMatch(), Watch, WATCHES

### Community 92 - "2. Tech Stack"
Cohesion: 0.33
Nodes (6): 2. Tech Stack, AI, Backend / Platform, Billing, External, Frontend

### Community 93 - "5. Data-Flow Walk-throughs"
Cohesion: 0.33
Nodes (6): 5.1 Contract Upload, 5.2 Simulate Impact, 5.3 Paddle Webhook, 5.4 Quota + Trial Downgrade, 5.5 Supply-Chain Trace, 5. Data-Flow Walk-throughs

### Community 94 - "postgres"
Cohesion: 0.33
Nodes (6): postgres, web, condition, condition, depends_on, depends_on

### Community 95 - "healthcheck"
Cohesion: 0.40
Nodes (5): interval, retries, test, timeout, healthcheck

### Community 96 - "8. Billing & Entitlements — currently PARKED"
Cohesion: 0.50
Nodes (4): 8. Billing & Entitlements — currently PARKED, Kept for later (dormant, still correct), Plan matrix (applies only once billing is enabled), The two switches

## Knowledge Gaps
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `queries.ts`, `citation-verifier.ts`, `cn`, `sidebar.tsx`, `auth.server.ts`, `OnboardingModal.tsx`, `AppShell`, `dependencies`, `legal-sources.tsx`, `review-queue.tsx`, `contracts.index.tsx`, `package.json`, `paddle.ts`, `predictive.$regulationId.tsx`, `button.tsx`, `voice.context.tsx`, `simulate.tsx`, `docs.tsx`, `ActionPlanPanel.tsx`, `ComplianceCodePanel.tsx`, `notifications.context.tsx`, `settings.account.tsx`, `AppShell.tsx`, `form.tsx`, `__root.tsx`, `actions.tsx`, `class-variance-authority`, `lucide-react`, `chart.tsx`, `drawer.tsx`, `Sidebar.tsx`, `jobs.tsx`, `settings.billing.tsx`, `menubar.tsx`, `breadcrumb.tsx`, `pricing.tsx`, `carousel.tsx`, `navigation-menu.tsx`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Should `Leaving Lovable Cloud — Self-Hosting ClauseGraph` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `queries.ts`, `citation-verifier.ts`, `cn`, `sidebar.tsx`, `auth.server.ts`, `OnboardingModal.tsx`, `AppShell`, `dependencies`, `legal-sources.tsx`, `review-queue.tsx`, `contracts.index.tsx`, `package.json`, `react`, `predictive.$regulationId.tsx`, `button.tsx`, `simulate.tsx`, `docs.tsx`, `ActionPlanPanel.tsx`, `ComplianceCodePanel.tsx`, `notifications.context.tsx`, `settings.account.tsx`, `AppShell.tsx`, `__root.tsx`, `actions.tsx`, `Sidebar.tsx`, `jobs.tsx`, `settings.billing.tsx`, `menubar.tsx`, `breadcrumb.tsx`, `pricing.tsx`, `carousel.tsx`, `navigation-menu.tsx`, `PlanStatusBanner.tsx`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `queries.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08076923076923077 - nodes in this community are weakly interconnected._
- **Why does `ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center` connect `doc/README.md` to `notifications.context.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `ClauseGraph ⚖️⚡` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `citation-verifier.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08778424114225278 - nodes in this community are weakly interconnected._