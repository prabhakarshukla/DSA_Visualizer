"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { GitHubIcon } from "@/components/auth/github-icon";
import {
  loginAction,
  signInWithGitHubAction,
  type AuthActionState,
} from "@/app/auth/actions";

const INITIAL_STATE: AuthActionState = { error: null, success: null };

const ERROR_MESSAGES: Record<string, string> = {
  auth_not_configured:
    "Supabase Auth is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable sign-in.",
  session_expired: "Your session expired. Please sign in again.",
  oauth_callback_failed:
    "GitHub sign-in could not be completed. Please try again.",
  missing_auth_code:
    "Authentication callback was missing an authorization code.",
};

interface LoginFormProps {
  configured: boolean;
  configIssues?: string[];
  redirectTo: string;
  initialErrorCode?: string;
}

export function LoginForm({
  configured,
  configIssues = [],
  redirectTo,
  initialErrorCode,
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );
  const [oauthState, oauthAction, isOAuthPending] = useActionState(
    signInWithGitHubAction,
    INITIAL_STATE
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const queryError = initialErrorCode
    ? ERROR_MESSAGES[initialErrorCode] ?? "Authentication failed. Please try again."
    : null;
  const displayError =
    clientError || state.error || oauthState.error || queryError;
  const busy = isPending || isOAuthPending;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    setClientError(null);
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      event.preventDefault();
      setClientError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      event.preventDefault();
      setClientError("Please enter your password.");
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#D8CCA3] bg-card p-6 shadow-[0_14px_40px_rgba(52,51,31,0.08)] sm:p-8">
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-3 py-1 text-xs font-semibold text-[#556B2F]">
          Welcome back
        </span>
        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground">
          Sign in to DSA Visualizer
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Access your learning dashboard and saved progress.
        </p>
      </div>

      {!configured && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#D8CCA3] bg-[#FBF7E9] p-3.5 text-xs text-[#556B2F]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#7D8F3B]" />
          <span>
            Supabase environment variables are not set. Configure{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            to enable authentication.
            {configIssues.length > 0 && (
              <span className="mt-1.5 block text-[11px] opacity-90">
                {configIssues.join(" ")}
              </span>
            )}
          </span>
        </div>
      )}

      {displayError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      <form action={formAction} onSubmit={handleSubmit} className="space-y-4" noValidate>
        <input type="hidden" name="redirectTo" value={redirectTo} />

        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#556B2F]"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={!configured || busy}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-input bg-[#FBF7E9]/60 py-2.5 pl-10 pr-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#7D8F3B] focus:outline-none focus:ring-2 focus:ring-[#9CA763]/30 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#556B2F]"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={!configured || busy}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-input bg-[#FBF7E9]/60 py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#7D8F3B] focus:outline-none focus:ring-2 focus:ring-[#9CA763]/30 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={busy}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={!configured || busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7D8F3B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#556B2F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          or
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <form action={oauthAction}>
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <button
          type="submit"
          disabled={!configured || busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-[#FBF7E9] px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isOAuthPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Connecting to GitHub...
            </>
          ) : (
            <>
              <GitHubIcon className="size-4" />
              Continue with GitHub
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#556B2F] underline-offset-4 hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
