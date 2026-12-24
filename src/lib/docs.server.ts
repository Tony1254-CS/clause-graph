import { queryOne, query } from "./db.server";
import { BILLING_ENABLED } from "./plans";
import { DOCS_HTTP_ENDPOINTS, type DocsLiveSnapshot } from "./docs-data";

function buildLastSevenUtcDays(): Array<{ date: string; label: string; count: number }> {
  const days: Array<{ date: string; label: string; count: number }> = [];
  const now = new Date();
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset),
    );
    const isoDate = d.toISOString().slice(0, 10);
    days.push({
      date: isoDate,
      label: isoDate.slice(5),
      count: 0,
    });
  }
  return days;
}

export async function getPublicDocsSnapshot(): Promise<DocsLiveSnapshot> {
  const sampledAt = new Date().toISOString();
  const billingMode = BILLING_ENABLED ? "Paddle subscriptions active" : "Free early access";
  const dailySimulations = buildLastSevenUtcDays();

  const hasOpenAi = Boolean(
    process.env.OPENAI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GROQ_API_KEY?.trim() ||
    process.env.LOVABLE_API_KEY?.trim(),
  );
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  // Aggregate tenant activity is private unless the deployment explicitly publishes it.
  if (process.env.DOCS_PUBLIC_ANALYTICS_ENABLED !== "true") {
    return {
      available: false,
      sampledAt,
      billingMode,
      metrics: {
        workspaceMembers: null,
        contractRecords: null,
        simulationEvents: null,
        openHumanReviews: null,
        queuedJobs: null,
        completedJobs: null,
        failedJobs: null,
      },
      dailySimulations,
      components: [
        {
          name: "Public analytics",
          state: "Not published",
          evidence:
            "Aggregate activity is private. The deployment operator can explicitly enable public analytics.",
        },
      ],
    };
  }

  try {
    const countsRow = await queryOne<{
      workspace_members: string;
      contract_records: string;
      simulation_events: string;
      open_human_reviews: string;
      queued_jobs: string;
      completed_jobs: string;
      failed_jobs: string;
    }>(`
      SELECT
        (SELECT COUNT(*) FROM public.profiles)::text AS workspace_members,
        (SELECT COUNT(*) FROM public.contracts)::text AS contract_records,
        (SELECT COUNT(*) FROM public.simulation_runs)::text AS simulation_events,
        (SELECT COUNT(*) FROM public.review_tasks WHERE status IN ('PENDING_REVIEW', 'IN_REVIEW', 'NEEDS_CORRECTION'))::text AS open_human_reviews,
        (SELECT COUNT(*) FROM public.background_jobs WHERE status = 'QUEUED')::text AS queued_jobs,
        (SELECT COUNT(*) FROM public.background_jobs WHERE status = 'COMPLETED')::text AS completed_jobs,
        (SELECT COUNT(*) FROM public.background_jobs WHERE status = 'FAILED')::text AS failed_jobs
    `);

    const dailyRows = await query<{ day: string; total: string }>(`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day,
        COUNT(*)::text AS total
      FROM public.simulation_runs
      WHERE created_at >= (DATE_TRUNC('day', NOW() AT TIME ZONE 'UTC') - INTERVAL '6 days')
      GROUP BY 1
      ORDER BY 1 ASC
    `);

    const countByDate = new Map<string, number>();
    for (const row of dailyRows) {
      countByDate.set(row.day, Number(row.total) || 0);
    }
    for (const bucket of dailySimulations) {
      bucket.count = countByDate.get(bucket.date) ?? 0;
    }

    return {
      available: true,
      sampledAt,
      billingMode,
      metrics: {
        workspaceMembers: countsRow ? Number(countsRow.workspace_members) : 0,
        contractRecords: countsRow ? Number(countsRow.contract_records) : 0,
        simulationEvents: countsRow ? Number(countsRow.simulation_events) : 0,
        openHumanReviews: countsRow ? Number(countsRow.open_human_reviews) : 0,
        queuedJobs: countsRow ? Number(countsRow.queued_jobs) : 0,
        completedJobs: countsRow ? Number(countsRow.completed_jobs) : 0,
        failedJobs: countsRow ? Number(countsRow.failed_jobs) : 0,
      },
      dailySimulations,
      components: [
        {
          name: "PostgreSQL",
          state: "Connected",
          evidence: "This snapshot successfully read the publication database.",
        },
        {
          name: "AI completion provider",
          state: hasOpenAi ? "Configured" : "Not configured",
          evidence: "Configuration presence only; no provider health or accuracy claim.",
        },
        {
          name: "Groq copilot",
          state: hasGroq ? "Configured" : "Not configured",
          evidence:
            "Server credential presence only; per-request user credentials are not inspected. Model selection and provider availability may vary.",
        },
      ],
    };
  } catch {
    return {
      available: false,
      sampledAt,
      billingMode,
      metrics: {
        workspaceMembers: null,
        contractRecords: null,
        simulationEvents: null,
        openHumanReviews: null,
        queuedJobs: null,
        completedJobs: null,
        failedJobs: null,
      },
      dailySimulations,
      components: [
        {
          name: "PostgreSQL",
          state: "Unavailable",
          evidence: "Database probe did not return a snapshot from the current runtime.",
        },
        {
          name: "AI completion provider",
          state: hasOpenAi ? "Configured" : "Not configured",
          evidence: "Configuration presence only; no provider health or accuracy claim.",
        },
        {
          name: "Groq copilot",
          state: hasGroq ? "Configured" : "Not configured",
          evidence:
            "Server credential presence only; per-request user credentials are not inspected. Model selection and provider availability may vary.",
        },
      ],
    };
  }
}

export function buildDocsOpenApiSpec() {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const endpoint of DOCS_HTTP_ENDPOINTS) {
    const methodKey = endpoint.method.toLowerCase();
    paths[endpoint.path] = {
      ...(paths[endpoint.path] ?? {}),
      [methodKey]: {
        summary: endpoint.description,
        description: endpoint.note,
        security: endpoint.access === "Public" ? [] : [{ signatureOrToken: [] }],
        responses: {
          "200": {
            description: "Successful response",
          },
        },
      },
    };
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "ClauseGraph Public & Documentation API",
      version: "7.0.0",
      description:
        "HTTP route inventory for ClauseGraph health, citation verification, billing webhooks, and documentation snapshots.",
    },
    paths,
  };
}
