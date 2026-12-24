import type { AlgorithmEntry } from "@/lib/data";

export interface ProgressRecord {
  algorithm_slug: string;
  is_completed: boolean;
  completed_at: string | null;
  updated_at: string;
}

export interface OverallProgress {
  completed: number;
  total: number;
  percentage: number;
}

export interface CategoryProgress {
  category: string;
  completed: number;
  total: number;
  percentage: number;
}

export interface CompletedAlgorithmItem {
  algorithm: AlgorithmEntry;
  completedAt: string | null;
}

export interface ProgressSummary {
  overall: OverallProgress;
  categories: CategoryProgress[];
  recentlyCompleted: CompletedAlgorithmItem[];
  incompleteAlgorithms: AlgorithmEntry[];
  completedSlugs: string[];
}
