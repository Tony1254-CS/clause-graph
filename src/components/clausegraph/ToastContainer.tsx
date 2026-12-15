import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useNotifications } from "@/lib/notifications.context";
import type { NotificationSeverity } from "@/lib/notifications.types";

export function ToastContainer() {
  const { toasts, dismissToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[100001] flex max-h-[85vh] w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-5 sm:bottom-5 sm:max-w-md"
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
      bg: "on-navy bg-[#082738] text-[#FDF8EC]",
      mutedText: "text-[#FDF8EC]/80",
      iconBg: "bg-[#F4E5C3] text-[#082738]",
      icon: <AlertCircle className="h-4 w-4 shrink-0" />,
      btn: "bg-[#FDF8EC] text-[#082738]",
    },
    high: {
      bg: "bg-[#F4E5C3] text-[#082738] border border-[#DEDBD1]",
      mutedText: "text-[#082738]/75",
      iconBg: "bg-[#082738] text-[#FDF8EC]",
      icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
      btn: "on-navy bg-[#082738] text-[#FDF8EC]",
    },
    medium: {
      bg: "bg-[#C4E0EB] text-[#082738] border border-[#DEDBD1]",
      mutedText: "text-[#082738]/75",
      iconBg: "bg-[#082738] text-[#FDF8EC]",
      icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
      btn: "on-navy bg-[#082738] text-[#FDF8EC]",
    },
    low: {
      bg: "bg-[#FDF8EC] text-[#082738] border border-[#DEDBD1]",
      mutedText: "text-[#082738]/75",
      iconBg: "bg-[#BDE1F5] text-[#082738]",
      icon: <Info className="h-4 w-4 shrink-0" />,
      btn: "bg-[#EEEBE5] text-[#082738]",
    },
    info: {
      bg: "bg-[#C7E3DE] text-[#082738] border border-[#DEDBD1]",
      mutedText: "text-[#082738]/80",
      iconBg: "bg-[#082738] text-[#FDF8EC]",
      icon: <CheckCircle2 className="h-4 w-4 shrink-0" />,
      btn: "on-navy bg-[#082738] text-[#FDF8EC]",
    },
  }[severity];

  return (
    <div
      className={`pointer-events-auto relative flex w-full items-start gap-3 rounded-[24px] p-4 transition-opacity duration-150 ${config.bg}`}
    >
      <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${config.iconBg}`}>
        {config.icon}
      </div>

      <div className="min-w-0 flex-1 pr-1">
        <h4 className="text-sm font-medium leading-snug">{toast.title}</h4>
        {toast.message && (
          <p className={`mt-0.5 line-clamp-2 text-xs leading-relaxed ${config.mutedText}`}>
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
            className={`mt-2.5 inline-flex min-h-[36px] items-center gap-1 rounded-full px-3.5 py-1 text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer ${config.btn}`}
          >
            {toast.actionLabel}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
