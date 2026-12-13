import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { updatePasswordFn } from "@/lib/auth.functions";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — ClauseGraph" },
      { name: "description", content: "Set a new password for your ClauseGraph account." },
      { property: "og:title", content: "Reset password — ClauseGraph" },
      {
        property: "og:description",
        content: "Set a new password for your ClauseGraph account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await updatePasswordFn({ data: { password } });
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FDF8EC] text-[#082738]">
      <div className="bg-[#BDE1F5] px-4 pt-6 pb-20 sm:px-8 lg:px-20">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link to="/" className="font-editorial text-xl text-[#082738]">
            ClauseGraph
          </Link>
          <Link
            to="/auth"
            className="inline-flex min-h-[48px] items-center rounded-full bg-[#FDF8EC] px-6 text-sm font-medium text-[#082738]"
          >
            Sign in
          </Link>
        </div>
      </div>

      <main className="-mt-12 px-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-[464px] rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-10">
          <span className="inline-block rounded-full bg-[#C4E0EB] px-3 py-1 text-xs font-medium text-[#082738]">
            Account security
          </span>
          <h1 className="font-editorial mt-4 text-[32px] leading-[1.2] text-[#082738]">
            Set a new password
          </h1>

          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-[#082738]">New password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="coastal-input w-full"
              />
            </label>
            {error && (
              <p className="rounded-2xl bg-[#F4E5C3] px-4 py-3 text-sm text-[#082738]">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="coastal-pill-btn mt-2 w-full justify-between px-6"
            >
              <span>{busy ? "Updating..." : "Update password"}</span>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
