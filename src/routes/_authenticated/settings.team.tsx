import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { 
  UserMinus, 
  Mail, 
  ShieldCheck, 
  Users, 
  UserPlus, 
  CheckCircle2, 
  AlertCircle,
  Shield,
  Clock,
  Sparkles
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { teamMembersQuery, myRoleQuery, profileQuery } from "@/data/queries";
import { inviteTeammate, removeTeammate } from "@/lib/team.functions";
import { handlePlanLimitError } from "@/components/PlanLimitDialog";
import { RouteError } from "@/components/clausegraph/RouteError";

export const Route = createFileRoute("/_authenticated/settings/team")({
  head: () => ({
    meta: [
      { title: "Team & Access Governance — ClauseGraph" },
      { name: "description", content: "Manage teammates, roles, and administrative seats for your organization." },
      { property: "og:title", content: "Team & Access Governance — ClauseGraph" },
      { property: "og:description", content: "Manage teammates, roles, and administrative seats for your organization." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(teamMembersQuery),
      context.queryClient.ensureQueryData(myRoleQuery),
      context.queryClient.ensureQueryData(profileQuery),
    ]),
  component: TeamPage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Team settings unavailable" error={error} reset={reset} />
  ),
});

function getInitials(name?: string | null, email?: string | null): string {
  if (name && name.trim()) {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (email) return email.slice(0, 2).toUpperCase();
  return "CG";
}

function TeamPage() {
  const { data: members } = useSuspenseQuery(teamMembersQuery);
  const { data: myRole } = useSuspenseQuery(myRoleQuery);
  const { data: profile } = useSuspenseQuery(profileQuery);
  const isAdmin = myRole === "admin";

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const qc = useQueryClient();
  const invite = useServerFn(inviteTeammate);
  const remove = useServerFn(removeTeammate);

  const inviteMut = useMutation({
    mutationFn: () => invite({ data: { email, fullName } }),
    onSuccess: () => {
      setEmail("");
      setFullName("");
      setError(null);
      setNotice("Invitation dispatched successfully.");
      setTimeout(() => setNotice(null), 4000);
      qc.invalidateQueries({ queryKey: ["team-members"] });
    },
    onError: (err) => {
      setNotice(null);
      if (handlePlanLimitError(err, "seats")) {
        setError(null);
        return;
      }
      setError(err instanceof Error ? err.message : "Invite failed");
    },
  });

  const removeMut = useMutation({
    mutationFn: (userId: string) => remove({ data: { userId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["team-members"] }),
  });

  const adminCount = members.filter((m) => m.role === "admin").length;
  const standardCount = members.length - adminCount;

  return (
    <AppShell>
      <div className="w-full max-w-[1200px] mx-auto space-y-7 pb-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              {profile?.org?.name ?? "Enterprise Workspace"} &middot; Governance
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Team &amp; Access Controls
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Collaborative workspace seats for legal counsel, compliance engineers, and risk officers.
              Manage roles, dispatch invites, and maintain audit-trail permissions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-3.5 py-1.5 font-mono text-xs font-bold text-[#111111]">
              Total Seats: {members.length}
            </span>
            <span className="rounded-full border-2 border-[#111111] bg-[#FFF08A] px-3.5 py-1.5 font-mono text-xs font-bold text-[#111111]">
              {isAdmin ? "Admin Authority" : "Member View"}
            </span>
          </div>
        </div>

        {/* KPI Stats Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Active Teammates
              </span>
              <Users className="h-4 w-4 text-[#111111]" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#111111] font-mono">
                {members.length}
              </span>
              <span className="text-[10px] font-mono font-bold text-[#111111] border border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 rounded-full">
                Early Access Unlimited
              </span>
            </div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Organization Admins
              </span>
              <ShieldCheck className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#0B7A4B] font-mono">
                {adminCount}
              </span>
              <span className="text-[11px] font-mono text-[#4A4A4A]">
                Full Write &amp; Billing
              </span>
            </div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                Standard Analysts
              </span>
              <Shield className="h-4 w-4 text-[#111111]" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#111111] font-mono">
                {standardCount}
              </span>
              <span className="text-[10px] font-mono font-bold text-[#111111] border border-[#111111] bg-[#7EC8F5] px-2.5 py-0.5 rounded-full">
                Simulate &amp; Review
              </span>
            </div>
          </div>
        </div>

        {/* Invite Teammate Card (Admin Only) */}
        {isAdmin && (
          <div className="brio-card bg-[#FFF08A] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#FFFFFF] border-2 border-[#111111] grid place-items-center text-[#0B7A4B]">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg uppercase text-[#111111]">
                    Invite New Teammate
                  </h3>
                  <p className="text-xs text-[#111111]/80">
                    Invited members receive instant access to execute simulations and view compliance artifacts.
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111] border border-[#111111] bg-[#FFFFFF] px-3 py-1 rounded-full">
                <Sparkles className="h-3 w-3 text-[#0B7A4B]" /> Zero-friction onboarding
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr_auto] gap-3 items-end pt-2">
              <label className="block space-y-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Work Email Address <span className="text-[#D9391E]">*</span>
                </span>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="colleague@organization.com"
                    className="brio-input pl-10 pr-3 text-xs"
                  />
                </div>
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Full Name (Optional)
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Elena Rostova"
                  className="brio-input text-xs"
                />
              </label>

              <button
                type="button"
                onClick={() => inviteMut.mutate()}
                disabled={inviteMut.isPending || !email}
                className="brio-btn-green min-h-[44px] px-5 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Mail className="h-3.5 w-3.5" />
                {inviteMut.isPending ? "Sending Invite..." : "Send Invitation"}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-[#FFD1E3] border-2 border-[#111111] p-3 text-xs font-bold text-[#D9391E]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="flex items-center gap-2 rounded-xl bg-[#8FE3B8] border-2 border-[#111111] p-3 text-xs font-bold text-[#111111]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B7A4B]" />
                <span>{notice}</span>
              </div>
            )}
          </div>
        )}

        {/* Members List */}
        <div className="brio-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 p-5 border-b-2 border-[#111111] bg-[#FBF6E6]">
            <div>
              <h2 className="font-display text-lg uppercase text-[#111111]">
                Organization Roster ({members.length})
              </h2>
              <p className="text-xs text-[#4A4A4A]">
                Current users with authenticated access to this workspace.
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#4A4A4A]">
              Role Permission Model
            </span>
          </div>

          <div className="divide-y-2 divide-[#111111]/15">
            {members.map((m) => {
              const initials = getInitials(m.full_name ?? undefined, m.email);
              const isLeadAdmin = m.role === "admin";

              return (
                <div
                  key={m.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FBF6E6]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-10 w-10 shrink-0 rounded-xl border-2 border-[#111111] bg-[#8FE3B8] grid place-items-center font-mono text-xs font-bold text-[#111111]">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#111111] truncate">
                          {m.full_name || m.email || "Unnamed Teammate"}
                        </span>
                        {m.is_self && (
                          <span className="rounded-full bg-[#FFF08A] border border-[#111111] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#111111] font-bold">
                            You
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-[#4A4A4A] truncate mt-0.5">
                        {m.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] px-3 py-1 font-mono text-[10px] uppercase tracking-wider font-bold ${
                        isLeadAdmin
                          ? "bg-[#8FE3B8] text-[#111111]"
                          : "bg-[#FBF6E6] text-[#111111]"
                      }`}
                    >
                      {isLeadAdmin ? (
                        <ShieldCheck className="h-3.5 w-3.5 text-[#0B7A4B]" strokeWidth={2} />
                      ) : (
                        <Shield className="h-3.5 w-3.5 text-[#4A4A4A]" strokeWidth={2} />
                      )}
                      {m.role ?? "Member"}
                    </span>

                    {isAdmin && !m.is_self && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Revoke workspace access for ${m.email}?`)) {
                            removeMut.mutate(m.id);
                          }
                        }}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#FFD1E3] hover:text-[#D9391E] transition-colors cursor-pointer"
                        aria-label={`Remove ${m.email}`}
                        title="Remove Teammate"
                      >
                        <UserMinus className="h-4 w-4" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

