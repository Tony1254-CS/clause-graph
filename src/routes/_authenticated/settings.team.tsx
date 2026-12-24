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
  Sparkles,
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
      {
        name: "description",
        content: "Manage teammates, roles, and administrative seats for your organization.",
      },
      { property: "og:title", content: "Team & Access Governance — ClauseGraph" },
      {
        property: "og:description",
        content: "Manage teammates, roles, and administrative seats for your organization.",
      },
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
  const [invitationLink, setInvitationLink] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const qc = useQueryClient();
  const invite = useServerFn(inviteTeammate);
  const remove = useServerFn(removeTeammate);

  const inviteMut = useMutation({
    mutationFn: () => invite({ data: { email, fullName } }),
    onSuccess: (result) => {
      setInvitationLink(`${window.location.origin}/invite?token=${result.token}`);
      setEmail("");
      setFullName("");
      setError(null);
      setNotice(
        "Invitation link created. Share it privately with the intended recipient. No email was sent.",
      );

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
      {invitationLink && (
        <div className="coastal-card mb-6 p-6">
          <label className="block text-sm font-medium">
            Private invitation link (expires in 7 days)
            <input
              readOnly
              value={invitationLink}
              className="coastal-input mt-2 w-full"
              onFocus={(e) => e.target.select()}
            />
          </label>
          <button
            type="button"
            className="coastal-pill-outline mt-3"
            onClick={() =>
              navigator.clipboard
                .writeText(invitationLink)
                .then(() => setNotice("Invitation link copied."))
                .catch(() => setNotice("Select and copy the invitation link above."))
            }
          >
            Copy invitation link
          </button>
        </div>
      )}
      <div className="w-full max-w-[1160px] mx-auto space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Team &amp; Access Controls
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#082738]">
              Total Seats: {members.length}
            </span>
            <span className="rounded-full border border-[#DEDBD1] bg-[#F4E5C3] px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#082738]">
              {isAdmin ? "Admin Authority" : "Member View"}
            </span>
          </div>
        </div>

        {/* KPI Stats Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Active teammates</span>
              <Users className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="stat-number text-[28px] text-[#082738]">{members.length}</span>
              <span className="text-[11px] font-mono font-medium text-[#082738] border border-[#DEDBD1] bg-[#C7E3DE] px-2.5 py-0.5 rounded-full">
                Early Access Unlimited
              </span>
            </div>
          </div>

          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Organization admins</span>
              <ShieldCheck className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="stat-number text-[28px] text-[#082738]">{adminCount}</span>
              <span className="text-[11px] font-mono text-[#082738]/65">
                Full Write &amp; Billing
              </span>
            </div>
          </div>

          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Standard analysts</span>
              <Shield className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="stat-number text-[28px] text-[#082738]">{standardCount}</span>
              <span className="text-[11px] font-mono font-medium text-[#082738] border border-[#DEDBD1] bg-[#C4E0EB] px-2.5 py-0.5 rounded-full">
                Simulate &amp; Review
              </span>
            </div>
          </div>
        </div>

        {/* Invite Teammate Card (Admin Only) */}
        {isAdmin && (
          <div className="rounded-[14px] border border-[#DEDBD1] bg-[#F4E5C3] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#FDF8EC] border border-[#DEDBD1] grid place-items-center text-[#082738]">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-editorial text-[20px] text-[#082738]">Invite new teammate</h3>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#082738] border border-[#DEDBD1] bg-[#FDF8EC] px-3 py-1 rounded-full">
                <Sparkles className="h-3 w-3 text-[#082738]" /> Recipient acceptance required
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr_auto] gap-3 items-end pt-2">
              <label className="block space-y-1.5">
                <span className="text-[12px] font-medium text-[#082738]">Work email address *</span>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/55" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="colleague@organization.com"
                    className="coastal-input w-full pl-10 pr-3 text-[13px] bg-[#FDF8EC]"
                  />
                </div>
              </label>

              <label className="block space-y-1.5">
                <span className="text-[12px] font-medium text-[#082738]">Full name (optional)</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Elena Rostova"
                  className="coastal-input w-full text-[13px] bg-[#FDF8EC]"
                />
              </label>

              <button
                type="button"
                onClick={() => inviteMut.mutate()}
                disabled={inviteMut.isPending || !email}
                className="coastal-pill-btn min-h-[44px] px-5 text-[13px] font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                {inviteMut.isPending ? "Sending Invite..." : "Create invitation link"}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-[10px] bg-[#FDF8EC] border border-[#082738]/25 p-3 text-[12px] font-medium text-[#082738]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="flex items-center gap-2 rounded-[10px] bg-[#C7E3DE] border border-[#DEDBD1] p-3 text-[12px] font-medium text-[#082738]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#082738]" />
                <span>{notice}</span>
              </div>
            )}
          </div>
        )}

        {/* Members List */}
        <div className="coastal-card overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 p-5 border-b border-[#DEDBD1] bg-[#EEEBE5]/60">
            <div>
              <h2 className="font-editorial text-[20px] text-[#082738]">
                Organization roster ({members.length})
              </h2>
            </div>
            <span className="font-mono text-[11px] font-medium text-[#082738]/65">
              Role permission model
            </span>
          </div>

          <div className="divide-y divide-[#DEDBD1]">
            {members.map((m) => {
              const initials = getInitials(m.full_name ?? undefined, m.email);
              const isLeadAdmin = m.role === "admin";

              return (
                <div
                  key={m.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#F4E5C3]/20"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-10 w-10 shrink-0 rounded-full border border-[#DEDBD1] bg-[#C7E3DE] grid place-items-center font-mono text-[12px] font-semibold text-[#082738]">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-semibold text-[#082738] truncate">
                          {m.full_name || m.email || "Unnamed Teammate"}
                        </span>
                        {m.is_self && (
                          <span className="rounded-full bg-[#F4E5C3] border border-[#DEDBD1] px-2 py-0.5 font-mono text-[10px] text-[#082738] font-medium">
                            You
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[12px] text-[#082738]/65 truncate mt-0.5">
                        {m.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium capitalize ${
                        isLeadAdmin
                          ? "bg-[#C7E3DE] text-[#082738] border-[#DEDBD1]"
                          : "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1]"
                      }`}
                    >
                      {isLeadAdmin ? (
                        <ShieldCheck className="h-3.5 w-3.5 text-[#082738]" strokeWidth={1.75} />
                      ) : (
                        <Shield className="h-3.5 w-3.5 text-[#082738]/65" strokeWidth={1.75} />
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
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#F4E5C3] transition-colors cursor-pointer"
                        aria-label={`Remove ${m.email}`}
                        title="Remove Teammate"
                      >
                        <UserMinus className="h-4 w-4" strokeWidth={1.75} />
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
