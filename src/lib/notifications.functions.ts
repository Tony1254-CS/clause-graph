import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "./auth-middleware";
import type { LegalNotification, NotificationSeverity } from "./notifications.types";

/** Builds this workspace's alerts from stored records. Nothing here is sample data. */
export const getNotificationsFn = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .handler(async ({ context }): Promise<Omit<LegalNotification, "isRead">[]> => {
    const { query } = await import("./db.server");
    const org = [context.orgId];

    const [updates, contracts, runs] = await Promise.all([
      query<{
        id: string;
        title: string;
        version_tag: string;
        source_name: string | null;
        created_at: string;
        regulation_id: string;
        jurisdiction: string;
        linked: number;
        value: number;
      }>(
        `SELECT v.id, v.title, v.version_tag, s.source_name, v.created_at, v.regulation_id,
                r.jurisdiction, count(c.id)::int AS linked, COALESCE(sum(c.value), 0)::float8 AS value
         FROM public.legal_document_versions v
         JOIN public.regulations r ON r.id = v.regulation_id
         LEFT JOIN public.legal_sources s ON s.id = v.source_id
         LEFT JOIN public.contracts c ON c.org_id = $1::uuid AND EXISTS (
           SELECT 1 FROM public.clauses cl
           WHERE cl.contract_id = c.id AND v.regulation_id = ANY(cl.linked_regs))
         WHERE v.status = 'DISCOVERED'
         GROUP BY v.id, s.source_name, r.jurisdiction
         ORDER BY v.created_at DESC LIMIT 10`,
        org,
      ),
      query<{
        id: string;
        name: string;
        extraction_status: string;
        extraction_error: string | null;
        created_at: string;
        clauses: number;
      }>(
        `SELECT c.id, c.name, c.extraction_status, c.extraction_error, c.created_at,
                (SELECT count(*)::int FROM public.clauses cl WHERE cl.contract_id = c.id) AS clauses
         FROM public.contracts c
         WHERE c.org_id = $1::uuid AND c.extraction_status IN ('complete', 'failed')
           AND c.created_at > now() - interval '30 days'
         ORDER BY c.created_at DESC LIMIT 10`,
        org,
      ),
      query<{ id: string; created_at: string; high: number }>(
        `SELECT id, created_at,
                (SELECT count(*)::int FROM jsonb_array_elements(
                   CASE WHEN jsonb_typeof(result_json->'impacts') = 'array' THEN result_json->'impacts' ELSE '[]'::jsonb END
                 ) i WHERE i->>'severity' = 'high') AS high
         FROM public.simulation_runs WHERE org_id = $1::uuid
         ORDER BY created_at DESC LIMIT 5`,
        org,
      ),
    ]);

    const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
    const items: Omit<LegalNotification, "isRead">[] = [
      ...updates.map((u) => ({
        id: `update-${u.id}`,
        type: "regulatory_update" as const,
        severity: (u.linked > 0 ? "high" : "medium") as NotificationSeverity,
        title:
          u.linked > 0
            ? `New notice affects ${plural(u.linked, "contract")}`
            : "New official notice found",
        message: `${u.source_name ?? "Official source"}: ${u.title} (${u.version_tag}). It is waiting for your review.`,
        timestamp: new Date(u.created_at).toISOString(),
        jurisdiction: (["BD", "EU", "US"].includes(u.jurisdiction)
          ? u.jurisdiction
          : "GLOBAL") as LegalNotification["jurisdiction"],
        actionUrl: "/legal-sources",
        actionLabel: "Compare versions",
        targetEntityId: u.regulation_id,
        suggestedPrompt: `What does this notice change for our contracts: ${u.title}?`,
        metadata: {
          regulationTitle: u.title,
          affectedContractCount: u.linked,
          ...(u.value ? { exposureUsd: u.value } : {}),
        },
      })),
      ...contracts.map((c) => {
        const failed = c.extraction_status === "failed";
        return {
          id: `contract-${c.id}-${c.extraction_status}`,
          type: "job_complete" as const,
          severity: (failed ? "medium" : "info") as NotificationSeverity,
          title: failed ? "Contract could not be read" : "Contract is ready",
          message: failed
            ? `${c.name}: ${c.extraction_error ?? "unknown error"}`
            : `${c.name}: ${plural(c.clauses, "clause")} read and linked.`,
          timestamp: new Date(c.created_at).toISOString(),
          actionUrl: "/contracts",
          actionLabel: "Open contracts",
          targetEntityId: c.id,
        };
      }),
      ...runs
        .filter((r) => r.high > 0)
        .map((r) => ({
          id: `run-${r.id}`,
          type: "critical_violation" as const,
          severity: "critical" as const,
          title: `${plural(r.high, "contract")} at high risk`,
          message:
            "Your latest simulation found contracts that need a change before the rule takes effect.",
          timestamp: new Date(r.created_at).toISOString(),
          actionUrl: "/simulate",
          actionLabel: "Open simulator",
        })),
    ];
    return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  });
