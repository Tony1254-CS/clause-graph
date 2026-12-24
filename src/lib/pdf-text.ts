export const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Reads the text layer of a PDF. The parser is loaded only when a PDF is chosen. */
export async function extractPdfText(data: ArrayBuffer): Promise<{ text: string; pages: number }> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(data));
  const { text, totalPages } = await extractText(pdf, { mergePages: false });
  const joined = text
    .map((page) => page.trim())
    .filter(Boolean)
    .join("\n\n");
  return { text: joined, pages: totalPages };
}
