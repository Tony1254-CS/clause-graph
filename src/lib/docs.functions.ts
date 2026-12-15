import { createServerFn } from "@tanstack/react-start";
import type { DocsLiveSnapshot } from "./docs-data";

export const getPublicDocs = createServerFn({ method: "GET" }).handler(
  async (): Promise<DocsLiveSnapshot> => {
    const { getPublicDocsSnapshot } = await import("./docs.server");
    return getPublicDocsSnapshot();
  },
);
