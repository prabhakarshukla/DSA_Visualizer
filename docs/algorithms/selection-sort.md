# Selection Sort

## What Selection Sort Is

Selection Sort is a simple comparison-based sorting algorithm. It repeatedly finds the minimum element from the unsorted portion of the array and swaps it with the element at the current position, gradually building a sorted prefix from left to right.

## How It Works

1. Start with the first position `i = 0` as the boundary between the sorted prefix and unsorted suffix.
2. Set `minIndex = i` as the current minimum candidate.
3. Scan the unsorted suffix from `i + 1` to `n - 1`, comparing each element with `arr[minIndex]`.
4. Whenever a smaller element is found, update `minIndex` to that element's index.
5. After scanning the entire unsorted suffix, swap `arr[i]` with `arr[minIndex]` if they are different.
6. Position `i` is now in its final sorted position; expand the sorted prefix by incrementing `i`.
7. Repeat until the entire array is sorted.

## Pseudocode

```
Input: arr, n
for i = 0 to n - 1:
    minIndex = i
    for j = i + 1 to n - 1:
        if arr[j] < arr[minIndex]:
            minIndex = j
    if minIndex != i:
        swap(arr[i], arr[minIndex])
return arr
```

## Detailed Dry Run Example

Array: `[50, 30, 40, 10, 20]`

### Pass 1 (i = 0)
- `minIndex = 0` (value 50)
- Compare arr[1]=30 with 50 → 30 < 50, `minIndex = 1`
- Compare arr[2]=40 with 30 → no change
- Compare arr[3]=10 with 30 → 10 < 30, `minIndex = 3`
- Compare arr[4]=20 with 10 → no change
- Swap arr[0] and arr[3] → `[10, 30, 40, 50, 20]`
- Sorted prefix: `[10]`

### Pass 2 (i = 1)
- `minIndex = 1` (value 30)
- Compare arr[2]=40 with 30 → no change
- Compare arr[3]=50 with 30 → no change
- Compare arr[4]=20 with 30 → 20 < 30, `minIndex = 4`
- Swap arr[1] and arr[4] → `[10, 20, 40, 50, 30]`
- Sorted prefix: `[10, 20]`

### Pass 3 (i = 2)
- `minIndex = 2` (value 40)
- Compare arr[3]=50 with 40 → no change
- Compare arr[4]=30 with 40 → 30 < 40, `minIndex = 4`
- Swap arr[2] and arr[4] → `[10, 20, 30, 50, 40]`
- Sorted prefix: `[10, 20, 30]`

### Pass 4 (i = 3)
- `minIndex = 3` (value 50)
- Compare arr[4]=40 with 50 → 40 < 50, `minIndex = 4`
- Swap arr[3] and arr[4] → `[10, 20, 30, 40, 50]`
- Sorted prefix: `[10, 20, 30, 40]`

Array is fully sorted: `[10, 20, 30, 40, 50]`.

## Complexity

| Case | Complexity | Reason |
|------|-----------|--------|
| Best case | O(n²) | Always scans all remaining elements regardless of input order |
| Average case | O(n²) | n(n-1)/2 comparisons |
| Worst case | O(n²) | Same as average |
| Space complexity | O(1) | In-place sorting |

Selection Sort is **not adaptive** — even if the input is already sorted, it still performs all n(n-1)/2 comparisons because it must scan the unsorted suffix to confirm the minimum is already in place.

## Properties

- **Stable**: Generally **unstable** — swapping the minimum element to the front can move an equal element past another equal element, changing their relative order.
- **In-place**: Yes — sorts within the original array with O(1) extra space.
- **Adaptive**: No — always performs the same number of comparisons regardless of input order.

## Edge Cases

- **Empty array**: Immediately returns as sorted.
- **Single-element array**: Already sorted, no comparisons needed.
- **Two elements**: One comparison, one swap if needed.
- **Already sorted**: Still performs all n(n-1)/2 comparisons (not adaptive).
- **Reverse sorted**: Worst case — every position requires a swap.
- **Duplicate values**: Equal elements are not treated as smaller (`arr[j] < arr[minIndex]`), so the first occurrence remains the minimum candidate unless a strictly smaller value is found. Relative order of duplicates may change due to swaps.
- **Negative numbers**: Compared numerically, work correctly.
- **Minimum already at current position**: No swap occurs (self-swap is skipped), but comparisons still occur.

## Comparison with Bubble Sort

| Aspect | Selection Sort | Bubble Sort |
|--------|---------------|-------------|
| Best case | O(n²) | O(n) |
| Average case | O(n²) | O(n²) |
| Worst case | O(n²) | O(n²) |
| Space | O(1) | O(1) |
| Stable | Generally no | Yes |
| Adaptive | No | Yes (with early exit) |
| Swaps | At most n-1 | Up to O(n²) |

Selection Sort performs fewer swaps than Bubble Sort (at most n-1 total) but more comparisons in the best case. Bubble Sort can terminate early on sorted input; Selection Sort cannot.

## How the Visualizer Implements Selection Sort

### Precomputed Visualization Steps

Like the other sorting visualizers, Selection Sort precomputes a complete timeline of snapshots before playback. Each snapshot captures:

- A copy of the array (original input is never mutated).
- Cell states for each index:
  - `default` — not involved in current comparison
  - `comparing` — element `arr[j]` being compared against current minimum
  - `active` — current minimum candidate `arr[minIndex]`
  - `swapping` — pair currently being exchanged
  - `sorted` — elements in the completed sorted prefix
- The current pass number.
- Total comparisons and swaps so far.
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not involved | Cream bg (`#F7F1DD`) |
| `comparing` | Element being compared against minimum | Light cream (`#F1E8C7`) |
| `active` | Current minimum candidate | Green (`#AAB76A`) |
| `swapping` | Pair currently swapped | Yellow (`#FED66A`) |
| `sorted` | Element in final sorted position | Light green (`#F1E8C7`) |

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time, with delays determined by the selected speed.

### Self-Swap Convention

When `minIndex === i` (the current position already holds the minimum), no swap is performed and no swap snapshot is created. The swap counter is not incremented. This avoids visualizing a meaningless swap of an element with itself.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/selection-sort/page.tsx` | Main Selection Sort visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` (includes `comparing`, `active`, `sorted`, `swapping`), `AlgorithmSnapshot`, `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots for selection sort execution, including comparison steps, minimum-candidate updates, swap steps, and sorted-prefix marking.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring statistics (comparisons, swaps, passes) for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.
