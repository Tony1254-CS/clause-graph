import { getStoredUser } from "./auth-client";
import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import type {
  LegalNotification,
  ToastItem,
  WebhookConfig,
  NotificationType,
  NotificationSeverity,
} from "./notifications.types";

const INITIAL_NOTIFICATIONS: LegalNotification[] = [];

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

const STORAGE_KEY_NOTIFS = "clausegraph_notifications_v2";
const STORAGE_KEY_CONFIG = "clausegraph_webhook_config_v2";

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const account = getStoredUser();
  const notificationsKey = `${STORAGE_KEY_NOTIFS}:${account?.orgId ?? "anonymous"}`;
  const configKey = `${STORAGE_KEY_CONFIG}:${account?.orgId ?? "anonymous"}`;
  const [notifications, setNotifications] = useState<LegalNotification[]>(() => {
    if (typeof window === "undefined") return INITIAL_NOTIFICATIONS;
    try {
      const stored = localStorage.getItem(notificationsKey);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return INITIAL_NOTIFICATIONS;
  });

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

  // Sync notifications to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(notificationsKey, JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications, notificationsKey]);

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

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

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

      setNotifications((prev) => [newNotif, ...prev]);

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
