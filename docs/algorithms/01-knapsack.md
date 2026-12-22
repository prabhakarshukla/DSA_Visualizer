# 0/1 Knapsack

## Problem Statement

The 0/1 Knapsack problem is a classic combinatorial optimization problem. Given a set of items, each with a weight and a value, and a knapsack with a maximum weight capacity, determine the subset of items to include so that the total weight does not exceed the capacity and the total value is maximized. Each item can be selected **at most once** — hence "0/1" (either take the whole item or leave it).

## Greedy vs Dynamic Programming

The Fractional Knapsack problem (a greedy algorithm) allows taking fractional amounts of items and is solved by sorting by value/weight ratio. The 0/1 Knapsack problem **does not** allow fractions — each item is either taken whole or not at all. Because of this, the greedy value/weight ratio approach does not always produce the optimal solution. Dynamic Programming is required to guarantee optimality.

## Recurrence Relation

Let `items[0..n-1]` be the input items, where each item has a `value` and `weight`. Let `capacity` be the knapsack's maximum weight capacity.

Define `DP[i][w]` as the maximum value achievable using the first `i` items (items `0` through `i-1`) with a knapsack capacity of `w`.

**Recurrence:**

```
DP[0][w] = 0  for all w  (no items, value is 0)
DP[i][0] = 0  for all i  (zero capacity, value is 0)

For i = 1 to n:
    For w = 0 to capacity:
        If items[i-1].weight <= w:
            exclude = DP[i-1][w]
            include = items[i-1].value + DP[i-1][w - items[i-1].weight]
            DP[i][w] = max(exclude, include)
        Else:
            DP[i][w] = DP[i-1][w]
```

- **exclude**: Skip item `i-1`, taking the best value from the first `i-1` items at capacity `w`.
- **include**: Take item `i-1`, adding its value to the best value from the first `i-1` items at the remaining capacity `w - items[i-1].weight`.

## Table Explanation

The DP table has dimensions `(n+1) × (capacity+1)`:
- **Rows** `0` to `n`: Number of items considered. Row `0` means no items (all zeros).
- **Columns** `0` to `capacity`: Available knapsack capacity. Column `0` means zero capacity (all zeros).
- **Cell `DP[i][w]`**: Maximum value achievable using the first `i` items with capacity `w`.

Each cell stores both the maximum value and a boolean indicating whether item `i-1` was included at that cell.

## Dry Run Example

**Items:** `(weight=10, value=60)`, `(weight=20, value=100)`, `(weight=30, value=120)`
**Capacity:** 50

DP table (values only):

| i\\w | 0 | 10 | 20 | 30 | 40 | 50 |
|------|---|----|----|----|----|----|
| 0    | 0 | 0  | 0  | 0  | 0  | 0  |
| 1 (A)| 0 | 60 | 60 | 60 | 60 | 60 |
| 2 (B)| 0 | 60 | 100| 160| 160| 160|
| 3 (C)| 0 | 60 | 100| 160| 160| 220|

**Result:** Maximum value = 220, achieved by selecting items B (w=20, v=100) and C (w=30, v=120).

## Reconstruction

After filling the table, the selected items are reconstructed by backtracking from `DP[n][capacity]`:

1. Start at `i = n`, `w = capacity`.
2. If `DP[i][w] != DP[i-1][w]`, item `i-1` was included. Add it to the selected set and reduce `w` by `items[i-1].weight`.
3. Decrement `i`.
4. Repeat until `i = 0` or `w = 0`.

For the example above:
- `DP[3][50] = 220 != DP[2][50] = 160` → include item C (w=30), reduce w to 20
- `DP[2][20] = 100 != DP[1][20] = 60` → include item B (w=20), reduce w to 0
- `w = 0` → stop

**Selected items:** B and C. Total weight = 50. Total value = 220.

## Time and Space Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(n × W) | n = items, W = capacity |
| Space (algorithm) | O(n × W) | DP table storage |
| Space (snapshots) | O(n × W × n × W) | Precomputed deep-copied snapshots for playback |

The algorithm's auxiliary space is O(n × W) for the DP table. Visualization snapshot memory is higher because every step stores an independent deep copy of the entire table, enabling correct forward/backward playback.

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty item list | Maximum value = 0, no items selected |
| Capacity zero | Maximum value = 0, no items can be selected |
| One item fitting exactly | Item is selected, value = item value |
| No item fitting | Maximum value = 0, no items selected |
| All items fitting | All items selected |
| Zero-value item | Item may or may not be selected (does not affect value) |
| Equal-value alternatives | Either solution is valid; deterministic tie-breaking prefers exclude |
| Invalid negative weight | Rejected as invalid input |
| Invalid negative capacity | Rejected as invalid input |
| Non-finite input | Rejected as invalid input |
| Duplicate weights | Handled correctly; each item is distinct |

## Implementation Decisions

1. **Bottom-up DP**: The table is filled iteratively from `DP[0][0]` to `DP[n][capacity]`, avoiding recursion overhead and making every cell computation visible in the visualization.
2. **Two-dimensional table**: Required because the decision for item `i` depends on results from item `i-1` at potentially different capacities.
3. **Included flag**: Each DP cell stores whether the current item was included, enabling visualization of the include/exclude decision.
4. **Backtracking**: Reconstruction walks from `DP[n][capacity]` backward, comparing `DP[i][w]` with `DP[i-1][w]` to determine inclusion.

## Visualization Implementation

- **Route:** `/dynamic-programming/knapsack`
- **Source:** `app/dynamic-programming/knapsack/page.tsx`
- **Visualization areas:**
  - DP Table: 2D grid showing computed values, include/exclude decisions, current cell highlighting
  - Item Panel: Item IDs, weights, values, selection status
  - Reconstruction: Backtracking path from `DP[n][capacity]` showing selected cells
- **Snapshot phases:** `fill-table`, `reconstruct`, `complete`
- **Statistics:** comparisons, table cells filled, max value, total weight, selected items count
- **Controls:** Start/Pause/Resume/Reset/Step Forward/Step Backward/speed/Random Items/Add Item/Remove Item
- **Input:** Editable comma-separated `id:value:weight` triples, capacity input
- **Original input:** Never mutated during algorithm execution

## Source File Reference

- `app/dynamic-programming/knapsack/page.tsx` — Complete visualizer implementation
