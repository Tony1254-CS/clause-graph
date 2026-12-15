import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Terminal, Copy, Check, Download, FileCode, PlayCircle } from "lucide-react";
import { generateComplianceCode, type ComplianceCode, type Stack } from "@/lib/compliance-code.functions";

type Props = {
  regulationText: string;
  gap: string;
  regulationId?: string;
  simulationRunId?: string;
  className?: string;
};

function useTyping(text: string, enabled: boolean, cps = 260) {
  const [out, setOut] = useState(enabled ? "" : text);
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    if (!enabled) {
      setOut(text);
      return;
    }
    setOut("");
    const start = performance.now();
    const step = (now: number) => {
      const chars = Math.min(text.length, Math.floor(((now - start) / 1000) * cps));
      setOut(text.slice(0, chars));
      if (chars < text.length) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [text, enabled, cps]);
  return { out, done: out.length === text.length, skip: () => setOut(text) };
}

const EXT: Record<string, string> = { python: "py", bash: "sh", terraform: "tf", yaml: "yaml" };

function CodeBlock({ code, language, animate }: { code: string; language: string; animate: boolean }) {
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const { out, done, skip } = useTyping(code, animate && !reducedMotion);
  return (
    <div className="relative">
      <pre className="max-h-[420px] overflow-auto rounded-[20px] border border-[#DEDBD1] bg-[#EEEBE5] p-5 font-mono text-xs leading-[1.6] text-[#082738] whitespace-pre">
        <code>{out}</code>
        {!done && <span className="ml-0.5 inline-block h-4 w-2 translate-y-[3px] bg-[#082738]" />}
      </pre>
      {!done && (
        <button
          onClick={skip}
          className="absolute right-3 top-3 rounded-full bg-[#FDF8EC] px-3 py-1 text-xs font-medium text-[#082738] hover:bg-[#C4E0EB] cursor-pointer"
        >
          Skip &rarr;
        </button>
      )}
      <span className="absolute bottom-3 right-3 rounded-full bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#082738]">
        {language}
      </span>
    </div>
  );
}

export function ComplianceCodePanel({ regulationText, gap, regulationId, simulationRunId, className }: Props) {
  const run = useServerFn(generateComplianceCode);
  const [stack, setStack] = useState<Stack>("aws");
  const [tab, setTab] = useState<"audit" | "remediation">("audit");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [artifact, setArtifact] = useState<ComplianceCode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function onGenerate() {
    if (status === "loading") return;
    setStatus("loading");
    setArtifact(null);
    setError(null);
    try {
      const res = await run({ data: { regulationText, gap, stack, regulationId, simulationRunId } });
      setArtifact(res);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate compliance code");
      setStatus("error");
    }
  }

  const active = useMemo(() => {
    if (!artifact) return null;
    return tab === "audit" ? artifact.audit_script : artifact.remediation;
  }, [artifact, tab]);

  async function onCopy() {
    if (!active) return;
    await navigator.clipboard.writeText(active.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function onDownload() {
    if (!active) return;
    const ext = EXT[active.language] ?? "txt";
    const blob = new Blob([active.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tab}-${stack}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (status === "idle") {
    return (
      <div className={`flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 ${className ?? ""}`}>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#082738]/70">
            <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} /> Compliance-as-Code
          </p>
          <p className="mt-1 text-sm font-medium text-[#082738]">
            Generate an executable audit + IaC remediation for this gap.
          </p>
          <p className="mt-0.5 text-xs text-[#082738]/70 truncate">Gap: {gap}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div role="tablist" className="flex rounded-full bg-[#EEEBE5] p-1">
            {(["aws", "gcp", "azure"] as const).map((s) => (
              <button
                key={s}
                role="tab"
                aria-selected={stack === s}
                onClick={() => setStack(s)}
                className={`min-h-[36px] rounded-full px-3.5 py-1 font-mono text-xs font-medium uppercase transition-colors cursor-pointer ${
                  stack === s ? "bg-[#082738] text-[#FDF8EC]" : "text-[#082738] hover:bg-[#C4E0EB]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            onClick={onGenerate}
            className="coastal-pill-btn min-h-[44px] px-5 text-sm"
          >
            <PlayCircle className="h-4 w-4" strokeWidth={1.75} />
            Generate
          </button>
        </div>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className={`flex items-center gap-3 rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 ${className ?? ""}`}>
        <Loader2 className="h-4 w-4 animate-spin text-[#082738]" strokeWidth={2} />
        <p className="text-sm text-[#082738]/75">Compiling audit script and remediation IaC...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={`rounded-[24px] border border-[#DEDBD1] bg-[#F4E5C3] p-6 ${className ?? ""}`}>
        <p className="text-sm font-medium text-[#082738]">{error}</p>
        <button
          onClick={onGenerate}
          className="coastal-pill-outline mt-3 min-h-[44px] px-4 text-sm"
        >
          Retry &rarr;
        </button>
      </div>
    );
  }

  if (!artifact) return null;

  return (
    <div className={`flex flex-col gap-5 rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8 ${className ?? ""}`}>
      <header className="flex items-start justify-between gap-4 flex-wrap border-b border-[#DEDBD1] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C4E0EB] px-3 py-1 text-xs font-medium text-[#082738]">
            <FileCode className="h-3.5 w-3.5" strokeWidth={1.75} /> Compliance-as-Code &middot; {stack.toUpperCase()}
          </span>
          <h3 className="font-editorial mt-3 text-2xl text-[#082738]">
            Executable remediation
          </h3>
          <p className="mt-1 font-mono text-xs text-[#082738]/65">
            {new Date().toLocaleString()}
            {artifact.fallback && " · demo fallback"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onCopy}
            className="coastal-pill-outline min-h-[44px] px-4 text-sm"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2} /> Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" strokeWidth={1.75} /> Copy
              </>
            )}
          </button>
          <button
            onClick={onDownload}
            className="coastal-pill-btn min-h-[44px] px-5 text-sm"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} /> Download
          </button>
        </div>
      </header>

      <div role="tablist" className="flex rounded-full bg-[#EEEBE5] p-1 self-start">
        {(["audit", "remediation"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`min-h-[38px] rounded-full px-4 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
              tab === k ? "bg-[#082738] text-[#FDF8EC]" : "text-[#082738] hover:bg-[#C4E0EB]"
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {active && (
        <>
          <p className="text-sm leading-6 text-[#082738]/75">{active.description}</p>
          <CodeBlock code={active.code} language={active.language} animate={status === "done"} />
        </>
      )}

      {artifact.test_cases.length > 0 && (
        <section>
          <p className="mb-2 text-xs font-medium text-[#082738]/70">
            Test cases
          </p>
          <ul className="flex flex-col gap-2">
            {artifact.test_cases.map((t, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-[#082738]">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#082738]" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
