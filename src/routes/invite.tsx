import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { getCurrentUser } from "@/lib/auth-client";
import { getInvitationFn, acceptInvitationFn } from "@/lib/invitation.functions";
export const Route = createFileRoute("/invite")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : "",
  }),
  head: () => ({
    meta: [
      { title: "Join a workspace ? ClauseGraph" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  beforeLoad: async ({ location }) => {
    if (!(await getCurrentUser()))
      throw redirect({ to: "/auth", search: { redirect: location.href } });
  },
  loaderDeps: ({ search }) => ({ token: search.token }),
  loader: ({ deps }) => getInvitationFn({ data: { token: deps.token } }),
  component: InvitationPage,
});
function InvitationPage() {
  const invite = Route.useLoaderData();
  const { token } = Route.useSearch();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="min-h-screen bg-cream px-6 py-20 text-navy">
      <div className="coastal-card mx-auto max-w-lg p-8">
        <h1 className="font-editorial text-3xl">Join {invite.org_name}</h1>
        <p className="my-6">
          Accept this invitation to join the team. Only an empty personal workspace can be
          transferred; existing team data stays protected.
        </p>
        {error && (
          <p role="alert" className="mb-4">
            {error}
          </p>
        )}
        <button
          className="coastal-pill-btn"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await acceptInvitationFn({ data: { token } });
              window.location.assign("/dashboard");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Could not join the workspace.");
              setBusy(false);
            }
          }}
        >
          {busy ? "Joining..." : "Accept invitation"}
        </button>
        <Link to="/dashboard" className="ml-4 underline">
          Cancel
        </Link>
      </div>
    </main>
  );
}
