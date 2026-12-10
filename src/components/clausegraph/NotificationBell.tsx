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
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFD1E3] text-[#D9391E]">
          <ShieldAlert className="h-4 w-4" />
        </div>
      );
    }
    if (type === "regulatory_update") {
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFF08A] text-[#111111]">
          <Sparkles className="h-4 w-4" />
        </div>
      );
    }
    if (type === "job_complete") {
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#8FE3B8] text-[#0B7A4B]">
          <FileCheck2 className="h-4 w-4" />
        </div>
      );
    }
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#7EC8F5] text-[#111111]">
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
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#111111] transition-colors cursor-pointer ${
          isOpen
            ? "bg-[#FFF08A] text-[#111111] shadow-[2px_2px_0_#111111]"
            : "bg-[#FFFFFF] text-[#111111] hover:bg-[#8FE3B8]"
        }`}
      >
        <Bell className="h-4 w-4" />

        {unreadCount > 0 && (
          <span
            className={`absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-[#111111] px-1 text-[10px] font-bold tracking-tight ${
              criticalCount > 0
                ? "bg-[#D9391E] text-white"
                : "bg-[#8FE3B8] text-[#111111]"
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
          className="z-[9999] flex w-[360px] sm:w-[420px] max-w-[calc(100vw-2rem)] flex-col rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] shadow-[6px_6px_0_#111111] overflow-hidden text-[#111111]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-[#111111] px-4 py-3 bg-[#FFF08A] shrink-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm uppercase tracking-wide text-[#111111]">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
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
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#8FE3B8] transition-colors cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsChannelsModalOpen(true);
                }}
                title="Configure alert channels & webhooks"
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#8FE3B8] transition-colors cursor-pointer"
              >
                <Sliders className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-[#111111] px-3 py-2 bg-[#FBF6E6] text-[11px] shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`rounded-full border-2 px-2.5 py-1 font-bold transition-colors cursor-pointer ${
                activeTab === "all"
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("critical")}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 font-bold transition-colors cursor-pointer ${
                activeTab === "critical"
                  ? "border-[#111111] bg-[#FFD1E3] text-[#111111]"
                  : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#D9391E]" />
              Critical
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("regulatory")}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 font-bold transition-colors cursor-pointer ${
                activeTab === "regulatory"
                  ? "border-[#111111] bg-[#FFF08A] text-[#111111]"
                  : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#111111]" />
              Regulatory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pipeline")}
              className={`rounded-full border-2 px-2.5 py-1 font-bold transition-colors cursor-pointer ${
                activeTab === "pipeline"
                  ? "border-[#111111] bg-[#8FE3B8] text-[#111111]"
                  : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
              }`}
            >
              Pipeline
            </button>
          </div>

          {/* List Content */}
          <div className="flex-1 min-h-0 overflow-y-auto divide-y-2 divide-[#111111]/15">
            {filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-xs text-[#4A4A4A]">
                <Bell className="h-8 w-8 text-[#111111] mb-2 stroke-[1.75]" />
                <p className="font-bold text-[#111111]">No notifications in this category</p>
                <p className="text-[11px] mt-0.5">All monitored statutory and contract feeds are clear.</p>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`group relative flex items-start gap-3 p-3.5 transition-colors ${
                    !notif.isRead ? "bg-[#FBF6E6]" : "bg-[#FFFFFF] hover:bg-[#FBF6E6]/60"
                  }`}
                >
                  {getNotificationIcon(notif.type, notif.severity)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h4
                          className={`text-xs font-bold truncate ${
                            !notif.isRead ? "text-[#111111]" : "text-[#4A4A4A]"
                          }`}
                        >
                          {notif.title}
                        </h4>
                        {notif.jurisdiction && (
                          <span className="shrink-0 rounded border border-[#111111] bg-[#FFFFFF] px-1.5 py-0.5 text-[9px] font-mono font-bold text-[#111111]">
                            {notif.jurisdiction}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[10px] text-[#4A4A4A] shrink-0">
                        {formatRelativeTime(notif.timestamp)}
                      </span>
                    </div>

                    <p className="mt-1 text-[11px] text-[#4A4A4A] leading-relaxed">
                      {notif.message}
                    </p>

                    {notif.metadata?.exposureUsd && (
                      <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#111111] bg-[#FFD1E3] px-2 py-0.5 text-[10px] font-mono font-bold text-[#D9391E]">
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
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-2.5 py-0.5 text-[10px] font-bold text-[#111111] hover:bg-[#FFF08A] transition-colors"
                        >
                          {notif.actionLabel || "Inspect"}
                          <ExternalLink className="h-2.5 w-2.5" />
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => handleListenNotification(notif)}
                        title={isSpeakingId(notif.id) ? "Stop reading" : "Listen to notification"}
                        className={`inline-flex min-h-[30px] items-center gap-1 rounded-full border-2 border-[#111111] px-2.5 py-0.5 text-[10px] font-bold transition-colors cursor-pointer ${
                          isSpeakingId(notif.id)
                            ? "bg-[#0B7A4B] text-white"
                            : "bg-[#FFFFFF] text-[#111111] hover:bg-[#8FE3B8]"
                        }`}
                      >
                        {isSpeakingId(notif.id) ? (
                          <>
                            <Pause className="h-2.5 w-2.5 fill-current" />
                            Reading...
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-2.5 w-2.5" />
                            Listen
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAskCopilot(notif)}
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 text-[10px] font-bold text-[#111111] hover:bg-[#0B7A4B] hover:text-white transition-colors cursor-pointer"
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
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 text-[10px] font-bold text-[#111111] hover:bg-[#FFD1E3] transition-colors cursor-pointer"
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
                            className="p-1.5 rounded-full text-[#4A4A4A] hover:bg-[#8FE3B8] hover:text-[#111111] transition-colors cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteNotification(notif.id)}
                          title="Dismiss notification"
                          className="p-1.5 rounded-full text-[#4A4A4A] hover:bg-[#FFD1E3] hover:text-[#D9391E] transition-colors cursor-pointer"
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
          <div className="border-t-2 border-[#111111] px-4 py-2.5 bg-[#FBF6E6] flex items-center justify-between text-[11px] font-medium text-[#4A4A4A] shrink-0">
            <span>Enterprise Statutory Watcher</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsChannelsModalOpen(true);
              }}
              className="font-bold text-[#0B7A4B] hover:underline inline-flex items-center gap-1 text-[11px] cursor-pointer"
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
