import { DS_NARRATION_SCRIPTS } from "./scripts/ds-scripts";
import { GRAPH_NARRATION_SCRIPTS } from "./scripts/graph-scripts";
import { SEARCHING_SORTING_NARRATION_SCRIPTS } from "./scripts/searching-sorting-scripts";
import { GREEDY_DP_BT_STR_NARRATION_SCRIPTS } from "./scripts/greedy-dp-bt-str-scripts";
import type { AlgorithmNarrationScript, VoiceStepEvent } from "./voice-types";

function normalizePath(pathname: string): string {
  if (!pathname) return "/";
  const trimmed = pathname.trim();
  if (trimmed.length > 1 && trimmed.endsWith("/")) {
    return trimmed.slice(0, -1);
  }
  return trimmed;
}

export const ALL_NARRATION_SCRIPTS: Record<string, AlgorithmNarrationScript> = {
  ...DS_NARRATION_SCRIPTS,
  ...GRAPH_NARRATION_SCRIPTS,
  ...SEARCHING_SORTING_NARRATION_SCRIPTS,
  ...GREEDY_DP_BT_STR_NARRATION_SCRIPTS,
};

const ROUTE_TO_SLUG: Record<string, string> = {
  "/arrays": "arrays",
  "/linked-list/singly": "linked-list-singly",
  "/linked-list/doubly": "linked-list-doubly",
  "/linked-list/circular": "linked-list-circular",
  "/linked-list/doubly-circular": "linked-list-doubly-circular",
  "/stack": "stack",
  "/queue/linear": "queue-linear",
  "/queue/circular": "queue-circular",
  "/queue/deque": "queue-deque",
  "/queue/priority": "queue-priority",
  "/trees/binary": "trees-binary",
  "/graphs/traversal": "graphs-traversal",
  "/graphs/topological-sort": "graphs-topological-sort",
  "/graphs/cycle-detection": "graphs-cycle-detection",
  "/graphs/prims": "graphs-prims",
  "/graphs/kruskal": "graphs-kruskal",
  "/graphs/dijkstra": "graphs-dijkstra",
  "/graphs/bellman-ford": "graphs-bellman-ford",
  "/graphs/biconnected-components": "graphs-biconnected-components",
  "/graphs/floyd-warshall": "graphs-floyd-warshall",
  "/searching-sorting/linear-search": "searching-sorting-linear-search",
  "/searching-sorting/binary-search": "searching-sorting-binary-search",
  "/sorting/bubble-sort": "sorting-bubble-sort",
  "/sorting/selection-sort": "sorting-selection-sort",
  "/sorting/insertion-sort": "sorting-insertion-sort",
  "/sorting/merge-sort": "sorting-merge-sort",
  "/sorting/quick-sort": "sorting-quick-sort",
  "/sorting/bucket-sort": "sorting-bucket-sort",
  "/sorting/max-subarray": "sorting-max-subarray",
  "/sorting/heap-sort": "sorting-heap-sort",
  "/greedy/fractional-knapsack": "greedy-fractional-knapsack",
  "/greedy/job-scheduling": "greedy-job-scheduling",
  "/greedy/huffman-coding": "greedy-huffman-coding",
  "/dynamic-programming/knapsack": "dynamic-programming-knapsack",
  "/backtracking/n-queens": "backtracking-n-queens",
  "/backtracking/knights-tour": "backtracking-knights-tour",
  "/backtracking/tsp": "backtracking-tsp",
  "/backtracking/15-puzzle": "backtracking-15-puzzle",
  "/strings/brute-force": "strings-brute-force",
  "/strings/boyer-moore": "strings-boyer-moore",
  "/strings/kmp": "strings-kmp",
};

export function getNarrationScriptBySlug(
  slug: string
): AlgorithmNarrationScript | undefined {
  return ALL_NARRATION_SCRIPTS[slug];
}

export function getNarrationScriptByPathname(
  pathname: string
): AlgorithmNarrationScript | undefined {
  const slug = ROUTE_TO_SLUG[normalizePath(pathname)];
  return slug ? ALL_NARRATION_SCRIPTS[slug] : undefined;
}

export function buildStepNarrationText(event: VoiceStepEvent): string {
  const titlePart = event.title ? `${event.title}. ` : "";
  return `${titlePart}${event.text}`.trim();
}
