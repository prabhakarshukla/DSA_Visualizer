# Dynamic Programming — Visualization System

This document explains the dynamic programming visualizers in the DSA Visualizer Lite project, covering **0/1 Knapsack**.

## Overview

Dynamic Programming (DP) is a method for solving complex problems by breaking them down into simpler subproblems. It is applicable when the problem exhibits two key properties:

1. **Overlapping Subproblems**: The same subproblem is solved multiple times. DP stores the results of subproblems to avoid redundant computation.
2. **Optimal Substructure**: An optimal solution to the problem contains optimal solutions to its subproblems.

## Algorithms Covered

| Algorithm | Route | Status | Complexity |
|-----------|-------|--------|------------|
| 0/1 Knapsack | `/dynamic-programming/knapsack` | Ready | O(n × W) time, O(n × W) space |

## Shared Architecture

The DP visualizer follows the same patterns established by the sorting and greedy visualizers:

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

The algorithm works on copies of the input. The original input array is never mutated during execution. No `Math.random()` is used during render; `pseudoRandom(seed)` from `lib/utils.ts` is used instead.

## 0/1 Knapsack

### Algorithm

0/1 Knapsack maximizes total value in a capacity-constrained knapsack where each item can be selected at most once. Unlike Fractional Knapsack (which is greedy), 0/1 Knapsack requires Dynamic Programming because the greedy value/weight ratio approach does not guarantee optimality.

The algorithm fills a 2D DP table where `DP[i][w]` represents the maximum value achievable using the first `i` items with capacity `w`. For each cell, it decides whether to include or exclude the current item.

### Snapshot Fields

| Field | Description |
|-------|-------------|
| `items` | Input items (id, value, weight) |
| `capacity` | Knapsack capacity |
| `dpTable` | 2D array of `{value, included}` cells |
| `currentItem` | Item index being processed (1-indexed) |
| `currentCapacity` | Capacity being processed |
| `includeCandidate` | Value if item is included |
| `excludeCandidate` | Value if item is excluded |
| `chosenCandidate` | `"include"` \| `"exclude"` \| null |
| `selectedItems` | Item IDs in final solution |
| `backtracking` | Whether in reconstruction phase |
| `backtrackItem` | Item index being backtracked |
| `backtrackCapacity` | Capacity being backtracked |
| `comparisons` | Number of comparisons made |
| `tableCellsFilled` | Number of DP cells computed |
| `phase` | `"fill-table"` \| `"reconstruct"` \| `"complete"` |
| `explanation` | Human-readable step description |
| `pseudocodeLine` | Active pseudocode line |
| `result` | `"running"` \| `"completed"` \| null |
| `timestamp` | Step index |

### Phases

| Phase | Description |
|-------|-------------|
| `fill-table` | Filling the DP table cell by cell |
| `reconstruct` | Backtracking from `DP[n][capacity]` to find selected items |
| `complete` | Algorithm finished |

### Statistics

- Comparisons
- Table cells filled
- Max value
- Total weight
- Selected items count

### Edge Cases Handled

- Empty item list
- Capacity zero
- One item fitting exactly
- No item fitting
- All items fitting
- Zero-value item
- Equal-value alternative solutions
- Invalid negative weight
- Invalid negative capacity
- Non-finite input
- Multiple items with identical weights

### Deterministic Behavior

The DP table fill order is deterministic (items in order, capacities from 0 to W). When `include` and `exclude` values are equal, the algorithm prefers `exclude` (does not include the item), ensuring reproducible results.

## Implementation Decisions

1. **Bottom-up DP**: The table is filled iteratively from `DP[0][0]` to `DP[n][capacity]`, making every cell computation visible in the visualization.
2. **Two-dimensional table**: Required because the decision for item `i` depends on results from item `i-1` at potentially different capacities.
3. **Included flag**: Each DP cell stores whether the current item was included, enabling visualization of the include/exclude decision.
4. **Backtracking**: Reconstruction walks from `DP[n][capacity]` backward, comparing `DP[i][w]` with `DP[i-1][w]` to determine inclusion.
5. **Input modes**: Both text input (comma-separated `id:value:weight` triples) and manual add/remove item buttons are supported.

## Source Files

- `app/dynamic-programming/page.tsx` — Dynamic Programming overview page
- `app/dynamic-programming/knapsack/page.tsx` — 0/1 Knapsack visualizer
- `docs/algorithms/01-knapsack.md` — 0/1 Knapsack documentation
