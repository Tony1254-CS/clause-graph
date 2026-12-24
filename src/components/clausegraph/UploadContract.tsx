import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { startContractExtraction } from "@/lib/upload.functions";
import { extractPdfText, MAX_PDF_BYTES } from "@/lib/pdf-text";
import { profileQuery } from "@/data/queries";
import { useQuery } from "@tanstack/react-query";
import { handlePlanLimitError } from "@/components/PlanLimitDialog";

type Props = { onClose: () => void };

/** The server refuses anything longer. */
const MAX_TEXT_CHARS = 120_000;

export function UploadContract({ onClose }: Props) {
  const [name, setName] = useState("");
  const [counterparty, setCounterparty] = useState("");
  const [value, setValue] = useState("");
  const [rawText, setRawText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const start = useServerFn(startContractExtraction);
  const qc = useQueryClient();
  useQuery(profileQuery);

  const mutation = useMutation({
    mutationFn: async () => {
      const file = fileRef.current?.files?.[0];
      const sourceFilePath = file ? file.name : null;
      return start({
        data: {
          name,
          counterparty,
          value: Number(value),
          rawText,
          sourceFilePath,
        },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contracts"] });
      onClose();
    },
    onError: (err) => {
      if (handlePlanLimitError(err, "contracts")) {
        onClose();
        return;
      }
      setError(err instanceof Error ? err.message : "Upload failed");
    },
  });

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setRawText("");
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    const isText = file.type.startsWith("text/") || /\.(txt|md)$/i.test(file.name);

    if (!isPdf && !isText) {
      setError("Only PDF, .txt and .md files are supported. You can also paste the text below.");
      return;
    }
    if (isPdf && file.size > MAX_PDF_BYTES) {
      setError("This PDF is larger than 10 MB. Paste the contract text below instead.");
      return;
    }

    setReading(true);
    try {
      const text = isPdf
        ? (await extractPdfText(await file.arrayBuffer())).text
        : await file.text();
      if (fileRef.current?.files?.[0] !== file) return;
      if (text.length > MAX_TEXT_CHARS) {
        setError("This contract is longer than 120,000 characters. Paste the part you need below.");
        return;
      }
      if (isPdf && text.length < 40) {
        setError("No readable text in this PDF. It may be a scan. Paste the contract text below.");
        return;
      }
      setRawText(text);
      if (!name) setName(baseName);
    } catch (err) {
      console.error("[UploadContract] could not read file", err);
      setError("This file could not be read. Paste the contract text below instead.");
    } finally {
      setReading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082738]/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8 text-[#082738]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 border-b border-[#DEDBD1] pb-5">
          <span className="inline-block rounded-full bg-[#C7E3DE] px-3 py-1 text-xs font-medium text-[#082738]">
            New document
          </span>
          <h2 className="font-editorial mt-3 text-2xl text-[#082738]">Upload Contract</h2>
          <p className="mt-1 text-sm text-[#082738]/75">
            AI will segment clauses and link them to regulations in your ontology.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-[#082738]">Contract name</span>
              <input
                className="coastal-input mt-1.5 w-full"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Q3 2026 Services Agreement"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-[#082738]">Counterparty</span>
              <input
                className="coastal-input mt-1.5 w-full"
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                placeholder="Acme Corp."
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-[#082738]">Contract value (USD)</span>
            <input
              type="number"
              className="coastal-input mt-1.5 w-full font-mono"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="2500000"
            />
          </label>

          <div>
            <span className="text-sm font-medium text-[#082738]">Source file</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                onChange={onFileChange}
                className="text-xs font-medium text-[#082738] file:mr-3 file:rounded-full file:border-0 file:bg-[#C4E0EB] file:px-4 file:py-2 file:text-xs file:font-medium file:text-[#082738] hover:file:bg-[#BDE1F5] cursor-pointer"
              />
              {fileName ? (
                <span className="rounded-full bg-[#C7E3DE] px-3 py-1 font-mono text-xs text-[#082738]">
                  {fileName}
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-xs text-[#082738]/65">
              PDF, .txt and .md, up to 10 MB for a PDF. Scanned PDFs need their text pasted below.
            </p>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-[#082738]">Contract text</span>
            <textarea
              className="coastal-input mt-1.5 min-h-[180px] w-full py-3 font-mono text-xs"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={reading ? "Reading the file..." : "Paste the raw contract text here..."}
            />
          </label>

          {error ? (
            <p className="rounded-2xl bg-[#F4E5C3] px-4 py-3 text-sm text-[#082738]">{error}</p>
          ) : null}

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#DEDBD1] pt-5">
            <button
              type="button"
              className="coastal-pill-outline min-h-[44px] px-5 text-sm"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </button>
            <button
              type="button"
              className="coastal-pill-btn min-h-[44px] px-6 text-sm"
              onClick={() => mutation.mutate()}
              disabled={
                mutation.isPending ||
                reading ||
                !name ||
                !counterparty ||
                !value ||
                rawText.length < 40
              }
            >
              {reading
                ? "Reading document..."
                : mutation.isPending
                  ? "Uploading..."
                  : "Analyze contract"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
