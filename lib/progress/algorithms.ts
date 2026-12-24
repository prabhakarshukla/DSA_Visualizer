import { ALGORITHMS, type AlgorithmEntry } from "@/lib/data";

export const REGISTERED_ALGORITHMS: AlgorithmEntry[] = ALGORITHMS.filter(
  (algo) => algo.status === "Ready"
);

const ALGORITHMS_BY_SLUG = new Map<string, AlgorithmEntry>(
  REGISTERED_ALGORITHMS.map((algo) => [algo.id, algo])
);

const ALGORITHMS_BY_HREF = new Map<string, AlgorithmEntry>(
  REGISTERED_ALGORITHMS.map((algo) => [normalizePath(algo.href), algo])
);

export function normalizePath(pathname: string): string {
  if (!pathname) return "/";
  const trimmed = pathname.trim();
  if (trimmed.length > 1 && trimmed.endsWith("/")) {
    return trimmed.slice(0, -1);
  }
  return trimmed;
}

export function isValidAlgorithmSlug(slug: string): boolean {
  return ALGORITHMS_BY_SLUG.has(slug);
}

export function getAlgorithmBySlug(slug: string): AlgorithmEntry | undefined {
  return ALGORITHMS_BY_SLUG.get(slug);
}

export function getAlgorithmByPathname(
  pathname: string
): AlgorithmEntry | undefined {
  return ALGORITHMS_BY_HREF.get(normalizePath(pathname));
}
