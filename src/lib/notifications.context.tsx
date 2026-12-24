import { getStoredUser } from "./auth-client";
import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getNotificationsFn } from "./notifications.functions";
import type {
  LegalNotification,
  ToastItem,
  WebhookConfig,
  NotificationType,
  NotificationSeverity,
} from "./notifications.types";

const DEFAULT_WEBHOOK_CONFIG: WebhookConfig = {
  slackWebhookUrl: "",
  slackEnabled: false,
  emailDigestEnabled: false,
  emailRecipient: "",
  notifyOnCriticalOnly: true,
  notifyOnRegulatoryCandidates: true,
  notifyOnContractExtraction: false,
};

interface NotificationContextValue {
  notifications: LegalNotification[];
  unreadCount: number;
  criticalCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (notif: Omit<LegalNotification, "id" | "timestamp" | "isRead">) => void;
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  webhookConfig: WebhookConfig;
  updateWebhookConfig: (config: Partial<WebhookConfig>) => void;
  isChannelsModalOpen: boolean;
  setIsChannelsModalOpen: (open: boolean) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

const STORAGE_KEY_SEEN = "clausegraph_notifications_seen_v2";
const REFRESH_MS = 60_000;

type SeenState = { read: string[]; deleted: string[] };

function loadSeen(): SeenState {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_SEEN) ?? "null");
    if (Array.isArray(stored?.read) && Array.isArray(stored?.deleted)) return stored;
  } catch {
    // Storage is unavailable or unreadable: show everything as unread.
  }
  return { read: [], deleted: [] };
}
const STORAGE_KEY_CONFIG = "clausegraph_webhook_config_v2";

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  // One browser can hold several workspaces, so each keeps its own channel settings.
  const configKey = `${STORAGE_KEY_CONFIG}:${getStoredUser()?.orgId ?? "anonymous"}`;
  // Alerts come from the server; only "read" and "deleted" are kept in this browser.
  const fetchNotifications = useServerFn(getNotificationsFn);
  const { data: fromServer } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => fetchNotifications(),
    refetchInterval: REFRESH_MS,
    retry: false,
    enabled: typeof window !== "undefined",
  });
  const [localNotifications, setLocalNotifications] = useState<LegalNotification[]>([]);
  const [seen, setSeen] = useState<SeenState>({ read: [], deleted: [] });
  useEffect(() => setSeen(loadSeen()), []);

  const updateSeen = useCallback((change: (prev: SeenState) => SeenState) => {
    setSeen((prev) => {
      const next = change(prev);
      try {
        localStorage.setItem(STORAGE_KEY_SEEN, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const notifications = useMemo<LegalNotification[]>(() => {
    const read = new Set(seen.read);
    const deleted = new Set(seen.deleted);
    return [...localNotifications, ...(fromServer ?? []).map((n) => ({ ...n, isRead: false }))]
      .filter((n) => !deleted.has(n.id))
      .map((n) => ({ ...n, isRead: n.isRead || read.has(n.id) }));
  }, [fromServer, localNotifications, seen]);

  const [webhookConfig, setWebhookConfig] = useState<WebhookConfig>(() => {
    if (typeof window === "undefined") return DEFAULT_WEBHOOK_CONFIG;
    try {
      const stored = localStorage.getItem(configKey);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return DEFAULT_WEBHOOK_CONFIG;
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isChannelsModalOpen, setIsChannelsModalOpen] = useState(false);

  // Sync webhook config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(configKey, JSON.stringify(webhookConfig));
    } catch {
      // ignore
    }
  }, [webhookConfig, configKey]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const criticalCount = useMemo(
    () =>
      notifications.filter((n) => !n.isRead && (n.severity === "critical" || n.severity === "high"))
        .length,
    [notifications],
  );

  const markAsRead = useCallback(
    (id: string) => updateSeen((prev) => ({ ...prev, read: [...new Set([...prev.read, id])] })),
    [updateSeen],
  );

  const markAllAsRead = useCallback(
    () => updateSeen((prev) => ({ ...prev, read: notifications.map((n) => n.id) })),
    [updateSeen, notifications],
  );

  const deleteNotification = useCallback(
    (id: string) =>
      updateSeen((prev) => ({ ...prev, deleted: [...new Set([...prev.deleted, id])] })),
    [updateSeen],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toastInput: Omit<ToastItem, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const newToast: ToastItem = { ...toastInput, id };
      setToasts((prev) => [...prev.slice(-4), newToast]); // Keep maximum 5 toasts

      const duration = toastInput.durationMs ?? 4500;
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    },
    [dismissToast],
  );

  const addNotification = useCallback(
    (notif: Omit<LegalNotification, "id" | "timestamp" | "isRead">) => {
      const newNotif: LegalNotification = {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toISOString(),
        isRead: false,
      };

      setLocalNotifications((prev) => [newNotif, ...prev]);

      // Also trigger a global toast
      showToast({
        title: newNotif.title,
        message: newNotif.message,
        severity: newNotif.severity,
        actionLabel: newNotif.actionLabel,
        onAction: newNotif.actionUrl
          ? () => {
              if (typeof window !== "undefined") {
                window.location.href = newNotif.actionUrl!;
              }
            }
          : undefined,
      });
    },
    [showToast],
  );

  const updateWebhookConfig = useCallback((newConfig: Partial<WebhookConfig>) => {
    setWebhookConfig((prev) => ({ ...prev, ...newConfig }));
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      criticalCount,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      addNotification,
      toasts,
      showToast,
      dismissToast,
      webhookConfig,
      updateWebhookConfig,
      isChannelsModalOpen,
      setIsChannelsModalOpen,
    }),
    [
      notifications,
      unreadCount,
      criticalCount,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      addNotification,
      toasts,
      showToast,
      dismissToast,
      webhookConfig,
      updateWebhookConfig,
      isChannelsModalOpen,
      setIsChannelsModalOpen,
    ],
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return ctx;
}
