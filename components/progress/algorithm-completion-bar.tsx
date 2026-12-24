"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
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

  return (
    <>
      <div className="h-20 sm:h-24" aria-hidden="true" />
      <aside
        aria-label="Algorithm progress tracker"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#9CA763]/60 bg-card px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(52,51,31,0.12)] sm:inset-x-auto sm:bottom-5 sm:right-6 sm:w-auto sm:min-w-[300px] sm:max-w-sm sm:rounded-2xl sm:border-2 sm:p-3.5 sm:pb-3.5 sm:shadow-[0_12px_32px_rgba(52,51,31,0.16)]"
      >
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-border/70 pb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#556B2F]">
          DSA Progress Tracker
        </span>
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
      </aside>
    </>
  );
}
