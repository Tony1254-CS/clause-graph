import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export async function extractPdfText(bytes: ArrayBuffer): Promise<string> {
  const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist");
  GlobalWorkerOptions.workerSrc = workerUrl;
  const task = getDocument({ data: new Uint8Array(bytes) });
  try {
    const document = await task.promise;
    if (document.numPages > 100) throw new Error("PDFs must contain at most 100 pages.");
    const pages: string[] = [];
    for (let n = 1; n <= document.numPages; n++) {
      const content = await (await document.getPage(n)).getTextContent();
      pages.push(
        content.items
          .map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : ""))
          .join(""),
      );
      if (pages.join("\n").length > 120_000)
        throw new Error("PDF text exceeds 120,000 characters.");
    }
    const text = pages.join("\n\n").trim();
    if (text.length < 40)
      throw new Error(
        "No readable text found. Scanned PDFs need OCR; paste the recognized text below.",
      );
    return text;
  } finally {
    await task.destroy();
  }
}
