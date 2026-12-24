import { useRouter } from "@tanstack/react-router";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { AppShell } from "./AppShell";

export function RouteError({
  title = "Something went wrong",
  error,
  reset,
}: {
  title?: string;
  error: unknown;
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <AppShell>
      <div className="mx-auto max-w-lg rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
          <AlertTriangle className="h-3.5 w-3.5" />
          Error
        </div>
        <h1 className="font-editorial mt-4 text-2xl text-[#082738]">{title}</h1>
        <p className="mt-2 text-base leading-6 text-[#082738]/75">
          {(error instanceof Error ? error.message : "Unexpected error") ||
            "An unexpected error occurred."}
        </p>
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="coastal-pill-btn mt-6"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </AppShell>
  );
}
