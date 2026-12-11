# Bubble Sort

## What Bubble Sort Is

Bubble Sort is a simple comparison-based sorting algorithm. It repeatedly steps through the array, compares adjacent elements, and swaps them if they are in the wrong order. The pass through the array is repeated until no swaps are needed, which means the array is sorted.

The algorithm is called "Bubble Sort" because the largest unsorted element "bubbles up" to its correct position at the end of the array during each pass.

## How It Works

1. Start at the first element of the array.
2. Compare the current element with the next element.
3. If the current element is greater than the next element, swap them.
4. Move to the next pair of adjacent elements and repeat steps 2-3.
5. When you reach the end of the unsorted portion, the largest element is now in its final sorted position at the end.
6. Repeat the process for the remaining unsorted portion, excluding the last sorted element.
7. If a complete pass makes no swaps, the array is sorted and the algorithm stops early (optimization).

## Pseudocode

```
Input: arr, n
for i = 0 to n - 1:
    swapped = false
    for j = 0 to n - i - 2:
        if arr[j] > arr[j + 1]:
            swap(arr[j], arr[j + 1])
            swapped = true
    if not swapped:
        break
return arr
```

## Detailed Dry Run Example

Array: `[50, 30, 40, 10, 20]`

### Pass 1
| Step | j | Compare | Swap? | Array after step |
|------|---|---------|-------|------------------|
| 1 | 0 | 50 vs 30 | Yes | `[30, 50, 40, 10, 20]` |
| 2 | 1 | 50 vs 40 | Yes | `[30, 40, 50, 10, 20]` |
| 3 | 2 | 50 vs 10 | Yes | `[30, 40, 10, 50, 20]` |
| 4 | 3 | 50 vs 20 | Yes | `[30, 40, 10, 20, 50]` |

After Pass 1: `50` (largest) is at the end. Sorted suffix: `[50]`.

### Pass 2
| Step | j | Compare | Swap? | Array after step |
|------|---|---------|-------|------------------|
| 1 | 0 | 30 vs 40 | No | `[30, 40, 10, 20, 50]` |
| 2 | 1 | 40 vs 10 | Yes | `[30, 10, 40, 20, 50]` |
| 3 | 2 | 40 vs 20 | Yes | `[30, 10, 20, 40, 50]` |

After Pass 2: `40` is in position. Sorted suffix: `[40, 50]`.

### Pass 3
| Step | j | Compare | Swap? | Array after step |
|------|---|---------|-------|------------------|
| 1 | 0 | 30 vs 10 | Yes | `[10, 30, 20, 40, 50]` |
| 2 | 1 | 30 vs 20 | Yes | `[10, 20, 30, 40, 50]` |

After Pass 3: `30` is in position. Sorted suffix: `[30, 40, 50]`.

### Pass 4
| Step | j | Compare | Swap? | Array after step |
|------|---|---------|-------|------------------|
| 1 | 0 | 10 vs 20 | No | `[10, 20, 30, 40, 50]` |

After Pass 4: No swaps. Early exit. Array is sorted: `[10, 20, 30, 40, 50]`.

## Complexity

| Case | Complexity | When |
|------|-----------|------|
| Best case | O(n) | Array already sorted (no swaps in first pass, early exit) |
| Average case | O(n²) | Random array |
| Worst case | O(n²) | Reverse sorted array |
| Space complexity | O(1) | In-place sorting, only a few extra variables |

## Properties

- **Stable**: Yes — equal elements maintain their relative order because we only swap when `arr[j] > arr[j+1]` (strictly greater, not greater-or-equal).
- **In-place**: Yes — sorts within the original array with O(1) extra space.
- **Adaptive**: Yes — with the early-exit optimization, it runs in O(n) on already-sorted arrays.

## Edge Cases

- **Empty array**: Immediately returns as sorted.
- **Single-element array**: Already sorted, no comparisons needed.
- **Two elements**: One comparison, one swap if needed.
- **Already sorted**: Best case O(n) — one pass with no swaps triggers early exit.
- **Reverse sorted**: Worst case O(n²) — every pair needs swapping in every pass.
- **Duplicate values**: Handled correctly — equal elements are not swapped (strictly greater comparison), preserving stability.
- **Negative numbers**: Compared numerically, work correctly.

## Comparison with Other Sorts

| Algorithm | Best | Average | Worst | Space | Stable |
|-----------|------|---------|-------|-------|--------|
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | No |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |

Bubble Sort is simple to understand and implement but inefficient for large arrays due to its O(n²) average and worst-case time complexity.

## How the Visualizer Implements Bubble Sort

### Precomputed Visualization Steps

Like Linear Search and Binary Search, Bubble Sort precomputes a complete timeline of snapshots before playback. Each snapshot captures:

- A copy of the array (original input is never mutated).
- Cell states for each index:
  - `"default"` — not involved in current comparison
  - `"comparing"` — the pair `arr[j]` and `arr[j+1]` being compared
  - `"swapping"` — the pair currently being swapped
  - `"sorted"` — elements in their final sorted position (suffix)
- The current pass number.
- Total comparisons and swaps so far.
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not involved | Cream bg (`#F7F1DD`) |
| `comparing` | Pair being compared | Light cream (`#F1E8C7`) |
| `swapping` | Pair currently swapped | Yellow (`#FED66A`) |
| `sorted` | Element in final position | Light green (`#F1E8C7`) |

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time, with delays determined by the selected speed.

### Early Exit Optimization

If a pass completes with zero swaps, the algorithm detects that the array is already sorted and terminates immediately. This is visualized as a final step with result `"completed"` and an explanation noting the early exit.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/bubble-sort/page.tsx` | Main Bubble Sort visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` (includes `"swapping"` and `"sorted"`), `AlgorithmSnapshot`, `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots for bubble sort execution, including comparison steps, swap steps, and sorted-suffix marking.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring statistics (comparisons, swaps, passes) for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.
