import { useRouter } from "@tanstack/react-router";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { AppShell } from "./AppShell";

export function RouteError({
  title = "Something went wrong",
  error,
  reset,
}: {
  title?: string;
  error: Error;
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <AppShell>
      <div className="mx-auto max-w-lg rounded-[24px] border-2 border-[#111111] bg-white p-8 shadow-[4px_4px_0_#111111]">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#FFD1E3] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#111111]">
          <AlertTriangle className="h-3.5 w-3.5 text-[#D9391E]" />
          Error
        </div>
        <h1 className="font-display-md mt-4 text-[#111111]">{title}</h1>
        <p className="mt-2 text-[15px] leading-[1.6] text-[#4A4A4A]">
          {error?.message || "An unexpected error occurred."}
        </p>
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="brio-btn-primary mt-6"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </AppShell>
  );
}
