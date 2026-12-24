import { callGroqChat, type GroqChatMessage, type GroqToolDefinition } from "./groq.server";
import { query, queryOne } from "./db.server";

export type CopilotInspectContext = {
  type: "contract" | "regulation" | "supply_chain" | "metric" | "onboarding" | "general";
  title: string;
  id?: string;
  data?: Record<string, unknown>;
};

export type CopilotChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
  thought_steps?: string[];
  suggested_actions?: string[];
  context_ref?: CopilotInspectContext;
};

export type CopilotResponse = {
  answer: string;
  thought_steps: string[];
  suggested_actions: string[];
  model_used: string;
  latency_ms: number;
  tokens_used?: number;
  tool_executed?: string;
};

const COPILOT_SYSTEM_PROMPT = `You are ClauseGraph Intelligence, an advanced legal-engineering Copilot and regulatory graph analyst.
You assist enterprise legal counsel, compliance officers, and devops engineers in understanding statutory exposure, contract risks, and blast radius simulations.

TONE & BEHAVIOR:
- Authoritative, precise, and practical.
- Distinguish between strict legal obligations (SHALL/MUST), permissible rights (MAY), and negative prohibitions (SHALL NOT).
- Whenever analyzing a specific contract or regulation, reference specific sections, time limits (e.g. 72h vs 24h), and financial exposure.
- If suggesting a contract redline, provide the EXACT single-sentence amendment language.
- Structure responses with concise markdown headings, bold terms, and actionable bullet points.`;

/**
 * Execute Copilot reasoning with Graph-RAG and Groq LPU
 */
export async function executeCopilotQuery(params: {
  message: string;
  history?: CopilotChatMessage[];
  inspectContext?: CopilotInspectContext | null;
  orgId: string;
  userId: string;
  userApiKey?: string;
}): Promise<CopilotResponse> {
  const startTime = Date.now();
  const thoughtSteps: string[] = [];

  thoughtSteps.push("⚡ Initializing Groq LPU context router");

  // Step 1: Context Grounding (Inspect Mode vs Global Query)
  let contextSnippet = "";
  if (params.inspectContext) {
    thoughtSteps.push(
      `🎯 Locked Context Lens: [${params.inspectContext.type.toUpperCase()}] ${params.inspectContext.title}`,
    );
    contextSnippet = `\n\nACTIVE INSPECT CONTEXT (User explicitly clicked this UI box):
Type: ${params.inspectContext.type}
Title: ${params.inspectContext.title}
ID: ${params.inspectContext.id ?? "N/A"}
Data: ${JSON.stringify(params.inspectContext.data ?? {}, null, 2)}`;
  } else {
    thoughtSteps.push("🌐 Global Enterprise Mode: Querying active organizational compliance scope");
    let profile: {
      entity_name: string;
      headquarters_country: string;
      industry_vertical: string;
      active_framework_ids: string[];
    } | null = null;

    let contracts: Array<{
      id: string;
      name: string;
      counterparty: string;
      value: number | string;
    }> = [];

    try {
      profile = await queryOne<{
        entity_name: string;
        headquarters_country: string;
        industry_vertical: string;
        active_framework_ids: string[];
      }>(
        `SELECT entity_name, headquarters_country, industry_vertical, active_framework_ids 
         FROM public.organization_compliance_profiles WHERE org_id = $1`,
        [params.orgId],
      );

      contracts = await query<{
        id: string;
        name: string;
        counterparty: string;
        value: number | string;
      }>(`SELECT id, name, counterparty, value FROM public.contracts WHERE org_id = $1 LIMIT 5`, [
        params.orgId,
      ]);
    } catch {
      // Graceful fallback if orgId is not valid UUID or during isolated testing
    }

    contextSnippet = `\n\nORGANIZATION KNOWLEDGE GRAPH:
Legal Entity: ${profile?.entity_name ?? "Enterprise Workspace"}
Domicile: ${profile?.headquarters_country ?? "BD"} · Sector: ${profile?.industry_vertical ?? "General"}
Active Frameworks: ${(profile?.active_framework_ids ?? []).join(", ") || "None yet"}
Monitored Contracts (${contracts?.length ?? 0}):
${(contracts ?? []).map((c) => `- [${c.id}] ${c.name} with ${c.counterparty} ($${c.value})`).join("\n")}`;
    thoughtSteps.push(
      `📊 Graph-RAG: Linked ${profile?.active_framework_ids?.length ?? 0} active frameworks and ${contracts?.length ?? 0} contracts`,
    );
  }

  // Step 2: Build Groq Messages
  const messages: GroqChatMessage[] = [
    { role: "system", content: COPILOT_SYSTEM_PROMPT + contextSnippet },
  ];

  if (params.history && params.history.length > 0) {
    for (const h of params.history.slice(-4)) {
      messages.push({
        role: h.role,
        content: h.content,
      });
    }
  }

  messages.push({
    role: "user",
    content: params.message,
  });

  thoughtSteps.push("🧠 Dispatching Deontic Reasoning to Groq LPU (GPT-OSS 120B Flagship)");

  // Step 3: Call Groq LPU
  const groqResult = await callGroqChat({
    messages,
    model: "openai/gpt-oss-120b",
    temperature: 0.2,
    max_tokens: 1500,
    userApiKey: params.userApiKey,
  });

  const latency = Date.now() - startTime;

  if (groqResult && groqResult.content) {
    thoughtSteps.push(
      `✅ Groq LPU inference completed in ${latency}ms (${groqResult.usage?.completion_tokens ?? 0} tokens generated)`,
    );

    // Generate dynamic suggestions based on context
    const suggestions = generateSuggestedActions(params.inspectContext, params.message);

    return {
      answer: groqResult.content,
      thought_steps: thoughtSteps,
      suggested_actions: suggestions,
      model_used: groqResult.model ? `groq/${groqResult.model}` : "groq/openai/gpt-oss-120b",
      latency_ms: latency,
      tokens_used: groqResult.usage?.total_tokens,
    };
  }

  throw new Error(
    "AI provider unavailable. No generated answer was substituted. Check provider configuration and retry.",
  );
}

function generateSuggestedActions(
  ctx?: CopilotInspectContext | null,
  userQuery?: string,
): string[] {
  if (ctx?.type === "contract") {
    return [
      "Simulate 24-hour breach notice shock on this contract",
      "Suggest a bulletproof liability cap amendment",
      "Check cross-border EU transfer clauses",
    ];
  }
  if (ctx?.type === "regulation") {
    return [
      "Which of our contracts are most vulnerable to this statute?",
      "Generate Terraform / Bash audit script for this rule",
      "Simulate blast radius across our entire portfolio",
    ];
  }
  if (ctx?.type === "supply_chain") {
    return [
      "Trace Tier-2 subprocessor failure propagation",
      "Draft supplier audit checklist for this node",
      "Calculate indirect financial exposure",
    ];
  }
  return [
    "What is our maximum financial exposure right now?",
    "Simulate what happens if Bangladesh Bank reduces settlement reversibility to 24h",
    "Show top vulnerable clauses across our active agreements",
  ];
}
