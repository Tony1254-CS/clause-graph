import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { startContractExtraction } from "@/lib/upload.functions";
import { profileQuery } from "@/data/queries";
import { useQuery } from "@tanstack/react-query";
import { handlePlanLimitError } from "@/components/PlanLimitDialog";

type Props = { onClose: () => void };

export function UploadContract({ onClose }: Props) {
  const [name, setName] = useState("");
  const [counterparty, setCounterparty] = useState("");
  const [value, setValue] = useState("");
  const [rawText, setRawText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [readingFile, setReadingFile] = useState(false);
  const fileReadVersion = useRef(0);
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
    const version = ++fileReadVersion.current;
    setError(null);
    setRawText("");
    setFileName(file.name);
    setReadingFile(true);
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error("Files must be at most 10 MB.");
      const filename = file.name.toLowerCase();
      let text: string;
      if (filename.endsWith(".pdf")) {
        const { extractPdfText } = await import("@/lib/pdf-text");
        text = await extractPdfText(await file.arrayBuffer());
      } else if (filename.endsWith(".txt") || filename.endsWith(".md")) {
        text = await file.text();
      } else {
        throw new Error("Choose a PDF, TXT or Markdown file.");
      }
      if (text.length > 120_000) throw new Error("Contract text exceeds 120,000 characters.");
      if (version !== fileReadVersion.current) return;
      setRawText(text);
      if (!name) setName(file.name.replace(/\.[^.]+$/, ""));
    } catch (err) {
      if (version === fileReadVersion.current)
        setError(err instanceof Error ? err.message : "Could not read this file.");
    } finally {
      if (version === fileReadVersion.current) setReadingFile(false);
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
                accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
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
              PDF, TXT and Markdown · up to 10 MB. Review extracted text before analysis. Scans need
              OCR.
            </p>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-[#082738]">Contract text</span>
            <textarea
              className="coastal-input mt-1.5 min-h-[180px] w-full py-3 font-mono text-xs"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste the raw contract text here..."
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
                readingFile ||
                mutation.isPending ||
                !name ||
                !counterparty ||
                !value ||
                rawText.length < 40
              }
            >
              {readingFile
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
