import { callGroqChat, type GroqChatMessage, type GroqToolDefinition } from "./groq.server";
import { query, queryOne } from "./db.server";
import type { ImpactEntry } from "./simulate-types";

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

WHOSE SIDE YOU ARE ON:
- The user's company is the party in each contract that is NOT the listed counterparty. If the counterparty is the buyer, the user is the seller. "Risk" always means risk to the user's company, never to the counterparty.
- A cost the counterparty carries is not a risk to the user. A fixed price that cannot rise with the user's own costs is.
- Trust the latest simulation finding when there is one, and explain it from the clause.

HOW TO ANSWER:
- Answer the question first, in plain words, in the language the user writes in. Bangla questions get natural spoken Bangla. Keep it under 150 words unless the user asks for more.
- Use only the workspace data below for facts about contracts. Quote the clause you rely on with its number. If the data does not hold the answer, say so.
- When you suggest contract wording, give one exact sentence.
- Use short paragraphs or a few bullet points. No headings and no tables.`;

const MAX_GRAPH_CHARS = 9_000;

/**
 * Graph-grounded retrieval: follows the stored links from contracts to laws and reads only the
 * clauses on those links, plus the findings of the latest simulation.
 */
async function loadLinkedClauses(orgId: string, inspect?: CopilotInspectContext | null) {
  // Looking at one contract or one law narrows the walk to its own links.
  const contractId = inspect?.type === "contract" ? inspect.id : undefined;
  const lawId = inspect?.type === "regulation" ? inspect.id : undefined;
  const rows = await query<{
    contract_id: string;
    name: string;
    counterparty: string;
    value: number | string;
    text: string;
    linked_regs: string[];
  }>(
    `SELECT c.id AS contract_id, c.name, c.counterparty, c.value, cl.text, cl.linked_regs
     FROM public.clauses cl JOIN public.contracts c ON c.id = cl.contract_id
     WHERE c.org_id = $1::uuid
       AND ($2::text IS NULL OR c.id::text = $2)
       AND ($3::text IS NULL OR $3 = ANY(cl.linked_regs))
       AND ($2::text IS NOT NULL OR cardinality(cl.linked_regs) > 0)
     ORDER BY c.value DESC, c.id, cardinality(cl.linked_regs) = 0, cl.position`,
    [orgId, contractId ?? null, lawId ?? null],
  );
  const run = await queryOne<{ impacts: ImpactEntry[] | null }>(
    `SELECT result_json->'impacts' AS impacts FROM public.simulation_runs
     WHERE org_id = $1::uuid AND run_type <> 'supply_chain' ORDER BY created_at DESC LIMIT 1`,
    [orgId],
  );
  const finding = new Map((run?.impacts ?? []).map((i) => [i.contract_id, i]));

  let text = "\n\nCONTRACT CLAUSES LINKED TO LAWS IN THE KNOWLEDGE GRAPH:";
  let clauseCount = 0;
  const contracts = new Set<string>();
  for (const row of rows) {
    let line = "";
    if (!contracts.has(row.contract_id)) {
      const found = finding.get(row.contract_id);
      line += `\n${row.name} with ${row.counterparty}, USD ${Number(row.value)}. Latest simulation: ${
        found
          ? `${found.severity} risk. ${[...new Set((found.clauses ?? []).map((c) => c.reason))].join(" ")}`
          : "not flagged"
      }`;
    }
    line += `\n- ${row.text}${row.linked_regs?.length ? ` [${row.linked_regs.join(", ")}]` : ""}`;
    if (text.length + line.length > MAX_GRAPH_CHARS) break;
    contracts.add(row.contract_id);
    text += line;
    clauseCount++;
  }
  return { text, clauseCount, contractCount: contracts.size };
}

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
Data: ${JSON.stringify(params.inspectContext.data ?? {}).slice(0, 4000)}`;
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

  try {
    const graph = await loadLinkedClauses(params.orgId, params.inspectContext);
    contextSnippet += graph.text;
    thoughtSteps.push(
      `Read ${graph.clauseCount} linked clauses from ${graph.contractCount} contract${graph.contractCount === 1 ? "" : "s"}`,
    );
  } catch (err) {
    console.error("[copilot] could not load clauses:", err);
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

  // A generic text must not pass for an analysis, so say plainly that the model did not answer.
  thoughtSteps.push("The language model did not answer");
  return {
    answer:
      "I could not reach the language model just now, so I have no answer to give you. Please try again in a minute.",
    thought_steps: thoughtSteps,
    suggested_actions: generateSuggestedActions(params.inspectContext, params.message),
    model_used: "none",
    latency_ms: Date.now() - startTime,
  };
}

function generateSuggestedActions(
  ctx?: CopilotInspectContext | null,
  userQuery?: string,
): string[] {
  if (ctx?.type === "contract") {
    return [
      "Which clause in this contract is the riskiest for us?",
      "Write a fairer version of that clause",
      "Which laws does this contract depend on?",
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
    "Which of our contracts is at risk right now?",
    "Show the riskiest clauses across our contracts",
    "Which contracts should we renegotiate first?",
  ];
}
