# Phase 8 — Beginner-First Educational Architecture & Correctness Verification

## Scope
Covers all **30** algorithm visualizers across 7 categories:
- **Graph Algorithms (9):** Traversal (BFS/DFS), Topological Sort, Cycle Detection, Prim's, Kruskal's, Dijkstra, Bellman-Ford, Biconnected Components, Floyd-Warshall
- **Searching (2):** Linear Search, Binary Search
- **Sorting (8):** Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, Bucket Sort, Maximum Subarray, Heap Sort
- **Greedy Algorithms (3):** Fractional Knapsack, Job Sequencing, Huffman Coding
- **Dynamic Programming (1):** 0/1 Knapsack
- **Backtracking (4):** N-Queens, Knight's Tour, TSP, 15-Puzzle
- **String Matching (3):** Brute-Force, Boyer-Moore, KMP

Excluded sections (`Arrays`, `Linked Lists`) were left untouched.

## Educational Architecture
- **`components/learning/beginner-guide-panel.tsx`**: Shared collapsible 8-section learning panel (`What is this algorithm?`, `Prerequisites & Key Terms`, `Intuition & Real-World Analogy`, `Worked Example / Dry Run`, `What Do the Live Counters Mean?`, `Time & Space Complexity (Why?)`, `Edge Cases & Limitations`, `Quick Understanding Check`).
- **Category Content Modules**:
  - `lib/learning/graphs.ts`
  - `lib/learning/searching-sorting.ts`
  - `lib/learning/greedy-dp.ts`
  - `lib/learning/backtracking-strings.ts`
- **Graph Engine Layout & Guide Cards**:
  - `components/graph-engine/algorithm-guide-cards.tsx`: Standardized `Step Explanation` + `Pseudocode` cards across all graph visualizers.
  - `components/graph-engine/utils.ts`: `getNodeRadius(nodeCount)`, overlap-free `generateNodePosition`, and boundary-clipped `getEdgeGeometry` / `getUndirectedEdgeGeometry` with parallel-edge curving.

## Visualization State Flow
1. User edits or generates input while `algorithmState === "idle"`.
2. Starting execution increments `runIdRef.current` (or `autoplayRunIdRef.current`) and generates deterministic step/snapshot arrays or async `waitGate`-guarded iterations.
3. Each step drives node/edge/cell/bar highlights, live counters, dynamic operation explanations, and active pseudocode lines.
4. `Pause`, `Resume`, `Reset`, `Previous`, `Next`, `Auto Play`, and speed changes operate through refs (`pauseRef`, `runIdRef`, `speedRef`) and unmount cleanup effects.

## Independent Correctness Verification
Differential, brute-force, and invariant test suites cover all 7 categories:
- `phase8_graphs_tests.mjs`: Dijkstra vs Bellman-Ford, Prim's vs Kruskal's MST weight/edge count, Floyd-Warshall vs Bellman-Ford all-pairs, Kahn's topological order edge invariant.
- `phase8_searching_sorting_tests.mjs`: All 7 sorting algorithms vs native `Array.prototype.sort`, Maximum Subarray vs O(n²) brute-force, Binary Search vs sorted array oracle.
- `phase8_greedy_dp_tests.mjs`: 0/1 Knapsack DP vs exhaustive 2^n subset search, Fractional Knapsack ratio optimality, Job Sequencing profit.
- `phase8_backtracking_strings_tests.mjs`: N-Queens exact solution counts (`[1, 0, 0, 2, 10, 4]`), KMP vs naive substring search on overlapping/repeated patterns.
