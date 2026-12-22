# N-Queens

## Problem Statement

The N-Queens problem is a classic combinatorial puzzle. Given an N×N chessboard, place N queens such that no two queens attack each other. A queen attacks any piece in the same row, column, or diagonal. Since each queen must be in a different row (otherwise they'd attack), the problem reduces to finding a column for each row such that no two queens share a column or diagonal.

## Core Intuition

The backtracking strategy builds a solution incrementally, one row at a time:

1. Place a queen in the first row at some column.
2. Move to the next row and try each column.
3. If a column is safe (no conflict with previously placed queens), place the queen there and recurse to the next row.
4. If no column in the current row is safe, backtrack: remove the last placed queen and try the next column for the previous row.
5. When all N queens are placed, record the solution and backtrack to find more.

Because each row must contain exactly one queen, we only need to track which column each row's queen occupies.

## Algorithm Steps

```
for each row from 0 to n-1:
    for each column from 0 to n-1:
        if position (row, col) is safe:
            place queen at (row, col)
            recurse to next row
            remove queen (backtrack)
    if row == n:
        record solution
```

## Pseudocode

```
Input: n (board size)
for each row from 0 to n-1:
    for each column from 0 to n-1:
        if position is safe:
            place queen at (row, col)
            recurse to next row
            remove queen (backtrack)
    if row == n:
        record solution
return all solutions
```

## Dry Run Example: N = 4

Board coordinates are (row, col) with 0-based indexing. Queens are placed row by row, column by column.

**Row 0:**
- Try col 0: Safe → Place queen at (0, 0).

**Row 1:**
- Try col 0: Conflict (same column as queen at (0, 0)).
- Try col 1: Conflict (diagonal with (0, 0): |0 − 1| = |0 − 1| = 1).
- Try col 2: Safe → Place queen at (1, 2).

**Row 2:**
- Try col 0: Conflict (same column as queen at (0, 0)).
- Try col 1: Conflict (diagonal with (1, 2): |1 − 2| = |2 − 1| = 1).
- Try col 2: Conflict (same column as queen at (1, 2)).
- Try col 3: Conflict (diagonal with (1, 2): |1 − 2| = |2 − 3| = 1).
- No safe column → Backtrack. Remove queen from (1, 2).

**Row 1 (continued):**
- Try col 3: Safe → Place queen at (1, 3).

**Row 2:**
- Try col 0: Safe → Place queen at (2, 0).

**Row 3:**
- Try col 0: Conflict (same column as queen at (2, 0)).
- Try col 1: Conflict (diagonal with (1, 3): |1 − 3| = |3 − 1| = 2).
- Try col 2: Safe → Place queen at (3, 2).

**Row 4 (= n):** All N queens placed. Record solution!
Queens at columns: **[1, 3, 0, 2]**.

Backtrack and continue exploring from Row 3:
- Row 3: No more columns → Backtrack. Remove queen from (3, 2).
- Row 2: No more columns → Backtrack. Remove queen from (2, 0).
- Row 1: No more columns → Backtrack. Remove queen from (1, 3).
- Row 0: Try col 1: Safe → Place queen at (0, 1).

**Row 1:**
- Try col 0: Conflict (diagonal with (0, 1): |0 − 1| = |1 − 0| = 1).
- Try col 1: Conflict (same column as queen at (0, 1)).
- Try col 2: Conflict (diagonal with (0, 1): |0 − 1| = |1 − 2| = 1).
- Try col 3: Safe → Place queen at (1, 3).

**Row 2:**
- Try col 0: Safe → Place queen at (2, 0).

**Row 3:**
- Try col 0: Conflict (same column as queen at (2, 0)).
- Try col 1: Conflict (same column as queen at (0, 1)).
- Try col 2: Safe → Place queen at (3, 2).

**Row 4 (= n):** All N queens placed. Record solution!
Queens at columns: **[2, 0, 3, 1]**.

**Final solutions:** [1, 3, 0, 2] and [2, 0, 3, 1].

## Time and Space Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(N!) | Worst case: N! permutations |
| Space (algorithm) | O(N²) | Board + recursion stack |
| Space (snapshots) | O(N² × number of steps) | Precomputed deep-copied snapshots |

## Edge Cases

| Case | Behavior |
|------|----------|
| N = 1 | One solution: queen at (0, 0) |
| N = 2 | Zero solutions: no valid placement |
| N = 3 | Zero solutions: no valid placement |
| N = 4 | Two solutions: [1, 3, 0, 2] and [2, 0, 3, 1] |
| N = 5 | Ten solutions |
| N = 6 | Four solutions |
| Large N | Exponential growth in solutions; board size capped at 10 for visualization performance |

## Implementation Decisions

1. **Backtracking**: The algorithm explores all possible queen placements row by row, backtracking when no safe column exists.
2. **Efficient conflict checking**: Instead of scanning the entire board, we only check previously placed queens (rows 0 to row-1) for column and diagonal conflicts.
3. **Deterministic order**: Columns are tried in order 0 to N-1, so the same input always produces the same solutions in the same order.
4. **Precomputed snapshots**: Every placement, safety check, and backtrack is captured as an independent snapshot for correct forward/backward playback.

## Visualization Implementation

- **Route:** `/backtracking/n-queens`
- **Source:** `app/backtracking/n-queens/page.tsx`
- **Visualization:** N×N chessboard with alternating cell colors, queen icons (♕), current candidate highlighting, conflict highlighting, and placed queen highlighting.
- **Snapshot phases:** `placing`, `backtracking`, `complete`
- **Statistics:** comparisons, placements, backtracks, solutions found, current row
- **Controls:** Start/Pause/Resume/Reset/Step Forward/Step Backward/speed/Random N
- **Input:** Editable board size N (1 to 10)
- **Original input:** Never mutated during algorithm execution

## Source File Reference

- `app/backtracking/n-queens/page.tsx` — Complete visualizer implementation
