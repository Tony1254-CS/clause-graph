import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowRight, Loader2, Scale, Zap } from "lucide-react";
import {
  getToken,
  signInWithPassword,
  signUpWithPassword,
  signInDemo,
} from "@/lib/auth-client";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — ClauseGraph" },
      {
        name: "description",
        content: "Sign in or create a ClauseGraph workspace.",
      },
      { property: "og:title", content: "Sign in — ClauseGraph" },
      {
        property: "og:description",
        content: "Sign in or create a ClauseGraph workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search) => searchSchema.parse(search),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

function safeRedirect(raw?: string): string {
  if (!raw) return "/dashboard";
  try {
    const u = new URL(raw, window.location.origin);
    if (u.origin !== window.location.origin) return "/dashboard";
    return u.pathname + u.search;
  } catch {
    return "/dashboard";
  }
}

function AuthPage() {
  const search = useSearch({ from: "/auth" });
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (getToken()) {
      navigate({ to: safeRedirect(search.redirect), replace: true });
    }
  }, [navigate, search.redirect]);

  async function handleDemoAccess() {
    setError(null);
    setNotice("Signing in to pre-seeded enterprise evaluation workspace...");
    setBusy(true);
    try {
      await signInDemo();
      navigate({ to: safeRedirect(search.redirect), replace: true });
    } catch (err) {
      console.error("[Demo Auth Error]", err);
      setError(err instanceof Error ? err.message : "Demo access failed");
      setBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        await signUpWithPassword(email, password, fullName || undefined);
        navigate({ to: safeRedirect(search.redirect), replace: true });
      } else if (mode === "signin") {
        await signInWithPassword(email, password);
        navigate({ to: safeRedirect(search.redirect), replace: true });
      } else {
        setNotice("If this workspace exists, an admin can update your password under settings.");
      }
    } catch (err) {
      console.error("[Auth Error]", err);
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FBF6E6] px-6 py-10 text-[#111111] md:py-16">
      <div className="mx-auto max-w-[460px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#111111] bg-white px-4 py-2 shadow-[2px_2px_0_#111111] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#111111]"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#111111] bg-[#8FE3B8]">
            <Scale className="h-3.5 w-3.5 text-[#111111]" strokeWidth={2.2} />
          </span>
          <span className="font-display text-[18px] uppercase tracking-wide text-[#111111]">
            ClauseGraph
          </span>
        </Link>

        <div className="relative mt-8 rounded-[24px] border-2 border-[#111111] bg-white p-6 shadow-[6px_6px_0_#111111] sm:p-8">
          <span
            aria-hidden="true"
            className="brio-sticker bg-[#FFF08A] mb-3"
            style={{ ["--sticker-rot" as string]: "-2deg" }}
          >
            {mode === "signup"
              ? "NEW WORKSPACE"
              : mode === "forgot"
                ? "PASSWORD RECOVERY"
                : "WORKSPACE ACCESS"}
          </span>

          <h1 className="font-display-md text-[#111111]">
            {mode === "signup"
              ? "Start a new workspace"
              : mode === "forgot"
                ? "Recover your account"
                : "Welcome back"}
          </h1>

          {mode !== "forgot" && (
            <div className="mt-6 mb-5">
              <button
                type="button"
                onClick={handleDemoAccess}
                disabled={busy}
                className="brio-btn-green w-full disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                <span>Instant Hackathon Demo (1-Click Access)</span>
              </button>

              <div className="mt-5 flex items-center gap-3">
                <div className="h-[2px] flex-1 bg-[#111111]/15" />
                <span className="type-label text-[#4A4A4A]">or with email</span>
                <div className="h-[2px] flex-1 bg-[#111111]/15" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            {mode === "signup" && (
              <label className="flex flex-col gap-1.5">
                <span className="type-label text-[#4A4A4A]">Full name</span>
                <input
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="glass-input w-full"
                />
              </label>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="type-label text-[#4A4A4A]">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input w-full"
              />
            </label>
            {mode !== "forgot" && (
              <label className="flex flex-col gap-1.5">
                <span className="type-label text-[#4A4A4A]">Password</span>
                <input
                  type="password"
                  required
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  className="glass-input w-full"
                />
              </label>
            )}

            {error && (
              <p className="rounded-xl border-2 border-[#111111] bg-[#FFD1E3] px-3 py-2 text-[13px] font-semibold text-[#111111]">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-xl border-2 border-[#111111] bg-[#8FE3B8] px-3 py-2 text-[13px] font-semibold text-[#111111]">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="brio-btn-primary mt-1 w-full disabled:opacity-50"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Working…
                </>
              ) : (
                <>
                  {mode === "signup"
                    ? "Create workspace"
                    : mode === "forgot"
                      ? "Send reset instructions"
                      : "Sign in"}
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#111111]/15 pt-4 text-[13px] font-semibold text-[#4A4A4A]">
            {mode === "signin" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                    setNotice(null);
                  }}
                  className="min-h-[36px] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
                >
                  Create a workspace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setError(null);
                    setNotice(null);
                  }}
                  className="min-h-[36px] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
                >
                  Forgot password?
                </button>
              </>
            )}
            {mode !== "signin" && (
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setNotice(null);
                }}
                className="min-h-[36px] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
              >
                ← Back to sign in
              </button>
            )}
          </div>
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-center gap-5 text-[13px] font-semibold text-[#4A4A4A]">
          <Link to="/terms" className="hover:text-[#111111] hover:underline">Terms</Link>
          <Link to="/privacy" className="hover:text-[#111111] hover:underline">Privacy</Link>
          <Link to="/refund" className="hover:text-[#111111] hover:underline">Refunds</Link>
        </footer>
      </div>
    </main>
  );
}
