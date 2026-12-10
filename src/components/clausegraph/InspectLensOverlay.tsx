import { useEffect } from "react";
import { useCopilot } from "./CopilotContext";
import { Target, X, Sparkles } from "lucide-react";

export function InspectLensOverlay() {
  const { isInspectModeActive, setInspectModeActive, openWithContext } = useCopilot();

  useEffect(() => {
    if (!isInspectModeActive) return;

    function handleGlobalClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("#copilot-lens-banner") || target.closest("#global-copilot-panel")) {
        return;
      }

      const element = target.closest("[data-copilot-context]") as HTMLElement | null;
      if (element) {
        e.preventDefault();
        e.stopPropagation();

        const raw = element.getAttribute("data-copilot-context");
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            openWithContext(parsed);
          } catch (err) {
            console.error("Failed to parse copilot context:", err);
          }
        }
      } else {
        const card = target.closest(".brio-card, .glass-panel, .glass-card, [role='region'], article, section") as HTMLElement | null;
        if (card) {
          const heading = card.querySelector("h1, h2, h3, h4, [class*='title']")?.textContent?.trim() || "Inspected Component";
          openWithContext({
            type: "general",
            title: heading,
            data: { textSnippet: card.innerText.slice(0, 300) },
          });
        }
      }
    }

    document.addEventListener("click", handleGlobalClick, { capture: true });
    return () => document.removeEventListener("click", handleGlobalClick, { capture: true });
  }, [isInspectModeActive, openWithContext]);

  if (!isInspectModeActive) return null;

  return (
    <>
      <div
        id="copilot-lens-banner"
        className="fixed top-4 left-1/2 z-[100] flex w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-4 py-2 text-[#111111] shadow-[4px_4px_0_#111111]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#111111] bg-[#0B7A4B] text-white">
            <Target className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B7A4B]">
              <Sparkles className="h-3 w-3" /> AI Context Lens Active
            </span>
            <p className="truncate text-xs font-semibold text-[#111111]">
              Click any card, contract, or badge to analyze with Copilot
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setInspectModeActive(false)}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-3 py-1 font-mono text-[11px] font-bold text-[#111111] hover:bg-[#FFD1E3] transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          <span>Exit (Esc)</span>
        </button>
      </div>

      <style>{`
        body {
          cursor: crosshair !important;
        }
        [data-copilot-context], .brio-card, .glass-panel, .glass-card {
          transition: outline 0.15s ease !important;
        }
        [data-copilot-context]:hover, .brio-card:hover, .glass-panel:hover, .glass-card:hover {
          outline: 3px solid #0B7A4B !important;
          outline-offset: 3px !important;
          position: relative;
        }
      `}</style>
    </>
  );
}
