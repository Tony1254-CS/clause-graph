import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2 } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { AppShell } from "@/components/clausegraph/AppShell";
import { profileQuery, myRoleQuery } from "@/data/queries";
import { getOrgUsage } from "@/lib/billing.functions";
import { RouteError } from "@/components/clausegraph/RouteError";
import {
  requestWorkspaceDeletion,
  cancelWorkspaceDeletion,
} from "@/lib/account.functions";

export const Route = createFileRoute("/_authenticated/settings/account")({
  head: () => ({
    meta: [
      { title: "Account — ClauseGraph" },
      { name: "description", content: "Manage your ClauseGraph account and workspace." },
      { property: "og:title", content: "Account — ClauseGraph" },
      { property: "og:description", content: "Manage your account and workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountPage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Account settings unavailable" error={error} reset={reset} />
  ),
});

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function AccountPage() {
  const qc = useQueryClient();
  const profile = useQuery(profileQuery);
  const role = useQuery(myRoleQuery);
  const getUsage = useServerFn(getOrgUsage);
  const usage = useQuery({ queryKey: ["org-usage"], queryFn: () => getUsage() });

  const requestDelete = useServerFn(requestWorkspaceDeletion);
  const cancelDelete = useServerFn(cancelWorkspaceDeletion);

  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState<"delete" | "cancel" | "signout" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = role.data === "admin";
  const scheduledAt = usage.data?.deletion_scheduled_at ?? null;
  const orgName = profile.data?.org?.name ?? "workspace";
  const canConfirm = confirm.trim().toLowerCase() === orgName.trim().toLowerCase();

  async function handleDelete() {
    setError(null);
    setBusy("delete");
    try {
      await requestDelete();
      await qc.invalidateQueries({ queryKey: ["org-usage"] });
      setConfirm("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Deletion failed");
    } finally {
      setBusy(null);
    }
  }

  async function handleCancel() {
    setError(null);
    setBusy("cancel");
    try {
      await cancelDelete();
      await qc.invalidateQueries({ queryKey: ["org-usage"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cancel failed");
    } finally {
      setBusy(null);
    }
  }

  async function handleSignOut() {
    setBusy("signout");
    await signOut();
    window.location.assign("/auth");
  }

  return (
    <AppShell>
      <div className="w-full max-w-[900px] flex flex-col gap-6 pb-12">
        <header className="border-b border-[#DEDBD1] pb-5">
          <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
            Account &amp; workspace
          </h1>
          <p className="mt-1.5 text-[14px] text-[#082738]/70">
            Manage your personal sign-in, active workspace details, and organization lifecycle.
          </p>
        </header>

        <section className="coastal-card p-6">
          <p className="text-[12px] font-semibold text-[#082738]/75">
            Profile
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Name" value={profile.data?.full_name ?? "—"} />
            <Field label="Email" value={profile.data?.email ?? "—"} />
            <Field label="Workspace" value={profile.data?.org?.name ?? "—"} />
            <Field label="Plan" value={(usage.data?.plan ?? "free").toUpperCase()} mono />
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-[#DEDBD1] pt-5">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy === "signout"}
              className="coastal-pill-outline px-5 py-2.5 text-[13px] font-medium min-h-[44px] inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {busy === "signout" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Sign out
            </button>
          </div>
        </section>

        {isAdmin ? (
          <section className="rounded-[12px] border border-[#082738]/25 bg-[#F4E5C3] p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#082738]/75">
                  Danger zone
                </p>
                <h2 className="mt-1 font-editorial text-[22px] text-[#082738]">Delete workspace</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#082738]/80 max-w-[62ch]">
                  This permanently removes the {orgName} workspace, all contracts, simulation
                  results, action plans, and teammates. Any active subscription will be canceled at
                  the end of the current billing period. Deletion is scheduled for 30 days from
                  now — you can cancel it any time before then from this page.
                </p>
              </div>
            </div>

            {scheduledAt ? (
              <div className="mt-5 rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] p-4">
                <p className="text-[13px] font-medium text-[#082738]">
                  Deletion is scheduled for{" "}
                  <span className="font-mono font-semibold">{fmtDate(scheduledAt)}</span>.
                </p>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={busy === "cancel"}
                  className="mt-3 coastal-pill-btn px-5 py-2.5 text-[13px] font-medium min-h-[44px] inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {busy === "cancel" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Cancel deletion
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-[12px] border border-[#DEDBD1] bg-[#FDF8EC] p-4 sm:p-5">
                <label className="block text-[13px] font-medium text-[#082738]">
                  Type{" "}
                  <span className="font-mono font-semibold">{orgName}</span> to confirm
                </label>
                <input
                  className="mt-2 coastal-input w-full"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder={orgName}
                />
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={!canConfirm || busy === "delete"}
                  className="on-navy mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#082738] bg-[#082738] px-5 py-2.5 text-[13px] font-medium text-[#FDF8EC] hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer"
                >
                  {busy === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Delete workspace
                </button>
              </div>
            )}

            {error ? (
              <p className="mt-3 rounded-[10px] border border-[#082738]/25 bg-[#FDF8EC] p-3 text-[12px] font-medium text-[#082738]">{error}</p>
            ) : null}
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4">
      <p className="text-[11px] font-medium text-[#082738]/65">
        {label}
      </p>
      <p className={`mt-1.5 text-[14px] font-semibold text-[#082738] ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}
