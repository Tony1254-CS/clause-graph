import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  CheckCheck,
  Sliders,
  ShieldAlert,
  Sparkles,
  FileCheck2,
  Clock,
  ExternalLink,
  Bot,
  Trash2,
  Check,
  AlertTriangle,
  Info,
  Volume2,
  Pause,
  GitCompare,
} from "lucide-react";
import { useNotifications } from "@/lib/notifications.context";
import { useCopilot } from "./CopilotContext";
import { useVoice } from "@/lib/voice.context";
import type { LegalNotification, NotificationType } from "@/lib/notifications.types";

export function NotificationBell() {
  const {
    notifications,
    unreadCount,
    criticalCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    setIsChannelsModalOpen,
  } = useNotifications();

  const { openWithPrompt } = useCopilot();
  const { speak, isSpeakingId } = useVoice();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "critical" | "regulatory" | "pipeline">("all");
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; right: number } | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const updateCoords = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({
      top: rect.bottom + 8,
      right: window.innerWidth - rect.right,
    });
  };

  useEffect(() => {
    if (isOpen) {
      updateCoords();
      window.addEventListener("resize", updateCoords);
      window.addEventListener("scroll", updateCoords, true);
    }
    return () => {
      window.removeEventListener("resize", updateCoords);
      window.removeEventListener("scroll", updateCoords, true);
    };
  }, [isOpen]);

  const handleListenNotification = (notif: LegalNotification) => {
    markAsRead(notif.id);
    const exposureText = notif.metadata?.exposureUsd
      ? `Direct financial exposure is ${notif.metadata.exposureUsd.toLocaleString()} dollars.`
      : "";
    const textToSpeak = `${notif.title}. ${notif.message}. ${exposureText}`;
    speak(textToSpeak, { id: notif.id });
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (activeTab === "critical") {
        return item.severity === "critical" || item.severity === "high" || item.type === "critical_violation";
      }
      if (activeTab === "regulatory") {
        return item.type === "regulatory_update";
      }
      if (activeTab === "pipeline") {
        return item.type === "job_complete" || item.type === "contract_lifecycle";
      }
      return true;
    });
  }, [notifications, activeTab]);

  const handleAskCopilot = (notif: LegalNotification) => {
    setIsOpen(false);
    markAsRead(notif.id);
    const prompt =
      notif.suggestedPrompt ||
      `Explain the compliance impact of notification: "${notif.title}". How should our legal team remediate it?`;
    openWithPrompt(prompt);
  };

  const formatRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  const getNotificationIcon = (type: NotificationType, severity: string) => {
    if (severity === "critical" || type === "critical_violation") {
      return (
        <div className="on-navy flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC]">
          <ShieldAlert className="h-4 w-4" />
        </div>
      );
    }
    if (type === "regulatory_update") {
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4E5C3] text-[#082738]">
          <Sparkles className="h-4 w-4" />
        </div>
      );
    }
    if (type === "job_complete") {
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C7E3DE] text-[#082738]">
          <FileCheck2 className="h-4 w-4" />
        </div>
      );
    }
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C4E0EB] text-[#082738]">
        <Clock className="h-4 w-4" />
      </div>
    );
  };

  return (
    <div className="relative inline-flex items-center">
      {/* Trigger Button in TopBar */}
      <button
        ref={triggerRef}
        type="button"
        id="notification-bell-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="View compliance notifications"
        aria-expanded={isOpen}
        className={`relative inline-flex h-12 w-12 items-center justify-center rounded-full transition-opacity hover:opacity-85 cursor-pointer ${
          isOpen
            ? "on-navy bg-[#082738] text-[#FDF8EC]"
            : "bg-[#FDF8EC] text-[#082738]"
        }`}
      >
        <Bell className="h-5 w-5" strokeWidth={1.75} />

        {unreadCount > 0 && (
          <span
            className={`absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-medium ${
              criticalCount > 0
                ? "bg-[#082738] text-[#FDF8EC]"
                : "bg-[#F4E5C3] text-[#082738] border border-[#082738]/20"
            }`}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && isMounted && coords && createPortal(
        <div
          ref={dropdownRef}
          style={{
            position: "fixed",
            top: `${coords.top}px`,
            right: `${Math.max(16, coords.right)}px`,
            maxHeight: `min(540px, calc(100vh - ${coords.top + 32}px))`,
          }}
          className="z-[9999] flex w-[360px] sm:w-[420px] max-w-[calc(100vw-2rem)] flex-col rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden text-[#082738]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#DEDBD1] bg-[#BDE1F5] px-5 py-3.5 shrink-0">
            <div className="flex items-center gap-2">
              <h3 className="font-editorial text-lg text-[#082738]">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#082738] px-2.5 py-0.5 text-xs font-medium text-[#FDF8EC]">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  title="Mark all as read"
                  aria-label="Mark all as read"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF8EC] text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <CheckCheck className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsChannelsModalOpen(true);
                }}
                title="Configure alert channels & webhooks"
                aria-label="Configure alert channels and webhooks"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF8EC] text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
              >
                <Sliders className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#DEDBD1] bg-[#EEEBE5]/60 px-4 py-2.5 text-xs shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`min-h-[32px] rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
                activeTab === "all"
                  ? "bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738]/75 hover:bg-[#FDF8EC]"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("critical")}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
                activeTab === "critical"
                  ? "bg-[#F4E5C3] text-[#082738]"
                  : "text-[#082738]/75 hover:bg-[#FDF8EC]"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#082738]" />
              Critical
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("regulatory")}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
                activeTab === "regulatory"
                  ? "bg-[#C4E0EB] text-[#082738]"
                  : "text-[#082738]/75 hover:bg-[#FDF8EC]"
              }`}
            >
              Regulatory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pipeline")}
              className={`min-h-[32px] rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
                activeTab === "pipeline"
                  ? "bg-[#C7E3DE] text-[#082738]"
                  : "text-[#082738]/75 hover:bg-[#FDF8EC]"
              }`}
            >
              Pipeline
            </button>
          </div>

          {/* List Content */}
          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#DEDBD1]">
            {filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-sm text-[#082738]/70">
                <Bell className="h-7 w-7 text-[#082738]/60 mb-2 stroke-[1.5]" />
                <p className="font-medium text-[#082738]">No notifications in this category</p>
                <p className="text-xs mt-1">All monitored statutory and contract feeds are clear.</p>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`group relative flex items-start gap-3 p-4 transition-colors ${
                    !notif.isRead ? "bg-[#EEEBE5]/60" : "bg-[#FDF8EC] hover:bg-[#EEEBE5]/30"
                  }`}
                >
                  {getNotificationIcon(notif.type, notif.severity)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h4
                          className={`text-sm truncate ${
                            !notif.isRead ? "font-medium text-[#082738]" : "text-[#082738]/75"
                          }`}
                        >
                          {notif.title}
                        </h4>
                        {notif.jurisdiction && (
                          <span className="shrink-0 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-2 py-0.5 text-[10px] font-mono text-[#082738]">
                            {notif.jurisdiction}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#082738]/60 shrink-0">
                        {formatRelativeTime(notif.timestamp)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#082738]/75 leading-relaxed">
                      {notif.message}
                    </p>

                    {notif.metadata?.exposureUsd && (
                      <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#F4E5C3] px-2.5 py-0.5 text-[11px] font-mono text-[#082738]">
                        Exposure: ${notif.metadata.exposureUsd.toLocaleString()} USD
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pt-0.5">
                      {notif.actionUrl && (
                        <Link
                          to={notif.actionUrl}
                          onClick={() => {
                            markAsRead(notif.id);
                            setIsOpen(false);
                          }}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3 py-0.5 text-xs font-medium text-[#082738] hover:bg-[#C4E0EB] transition-colors"
                        >
                          {notif.actionLabel || "Inspect"}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => handleListenNotification(notif)}
                        title={isSpeakingId(notif.id) ? "Stop reading" : "Listen to notification"}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-full px-3 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                          isSpeakingId(notif.id)
                            ? "bg-[#082738] text-[#FDF8EC]"
                            : "bg-[#EEEBE5] text-[#082738] hover:bg-[#C7E3DE]"
                        }`}
                      >
                        {isSpeakingId(notif.id) ? (
                          <>
                            <Pause className="h-3 w-3 fill-current" />
                            Reading...
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" />
                            Listen
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAskCopilot(notif)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[#C7E3DE] px-3 py-0.5 text-xs font-medium text-[#082738] hover:bg-[#BDE1F5] transition-colors cursor-pointer"
                      >
                        <Bot className="h-3 w-3" />
                        Ask Copilot
                      </button>

                      {(notif.severity === "critical" || notif.type === "critical_violation") && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            window.dispatchEvent(new CustomEvent("clausegraph:open_redline_modal"));
                          }}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[#F4E5C3] px-3 py-0.5 text-xs font-medium text-[#082738] hover:bg-[#BDE1F5] transition-colors cursor-pointer"
                        >
                          <GitCompare className="h-3 w-3" />
                          Auto Redline
                        </button>
                      )}

                      <div className="ml-auto flex items-center gap-1">
                        {!notif.isRead && (
                          <button
                            type="button"
                            onClick={() => markAsRead(notif.id)}
                            title="Mark as read"
                            className="p-1.5 rounded-full text-[#082738]/70 hover:bg-[#C7E3DE] hover:text-[#082738] transition-colors cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteNotification(notif.id)}
                          title="Dismiss notification"
                          className="p-1.5 rounded-full text-[#082738]/70 hover:bg-[#F4E5C3] hover:text-[#082738] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-[#DEDBD1] bg-[#EEEBE5]/60 px-4 py-3 flex items-center justify-between text-xs text-[#082738]/75 shrink-0">
            <span>Enterprise Statutory Watcher</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsChannelsModalOpen(true);
              }}
              className="font-medium text-[#082738] hover:underline underline-offset-4 inline-flex items-center gap-1 cursor-pointer"
            >
              Slack &amp; Webhooks &rarr;
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
