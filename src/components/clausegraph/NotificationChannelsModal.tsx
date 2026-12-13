import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Mail,
  Send,
  X,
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
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#082738]/40 p-4"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 text-[#082738] sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#DEDBD1] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C7E3DE] text-[#082738]">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-editorial text-xl text-[#082738]">
                Alert Channels &amp; Dispatch
              </h3>
              <p className="text-xs text-[#082738]/70">
                Connect Slack webhooks, email digests, and incident triggers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsChannelsModalOpen(false)}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEEBE5] text-[#082738] hover:bg-[#C4E0EB] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="mt-5 space-y-4 text-sm">
          {/* Slack Webhook Section */}
          <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#082738]" />
                <span className="font-medium text-[#082738]">Slack Incident Channel</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={slackEnabled}
                  onChange={(e) => setSlackEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="h-6 w-11 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] peer peer-checked:bg-[#082738] peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-[#FDF8EC] after:transition-all"></div>
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#082738]/75">
                Incoming Webhook URL
              </label>
              <input
                type="url"
                value={slackUrl}
                onChange={(e) => setSlackUrl(e.target.value)}
                placeholder="https://hooks.slack.com/services/T00/B00/XXXX"
                className="coastal-input w-full font-mono text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-xs text-[#082738]/70">
                Dispatches high-severity regulatory shocks &amp; blast radius alerts
              </span>
              <button
                type="button"
                onClick={handleSendTest}
                disabled={isSendingTest}
                className="coastal-pill-outline min-h-[40px] px-4 text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                {isSendingTest ? "Sending..." : "Test webhook"}
              </button>
            </div>
          </div>

          {/* Email Digest Section */}
          <div className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#082738]" />
                <span className="font-medium text-[#082738]">Compliance Email Alerts</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailDigest}
                  onChange={(e) => setEmailDigest(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="h-6 w-11 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] peer peer-checked:bg-[#082738] peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-[#FDF8EC] after:transition-all"></div>
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#082738]/75">
                Recipient Email Address
              </label>
              <input
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                placeholder="general-counsel@company.com"
                className="coastal-input w-full text-sm"
              />
            </div>
          </div>

          {/* Alert Threshold Filters */}
          <div className="rounded-[24px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 space-y-3">
            <h4 className="text-xs font-medium text-[#082738]/75">
              Notification triggers
            </h4>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={criticalOnly}
                onChange={(e) => setCriticalOnly(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border border-[#DEDBD1] accent-[#082738]"
              />
              <span className="text-xs text-[#082738]">
                Notify immediately on <strong>Critical Violations &amp; Repealed Acts</strong>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyCandidates}
                onChange={(e) => setNotifyCandidates(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border border-[#DEDBD1] accent-[#082738]"
              />
              <span className="text-xs text-[#082738]">
                Notify when new <strong>Regulatory Candidate Gazettes</strong> are discovered
              </span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#DEDBD1] pt-5">
          <button
            type="button"
            onClick={() => setIsChannelsModalOpen(false)}
            className="coastal-pill-outline min-h-[44px] px-5 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="coastal-pill-btn min-h-[44px] px-6 text-sm"
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Saved
              </>
            ) : (
              "Save preferences"
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
