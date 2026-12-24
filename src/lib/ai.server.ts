/**
 * Direct AI Engine for ClauseGraph
 *
 * Production-grade client supporting native OpenAI (OPENAI_API_KEY), custom
 * OpenAI-compatible base URLs (OPENAI_BASE_URL for vLLM/Ollama/Groq/Azure),
 * Groq (GROQ_API_KEY) when no OpenAI key is set, and LOVABLE_API_KEY as a last resort.
 */

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatCompletionOptions = {
  model?: string;
  messages: ChatMessage[];
  temperature?: number;
  response_format?: { type: "json_object" | "text" };
  timeoutMs?: number;
  /** Longest wait for a rate-limited model before trying the next one. Use a long wait where accuracy matters. */
  maxWaitMs?: number;
  /** Told which model answered, and whether it was only a backup. */
  onAnswer?: (info: { model: string; backup: boolean }) => void;
};

type Provider = {
  name: string;
  endpoint: string;
  headers: Record<string, string>;
  models: string[];
};

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const LOVABLE_ENDPOINT = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MAX_RETRY_WAIT_MS = 20_000;

/** Picks the provider from the configured keys: OpenAI-compatible first, then Groq, then Lovable. */
function resolveProvider(requested: string): Provider | null {
  const directKey = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
  if (directKey) {
    const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(
      /\/+$/,
      "",
    );
    return {
      name: "openai",
      endpoint: `${baseUrl}/chat/completions`,
      headers: { Authorization: `Bearer ${directKey}` },
      models: [requested.startsWith("google/") ? "gpt-4o-mini" : requested],
    };
  }
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const primary = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
    return {
      name: "groq",
      endpoint: GROQ_ENDPOINT,
      headers: { Authorization: `Bearer ${groqKey}` },
      // Each model has its own rate limit, so the later ones also help when the first is busy.
      models: Array.from(new Set([primary, "qwen/qwen3.8-27b", "openai/gpt-oss-20b"])),
    };
  }
  const lovableKey = process.env.LOVABLE_API_KEY;
  if (lovableKey) {
    return {
      name: "lovable",
      endpoint: LOVABLE_ENDPOINT,
      headers: { "Lovable-API-Key": lovableKey },
      models: [requested],
    };
  }
  return null;
}

function retryDelayMs(res: Response, attempt: number): number {
  const header = Number(res.headers.get("retry-after"));
  const wait = Number.isFinite(header) && header > 0 ? header * 1000 : 1500 * 2 ** attempt;
  return wait;
}

export async function chatCompletion(options: ChatCompletionOptions): Promise<string | null> {
  const provider = resolveProvider(options.model ?? "gpt-4o");
  if (!provider) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 60_000);

  try {
    for (const model of provider.models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await fetch(provider.endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json", ...provider.headers },
          body: JSON.stringify({
            model,
            messages: options.messages,
            temperature: options.temperature ?? 0.2,
            ...(options.response_format ? { response_format: options.response_format } : {}),
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            options.onAnswer?.({ model, backup: model !== provider.models[0] });
            return content;
          }
          break;
        }

        const errText = await res.text().catch(() => "");
        console.error(
          `[ai] ${provider.name}/${model} returned ${res.status}:`,
          errText.slice(0, 300),
        );
        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || attempt > 0) break;
        const wait = retryDelayMs(res, attempt);
        if (wait > (options.maxWaitMs ?? MAX_RETRY_WAIT_MS)) break; // Too long to wait: try the next model.
        await new Promise((resolve) => setTimeout(resolve, wait));
      }
    }
    return null;
  } catch (err) {
    console.error("AI chat completion request failed:", err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
