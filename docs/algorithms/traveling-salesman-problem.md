# Traveling Salesman Problem

## Problem Statement

The Traveling Salesman Problem (TSP) is a classic combinatorial optimization problem. Given a set of cities and the travel costs between every pair of cities, find the minimum-cost Hamiltonian cycle: a route that starts at a chosen city, visits every other city exactly once, and returns to the starting city, with the total travel cost minimized.

A **Hamiltonian cycle** is a cycle in a graph that visits every vertex exactly once and returns to the starting vertex. TSP requires finding the Hamiltonian cycle with the lowest total edge weight.

## Real-World Analogy

A delivery driver must visit N locations in a city and return to the depot. The goal is to minimize total driving distance (or fuel cost, or time). The same structure appears in circuit board drilling, DNA sequencing, vehicle routing, and logistics planning.

## Backtracking Approach

The backtracking strategy builds a tour incrementally, one city at a time:

1. Start at the selected city and mark it as visited.
2. From the current city, try every unvisited city as the next destination.
3. Move to a candidate city, add the edge cost to the running total, and recurse.
4. If all cities have been visited, compute the return-to-start cost and compare with the best tour found so far.
5. If no unvisited cities remain or the current path cost already exceeds the best known tour cost, backtrack: remove the last city and restore the previous state.
6. When all branches have been explored, the best tour and its cost are the answer.

## State Representation

| Field | Description |
|-------|-------------|
| `path` | Ordered list of city indices visited so far |
| `visited` | Boolean array marking which cities have been visited |
| `currentCost` | Accumulated travel cost of the current partial path |
| `bestPath` | Best complete tour found so far (city indices) |
| `bestCost` | Total cost of the best complete tour |
| `currentCity` | The city where the knight currently stands |
| `recursionDepth` | Number of cities in the current path |

## Candidate Selection

Cities are tried in deterministic index order: 0, 1, 2, ..., N-1. Only unvisited cities are candidates. The same input always produces the same results.

## Safe Pruning

The implementation uses safe branch-and-bound pruning:

- **Condition**: If `usePruning` is enabled and `currentCost >= bestCost` (where `bestCost` is the cost of the best complete tour found so far), the current branch is pruned and no further recursion occurs.
- **Safety**: This is safe because all edge weights are non-negative. Adding more edges can only increase the cost, so any continuation of the current partial path will cost at least `currentCost`, which is already no better than the best known tour.
- **When bestCost is Infinity**: No pruning occurs until at least one complete tour has been found.

Pruning is optional and can be toggled in the UI. It is enabled by default.

## Pseudocode

```
Input: n (cities), costMatrix, startCity
Mark start city as visited, path = [startCity]
recurse(startCity, cost=0, count=1)
function recurse(city, cost, count):
    if count == n:
        totalCost = cost + costMatrix[city][startCity]
        if totalCost < bestCost: record best tour
        return
    if usePruning && cost >= bestCost: prune branch
    for each unvisited city next:
        mark next as visited, add to path
        recurse(next, cost + costMatrix[city][next], count + 1)
        unmark next (backtrack)
return best tour and bestCost
```

## Dry Run Example: 4 Cities

Cost matrix (symmetric):

|   | A | B | C | D |
|---|---|---|---|---|
| A | 0 | 10 | 15 | 20 |
| B | 10 | 0 | 35 | 25 |
| C | 15 | 35 | 0 | 30 |
| D | 20 | 25 | 30 | 0 |

Start at city A (index 0).

1. Mark A visited. Path: [A], cost: 0.
2. From A, candidates: B (10), C (15), D (20).
3. Try B: Path [A, B], cost 10.
4. From B, candidates: C (35), D (25).
5. Try D: Path [A, B, D], cost 35.
6. From D, candidate: C (30).
7. Try C: Path [A, B, D, C], cost 65.
8. All 4 cities visited. Return to A: cost 65 + 15 = 80.
9. Record best tour: A → B → D → C → A, cost 80.
10. Backtrack from C, then D, then B.
11. From A, try C: Path [A, C], cost 15.
12. From C, candidates: B (35), D (30).
13. Try D: Path [A, C, D], cost 45.
14. From D, candidate: B (25).
15. Try B: Path [A, C, D, B], cost 70.
16. All 4 cities visited. Return to A: cost 70 + 10 = 80.
17. 80 is not better than bestCost (80), so no update.
18. Continue exploring remaining branches...
19. All branches exhausted. Best tour: A → B → D → C → A, cost 80.

## Time and Space Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(N!) | Worst case: factorial backtracking over all permutations |
| Time (with pruning) | Better in practice | Safe pruning skips branches that cannot improve the best tour |
| Space (algorithm) | O(N²) | Cost matrix + recursion stack |
| Space (snapshots) | O(N² × steps) | Precomputed deep-copied snapshots |

## Limitations and Supported Input Size

- **Maximum cities**: 8. Pure backtracking is factorial; N=8 already generates 40,320 permutations. Larger values risk browser freezing due to snapshot memory and computation time.
- **Symmetric matrix**: The implementation assumes a symmetric cost matrix (cost from i to j equals cost from j to i). Asymmetric TSP is not supported.
- **Non-negative weights**: All edge weights must be non-negative. Negative weights would invalidate the safe pruning condition.
- **No valid tour**: For a complete graph with non-negative weights, a tour always exists. The "failed" state handles invalid inputs, not unsolvable graphs.

## Edge Cases

| Case | Behavior |
|------|----------|
| N = 2 | Two cities: tour is start → other → start, cost = 2 × weight |
| N = 1 | Not supported (minimum is 2) |
| Disconnected graph | Not applicable: complete graph assumed |
| Zero-weight edges | Allowed (non-negative) |
| Diagonal costs | Must be 0; treated as self-loops, not traversed |
| Invalid matrix format | Rejected with error message |
| Non-finite or negative weights | Rejected with error message |

## Visualization-to-Algorithm Mapping

| Visual Element | Algorithm State |
|---------------|-----------------|
| City node (circle) | A city vertex |
| Node label (A, B, C…) | City index |
| Start marker (small dot) | Starting city |
| Node fill color: greenish | Current city (active) |
| Node fill color: light | Visited city |
| Edge with weight label | Travel cost between two cities |
| Edge highlighted (solid dark) | Edge in best tour found |
| Edge highlighted (dashed green) | Edge in current path |
| Edge highlighted (yellow) | Candidate edge being evaluated |
| Statistics panel | recursiveCalls, candidatesExplored, backtracks, prunedBranches, bestCost, currentCost |
| Pseudocode panel | Active line highlights current execution step |

## Source File Reference

- `app/backtracking/tsp/page.tsx` — Complete visualizer implementation
