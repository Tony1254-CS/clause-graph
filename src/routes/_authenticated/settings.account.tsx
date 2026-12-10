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
      <div className="w-full max-w-[900px] flex flex-col gap-7 pb-12">
        <header className="border-b-2 border-[#111111] pb-5">
          <span className="brio-sticker bg-[#FFF08A] text-[#111111]">Account</span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl uppercase leading-tight text-[#111111]">
            Account &amp; Workspace
          </h1>
          <p className="mt-2 text-sm text-[#4A4A4A] max-w-[62ch]">
            Your profile, sign-out, and workspace controls. Only admins can delete a workspace.
          </p>
        </header>

        <section className="brio-card p-6">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B7A4B]">
            Profile
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Name" value={profile.data?.full_name ?? "—"} />
            <Field label="Email" value={profile.data?.email ?? "—"} />
            <Field label="Workspace" value={profile.data?.org?.name ?? "—"} />
            <Field label="Plan" value={(usage.data?.plan ?? "free").toUpperCase()} mono />
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t-2 border-[#111111] pt-5">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy === "signout"}
              className="brio-btn-secondary px-5 py-2.5 text-xs min-h-[44px] disabled:opacity-60"
            >
              {busy === "signout" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Sign out
            </button>
          </div>
        </section>

        {isAdmin ? (
          <section className="brio-card bg-[#FFD1E3] p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFFFFF] text-[#D9391E]">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#D9391E]">
                  Danger Zone
                </p>
                <h2 className="mt-1 font-display text-2xl uppercase text-[#111111]">Delete workspace</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#111111]/85 max-w-[62ch]">
                  This permanently removes the {orgName} workspace, all contracts, simulation
                  results, action plans, and teammates. Any active subscription will be canceled at
                  the end of the current billing period. Deletion is scheduled for 30 days from
                  now — you can cancel it any time before then from this page.
                </p>
              </div>
            </div>

            {scheduledAt ? (
              <div className="mt-5 rounded-[18px] border-2 border-[#111111] bg-[#FFFFFF] p-4">
                <p className="text-xs font-medium text-[#111111]">
                  Deletion is scheduled for{" "}
                  <span className="font-mono font-bold">{fmtDate(scheduledAt)}</span>.
                </p>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={busy === "cancel"}
                  className="mt-3 brio-btn-green px-5 py-2.5 text-xs min-h-[44px] disabled:opacity-60"
                >
                  {busy === "cancel" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Cancel deletion
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-[18px] border-2 border-[#111111] bg-[#FFFFFF] p-4 sm:p-5">
                <label className="block text-xs font-medium text-[#111111]">
                  Type{" "}
                  <span className="font-mono font-bold">{orgName}</span> to confirm
                </label>
                <input
                  className="mt-2 brio-input"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder={orgName}
                />
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={!canConfirm || busy === "delete"}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#111111] bg-[#D9391E] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer"
                >
                  {busy === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Delete workspace
                </button>
              </div>
            )}

            {error ? (
              <p className="mt-3 rounded-xl border-2 border-[#111111] bg-[#FFFFFF] p-3 text-xs font-bold text-[#D9391E]">{error}</p>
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
    <div className="rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-4">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4A4A]">
        {label}
      </p>
      <p className={`mt-1.5 text-sm font-bold text-[#111111] ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}
