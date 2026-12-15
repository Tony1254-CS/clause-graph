import { createFileRoute } from "@tanstack/react-router";
import { getPublicDocsSnapshot } from "@/lib/docs.server";

export const Route = createFileRoute("/api/docs")({
  server: {
    handlers: {
      GET: async () => {
        const live = await getPublicDocsSnapshot();
        return Response.json(
          {
            available: live.available,
            source: "published",
            version: 7,
            publishedAt: "2026-11-20T16:26:54.960Z",
            validUntil: null,
            live,
          },
          {
            headers: {
              "Cache-Control": "private, no-store",
            },
          },
        );
      },
    },
  },
});
