import { groupAlgorithmsByCategory, type AlgorithmEntry } from "@/lib/data";
import { REGISTERED_ALGORITHMS } from "./algorithms";
import type {
  CategoryProgress,
  CompletedAlgorithmItem,
  OverallProgress,
  ProgressRecord,
  ProgressSummary,
} from "./types";

export function calculatePercentage(completed: number, total: number): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(completed, total));
  return Math.round((clamped / total) * 100);
}

export function calculateOverallProgress(
  completed: number,
  total: number
): OverallProgress {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.max(0, Math.min(completed, safeTotal));
  return {
    completed: safeCompleted,
    total: safeTotal,
    percentage: calculatePercentage(safeCompleted, safeTotal),
  };
}

export function calculateCategoryProgress(
  algorithms: AlgorithmEntry[],
  completedSlugs: Set<string>
): CategoryProgress[] {
  const grouped = groupAlgorithmsByCategory(algorithms);
  return grouped.map(([category, items]) => {
    const total = items.length;
    const completed = items.filter((item) => completedSlugs.has(item.id)).length;
    return {
      category,
      completed,
      total,
      percentage: calculatePercentage(completed, total),
    };
  });
}

export function buildProgressSummary(
  records: ProgressRecord[],
  algorithms: AlgorithmEntry[] = REGISTERED_ALGORITHMS
): ProgressSummary {
  const algoBySlug = new Map(algorithms.map((algo) => [algo.id, algo]));
  const completedRecordBySlug = new Map<string, ProgressRecord>();

  for (const record of records) {
    if (!record.is_completed) continue;
    if (!algoBySlug.has(record.algorithm_slug)) continue;
    completedRecordBySlug.set(record.algorithm_slug, record);
  }

  const completedSet = new Set(completedRecordBySlug.keys());
  const overall = calculateOverallProgress(completedSet.size, algorithms.length);
  const categories = calculateCategoryProgress(algorithms, completedSet);

  const recentlyCompleted: CompletedAlgorithmItem[] = Array.from(
    completedRecordBySlug.values()
  )
    .sort((a, b) => {
      const timeA = Date.parse(a.completed_at ?? a.updated_at ?? "") || 0;
      const timeB = Date.parse(b.completed_at ?? b.updated_at ?? "") || 0;
      return timeB - timeA;
    })
    .map((record) => ({
      algorithm: algoBySlug.get(record.algorithm_slug)!,
      completedAt: record.completed_at ?? record.updated_at ?? null,
    }));

  const incompleteAlgorithms = algorithms.filter(
    (algo) => !completedSet.has(algo.id)
  );

  return {
    overall,
    categories,
    recentlyCompleted,
    incompleteAlgorithms,
    completedSlugs: Array.from(completedSet),
  };
}
