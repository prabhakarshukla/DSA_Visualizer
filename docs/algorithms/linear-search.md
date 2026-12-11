# Linear Search

## What Linear Search Is

Linear search (also called sequential search) is the simplest searching algorithm. It checks each element of an array one by one, starting from the first index, until it finds the target value or reaches the end of the array.

## Real-World Analogy

Imagine you are looking for a specific name in a printed phone book that is **not** sorted alphabetically. You start at the first page and read every name, one after another, until you find the name you want. If you reach the last page without finding it, the name is not in the book. That is linear search.

## Algorithm Steps

1. Start at the first index (`i = 0`).
2. Compare the element at index `i` with the target value.
3. If they match, return index `i` (found).
4. If they do not match, move to the next index (`i = i + 1`) and repeat from step 2.
5. If you reach the end of the array without a match, return -1 (not found).

## Pseudocode

```
Input: arr, n, target
for i = 0 to n - 1:
    if arr[i] == target:
        return i
return -1
```

## Dry Run Example

Array: `[10, 20, 30, 40, 50]`, Target: `30`

| Step | Index | Value | Comparison | Result |
|------|-------|-------|------------|--------|
| 1 | 0 | 10 | 10 == 30? No | Continue |
| 2 | 1 | 20 | 20 == 30? No | Continue |
| 3 | 2 | 30 | 30 == 30? Yes | **Found at index 2** |

Array: `[10, 20, 30, 40, 50]`, Target: `99`

| Step | Index | Value | Comparison | Result |
|------|-------|-------|------------|--------|
| 1 | 0 | 10 | 10 == 99? No | Continue |
| 2 | 1 | 20 | 20 == 99? No | Continue |
| 3 | 2 | 30 | 30 == 99? No | Continue |
| 4 | 3 | 40 | 40 == 99? No | Continue |
| 5 | 4 | 50 | 50 == 99? No | End of array |
| 6 | — | — | — | **Not found (-1)** |

## Complexity

| Case | Complexity | When |
|------|-----------|------|
| Best case | O(1) | Target is at the first index |
| Average case | O(n) | Target is somewhere in the middle |
| Worst case | O(n) | Target is at the last index or not present |
| Space complexity | O(1) | Only a few variables are used, no extra memory grows with input size |

## Edge Cases

- **Empty array**: Immediately returns "not found".
- **Single-element array**: Compares the only element; found if it matches, not found otherwise.
- **Target at first index**: Best case, found on the first comparison.
- **Target at last index**: Worst case, requires checking every element.
- **Target not present**: Requires checking every element, then returns -1.
- **Duplicate values**: Returns the index of the first match (leftmost occurrence).

## How the Visualizer Implements the Algorithm

### Precomputed Visualization Steps

The visualizer does not run the algorithm directly during rendering. Instead, it **precomputes a timeline of snapshots** before playback begins. Each snapshot captures the complete visual state at one moment:

- The array contents (a copy, so the original input is never mutated).
- The cell states for each index (`default`, `comparing`, or `found`).
- The current index being compared.
- The found index (when a match is located).
- The explanation text for that step.
- The active pseudocode line.
- The result (`running`, `found`, or `not-found`).

### Playback

A `currentStepIndex` state tracks which snapshot is displayed. The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. During playback, the page advances through the snapshots one at a time with a delay between steps determined by the selected speed (slow, medium, or fast).

### Important Source Files and Functions

| File | Purpose |
|------|---------|
| `app/searching-sorting/linear-search/page.tsx` | Main Linear Search visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState`, `AlgorithmSnapshot` types and color constants |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array, target)` — builds the precomputed timeline of snapshots for the linear search execution.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.
