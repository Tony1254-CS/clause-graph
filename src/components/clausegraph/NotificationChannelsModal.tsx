import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  Mail,
  Send,
  ShieldAlert,
  Sparkles,
  Check,
  X,
  ExternalLink,
  MessageSquare,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import { useNotifications } from "@/lib/notifications.context";

export function NotificationChannelsModal() {
  const {
    isChannelsModalOpen,
    setIsChannelsModalOpen,
    webhookConfig,
    updateWebhookConfig,
    showToast,
  } = useNotifications();

  const [slackUrl, setSlackUrl] = useState(webhookConfig.slackWebhookUrl);
  const [slackEnabled, setSlackEnabled] = useState(webhookConfig.slackEnabled);
  const [emailDigest, setEmailDigest] = useState(webhookConfig.emailDigestEnabled);
  const [emailRecipient, setEmailRecipient] = useState(webhookConfig.emailRecipient);
  const [criticalOnly, setCriticalOnly] = useState(webhookConfig.notifyOnCriticalOnly);
  const [notifyCandidates, setNotifyCandidates] = useState(webhookConfig.notifyOnRegulatoryCandidates);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isChannelsModalOpen) return null;

  const handleSave = () => {
    updateWebhookConfig({
      slackWebhookUrl: slackUrl,
      slackEnabled,
      emailDigestEnabled: emailDigest,
      emailRecipient,
      notifyOnCriticalOnly: criticalOnly,
      notifyOnRegulatoryCandidates: notifyCandidates,
    });
    setSaveSuccess(true);
    showToast({
      title: "Notification Settings Saved",
      message: "External dispatch preferences and webhook endpoints updated.",
      severity: "info",
    });
    setTimeout(() => {
      setSaveSuccess(false);
      setIsChannelsModalOpen(false);
    }, 600);
  };

  const handleSendTest = async () => {
    setIsSendingTest(true);
    // Simulate real webhook ping
    await new Promise((r) => setTimeout(r, 800));
    setIsSendingTest(false);

    showToast({
      title: "Test Alert Dispatched",
      message: slackUrl.trim()
        ? `Simulated Slack alert dispatched to webhook: ${slackUrl.substring(0, 32)}...`
        : "Simulated enterprise compliance alert dispatched to in-app stream.",
      severity: "high",
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50"
    >
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-5 sm:p-6 shadow-[6px_6px_0_#111111] text-[#111111]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#111111] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#8FE3B8] text-[#111111]">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg uppercase tracking-wide text-[#111111]">
                Alert Channels &amp; Dispatch
              </h3>
              <p className="text-xs text-[#4A4A4A]">
                Connect Slack webhooks, email digests, and incident triggers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsChannelsModalOpen(false)}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FBF6E6] text-[#111111] hover:bg-[#FFD1E3] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="mt-5 space-y-4 text-xs">
          {/* Slack Webhook Section */}
          <div className="rounded-[20px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#0B7A4B]" />
                <span className="font-bold text-sm text-[#111111]">Slack Incident Channel</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={slackEnabled}
                  onChange={(e) => setSlackEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#FFFFFF] border-2 border-[#111111] rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-[#111111] after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#8FE3B8]"></div>
              </label>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold text-[#111111] mb-1">
                Incoming Webhook URL
              </label>
              <input
                type="url"
                value={slackUrl}
                onChange={(e) => setSlackUrl(e.target.value)}
                placeholder="https://hooks.slack.com/services/T00/B00/XXXX"
                className="brio-input px-3 py-2 text-xs font-mono"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#4A4A4A]">
                Dispatches high-severity regulatory shocks &amp; blast radius alerts
              </span>
              <button
                type="button"
                onClick={handleSendTest}
                disabled={isSendingTest}
                className="brio-btn-secondary px-3 py-1.5 text-[11px] min-h-[38px]"
              >
                <Send className="h-3 w-3" />
                {isSendingTest ? "Sending..." : "Test Webhook"}
              </button>
            </div>
          </div>

          {/* Email Digest Section */}
          <div className="rounded-[20px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#0B7A4B]" />
                <span className="font-bold text-sm text-[#111111]">Compliance Email Alerts</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailDigest}
                  onChange={(e) => setEmailDigest(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#FFFFFF] border-2 border-[#111111] rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-[#111111] after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#7EC8F5]"></div>
              </label>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold text-[#111111] mb-1">
                Recipient Email Address
              </label>
              <input
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                placeholder="general-counsel@company.com"
                className="brio-input px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Alert Threshold Filters */}
          <div className="rounded-[20px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-3">
            <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
              Notification Triggers
            </h4>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={criticalOnly}
                onChange={(e) => setCriticalOnly(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-2 border-[#111111] accent-[#0B7A4B]"
              />
              <span className="text-xs text-[#111111]">
                Notify immediately on <strong>Critical Violations &amp; Repealed Acts</strong>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyCandidates}
                onChange={(e) => setNotifyCandidates(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-2 border-[#111111] accent-[#0B7A4B]"
              />
              <span className="text-xs text-[#111111]">
                Notify when new <strong>Regulatory Candidate Gazettes</strong> are discovered
              </span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t-2 border-[#111111] pt-4">
          <button
            type="button"
            onClick={() => setIsChannelsModalOpen(false)}
            className="brio-btn-secondary px-5 py-2 text-xs min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="brio-btn-green px-6 py-2 text-xs min-h-[44px]"
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Saved!
              </>
            ) : (
              "Save Preferences"
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
