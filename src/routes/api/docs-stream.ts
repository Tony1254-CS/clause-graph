import { createFileRoute } from "@tanstack/react-router";
import { getPublicDocsSnapshot } from "@/lib/docs.server";

export const Route = createFileRoute("/api/docs-stream")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const encoder = new TextEncoder();
        let closed = false;

        const stream = new ReadableStream({
          async start(controller) {
            const sendEvent = (event: string, data: unknown) => {
              if (closed) return;
              controller.enqueue(
                encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
              );
            };

            const pushSnapshot = async () => {
              try {
                const live = await getPublicDocsSnapshot();
                sendEvent("snapshot", {
                  available: live.available,
                  version: 7,
                  live,
                });
              } catch {
                sendEvent("unavailable", {});
              }
            };

            await pushSnapshot();

            const interval = setInterval(() => {
              void pushSnapshot();
            }, 15_000);

            const maxDurationTimer = setTimeout(() => {
              if (!closed) {
                closed = true;
                clearInterval(interval);
                controller.close();
              }
            }, 60_000);

            request.signal.addEventListener("abort", () => {
              closed = true;
              clearInterval(interval);
              clearTimeout(maxDurationTimer);
              try {
                controller.close();
              } catch {
                // already closed
              }
            });
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});
