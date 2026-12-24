# Graph Report - clause-graph  (2026-12-25)

## Corpus Check
- 282 files · ~214,904 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .csv 21, (none) 6, .toml 2)

## Summary
- 1766 nodes · 4075 edges · 112 communities (83 shown, 29 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 66 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c18d446d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ClauseGraph — Architecture Reference
- queries.ts
- ClauseGraph ⚖️⚡
- citation-verifier.ts
- cn
- sidebar.tsx
- citation-verifier.ts
- OnboardingModal.tsx
- routeTree.gen.ts
- @tanstack/react-query
- dependencies
- document-update.server.ts
- devDependencies
- review-queue.tsx
- jobs.server.ts
- postgres
- simulate-types.ts
- simulate.server.ts
- package.json
- react
- settings.billing.tsx
- predictive.$regulationId.tsx
- carousel.tsx
- voice.context.tsx
- supply-chain.functions.ts
- docs.tsx
- @tanstack/react-start
- ActionPlanPanel.tsx
- legal-update-backup.test.ts
- settings.account.tsx
- components.json
- compilerOptions
- auth.server.ts
- dashboard.tsx
- notifications.context.tsx
- paddle.server.ts
- dashboard.tsx
- pipeline-regression.test.ts
- form.tsx
- __root.tsx
- actions.tsx
- docs.server.ts
- class-variance-authority
- FileRoutesByPath
- lucide-react
- scripts
- chart.tsx
- simulate.server.ts
- SimulatePage
- drawer.tsx
- Sidebar.tsx
- vite.config.ts
- DESIGN.md: AI home rental and roommate matching
- command.tsx
- 📑 Chronological Feature Breakdown
- refund.tsx
- pdf-dossier.ts
- @radix-ui/react-aspect-ratio
- @radix-ui/react-collapsible
- health.ts
- pdf-dossier.ts
- copilot.server.ts
- ai.server.ts
- vercel.json
- 2. Detailed Technical Breakdown of Each AI Feature
- date-fns@^4.1.0
- menubar.tsx
- breadcrumb.tsx
- 2. Detailed Module Breakdown
- pricing.tsx
- 3. Phase 2: How Decisions Are Formulated (The Autonomous Decision Engine)
- carousel.tsx
- 2. Architecture & Core Components
- Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine
- StaleCitationVerificationPanel.tsx
- 📚 Documentation Index
- @radix-ui/react-dialog
- navigation-menu.tsx
- ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center
- ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯
- cmdk
- bcryptjs
- pg
- @radix-ui/react-radio-group
- @radix-ui/react-separator
- @radix-ui/react-accordion
- Routes
- AGENTS.md
- jose
- @radix-ui/react-navigation-menu
- @radix-ui/react-menubar
- @radix-ui/react-avatar
- @radix-ui/react-checkbox
- @radix-ui/react-toggle-group
- react-resizable-panels
- recharts
- @radix-ui/react-separator
- tw-animate-css@^1.3.4
- @radix-ui/react-slider
- @radix-ui/react-tabs
- @paddle/paddle-node-sdk
- @radix-ui/react-tooltip
- react-day-picker
- @radix-ui/react-label
- tailwindcss@^4.2.1
- vite-tsconfig-paths@^6.0.2
- @radix-ui/react-switch
- @radix-ui/react-toggle
- react-hook-form
- tailwind-merge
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
- `4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Dynamic Controls` --references--> `GlobalCopilot()`  [INFERRED]
  doc/ALL_IMPLEMENTED_FEATURES_CHRONOLOGY.md → src/components/clausegraph/GlobalCopilot.tsx
- `Voice Command Routing` --references--> `GlobalCopilot()`  [INFERRED]
  doc/ENTERPRISE_SHOCK_REDLINE_AND_DOSSIER.md → src/components/clausegraph/GlobalCopilot.tsx
- `3. Architecture & File Structure` --references--> `NotificationChannelsModal()`  [INFERRED]
  doc/ENTERPRISE_NOTIFICATION_AND_ALERT_SYSTEM.md → src/components/clausegraph/NotificationChannelsModal.tsx

## Import Cycles
- None detected.

## Communities (112 total, 29 thin omitted)

### Community 0 - "ClauseGraph — Architecture Reference"
Cohesion: 0.13
Nodes (13): 0. Before you start, 1. Create the new Supabase project, 2. Recreate the schema, 3. Move the reference data, 4. Auth configuration, 5. AI provider, 6. Paddle (only if you switch billing on), 7. Environment variables (+5 more)

### Community 1 - "queries.ts"
Cohesion: 0.11
Nodes (31): ClauseRow, ComplianceArtifactRow, complianceProfileQuery, ContractRow, contractsQuery, FederalRegisterResult, humanizeSlug(), mapContract() (+23 more)

### Community 2 - "ClauseGraph ⚖️⚡"
Cohesion: 0.07
Nodes (28): 10. Enterprise Notification Center, Global Toast & Slack Webhook Dispatch, 11. Historical Backtesting Validation Engine (`/backtest`), 12. Autonomous Statutory Onboarding Wizard, 1. Central Mission Control & Portfolio Medallion (`/dashboard`), 2. Direct Portfolio Blast-Radius Simulator (`/simulate?tab=portfolio`), 3. Cross-Enterprise Multi-Tier Supply Chain Cascade (`/simulate?tab=supply-chain`), 4. Simulate Live Statutory Shock Engine, 5. Multi-Modal Inspect Lens (🎯) & Sub-200ms Groq LPU Copilot (+20 more)

### Community 3 - "citation-verifier.ts"
Cohesion: 0.09
Nodes (43): client, migrations, root, CitationFindingCard(), CitationVerificationBadge(), StaleCitationVerificationPanel(), STATUS_CONFIG, AUTHORITATIVE_LEGAL_CORPUS (+35 more)

### Community 4 - "cn"
Cohesion: 0.07
Nodes (44): AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, Card, CardContent (+36 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (40): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+32 more)

### Community 6 - "citation-verifier.ts"
Cohesion: 0.07
Nodes (53): clearSession(), getCurrentUser(), getToken(), saveSession(), signInDemo(), signInWithPassword(), signUpWithPassword(), demoLoginFn (+45 more)

### Community 7 - "OnboardingModal.tsx"
Cohesion: 0.07
Nodes (43): sonner, LiveShockSimulatorModal(), LiveShockSimulatorModalProps, PRESET_SHOCK_SCENARIOS, ShockScenario, COUNTRIES, FRAMEWORK_DESCRIPTIONS, INDUSTRIES (+35 more)

### Community 8 - "routeTree.gen.ts"
Cohesion: 0.04
Nodes (52): getRouter(), ApiDocsOpenapiRoute, ApiDocsRoute, ApiDocsStreamRoute, ApiPublicHealthRoute, ApiPublicPaymentsWebhookRoute, ApiPublicVerifyCitationsRoute, AuthenticatedActionsRoute (+44 more)

### Community 9 - "@tanstack/react-query"
Cohesion: 0.20
Nodes (14): react-dom, @tanstack/react-router, AppShell(), CopilotProvider(), JurisdictionChip(), NotificationChannelsModal(), regulationQuery(), Route (+6 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (35): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @hookform/resolvers@^5.2.2, lucide-react@^0.575.0, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-avatar@^1.1.11 (+27 more)

### Community 11 - "document-update.server.ts"
Cohesion: 0.45
Nodes (9): approveCandidateVersionFn, getBackupsListFn, getCandidateVersionsFn, getLegalSourcesFn, rejectCandidateVersionFn, runRestoreTestFn, triggerBackupRunFn, triggerSourceCheckFn (+1 more)

### Community 12 - "devDependencies"
Cohesion: 0.07
Nodes (33): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+25 more)

### Community 13 - "review-queue.tsx"
Cohesion: 0.06
Nodes (58): ContractCard(), formatContractTitle(), StatusBadge(), Props, UploadContract(), onFileChange(), SelectContent, SelectItem (+50 more)

### Community 14 - "jobs.server.ts"
Cohesion: 0.15
Nodes (25): getPool(), query(), acquireNextJobs(), completeJob(), failJob(), getJobById(), getJobQueueMetrics(), listJobs() (+17 more)

### Community 15 - "postgres"
Cohesion: 0.20
Nodes (10): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, container_name, environment, image, ports, restart (+2 more)

### Community 16 - "simulate-types.ts"
Cohesion: 0.18
Nodes (12): BacktestRow, BacktestTotals, getBacktestTotalsFn, simulateBacktest, scoreBacktest(), ClauseIndex, BacktestResult, BacktestScore (+4 more)

### Community 17 - "simulate.server.ts"
Cohesion: 0.23
Nodes (14): simulateImpact, batchBySize(), Check, checksAreComplete(), coerceImpacts(), IMPACT_PROMPT, impactsFromChecks(), MAX_BATCH_CHARS (+6 more)

### Community 18 - "package.json"
Cohesion: 0.08
Nodes (24): bcryptjs@^2.4.3, pg@^8.13.3, @radix-ui/react-checkbox@^1.3.3, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-progress@^1.1.8, @radix-ui/react-select@^2.2.6, @radix-ui/react-toggle-group@^1.1.11, react-resizable-panels@^4.6.5 (+16 more)

### Community 19 - "react"
Cohesion: 0.10
Nodes (15): react, Checkbox, HoverCardContent, InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, PopoverContent (+7 more)

### Community 20 - "settings.billing.tsx"
Cohesion: 0.23
Nodes (13): PaymentTestModeBanner(), OpenOptions, usePaddleCheckout(), resolvePaddlePrice, clientToken, getPaddleEnvironment(), getPaddlePriceId(), initializePaddle() (+5 more)

### Community 21 - "predictive.$regulationId.tsx"
Cohesion: 0.10
Nodes (21): ActionPlanPanel(), Amendment, ForecastEntry, generateHypotheticalAmendment, HypotheticalAmendment, predictAmendmentRisk, ProbabilityBand, BAND_STYLE (+13 more)

### Community 22 - "carousel.tsx"
Cohesion: 0.13
Nodes (21): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle (+13 more)

### Community 23 - "voice.context.tsx"
Cohesion: 0.09
Nodes (30): 1. Zero-Cost Natural Voice Hierarchy, 2. Voice Sanitization & Audio Chunking Engine, 3. Executive Morning Compliance Briefing (Podcast Card), 4. Notification Bell Voice Narration, 5. Voice Copilot (STT Dictation & Read Aloud), 6. Holographic Obsidian-Mint Waveform Visualizer, 7. Headless & Restricted Audio Fallback Engine, 8. Supported Neural Personas & Localization (+22 more)

### Community 24 - "supply-chain.functions.ts"
Cohesion: 0.14
Nodes (18): Props, SEV_COLOR, SupplyChainGraph(), CascadeHit, CascadeResult, ChainEdge, ChainNode, getSupplyChain (+10 more)

### Community 25 - "docs.tsx"
Cohesion: 0.12
Nodes (24): DocsFlowDiagram(), DocsLiveMetricsBlock(), buildDocsMarkdown(), DOCS_CHANGELOG, DOCS_EXTERNAL_APIS, DOCS_FEATURE_MATRIX, DOCS_SECTIONS, DOCS_SERVER_FUNCTIONS (+16 more)

### Community 26 - "@tanstack/react-start"
Cohesion: 0.15
Nodes (14): attachAuth, consumeLastCapturedError(), describeError(), describeStatus(), originalConsoleError, safeStringify(), renderErrorPage(), fetch() (+6 more)

### Community 27 - "ActionPlanPanel.tsx"
Cohesion: 0.22
Nodes (11): onCopy(), planToMarkdown(), PRIORITY_DOT, Props, generateActionPlan, PRIORITIES, ActionPlan, ActionPlanInput (+3 more)

### Community 28 - "legal-update-backup.test.ts"
Cohesion: 0.07
Nodes (40): 1. Authoritative Source Connectors & Background Worker, 2. Cryptographic Hashing & Idempotency Safeguards, 2. Phase 1: How Autonomous Statutory Ingestion Operates (The Ingestion Pipeline), 3. Fault-Tolerant Connectors & Safe Failure Handling, 4. Deontic NLP Extraction & Version Diff Engine, 5. Auditable Candidate Queue & ACID Ontology Promotion, approveDocumentVersion(), BACKUP_DIR (+32 more)

### Community 29 - "settings.account.tsx"
Cohesion: 0.14
Nodes (16): RouteError(), myRoleQuery, teamMembersQuery, cancelWorkspaceDeletion, requestWorkspaceDeletion, inviteTeammate, removeTeammate, Route (+8 more)

### Community 30 - "components.json"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 31 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+10 more)

### Community 32 - "auth.server.ts"
Cohesion: 0.15
Nodes (16): queryOne(), transaction(), runIsolatedRestoreTest(), cancelJob(), enqueueJob(), extractionContractId(), retryJob(), assertLegalDataAdmin() (+8 more)

### Community 33 - "dashboard.tsx"
Cohesion: 0.17
Nodes (10): CodeBlock(), ComplianceCodePanel(), EXT, Props, useTyping(), CodeArtifact, ComplianceCode, generateComplianceCode (+2 more)

### Community 34 - "notifications.context.tsx"
Cohesion: 0.08
Nodes (36): 3. Architecture & File Structure, CopilotContext, CopilotContextType, useCopilot(), GlobalCopilot(), InspectLensOverlay(), NotificationBell(), ToastCard() (+28 more)

### Community 35 - "paddle.server.ts"
Cohesion: 0.44
Nodes (8): changeSubscriptionPlan, createBillingPortalSession, gatewayFetch(), getConnectionApiKey(), getEnv(), getPaddleClient(), getWebhookSecret(), verifyWebhook()

### Community 36 - "dashboard.tsx"
Cohesion: 0.22
Nodes (10): AudioWaveform(), ExecutiveBriefingCard(), ExecutiveBriefingProps, GraphMedallion(), Node, Props, SEV_COLOR, useReducedMotion() (+2 more)

### Community 37 - "pipeline-regression.test.ts"
Cohesion: 0.21
Nodes (4): fallbackActionPlan, coerceActionPlan(), state, fallbackSimulation

### Community 38 - "form.tsx"
Cohesion: 0.20
Nodes (12): FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext, FormItemContextValue, FormLabel (+4 more)

### Community 39 - "__root.tsx"
Cohesion: 0.19
Nodes (7): Theme, ThemeContext, ThemeContextValue, ThemeProvider(), useTheme(), ThemeToggle(), RootComponent()

### Community 40 - "actions.tsx"
Cohesion: 0.27
Nodes (10): complianceArtifactsQuery, SimulationRunRow, simulationRunsQuery, ActionsPage(), ArtifactConsoleCard(), CopyButton(), FILTERS, RUN_META (+2 more)

### Community 41 - "docs.server.ts"
Cohesion: 0.23
Nodes (9): DOCS_HTTP_ENDPOINTS, DocsLiveSnapshot, getPublicDocs, buildDocsOpenApiSpec(), buildLastSevenUtcDays(), getPublicDocsSnapshot(), Route, Route (+1 more)

### Community 42 - "class-variance-authority"
Cohesion: 0.22
Nodes (10): class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, ToggleGroup, ToggleGroupContext, ToggleGroupItem (+2 more)

### Community 43 - "FileRoutesByPath"
Cohesion: 0.09
Nodes (14): Route, Route, Route, Route, Route, Route, Route, Route (+6 more)

### Community 44 - "lucide-react"
Cohesion: 0.13
Nodes (16): lucide-react, @tanstack/react-query, BACKTEST_TOTALS_KEY, BacktestCard(), formatFine(), SEV_LABEL, ClauseRow(), RegulationPill() (+8 more)

### Community 45 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, build:dev, db:migrate, dev, eval, eval:live, format (+5 more)

### Community 46 - "chart.tsx"
Cohesion: 0.27
Nodes (10): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartStyle(), ChartTooltipContent, getPayloadConfigFromPayload() (+2 more)

### Community 47 - "simulate.server.ts"
Cohesion: 0.21
Nodes (12): isHeadingOnly(), MAX_CLAUSES, segmentContract(), splitLong(), deleteContract, startContractExtraction, extractAndStoreClauses(), ExtractedClause (+4 more)

### Community 48 - "SimulatePage"
Cohesion: 0.24
Nodes (8): handlePlanLimitError(), openPlanLimitDialog(), onSimulate(), ClauseEvidenceList(), SimulatePage(), handleSimulatePortfolio(), handleSimulateSupplyChain(), onSubmit()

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

### Community 53 - "command.tsx"
Cohesion: 0.22
Nodes (9): Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator (+1 more)

### Community 54 - "📑 Chronological Feature Breakdown"
Cohesion: 0.10
Nodes (20): 1. ⚡ Simulate Live Statutory Shock (Interactive Scenario Injector), 2. 📝 Autonomous Redline Diff & Contract Addendum Generator, 3. 📊 Board-Ready Executive Compliance Dossier (Client-Side Cryptographic PDF), 4. 🗣️ "Alexa+ for Legal" Hands-Free Voice Agent & Dynamic Controls, 📑 Chronological Feature Breakdown, ClauseGraph — Complete Master Feature Changelog & Architecture Inventory, 🧭 Executive Summary of Built Capabilities, 🏛️ Phase 1: Enterprise Onboarding & Statutory Deduction Engine (+12 more)

### Community 55 - "refund.tsx"
Cohesion: 0.14
Nodes (24): @tanstack/react-start, Banner(), BillingStatusBanner(), DeletionBanner(), fmtDate(), OrgStatus, PlanStatusBanner(), PlanLimitDialog() (+16 more)

### Community 56 - "pdf-dossier.ts"
Cohesion: 0.67
Nodes (3): jspdf@^4.2.1, jspdf, exportPdf()

### Community 60 - "pdf-dossier.ts"
Cohesion: 0.28
Nodes (8): buildComplianceDossier(), DossierData, DossierFinding, longDate(), MUTED, NAVY, usd(), Severity

### Community 61 - "copilot.server.ts"
Cohesion: 0.12
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 62 - "ai.server.ts"
Cohesion: 0.38
Nodes (6): chatCompletion(), ChatCompletionOptions, ChatMessage, Provider, resolveProvider(), retryDelayMs()

### Community 64 - "2. Detailed Technical Breakdown of Each AI Feature"
Cohesion: 0.15
Nodes (12): 1. Autonomous Contract Segmentation & Regulatory Linking, 1. Overview of AI Features, 2. Detailed Technical Breakdown of Each AI Feature, 2. Zero-Hallucination Verbatim Verification Pipeline, 3. AI Gateway & Resilient Fallback Architecture (`src/lib/ai.server.ts`), 3. Regulatory Blast Radius & Financial Exposure Simulator, 4. Recursive Upstream Supply Chain Cascade Engine, 5. Predictive Regulatory Radar & Adversarial What-If Formulator (+4 more)

### Community 67 - "breadcrumb.tsx"
Cohesion: 0.20
Nodes (9): @radix-ui/react-slot@^1.2.4, @radix-ui/react-slot, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage (+1 more)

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

### Community 74 - "StaleCitationVerificationPanel.tsx"
Cohesion: 0.19
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 75 - "📚 Documentation Index"
Cohesion: 0.20
Nodes (10): 1. [Autonomous Statutory Update & Decision Engine](./AUTONOMOUS_STATUTORY_UPDATE_AND_DECISION_ENGINE.md), 2. [Natural Neural Voice System & Voice Copilot Architecture](./NATURAL_VOICE_SYSTEM_ARCHITECTURE.md), 3. [Groq LPU Copilot & Multi-Modal Inspect Lens (🎯)](./GROQ_COPILOT_AND_INSPECT_LENS.md), 4. [Enterprise Notification & Alert System](./ENTERPRISE_NOTIFICATION_AND_ALERT_SYSTEM.md), 5. [Enterprise Onboarding & Statutory Deduction Engine](./ENTERPRISE_ONBOARDING_AND_STATUTORY_ENGINE.md), 6. [AI Features & Core Architecture](./AI_FEATURES_AND_ARCHITECTURE.md), 7. [Manual Input System Audit](./MANUAL_INPUT_SYSTEM_AUDIT.md), 8. [Enterprise Shock Simulator, Redline Diff & Compliance Dossier Engine](./ENTERPRISE_SHOCK_REDLINE_AND_DOSSIER.md) (+2 more)

### Community 76 - "@radix-ui/react-dialog"
Cohesion: 0.28
Nodes (13): DATABASE_URL, GEMINI_API_KEY, GROQ_API_KEY, GROQ_MODEL, JWT_SECRET, LEGAL_DATA_ADMIN_ORG_ID, LEGAL_DATA_ADMIN_USER_IDS, NODE_ENV (+5 more)

### Community 77 - "navigation-menu.tsx"
Cohesion: 0.32
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 78 - "ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center"
Cohesion: 0.50
Nodes (4): 1. Key Capabilities of the Notification Center, 2. Notification Typology & Severity Hierarchy, 4. Live Video & Demonstrations, ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center

### Community 79 - "ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯"
Cohesion: 0.25
Nodes (8): 1. Executive Summary & AI Competition Positioning, 2. Core Architectural Pillars, 3. Token & Cost Optimization (Graph-RAG), 4. Agentic Chain-of-Thought (CoT) Verification, 5. Live Architecture & Files Implemented, ClauseGraph Legal Intelligence Copilot & Context Inspect Lens 🎯, Mode A: Global Copilot Assistant ⚡, Mode B: Context Inspect Lens (🎯) — Point & Ask

### Community 82 - "bcryptjs"
Cohesion: 0.17
Nodes (12): 10. Design System — Obsidian & Mint, 11. Routing Map, 12. Environment & Secrets, 13. Build, Dev, Deploy, 14. Known Constraints, 15. Portability, 1. Overview, 3. Folder Structure (+4 more)

### Community 83 - "pg"
Cohesion: 0.18
Nodes (10): services, worker, volumes, backup_data, postgres_data, command, container_name, image (+2 more)

### Community 84 - "@radix-ui/react-radio-group"
Cohesion: 0.20
Nodes (10): 6.1 ER Diagram, 6.2 Table inventory, 6.3 Enum + shared trigger helper, 6.4 Tables — DDL, 6.5 GRANTs (mandatory — RLS alone is not enough), 6.6 RLS — every policy, verbatim, 6.7 Functions — full source, 6.8 Signup trigger (+2 more)

### Community 85 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (10): context, dockerfile, web, build, command, container_name, image, ports (+2 more)

### Community 86 - "@radix-ui/react-accordion"
Cohesion: 0.29
Nodes (7): ClauseGraph Enterprise Architecture & Technical Documentation, Environment Variables (`.env.local`), 🚀 Local Runbook & Environment Setup, 🗺️ Master Architecture Topology, Prerequisites, Production Build Verification, Running the System

### Community 92 - "@radix-ui/react-avatar"
Cohesion: 0.33
Nodes (6): 2. Tech Stack, AI, Backend / Platform, Billing, External, Frontend

### Community 93 - "@radix-ui/react-checkbox"
Cohesion: 0.33
Nodes (6): 5.1 Contract Upload, 5.2 Simulate Impact, 5.3 Paddle Webhook, 5.4 Quota + Trial Downgrade, 5.5 Supply-Chain Trace, 5. Data-Flow Walk-throughs

### Community 94 - "@radix-ui/react-toggle-group"
Cohesion: 0.33
Nodes (6): postgres, web, condition, condition, depends_on, depends_on

### Community 95 - "react-resizable-panels"
Cohesion: 0.40
Nodes (5): interval, retries, test, timeout, healthcheck

### Community 96 - "recharts"
Cohesion: 0.50
Nodes (4): 8. Billing & Entitlements — currently PARKED, Kept for later (dormant, still correct), Plan matrix (applies only once billing is enabled), The two switches

## Knowledge Gaps
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `citation-verifier.ts`, `cn`, `sidebar.tsx`, `citation-verifier.ts`, `OnboardingModal.tsx`, `@tanstack/react-query`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `package.json`, `settings.billing.tsx`, `predictive.$regulationId.tsx`, `carousel.tsx`, `voice.context.tsx`, `supply-chain.functions.ts`, `docs.tsx`, `ActionPlanPanel.tsx`, `settings.account.tsx`, `dashboard.tsx`, `notifications.context.tsx`, `dashboard.tsx`, `form.tsx`, `__root.tsx`, `actions.tsx`, `class-variance-authority`, `lucide-react`, `chart.tsx`, `drawer.tsx`, `Sidebar.tsx`, `command.tsx`, `refund.tsx`, `copilot.server.ts`, `breadcrumb.tsx`, `pricing.tsx`, `StaleCitationVerificationPanel.tsx`, `navigation-menu.tsx`?**
  _High betweenness centrality (0.194) - this node is a cross-community bridge._
- **Should `ClauseGraph — Architecture Reference` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `citation-verifier.ts`, `cn`, `sidebar.tsx`, `citation-verifier.ts`, `OnboardingModal.tsx`, `@tanstack/react-query`, `dependencies`, `document-update.server.ts`, `review-queue.tsx`, `package.json`, `react`, `predictive.$regulationId.tsx`, `carousel.tsx`, `supply-chain.functions.ts`, `docs.tsx`, `ActionPlanPanel.tsx`, `settings.account.tsx`, `dashboard.tsx`, `notifications.context.tsx`, `dashboard.tsx`, `__root.tsx`, `actions.tsx`, `Sidebar.tsx`, `command.tsx`, `refund.tsx`, `copilot.server.ts`, `breadcrumb.tsx`, `pricing.tsx`, `StaleCitationVerificationPanel.tsx`, `navigation-menu.tsx`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `queries.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11428571428571428 - nodes in this community are weakly interconnected._
- **Why does `3. Architecture & File Structure` connect `notifications.context.tsx` to `@tanstack/react-query`, `ClauseGraph: Enterprise Compliance Notification & Alert Dispatch Center`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `ClauseGraph ⚖️⚡` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `citation-verifier.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08778424114225278 - nodes in this community are weakly interconnected._