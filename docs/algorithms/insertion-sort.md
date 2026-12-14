# Insertion Sort

## What Insertion Sort Is

Insertion Sort is a simple comparison-based sorting algorithm. It builds a sorted portion of the array one element at a time by taking each element (called the "key") from the unsorted portion and inserting it into its correct position within the already-sorted portion.

It works similarly to how people sort playing cards in their hand: you pick up one card at a time and insert it into the correct position among the cards you already hold.

## How It Works

1. Treat the first element as the sorted portion (a single element is always sorted).
2. Select the next element from the unsorted portion as the `key`.
3. Compare the key with elements in the sorted portion, moving backwards from right to left.
4. Shift any element larger than the key one position to the right.
5. Insert the key into its correct position (the first position where the element to its left is not larger).
6. Expand the sorted portion by one and repeat until all elements are processed.

## Pseudocode

```
Input: arr, n
for i = 1 to n - 1:
    key = arr[i]
    j = i - 1

    while j >= 0 and arr[j] > key:
        arr[j + 1] = arr[j]
        j = j - 1

    arr[j + 1] = key
return arr
```

## Detailed Dry Run Example

Array: `[50, 30, 40, 10, 20]`

### Pass 1 (i = 1, key = 30)
- `key = 30`, `j = 0`
- Compare arr[0]=50 with key=30: `50 > 30` → true → shift arr[0] to position 1 → `[50, 50, 40, 10, 20]`
- `j = -1`, loop ends
- Insert key at position `j + 1 = 0` → `[30, 50, 40, 10, 20]`
- Sorted prefix: `[30, 50]`

### Pass 2 (i = 2, key = 40)
- `key = 40`, `j = 1`
- Compare arr[1]=50 with key=40: `50 > 40` → true → shift arr[1] to position 2 → `[30, 50, 50, 10, 20]`
- `j = 0`
- Compare arr[0]=30 with key=40: `30 > 40` → false → loop ends
- Insert key at position `j + 1 = 1` → `[30, 40, 50, 10, 20]`
- Sorted prefix: `[30, 40, 50]`

### Pass 3 (i = 3, key = 10)
- `key = 10`, `j = 2`
- Compare arr[2]=50 with key=10: `50 > 10` → true → shift → `[30, 40, 50, 50, 20]`
- `j = 1`
- Compare arr[1]=40 with key=10: `40 > 10` → true → shift → `[30, 40, 40, 50, 20]`
- `j = 0`
- Compare arr[0]=30 with key=10: `30 > 10` → true → shift → `[30, 30, 40, 50, 20]`
- `j = -1`, loop ends
- Insert key at position `j + 1 = 0` → `[10, 30, 40, 50, 20]`
- Sorted prefix: `[10, 30, 40, 50]`

### Pass 4 (i = 4, key = 20)
- `key = 20`, `j = 3`
- Compare arr[3]=50 with key=20: `50 > 20` → true → shift → `[10, 30, 40, 50, 50]`
- `j = 2`
- Compare arr[2]=40 with key=20: `40 > 20` → true → shift → `[10, 30, 40, 40, 50]`
- `j = 1`
- Compare arr[1]=30 with key=20: `30 > 20` → true → shift → `[10, 30, 30, 40, 50]`
- `j = 0`
- Compare arr[0]=10 with key=20: `10 > 20` → false → loop ends
- Insert key at position `j + 1 = 1` → `[10, 20, 30, 40, 50]`
- Sorted prefix: `[10, 20, 30, 40, 50]`

Array is fully sorted: `[10, 20, 30, 40, 50]`.

## Complexity

| Case | Complexity | Reason |
|------|-----------|--------|
| Best case | O(n) | Array already sorted — each key compared once, no shifts |
| Average case | O(n²) | Random array — each key shifts about half the sorted portion |
| Worst case | O(n²) | Reverse sorted array — each key shifts all the way to position 0 |
| Space complexity | O(1) | In-place sorting, only a few extra variables |

## Properties

- **Stable**: Yes — equal elements maintain their relative order because we use strict `>` comparison (`arr[j] > key`), so equal elements never trigger a shift.
- **In-place**: Yes — sorts within the original array with O(1) extra space.
- **Adaptive**: Yes — already sorted arrays take O(n) because each key is compared once and no shifts occur.

## Edge Cases

- **Empty array**: Immediately returns as sorted.
- **Single-element array**: Already sorted, no comparisons needed.
- **Two elements**: One comparison, one swap/shift if needed.
- **Already sorted**: Best case O(n) — each key compared once, zero shifts.
- **Reverse sorted**: Worst case O(n²) — each key shifts all the way to position 0.
- **Duplicate values**: Handled correctly — equal elements are not shifted (strictly greater comparison), preserving stability.
- **Negative numbers**: Compared numerically, work correctly.
- **Key inserted at beginning**: Key shifts all the way to position 0.
- **Key stays at original position**: No shifts occur if all elements to the left are smaller or equal.

## Comparison with Bubble and Selection Sort

| Aspect | Insertion Sort | Bubble Sort | Selection Sort |
|--------|---------------|-------------|----------------|
| Best case | O(n) | O(n) | O(n²) |
| Average case | O(n²) | O(n²) | O(n²) |
| Worst case | O(n²) | O(n²) | O(n²) |
| Space | O(1) | O(1) | O(1) |
| Stable | Yes | Yes | Generally no |
| Adaptive | Yes | Yes (with early exit) | No |
| Operation | Shift | Swap | Swap |

Insertion Sort performs fewer writes than Bubble Sort (shifts vs. swaps) and is adaptive, making it efficient on nearly-sorted data.

### How the Visualizer Implements Insertion Sort

### Precomputed Visualization Steps

Like the other sorting visualizers, Insertion Sort precomputes a complete timeline of snapshots before playback. Each snapshot captures:

- A copy of the array (original input is never mutated).
- Cell states for each index:
  - `default` — not involved in current comparison
  - `comparing` — element `arr[j]` being compared against key
  - `active` — current key position `arr[i]` (during pass start) or key insertion position `arr[j + 1]` (during insertion step)
  - `swapping` — element `arr[j]` being shifted right
  - `sorted` — elements in the sorted prefix `arr[0..i]`
- The current key value and its original index.
- Current pass number.
- Total comparisons and shifts so far.
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not involved | Cream bg (`#F7F1DD`) |
| `comparing` | Element compared against key | Light cream (`#F1E8C7`) |
| `active` | Current key position `arr[i]` | Green (`#AAB76A`) |
| `swapping` | Element `arr[j]` being shifted right | Yellow (`#FED66A`) |
| `sorted` | Sorted prefix elements | Light green (`#F1E8C7`) |

### Key Visualization

During shift operations, the key element is logically removed from its original position `arr[i]` and held separately. The array snapshot shows the actual array state at each step — when `arr[j + 1] = arr[j]` executes, position `j + 1` is overwritten with `arr[j]`'s value. If `j + 1 === i`, position `i` no longer shows the key value; instead, it shows the shifted value.

To keep the key visible at all times, a separate **key indicator** displays the key value and its original index above the array canvas. This indicator remains visible throughout the entire algorithm execution, including during shifts when the key is no longer at its original array position.

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time, with delays determined by the selected speed.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/insertion-sort/page.tsx` | Main Insertion Sort visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` (includes `comparing`, `active`, `sorted`, `swapping`), `AlgorithmSnapshot`, `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots for insertion sort execution, including comparison steps, shift steps, and insertion steps.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring statistics (comparisons, shifts, passes) for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.
