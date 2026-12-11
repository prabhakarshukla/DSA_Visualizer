# Binary Search

## What Binary Search Is

Binary search is an efficient algorithm for finding a target value within a **sorted** array. Instead of checking every element one by one (like linear search), it repeatedly divides the search interval in half, comparing the middle element with the target and discarding the half that cannot contain the target.

## Real-World Analogy

Imagine looking up a word in a printed dictionary that is sorted alphabetically. You open the dictionary roughly in the middle and check the word on that page:

- If the word you want comes alphabetically before the middle word, you ignore the second half and repeat in the first half.
- If it comes after, you ignore the first half and repeat in the second half.
- You keep halving the search area until you find the word or confirm it is not there.

This halving strategy is what makes binary search so fast.

## Working Principle

Binary search works only on **sorted** arrays. The algorithm:

1. Starts with the whole array as the search range (`low = 0`, `high = n - 1`).
2. Finds the middle index (`mid = (low + high) / 2`).
3. Compares the middle element with the target.
4. If equal → found.
5. If target < middle → discard the right half, set `high = mid - 1`.
6. If target > middle → discard the left half, set `low = mid + 1`.
7. Repeats until the target is found or the range is empty (`low > high`).

## Sorted-Array Requirement

Binary search **requires** the input array to be sorted in ascending order. The algorithm's correctness depends on the ordering guarantee: if `target < arr[mid]`, then the target (if it exists) must be at an index less than `mid`. On an unsorted array, this assumption breaks and binary search may miss the target or return a wrong result.

The visualizer validates sortedness before running. If the user provides an unsorted array, it shows a clear error message and does not execute the algorithm. The user's input is preserved unchanged — it is never silently sorted.

## Algorithm Steps

```
Input: sorted arr, n, target
low = 0, high = n - 1
while low <= high:
    mid = (low + high) / 2
    if arr[mid] == target:
        return mid
    if target < arr[mid]:
        high = mid - 1
    else:
        low = mid + 1
return -1
```

## Detailed Dry Run Example

Array: `[10, 20, 30, 40, 50]`, Target: `30`

| Step | low | high | mid | arr[mid] | Comparison | Action |
|------|-----|------|-----|----------|------------|--------|
| 1 | 0 | 4 | 2 | 30 | 30 == 30? Yes | **Found at index 2** |

Array: `[10, 20, 30, 40, 50]`, Target: `25`

| Step | low | high | mid | arr[mid] | Comparison | Action |
|------|-----|------|-----|----------|------------|--------|
| 1 | 0 | 4 | 2 | 30 | 25 < 30? Yes | high = 1 |
| 2 | 0 | 1 | 0 | 10 | 25 < 10? No | low = 1 |
| 3 | 1 | 1 | 1 | 20 | 25 < 20? No | low = 2 |
| 4 | 2 | 1 | — | — | low > high | **Not found** |

## Complexity

| Case | Complexity | When |
|------|-----------|------|
| Best case | O(1) | Target is exactly at the middle index |
| Average case | O(log n) | Target found after several halving steps |
| Worst case | O(log n) | Target at first/last index or not present |
| Space complexity | O(1) | Iterative version uses only a few variables |

Each iteration halves the search range, so at most `log₂(n)` comparisons are needed.

## Edge Cases

- **Empty array**: Immediately returns "not found".
- **Single-element array**: Compares the only element; found if it matches, not found otherwise.
- **Target at first index**: Found after eliminating the right half repeatedly.
- **Target at last index**: Found after eliminating the left half repeatedly.
- **Target not present**: Search range shrinks to empty, returns -1.
- **Duplicate values**: Returns any matching occurrence (the specific index depends on where the mid points land).
- **Negative numbers**: Handled normally; comparison works on any numeric values.
- **Unsorted input**: Validation error is shown; the algorithm does not run.

## Comparison with Linear Search

| Aspect | Linear Search | Binary Search |
|--------|--------------|---------------|
| Array requirement | Any order | Must be sorted |
| Best case | O(1) | O(1) |
| Worst case | O(n) | O(log n) |
| Space | O(1) | O(1) |
| Comparisons (n=1000) | Up to 1000 | Up to 10 |

Binary search is exponentially faster on large sorted arrays, but linear search works on unsorted data and has simpler logic.

## How the Visualizer Implements Binary Search

### Precomputed Visualization Steps

Like Linear Search, Binary Search precomputes a complete timeline of snapshots before playback. Each snapshot captures:

- A copy of the array (original input is never mutated).
- Cell states for each index:
  - `"default"` — untouched cell
  - `"comparing"` — current `low` or `high` boundary
  - `"active"` — current `mid` element being compared
  - `"found"` — target match located
  - `"eliminated"` — cells outside the current `[low, high]` range
- The `low`, `high`, and `mid` indices.
- The `foundIndex` when a match is located.
- Explanation text and active pseudocode line.
- The result (`running`, `found`, or `not-found`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not yet involved | Cream bg (`#F7F1DD`) |
| `comparing` | Search range boundary (`low` or `high`) | Light cream (`#F1E8C7`) |
| `active` | Current middle element (`mid`) | Green (`#AAB76A`) |
| `found` | Target match | Dark green (`#4B5320`) |
| `eliminated` | Outside current search range | Dimmed (`#E9DFBA`) |

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time, with delays determined by the selected speed.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/searching-sorting/binary-search/page.tsx` | Main Binary Search visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` (includes `"eliminated"`), `AlgorithmSnapshot`, `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `isSortedAscending(array)` — validates that the input array is sorted in ascending order.
- `generateSteps(array, target)` — builds the precomputed timeline of snapshots for binary search execution.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.
