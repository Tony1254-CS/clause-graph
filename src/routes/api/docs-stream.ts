import { createFileRoute } from "@tanstack/react-router";
import { getPublicDocsSnapshot } from "@/lib/docs.server";

export const Route = createFileRoute("/api/docs-stream")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const encoder = new TextEncoder();
        let closed = false;
        let cleanup = () => {
          closed = true;
        };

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

            const interval = setInterval(() => {
              void pushSnapshot();
            }, 15_000);

            const maxDurationTimer = setTimeout(() => {
              close();
            }, 60_000);

            cleanup = () => {
              closed = true;
              clearInterval(interval);
              clearTimeout(maxDurationTimer);
              request.signal.removeEventListener("abort", close);
            };

            function close() {
              if (closed) return;
              cleanup();
              try {
                controller.close();
              } catch {
                // already closed
              }
            }

            request.signal.addEventListener("abort", close, { once: true });
            if (request.signal.aborted) close();
            else await pushSnapshot();
          },
          cancel() {
            cleanup();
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
