# Greedy Algorithms — Visualization System

This document explains the greedy algorithm visualizers in the DSA Visualizer Lite project, covering **Fractional Knapsack** and **Job Sequencing with Deadlines**.

## Overview

Greedy algorithms make locally optimal choices at each step, with the hope that these local choices lead to a globally optimal solution. They are particularly effective for optimization problems where the greedy choice property holds: making the best choice at each step leads to the best overall solution.

## Algorithms Covered

| Algorithm | Route | Status | Complexity |
|-----------|-------|--------|------------|
| Fractional Knapsack | `/greedy/fractional-knapsack` | Ready | O(n log n) time, O(n) space |
| Job Scheduling | `/greedy/job-scheduling` | Ready | O(n²) time, O(n) space |
| Huffman Coding | `/greedy/huffman-coding` | Ready | O(n + Σ log Σ) time, O(Σ + n × L) space |

## Shared Architecture

Both greedy visualizers follow the same patterns established by the sorting visualizers:

### Precomputed Timeline Snapshots

Each algorithm uses a pure `generateSteps(input)` function that precomputes an immutable sequence of snapshots. Every snapshot independently captures all visualization state, enabling correct forward/backward playback.

### Playback System

Both algorithms reuse `AlgorithmControls` for:
- Start, Pause, Resume, Reset
- Step Forward, Step Backward
- Speed control (slow/medium/fast)
- Random input generation

Playback walks through precomputed snapshots using `speedSleep(700 * multiplier)`. `cancelRef` prevents overlapping loops, and `pauseRef` enables pausing/resuming.

### Statistics Reconstruction

Statistics are read from the current snapshot, never incremented independently during playback. This ensures backward navigation restores exact historical statistics.

### No Render-Time Mutation

All algorithms work on copies of the input. The original input array is never mutated during execution. No `Math.random()` is used during render; `pseudoRandom(seed)` from `lib/utils.ts` is used instead.

## ItemBarCanvas Component

Both greedy visualizers use the shared `ItemBarCanvas` component (`components/item-bar-canvas.tsx`), which renders items as horizontal bars with:
- Label text (item/job properties)
- Value bar (proportional to value/profit/ratio)
- Cell-state-based highlighting (default, active, etc.)
- Framer Motion layout animations for smooth transitions

## Fractional Knapsack

### Algorithm

Fractional Knapsack maximizes total value in a capacity-constrained knapsack where items can be taken fractionally. The greedy choice is to sort by value/weight ratio descending.

### Snapshot Fields

| Field | Description |
|-------|-------------|
| `items` | Items in current processing order |
| `currentItemIndex` | Index of item being processed |
| `cellStates` | Highlight states for item visualization |
| `knapsackWeight` | Current total weight in knapsack |
| `knapsackValue` | Current total value in knapsack |
| `fractionTaken` | Fraction of current item taken (0 to 1) |
| `selectedItems` | Map of item id to fraction taken |
| `phase` | `sort` / `select` / `fraction` / `complete` |
| `comparisons` | Number of ratio comparisons during sort |
| `itemsProcessed` | Number of items processed |

### Phases

| Phase | Description |
|-------|-------------|
| `sort` | Items are sorted by value/weight ratio descending (insertion sort for visualization) |
| `select` | Items are taken whole if they fit in remaining capacity |
| `fraction` | A fraction of the next item is taken to fill remaining capacity |
| `complete` | Knapsack is full or no more items remain |

### Statistics

- Total value
- Total weight
- Capacity utilization (%)
- Items processed
- Comparisons

### Edge Cases Handled

- Empty item list
- Zero capacity
- All items fit
- No items fit (fraction of first item)
- Positive-value zero-weight items (Infinity ratio, taken first)
- Zero or negative-value items (skipped)
- Negative weights (rejected as invalid)
- Duplicate ratios (stable sort, original order preserved)
- Decimal values and weights

## Job Scheduling

### Algorithm

Job Sequencing with Deadlines maximizes profit by scheduling jobs before their deadlines. Jobs are sorted by descending profit and each is placed in the latest available slot at or before its deadline.

### Snapshot Fields

| Field | Description |
|-------|-------------|
| `jobs` | Jobs sorted by profit descending |
| `slots` | Timeline slots (job id or null per slot) |
| `currentJobIndex` | Index of job being processed |
| `scheduledJobs` | Job ids that are scheduled |
| `skippedJobs` | Job ids that were skipped |
| `totalProfit` | Accumulated total profit |
| `scheduledCount` | Number of jobs scheduled |
| `skippedCount` | Number of jobs skipped |
| `phase` | `sort` / `schedule` / `skip` / `complete` |
| `comparisons` | Number of comparisons (profit comparisons + slot searches) |

### Phases

| Phase | Description |
|-------|-------------|
| `sort` | Jobs sorted by profit descending (insertion sort for visualization) |
| `schedule` | Job placed in latest available slot before deadline |
| `skip` | Job skipped (no slot available, or invalid deadline/profit) |
| `complete` | All jobs processed |

### Statistics

- Total profit
- Jobs scheduled
- Jobs skipped
- Slots used
- Comparisons

### Edge Cases Handled

- Empty job list
- Deadline zero or negative (skipped)
- Duplicate deadlines
- All deadlines identical
- All profits identical
- Deadline greater than job count (slot count capped)
- Negative or zero profit (skipped)
- Deterministic tie-breaking (stable sort)

## Huffman Coding

Huffman Coding builds an optimal prefix-free binary code using a greedy min-priority queue. Characters with higher frequency get shorter codes.

### Algorithm

1. Count character frequencies from input text (or use user-provided frequency pairs).
2. Create one leaf node per unique character.
3. Insert all leaf nodes into a binary min-heap ordered by frequency.
4. Repeatedly extract the two minimum-frequency nodes, merge them into a parent with combined frequency, and reinsert.
5. The last remaining node is the root.
6. Traverse the tree: left edge appends `0`, right edge appends `1`. Record each leaf's code.
7. Encode the original text by replacing each character with its code.

### Snapshot Fields

| Field | Description |
|-------|-------------|
| `frequencyMap` | Character → frequency mapping |
| `queue` | Current priority queue contents (ordered) |
| `nodes` | All nodes created so far |
| `edges` | Tree edges (parent → child with bit label) |
| `currentExtracted` | Two nodes currently being merged |
| `currentParent` | Newly created parent node |
| `codes` | Character → Huffman code mapping |
| `encodedText` | Final encoded bit sequence |
| `phase` | `count-freq` / `build-queue` / `merge-nodes` / `build-tree` / `generate-codes` / `encode` / `complete` |
| `comparisons` | Number of comparisons |
| `merges` | Number of merge operations |
| `uniqueChars` | Count of distinct characters |
| `totalFrequency` | Sum of all frequencies |

### Phases

| Phase | Description |
|-------|-------------|
| `count-freq` | Counting character frequencies |
| `build-queue` | Creating leaf nodes and building min-heap |
| `merge-nodes` | Extracting two min nodes |
| `build-tree` | Creating parent node |
| `generate-codes` | Traversing tree to generate codes |
| `encode` | Encoding original text |
| `complete` | Algorithm finished |

### Statistics

- Comparisons
- Merges
- Unique characters
- Total frequency
- Original bits
- Encoded bits
- Compression ratio
- Space saved

### Edge Cases Handled

- Empty input
- Single unique character (code = `"0"`)
- Repeated characters
- Equal frequencies (deterministic tie-breaking by sequence number)
- Spaces and punctuation
- Unicode characters and emoji
- Zero/negative/non-finite frequencies (rejected)
- Duplicate manual character entries (rejected)

### Deterministic Tie-Breaking

Every node receives a globally increasing sequence number. The comparator prefers lower frequency first, then lower sequence number. This ensures reproducible snapshots.

## Implementation Decisions

1. **Insertion sort for visualization**: Both algorithms use insertion sort to visualize the sorting phase, generating comparison and swap steps for educational purposes.
2. **ItemBarCanvas shared component**: Created to avoid duplicating bar-rendering logic between the two greedy visualizers. Generic over item type `T` with `getLabel`, `getValue`, and `getMaxValue` callbacks.
3. **Slot count limit**: Job Scheduling limits timeline slots to `min(max_deadline, number_of_jobs)` to keep visualizations readable.
4. **Zero-weight item policy**: In Fractional Knapsack, positive-value zero-weight items have Infinite ratio and are always taken first without consuming capacity.
5. **Non-positive profit/skip**: In both algorithms, items/jobs with non-positive value/profit are skipped since they cannot improve the objective.
6. **Binary min-heap**: Huffman Coding uses a binary min-heap for the priority queue, with snapshots exposing queue contents in sorted order for readability.
7. **Single character convention**: Code = `"0"` for a single unique character.
8. **Input modes**: Both text input (auto frequency counting) and manual frequency entry are supported.

## Source Files

- `app/greedy/page.tsx` — Greedy algorithms overview page
- `app/greedy/fractional-knapsack/page.tsx` — Fractional Knapsack visualizer
- `app/greedy/job-scheduling/page.tsx` — Job Scheduling visualizer
- `components/item-bar-canvas.tsx` — Shared item bar visualization component
- `docs/algorithms/fractional-knapsack.md` — Fractional Knapsack documentation
- `docs/algorithms/job-scheduling.md` — Job Scheduling documentation
- `docs/algorithms/huffman-coding.md` — Huffman Coding documentation
