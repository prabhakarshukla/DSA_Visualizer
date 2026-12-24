import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { logoutAction } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserProgressRecords } from "@/lib/progress/server";
import { buildProgressSummary } from "@/lib/progress/calculations";

export const dynamic = "force-dynamic";

function formatCompletedDate(isoDate: string | null): string {
  if (!isoDate) return "Completed";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Completed";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function MyProgressPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login?error=auth_not_configured");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login?redirectTo=/my-progress");
  }

  const { records, error: progressError } = await getUserProgressRecords();
  const summary = buildProgressSummary(records);

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.user_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Learner";

  const continueLearningItems = summary.incompleteAlgorithms.slice(0, 6);
  const recentItems = summary.recentlyCompleted.slice(0, 6);

  return (
    <div className="min-h-screen bg-[#F1E8C7] text-[#4B5320]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#AAB76A] bg-[#EEF0D9] px-3 py-1 text-xs font-semibold text-[#556B2F]">
                <ShieldCheck className="size-3.5" />
                My Progress
              </span>
              <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Welcome, {displayName}
              </h1>
              <p className="mt-1 text-sm text-[#556B2F]">
                Track your algorithm mastery and continue exploring interactive DSA visualizations.
              </p>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D8CCA3] bg-card px-4 py-2 text-sm font-medium text-[#556B2F] transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <LogOut className="size-4" />
                Logout
              </button>
            </form>
          </div>
        </section>

        {progressError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Unable to load saved progress</p>
              <p className="mt-0.5 text-xs">{progressError}</p>
            </div>
          </div>
        )}

        {/* Overall Progress */}
        <section className="rounded-3xl border border-[#D8CCA3] bg-card p-6 shadow-[0_10px_30px_rgba(75,83,32,0.06)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                <Award className="size-4 text-[#7D8F3B]" />
                My DSA Progress
              </span>
              <h2 className="mt-1 font-heading text-xl font-bold text-foreground sm:text-2xl">
                {summary.overall.completed} / {summary.overall.total} algorithms completed
              </h2>
            </div>

            <div className="flex items-baseline gap-1.5 rounded-2xl border border-[#D8CCA3] bg-[#FBF7E9] px-4 py-2">
              <span className="font-heading text-2xl font-extrabold text-[#4B5320]">
                {summary.overall.percentage}%
              </span>
              <span className="text-xs font-medium text-[#556B2F]">
                overall progress
              </span>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={summary.overall.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall DSA progress"
            className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#E9DFBA]"
          >
            <div
              className="h-full rounded-full bg-[#7D8F3B] transition-all duration-500"
              style={{ width: `${summary.overall.percentage}%` }}
            />
          </div>
        </section>

        {/* Category-wise Progress */}
        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/80 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.06)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground">
                Category-wise Progress
              </h2>
              <p className="mt-1 text-sm text-[#556B2F]">
                Completion breakdown across all {summary.categories.length} DSA categories.
              </p>
            </div>
            <Link
              href="/algorithms"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#556B2F] hover:text-[#4B5320]"
            >
              View all algorithms
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {summary.categories.map((cat) => (
              <div
                key={cat.category}
                className="rounded-2xl border border-[#D8CCA3] bg-card p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {cat.category}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-[#556B2F]">
                    {cat.completed}/{cat.total} ({cat.percentage}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={cat.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${cat.category} progress`}
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E9DFBA]"
                >
                  <div
                    className="h-full rounded-full bg-[#7D8F3B] transition-all duration-500"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recently Completed & Continue Learning */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/80 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.06)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Recently Completed
                </h2>
                <p className="mt-1 text-sm text-[#556B2F]">
                  Your latest completed algorithm visualizers.
                </p>
              </div>
              <Clock className="size-5 text-[#7D8F3B]" />
            </div>

            {recentItems.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[#D8CCA3] bg-card p-6 text-center">
                <p className="text-sm font-medium text-foreground">
                  No algorithms completed yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Open any visualizer and click &ldquo;Mark Complete&rdquo; to record your progress.
                </p>
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {recentItems.map(({ algorithm, completedAt }) => (
                  <li key={algorithm.id}>
                    <Link
                      href={algorithm.href}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#D8CCA3] bg-card p-3.5 transition-colors hover:border-[#9CA763] hover:bg-[#FBF7E9]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <CheckCircle2 className="size-4 shrink-0 text-[#7D8F3B]" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {algorithm.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {algorithm.category}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#556B2F]">
                        {formatCompletedDate(completedAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/80 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.06)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Continue Learning
                </h2>
                <p className="mt-1 text-sm text-[#556B2F]">
                  Incomplete algorithms ready for your next session.
                </p>
              </div>
              <Compass className="size-5 text-[#7D8F3B]" />
            </div>

            {continueLearningItems.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-[#AAB76A] bg-[#EEF0D9] p-6 text-center">
                <p className="text-sm font-semibold text-[#4B5320]">
                  All {summary.overall.total} algorithms completed!
                </p>
                <p className="mt-1 text-xs text-[#556B2F]">
                  Revisit any visualizer anytime to review concepts and edge cases.
                </p>
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {continueLearningItems.map((algo) => (
                  <li key={algo.id}>
                    <Link
                      href={algo.href}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-[#D8CCA3] bg-card p-3.5 transition-colors hover:border-[#9CA763] hover:bg-[#FBF7E9]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {algo.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {algo.category}
                        </p>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-[#7D8F3B] transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
