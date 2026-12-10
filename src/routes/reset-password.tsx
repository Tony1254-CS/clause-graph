import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Scale } from "lucide-react";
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
    <main className="min-h-screen bg-[#FBF6E6] px-6 py-12 text-[#111111]">
      <div className="mx-auto max-w-[460px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#111111] bg-white px-4 py-2 shadow-[2px_2px_0_#111111]"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#111111] bg-[#8FE3B8]">
            <Scale className="h-3.5 w-3.5 text-[#111111]" strokeWidth={2.2} />
          </span>
          <span className="font-display text-[18px] uppercase tracking-wide text-[#111111]">
            ClauseGraph
          </span>
        </Link>

        <div className="mt-8 rounded-[24px] border-2 border-[#111111] bg-white p-6 shadow-[6px_6px_0_#111111] sm:p-8">
          <span
            aria-hidden="true"
            className="brio-sticker bg-[#7EC8F5] mb-3"
            style={{ ["--sticker-rot" as string]: "-2deg" }}
          >
            SECURITY
          </span>
          <h1 className="font-display-md text-[#111111]">Set a new password</h1>

          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="type-label text-[#4A4A4A]">New password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input w-full"
              />
            </label>
            {error && (
              <p className="rounded-xl border-2 border-[#111111] bg-[#FFD1E3] px-3 py-2 text-[13px] font-semibold text-[#111111]">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="brio-btn-primary mt-1 w-full disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Update password
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
