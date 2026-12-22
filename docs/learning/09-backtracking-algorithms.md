# Backtracking Algorithms — Visualization System

This document explains the backtracking visualizers in the DSA Visualizer Lite project, covering **N-Queens**.

## Overview

Backtracking is a general algorithm for finding all (or some) solutions to computational problems, notably constraint satisfaction problems. It incrementally builds candidates to the solutions and abandons a candidate ("backtracks") as soon as it determines that the candidate cannot possibly be completed to a valid solution.

## Algorithms Covered

| Algorithm | Route | Status | Complexity |
|-----------|-------|--------|------------|
| N-Queens | `/backtracking/n-queens` | Ready | O(N!) time, O(N²) space |

## Shared Architecture

The backtracking visualizer follows the same patterns established by the sorting, greedy, and dynamic programming visualizers:

### Precomputed Timeline Snapshots

The algorithm uses a pure `generateSteps(input)` function that precomputes an immutable sequence of snapshots. Every snapshot independently captures all visualization state, enabling correct forward/backward playback.

### Playback System

The algorithm reuses `AlgorithmControls` for:
- Start, Pause, Resume, Reset
- Step Forward, Step Backward
- Speed control (slow/medium/fast)
- Random input generation

Playback walks through precomputed snapshots using `speedSleep(700 * multiplier)`. `cancelRef` prevents overlapping loops, and `pauseRef` enables pausing/resuming.

### Statistics Reconstruction

Statistics are read from the current snapshot, never incremented independently during playback. This ensures backward navigation restores exact historical statistics.

### No Render-Time Mutation

The algorithm works on copies of the input. The original input is never mutated during execution. No `Math.random()` is used during render; `pseudoRandom(seed)` from `lib/utils.ts` is used instead.

## N-Queens

### Algorithm

N-Queens places N queens on an N×N chessboard such that no two queens attack each other. A queen attacks any piece in the same row, column, or diagonal. The backtracking approach places queens one row at a time:

1. Place a queen in the first row at some column.
2. Move to the next row and try each column.
3. If a column is safe (no conflict with previously placed queens), place the queen there and recurse to the next row.
4. If no column in the current row is safe, backtrack: remove the last placed queen and try the next column for the previous row.
5. When all N queens are placed, record the solution and backtrack to find more.

### Snapshot Fields

| Field | Description |
|-------|-------------|
| `board` | N×N array: null = empty, "Q" = queen |
| `queens` | Array of {row, col} for placed queens |
| `currentRow` | Row being processed |
| `currentCol` | Column being tried |
| `isSafe` | Whether current candidate position is safe |
| `candidateCol` | Column being evaluated for current row |
| `solutions` | Array of solutions (each is array of column positions) |
| `solutionsFound` | Number of complete solutions found |
| `comparisons` | Number of safety checks performed |
| `placements` | Number of queen placements |
| `backtracks` | Number of backtrack operations |
| `phase` | `"placing"` \| `"backtracking"` \| `"complete"` |
| `explanation` | Human-readable step description |
| `pseudocodeLine` | Active pseudocode line |
| `result` | `"running"` \| `"completed"` \| null |
| `timestamp` | Step index |

### Phases

| Phase | Description |
|-------|-------------|
| `placing` | Placing a queen or evaluating a candidate position |
| `backtracking` | Removing a placed queen and trying alternatives |
| `complete` | All solutions found |

### Statistics

- Comparisons (safety checks)
- Placements (queen placements)
- Backtracks (queen removals)
- Solutions found

### Edge Cases Handled

- N = 1: One solution (queen at (0, 0))
- N = 2: Zero solutions
- N = 3: Zero solutions
- N = 4: Two solutions
- N = 5: Ten solutions
- N = 6: Four solutions
- Board size capped at 10 for visualization performance

### Deterministic Behavior

Columns are tried in order 0 to N-1, so the same input always produces the same solutions in the same order.

## Implementation Decisions

1. **Genuine backtracking**: The algorithm recursively places queens and backtracks when no safe position exists. It is not a precomputed list of solutions.
2. **Efficient conflict checking**: Only previously placed queens (rows 0 to row-1) are checked for column and diagonal conflicts, rather than scanning the entire board.
3. **Precomputed snapshots**: Every placement, safety check, and backtrack is captured as an independent snapshot for correct forward/backward playback.
4. **Input modes**: N input field and random N generation are supported.

## Source Files

- `app/backtracking/page.tsx` — Backtracking algorithms overview page
- `app/backtracking/n-queens/page.tsx` — N-Queens visualizer
- `docs/algorithms/n-queens.md` — N-Queens documentation
