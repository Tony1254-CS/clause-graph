import { createFileRoute } from "@tanstack/react-router";
import { buildDocsOpenApiSpec } from "@/lib/docs.server";

export const Route = createFileRoute("/api/docs-openapi")({
  server: {
    handlers: {
      GET: async () => {
        const spec = buildDocsOpenApiSpec();
        return new Response(JSON.stringify(spec, null, 2), {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition": 'attachment; filename="clausegraph-openapi.json"',
          },
        });
      },
    },
  },
});
