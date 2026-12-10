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
  const fileRef = useRef<HTMLInputElement>(null);
  const start = useServerFn(startContractExtraction);
  const qc = useQueryClient();
  const { data: profile } = useQuery(profileQuery);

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
    if (file.type.startsWith("text/") || file.name.endsWith(".txt") || file.name.endsWith(".md")) {
      const text = await file.text();
      setRawText(text);
      if (!name) setName(file.name.replace(/\.[^.]+$/, ""));
    } else {
      setError("Only .txt/.md supported right now. Paste the contract text below.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-5 sm:p-6 shadow-[6px_6px_0_#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 border-b-2 border-[#111111] pb-4">
          <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">New Document</span>
          <h2 className="mt-2 font-display text-2xl uppercase text-[#111111]">Upload Contract</h2>
          <p className="mt-1 text-sm text-[#4A4A4A]">
            AI will segment clauses and link them to regulations in your ontology.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">Name</span>
              <input
                className="mt-1.5 brio-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Q3 2026 Services Agreement"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">Counterparty</span>
              <input
                className="mt-1.5 brio-input"
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                placeholder="Acme Corp."
              />
            </label>
          </div>
          <label className="block">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">Contract value (USD)</span>
            <input
              type="number"
              className="mt-1.5 brio-input font-mono"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="2500000"
            />
          </label>

          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">Source file</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,text/plain"
                onChange={onFileChange}
                className="text-xs font-medium text-[#111111] file:mr-3 file:rounded-full file:border-2 file:border-[#111111] file:bg-[#FFF08A] file:px-3.5 file:py-1.5 file:font-mono file:text-xs file:font-bold file:text-[#111111] hover:file:bg-[#8FE3B8]"
              />
              {fileName ? (
                <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0B7A4B]">
                  {fileName}
                </span>
              ) : null}
            </div>
            <p className="text-xs text-[#4A4A4A] mt-1.5">
              .txt / .md supported now. PDF &amp; DOCX support planned.
            </p>
          </div>

          <label className="block">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">Contract text</span>
            <textarea
              className="mt-1.5 brio-input min-h-[180px] rounded-[18px] py-3 font-mono text-xs"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste the raw contract text here..."
            />
          </label>

          {error ? (
            <p className="rounded-xl border-2 border-[#111111] bg-[#FFD1E3] px-3 py-2 text-xs font-bold text-[#D9391E]">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap justify-end gap-3 border-t-2 border-[#111111] pt-4">
            <button
              type="button"
              className="brio-btn-secondary px-5 py-2.5 text-xs min-h-[44px]"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </button>
            <button
              type="button"
              className="brio-btn-green px-6 py-2.5 text-xs min-h-[44px] disabled:opacity-50"
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending || !name || !counterparty || !value || rawText.length < 40}
            >
              {mutation.isPending ? "Uploading..." : "Analyze Contract"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
