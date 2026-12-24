"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  LayoutDashboard,
  Loader2,
  LogIn,
} from "lucide-react";
import { getAlgorithmByPathname } from "@/lib/progress/algorithms";
import { useProgress } from "@/components/progress/progress-provider";

export function AlgorithmCompletionBar() {
  const pathname = usePathname();
  const algorithm = getAlgorithmByPathname(pathname);
  const [expanded, setExpanded] = useState(false);
  const {
    authenticated,
    loading,
    error,
    pendingSlugs,
    isCompleted,
    toggleProgress,
  } = useProgress();

  if (!algorithm) {
    return null;
  }

  const completed = isCompleted(algorithm.id);
  const isPending = pendingSlugs.has(algorithm.id);
  const panelId = "dsa-progress-tracker-panel";

  return (
    <>
      <div className="h-14 sm:h-16" aria-hidden="true" />
      <aside
        aria-label="Algorithm progress tracker"
        className="fixed bottom-3 right-3 z-40 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:right-6"
      >
        {!expanded ? (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            aria-controls={panelId}
            aria-label={`Open DSA Progress Tracker for ${algorithm.title}`}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-sm transition-colors ${
              completed
                ? "border-[#9CA763] bg-[#EEF0D9] text-[#4B5320] hover:bg-[#E2E7C3]"
                : "border-[#D8CCA3] bg-card text-[#4B5320] hover:bg-[#F7F1DD]"
            }`}
          >
            {loading ? (
              <Loader2 className="size-3.5 animate-spin text-[#556B2F]" />
            ) : completed ? (
              <CheckCircle2 className="size-3.5 text-[#556B2F]" />
            ) : (
              <Circle className="size-3.5 text-[#7D8F3B]" />
            )}
            <span>{completed ? "Completed" : "Progress"}</span>
            <ChevronUp className="size-3.5 text-[#556B2F]" />
          </button>
        ) : (
          <div
            id={panelId}
            className="w-[min(calc(100vw-1.5rem),21rem)] rounded-2xl border-2 border-[#9CA763]/70 bg-card p-3.5 shadow-[0_8px_24px_rgba(52,51,31,0.14)]"
          >
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-border/70 pb-1.5">
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-expanded={true}
                aria-controls={panelId}
                aria-label="Collapse DSA Progress Tracker"
                className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#556B2F] hover:text-[#4B5320]"
              >
                <span>DSA Progress Tracker</span>
                <ChevronDown className="size-3.5" />
              </button>
              {authenticated && (
                <Link
                  href="/my-progress"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#556B2F] hover:text-[#4B5320] hover:underline"
                >
                  <LayoutDashboard className="size-3" />
                  My Progress
                </Link>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {algorithm.title}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {loading
                    ? "Checking progress..."
                    : authenticated
                      ? completed
                        ? "Marked as completed"
                        : "Not completed yet"
                      : "Sign in to save progress"}
                </p>
              </div>

              {loading ? (
                <span className="inline-flex size-8 items-center justify-center rounded-xl border border-[#D8CCA3] bg-[#FBF7E9] text-[#556B2F]">
                  <Loader2 className="size-4 animate-spin" />
                </span>
              ) : authenticated ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => void toggleProgress(algorithm.id)}
                  aria-pressed={completed}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    completed
                      ? "border border-[#9CA763] bg-[#EEF0D9] text-[#4B5320] hover:bg-[#E2E7C3]"
                      : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                  }`}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : completed ? (
                    <>
                      <CheckCircle2 className="size-3.5" />
                      Completed
                    </>
                  ) : (
                    <>
                      <Circle className="size-3.5" />
                      Mark Complete
                    </>
                  )}
                </button>
              ) : (
                <Link
                  href={`/login?redirectTo=${encodeURIComponent(pathname)}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D8CCA3] bg-[#FBF7E9] px-3 py-1.5 text-xs font-semibold text-[#556B2F] transition-colors hover:bg-accent"
                >
                  <LogIn className="size-3.5" />
                  Login
                </Link>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mt-2 flex items-start gap-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-[11px] text-destructive"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
