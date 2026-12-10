import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useNotifications } from "@/lib/notifications.context";
import type { NotificationSeverity } from "@/lib/notifications.types";

export function ToastContainer() {
  const { toasts, dismissToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[100001] flex max-h-[85vh] w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-5 sm:right-5 sm:max-w-md"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: {
    id: string;
    title: string;
    message?: string;
    severity?: NotificationSeverity;
    actionLabel?: string;
    onAction?: () => void;
  };
  onDismiss: () => void;
}) {
  const severity = toast.severity || "info";

  const config = {
    critical: {
      bg: "bg-[#D9391E] text-white",
      mutedText: "text-white/90",
      iconBg: "bg-white text-[#D9391E]",
      icon: <AlertCircle className="h-4 w-4 shrink-0" />,
      btn: "bg-white text-[#111111] border-[#111111]",
    },
    high: {
      bg: "bg-[#FFD1E3] text-[#111111]",
      mutedText: "text-[#4A4A4A]",
      iconBg: "bg-[#D9391E] text-white",
      icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
      btn: "bg-[#111111] text-white border-[#111111]",
    },
    medium: {
      bg: "bg-[#FFF08A] text-[#111111]",
      mutedText: "text-[#4A4A4A]",
      iconBg: "bg-[#111111] text-[#FFF08A]",
      icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
      btn: "bg-[#111111] text-white border-[#111111]",
    },
    low: {
      bg: "bg-[#FFFFFF] text-[#111111]",
      mutedText: "text-[#4A4A4A]",
      iconBg: "bg-[#7EC8F5] text-[#111111]",
      icon: <Info className="h-4 w-4 shrink-0" />,
      btn: "bg-[#FBF6E6] text-[#111111] border-[#111111]",
    },
    info: {
      bg: "bg-[#8FE3B8] text-[#111111]",
      mutedText: "text-[#111111]/85",
      iconBg: "bg-[#0B7A4B] text-white",
      icon: <CheckCircle2 className="h-4 w-4 shrink-0" />,
      btn: "bg-[#111111] text-white border-[#111111]",
    },
  }[severity];

  return (
    <div
      className={`pointer-events-auto relative flex w-full items-start gap-3 rounded-[20px] border-2 border-[#111111] p-3.5 shadow-[4px_4px_0_#111111] transition-transform duration-150 ${config.bg}`}
    >
      <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#111111] ${config.iconBg}`}>
        {config.icon}
      </div>

      <div className="min-w-0 flex-1 pr-1">
        <h4 className="text-xs font-bold tracking-tight">{toast.title}</h4>
        {toast.message && (
          <p className={`mt-0.5 line-clamp-2 text-[11px] leading-relaxed ${config.mutedText}`}>
            {toast.message}
          </p>
        )}

        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className={`mt-2 inline-flex min-h-[32px] items-center gap-1 rounded-full border-2 px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-transform hover:-translate-y-0.5 cursor-pointer ${config.btn}`}
          >
            {toast.actionLabel}
          </button>
        )}
      </div>

      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-transparent hover:border-[#111111] hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
