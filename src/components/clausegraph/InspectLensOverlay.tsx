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
        const card = target.closest("[role='region'], article, section") as HTMLElement | null;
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
        className="fixed top-4 left-1/2 z-[100] flex w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-[#DEDBD1] bg-[#C4E0EB] px-4 py-2 text-[#082738]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="on-navy flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC]">
            <Target className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#082738]">
              <Sparkles className="h-3 w-3" /> AI Context Lens Active
            </span>
            <p className="truncate text-xs text-[#082738]/75">
              Click any card, contract, or badge to analyze with Copilot
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setInspectModeActive(false)}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-[#FDF8EC] px-3.5 py-1 text-xs font-medium text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          <span>Exit (Esc)</span>
        </button>
      </div>

      <style>{`
        body {
          cursor: crosshair !important;
        }
        [data-copilot-context] {
          transition: outline 0.15s ease !important;
        }
        [data-copilot-context]:hover {
          outline: 2px solid #082738 !important;
          outline-offset: 2px !important;
          position: relative;
        }
      `}</style>
    </>
  );
}
