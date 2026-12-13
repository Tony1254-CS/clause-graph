import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowUpRight, Loader2, Sparkles } from "lucide-react";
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

function CoastalLogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="10" height="20" rx="2" fill="#082738" />
      <rect x="16" y="4" width="12" height="24" rx="2" fill="#082738" fillOpacity="0.8" />
      <rect x="7" y="12" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="7" y="18" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="20" y="9" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="20" y="15" width="4" height="3" rx="0.5" fill="#FDF8EC" />
      <rect x="20" y="21" width="4" height="3" rx="0.5" fill="#FDF8EC" />
    </svg>
  );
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
    <div className="min-h-screen bg-[#FDF8EC] text-[#082738]">
      {/* Top coastal sky band */}
      <div className="bg-[#BDE1F5] px-4 pt-6 pb-20 sm:px-8 lg:px-20">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link
            to="/"
            className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full px-2 py-1 text-[#082738]"
          >
            <CoastalLogoMark />
            <span className="font-editorial text-xl tracking-tight text-[#082738]">
              ClauseGraph
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex min-h-[48px] items-center rounded-full bg-[#FDF8EC] px-6 text-sm font-medium text-[#082738] transition-opacity hover:opacity-85"
          >
            Back to overview
          </Link>
        </div>
      </div>

      {/* Overlapping auth card */}
      <main className="-mt-12 px-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-[464px] rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-10">
          <span className="inline-block rounded-full bg-[#C4E0EB] px-3 py-1 text-xs font-medium text-[#082738]">
            {mode === "signup"
              ? "New workspace"
              : mode === "forgot"
                ? "Password recovery"
                : "Workspace access"}
          </span>

          <h1 className="font-editorial mt-4 text-[32px] leading-[1.2] text-[#082738]">
            {mode === "signup"
              ? "Start a new workspace"
              : mode === "forgot"
                ? "Recover your account"
                : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#082738]/70">
            {mode === "signup"
              ? "Set up your legal compliance workspace in seconds."
              : mode === "forgot"
                ? "Enter your workspace email to request recovery instructions."
                : "Sign in to review contracts, simulations, and statutory updates."}
          </p>

          {mode !== "forgot" && (
            <div className="mt-6">
              <button
                type="button"
                onClick={handleDemoAccess}
                disabled={busy}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#C7E3DE] px-6 py-3 text-sm font-medium text-[#082738] cursor-pointer transition-colors hover:bg-[#BDE1F5] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                <span>Instant Evaluation Demo (1-Click Access)</span>
              </button>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#DEDBD1]" />
                <span className="text-xs text-[#082738]/60">or continue with email</span>
                <div className="h-px flex-1 bg-[#DEDBD1]" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            {mode === "signup" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-[#082738]">Full name</span>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="coastal-input w-full"
                />
              </label>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-[#082738]">Work email</span>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="counsel@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="coastal-input w-full"
              />
            </label>
            {mode !== "forgot" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-[#082738]">Password</span>
                <input
                  type="password"
                  required
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  className="coastal-input w-full"
                />
              </label>
            )}

            {error && (
              <p className="rounded-2xl bg-[#F4E5C3] px-4 py-3 text-sm text-[#082738]">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-2xl bg-[#C7E3DE] px-4 py-3 text-sm text-[#082738]">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="coastal-pill-btn mt-2 w-full justify-between px-6"
            >
              <span>
                {busy
                  ? "Working..."
                  : mode === "signup"
                    ? "Create workspace"
                    : mode === "forgot"
                      ? "Send reset instructions"
                      : "Sign in"}
              </span>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUpRight className="h-4 w-4" />
              )}
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#DEDBD1] pt-5 text-sm text-[#082738]/75">
            {mode === "signin" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                    setNotice(null);
                  }}
                  className="min-h-[44px] cursor-pointer underline underline-offset-4 hover:text-[#082738]"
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
                  className="min-h-[44px] cursor-pointer underline underline-offset-4 hover:text-[#082738]"
                >
                  Forgot password?
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setNotice(null);
                }}
                className="min-h-[44px] cursor-pointer underline underline-offset-4 hover:text-[#082738]"
              >
                ← Back to sign in
              </button>
            )}
          </div>
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-[#082738]/70">
          <Link to="/terms" className="hover:text-[#082738] hover:underline underline-offset-4">
            Terms
          </Link>
          <Link to="/privacy" className="hover:text-[#082738] hover:underline underline-offset-4">
            Privacy
          </Link>
          <Link to="/refund" className="hover:text-[#082738] hover:underline underline-offset-4">
            Refunds
          </Link>
        </footer>
      </main>
    </div>
  );
}
