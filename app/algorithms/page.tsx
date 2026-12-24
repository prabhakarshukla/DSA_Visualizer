"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ALGORITHMS, ALGORITHM_COUNT, groupAlgorithmsByCategory } from "@/lib/data";
import { Search as SearchIcon, CheckCircle2, LogIn, Award } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import {
  ArrowRight,
  Boxes,
  CircleDot,
  Clock,
  Code2,
  Database,
  Link2,
  List,
  ListOrdered,
  Layers3,
  Network,
  Play,
  RefreshCcw,
  Route,
  Share2,
  SortAsc,
  TrendingUp,
  Unplug,
  Zap,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/components/progress/progress-provider";
import { calculateOverallProgress } from "@/lib/progress/calculations";

type ProgressFilter = "all" | "completed" | "incomplete";

const ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  ArrowRight,
  Boxes,
  CircleDot,
  Clock,
  Code2,
  Database,
  Link2,
  List,
  ListOrdered,
  Layers3,
  Network,
  Play,
  RefreshCcw,
  Route,
  Search: SearchIcon,
  Share2,
  SortAsc,
  TrendingUp,
  Unplug,
  Zap,
};

export default function AlgorithmsPage() {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>("all");
  const { authenticated, isCompleted } = useProgress();

  const categories = groupAlgorithmsByCategory();
  const categoryNames = categories.map(([cat]) => cat);

  const completedCount = ALGORITHMS.filter((algo) => isCompleted(algo.id)).length;
  const overallProgress = calculateOverallProgress(completedCount, ALGORITHM_COUNT);

  const filteredAlgorithms = useMemo(() => {
    return ALGORITHMS.filter((algo) => {
      const matchesQuery =
        algo.title.toLowerCase().includes(query.toLowerCase()) ||
        algo.description.toLowerCase().includes(query.toLowerCase());
      const matchesCategory =
        categoryFilter === null || algo.category === categoryFilter;
      const algoCompleted = isCompleted(algo.id);
      const matchesProgress =
        progressFilter === "all" ||
        (progressFilter === "completed" && algoCompleted) ||
        (progressFilter === "incomplete" && !algoCompleted);
      return matchesQuery && matchesCategory && matchesProgress;
    });
  }, [query, categoryFilter, progressFilter, isCompleted]);

  const handleClearFilters = useCallback(() => {
    setQuery("");
    setCategoryFilter(null);
    setProgressFilter("all");
  }, []);

  const renderIcon = (name: string) => {
    const Comp = ICON_MAP[name];
    if (!Comp) return <span>▭</span>;
    return <Comp className="h-4 w-4" />;
  };

  return (
    <div className="min-h-screen bg-[#F1E8C7] text-[#4B5320]">
      <Navbar />
      <main className="pb-16">
        <section className="px-4 pt-28 pb-8 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320] mb-6 block">
              &larr; Back to homepage
            </Link>
            <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl mb-2">
              Algorithm Directory
            </h1>
            <p className="mt-3 max-w-2xl text-[#556B2F]">
              Browse all {ALGORITHM_COUNT} implemented visualizers. Select a
              category or search to find an algorithm, then open its visualizer.
            </p>

            <div className="mt-6 rounded-2xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Award className="size-4 text-[#7D8F3B]" />
                  <h2 className="text-sm font-bold uppercase tracking-wide text-[#4B5320]">
                    My Progress
                  </h2>
                </div>
                {authenticated ? (
                  <div className="flex items-center gap-3 text-xs font-semibold text-[#556B2F]">
                    <span>
                      {overallProgress.completed} / {overallProgress.total} algorithms completed
                    </span>
                    <span className="rounded-full border border-[#AAB76A] bg-[#EEF0D9] px-2.5 py-0.5 font-mono text-[#4B5320]">
                      {overallProgress.percentage}%
                    </span>
                  </div>
                ) : (
                  <Link
                    href="/login?redirectTo=/algorithms"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#7D8F3B] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#556B2F]"
                  >
                    <LogIn className="size-3.5" />
                    Sign in to track progress
                  </Link>
                )}
              </div>

              {authenticated ? (
                <div
                  role="progressbar"
                  aria-valuenow={overallProgress.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Overall algorithm progress"
                  className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E9DFBA]"
                >
                  <div
                    className="h-full rounded-full bg-[#7D8F3B] transition-all duration-300"
                    style={{ width: `${overallProgress.percentage}%` }}
                  />
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#556B2F]">
                  Log in to mark algorithms as completed, filter by completion status, and save your progress across sessions.
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "completed", label: "Completed" },
                  { id: "incomplete", label: "Incomplete" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProgressFilter(tab.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    progressFilter === tab.id
                      ? "border-[#7D8F3B] bg-[#7D8F3B] text-white"
                      : "border-[#D8CCA3] bg-[#F7F1DD] text-[#556B2F] hover:border-[#AAB76A]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#556B2F]" />
                <input
                  type="text"
                  placeholder="Search algorithms…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CCA3] bg-[#F7F1DD]/90 px-4 pl-10 py-2.5 text-[#4B5320] focus:border-[#AAB76A] focus:outline-none transition-colors sm:text-base"
                />
              </div>
              {categoryNames.length > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearFilters}
                  disabled={
                    query === "" &&
                    categoryFilter === null &&
                    progressFilter === "all"
                  }
                  className="bg-[#F7F1DD] border-[#D8CCA3] text-[#556B2F] hover:border-[#AAB76A]"
                >
                  Clear filters
                </Button>
              )}
            </div>

            {categoryFilter && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-3 py-1 text-xs font-semibold text-[#556B2F]">
                <span className="mr-1">Filtering by: </span>
                <span>{categoryFilter}</span>
                <button
                  onClick={() => setCategoryFilter(null)}
                  className="ml-1 hover:text-[#4B5320]"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            {categories.map(([categoryName, algos]) => {
              const visibleAlgos = filteredAlgorithms.filter(
                (a) => a.category === categoryName
              );
              if (visibleAlgos.length === 0) return null;

              return (
                <section
                  key={categoryName}
                  className="mb-12"
                >
                  <h2 className="mb-4 text-2xl font-bold tracking-tight text-[#4B5320]">
                    {categoryName}
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visibleAlgos.map((algo) => (
                      <motion.div
                        key={algo.id}
                        whileHover={{ y: -5 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="h-full"
                      >
                        <Link
                          href={algo.href}
                          className={`group flex h-full flex-col rounded-2xl border p-4 shadow-sm transition ${
                            algo.status === "Ready"
                              ? "border-[#D8CCA3] bg-[#F7F1DD] hover:border-[#AAB76A] hover:shadow-md"
                              : "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F] opacity-70 pointer-events-none"
                          }`}
                        >
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <span className="rounded-xl bg-[#4B5320] p-2 text-[#F7F1DD]">
                              {renderIcon(algo.icon)}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {isCompleted(algo.id) && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#9CA763] bg-[#EEF0D9] px-2.5 py-1 text-xs font-semibold text-[#4B5320]">
                                  <CheckCircle2 className="size-3.5" />
                                  Completed
                                </span>
                              )}
                              <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                                algo.status === "Ready"
                                  ? "border-[#AAB76A] bg-[#F7F1DD] text-[#556B2F]"
                                  : "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                              }`}>
                                {algo.status}
                              </span>
                            </div>
                          </div>
                          <h3 className="text-base font-semibold text-[#4B5320] leading-tight">
                            {algo.title}
                          </h3>
                          <p className="mt-1 flex-1 text-sm text-[#556B2F]">
                            {algo.description}
                          </p>
                          <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#556B2F] group-hover:text-[#4B5320]">
                            Open visualizer
                            <span className="size-3">→</span>
                          </p>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
