"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { GitHubIcon } from "@/components/auth/github-icon";
import {
  signInWithGitHubAction,
  signupAction,
  type AuthActionState,
} from "@/app/auth/actions";

const INITIAL_STATE: AuthActionState = { error: null, success: null };

interface SignupFormProps {
  configured: boolean;
  configIssues?: string[];
}

export function SignupForm({ configured, configIssues = [] }: SignupFormProps) {
  const [state, formAction, isPending] = useActionState(
    signupAction,
    INITIAL_STATE
  );
  const [oauthState, oauthAction, isOAuthPending] = useActionState(
    signInWithGitHubAction,
    INITIAL_STATE
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const displayError = clientError || state.error || oauthState.error;
  const busy = isPending || isOAuthPending;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    setClientError(null);
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      event.preventDefault();
      setClientError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      event.preventDefault();
      setClientError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      event.preventDefault();
      setClientError("Passwords do not match.");
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#D8CCA3] bg-card p-6 shadow-[0_14px_40px_rgba(52,51,31,0.08)] sm:p-8">
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-3 py-1 text-xs font-semibold text-[#556B2F]">
          Create account
        </span>
        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground">
          Join DSA Visualizer
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Save your progress and access your personal learning dashboard.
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
            to enable account registration.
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

      {state.success && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#AAB76A] bg-[#EEF0D9] p-3.5 text-sm text-[#4B5320]"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#556B2F]" />
          <span>{state.success}</span>
        </div>
      )}

      <form action={formAction} onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#556B2F]"
          >
            Full name <span className="font-normal lowercase text-muted-foreground">(optional)</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signup-name"
              name="fullName"
              type="text"
              autoComplete="name"
              disabled={!configured || busy}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ada Lovelace"
              className="w-full rounded-xl border border-input bg-[#FBF7E9]/60 py-2.5 pl-10 pr-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#7D8F3B] focus:outline-none focus:ring-2 focus:ring-[#9CA763]/30 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#556B2F]"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signup-email"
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
            htmlFor="signup-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#556B2F]"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              disabled={!configured || busy}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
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

        <div>
          <label
            htmlFor="signup-confirm-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#556B2F]"
          >
            Confirm password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signup-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              disabled={!configured || busy}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full rounded-xl border border-input bg-[#FBF7E9]/60 py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#7D8F3B] focus:outline-none focus:ring-2 focus:ring-[#9CA763]/30 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide confirm password" : "Show confirm password"
              }
              disabled={busy}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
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
              Creating account...
            </>
          ) : (
            "Create Account"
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
        <input type="hidden" name="redirectTo" value="/my-progress" />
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
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#556B2F] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
