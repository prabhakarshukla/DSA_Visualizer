# Merge Sort

## What Merge Sort Is

Merge Sort is a comparison-based, divide-and-conquer sorting algorithm. It works by recursively dividing the array into two halves, sorting each half independently, and then merging the two sorted halves back together into a single sorted array.

It is a stable sorting algorithm — equal elements maintain their relative order. It is not in-place — it requires O(n) auxiliary space for the temporary merge buffer.

## How It Works

Merge Sort follows three steps:

1. **Divide**: Split the array into two roughly equal halves at the midpoint.
2. **Conquer**: Recursively sort each half (base case: a single element is already sorted).
3. **Merge**: Combine the two sorted halves into one sorted array by comparing elements from each half and writing the smaller one into an auxiliary buffer, then copying the buffer back to the original array.

## Pseudocode

```
Input: arr, left, right
if left < right:
    mid = (left + right) / 2
    mergeSort(arr, left, mid)
    mergeSort(arr, mid + 1, right)
    merge(arr, left, mid, right)
return arr
```

### The Merge Subroutine

The merge operation takes a range `[left, right]` split at `mid`, producing two sorted subarrays `[left, mid]` and `[mid+1, right]`. It uses an auxiliary array:

1. Set two pointers: `i = left` (start of left half), `j = mid + 1` (start of right half).
2. Compare `arr[i]` with `arr[j]`.
3. Write the smaller value into the auxiliary array at the next write position.
4. Advance the pointer for the half that contributed the value.
5. Repeat until one half is exhausted.
6. Copy any remaining elements from the other half.
7. Copy the auxiliary array back to `arr[left..right]`.

Using `<=` (not `<`) when comparing preserves stability: when values are equal, the element from the left half is selected first, maintaining its original relative position.

## Detailed Dry Run Example

Array: `[50, 30, 40, 10, 20]`

### Phase 1: Division

- Range `[0, 4]`, mid = 2 → divide into `[0, 2]` and `[3, 4]`
- Range `[0, 2]`, mid = 1 → divide into `[0, 1]` and `[2, 2]`
  - Range `[0, 1]`, mid = 0 → divide into `[0, 0]` and `[1, 1]`
    - Range `[0, 0]`: single element, sorted (base case)
    - Range `[1, 1]`: single element, sorted (base case)
    - Merge `[0, 0]` and `[1, 1]`: compare 50 vs 30 → select 30, then 50 → aux = `[30, 50]`, copy back → `[30, 50, 40, 10, 20]`
  - Range `[2, 2]`: single element, sorted (base case)
  - Merge `[0, 1]` and `[2, 2]`: compare 30 vs 40 → select 30, compare 50 vs 40 → select 40, then 50 → aux = `[30, 40, 50]`, copy back → `[30, 40, 50, 10, 20]`
- Range `[3, 4]`, mid = 3 → divide into `[3, 3]` and `[4, 4]`
  - Range `[3, 3]`: single element, sorted (base case)
  - Range `[4, 4]`: single element, sorted (base case)
  - Merge `[3, 3]` and `[4, 4]`: compare 10 vs 20 → select 10, then 20 → aux = `[10, 20]`, copy back → `[30, 40, 50, 10, 20]`
- Final merge `[0, 2]` and `[3, 4]`:
  - Compare 30 vs 10 → select 10 → aux = `[10]`
  - Compare 30 vs 20 → select 20 → aux = `[10, 20]`
  - Compare 30 vs (right exhausted) → select 30 → aux = `[10, 20, 30]`
  - Select 40 → aux = `[10, 20, 30, 40]`
  - Select 50 → aux = `[10, 20, 30, 40, 50]`
  - Copy back → `[10, 20, 30, 40, 50]`

Array is fully sorted: `[10, 20, 30, 40, 50]`.

## Complexity

| Case | Complexity | Reason |
|------|-----------|--------|
| Best case | O(n log n) | Always divides into halves and merges, regardless of input order |
| Average case | O(n log n) | Same division and merge work for all inputs |
| Worst case | O(n log n) | Same division and merge work for all inputs |
| Auxiliary space | O(n) | Temporary merge buffer of size n |

## Properties

- **Stable**: Yes — equal elements maintain their relative order because `<=` comparison selects the left element on ties.
- **In-place**: No — requires O(n) auxiliary space for the merge buffer.
- **Adaptive**: No — performs the same number of comparisons regardless of input order.

## Edge Cases

- **Empty array**: Immediately returns as sorted.
- **Single-element array**: Already sorted, base case reached immediately.
- **Two elements**: One divide, one merge, one comparison.
- **Odd-length array**: Halves are uneven (e.g., 5 elements → 3 + 2), handled correctly by midpoint calculation.
- **Already sorted**: Still performs all divisions and merges (not adaptive).
- **Reverse sorted**: Same O(n log n) work; every comparison picks from the right half first.
- **Duplicate values**: `<=` comparison ensures left element is selected first on ties, preserving stability.
- **Negative numbers**: Compared numerically, work correctly.

## Comparison with Other Sorts

| Aspect | Merge Sort | Bubble Sort | Selection Sort | Insertion Sort |
|--------|-----------|-------------|----------------|----------------|
| Best case | O(n log n) | O(n) | O(n²) | O(n) |
| Average case | O(n log n) | O(n²) | O(n²) | O(n²) |
| Worst case | O(n log n) | O(n²) | O(n²) | O(n²) |
| Space | O(n) | O(1) | O(1) | O(1) |
| Stable | Yes | Yes | Generally no | Yes |
| Adaptive | No | Yes | No | Yes |

Merge Sort guarantees O(n log n) in all cases, making it reliable for large or adversarial inputs, at the cost of O(n) auxiliary space.

## How the Visualizer Implements Merge Sort

### Precomputed Visualization Steps

Like the other sorting visualizers, Merge Sort precomputes a complete timeline of snapshots before playback using a pure `generateSteps(array)` function. Each snapshot captures:

- A copy of the main array at this moment.
- A copy of the auxiliary array (during merge operations; `null` otherwise).
- Cell states for each index on the main array.
- Cell states for each index on the auxiliary array.
- Current range being divided or merged (`rangeStart`, `rangeEnd`).
- Midpoint (`mid`).
- Left and right comparison pointers (`leftIdx`, `rightIdx`).
- Write pointer (`writeIdx`).
- Current phase (`divide`, `base`, `compare`, `copy-to-aux`, `copy-back`, `merge-complete`, `completed`).
- Total comparisons, writes, and merges so far.
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not currently involved | Cream bg (`#F7F1DD`) |
| `comparing` | Elements being compared or part of active subarrays | Light cream (`#F1E8C7`) |
| `swapping` | Element being copied to/from auxiliary array | Yellow (`#FED66A`) |
| `active` | Current write position or active range element | Green (`#AAB76A`) |
| `sorted` | Completed sorted range | Light green (`#F1E8C7`) |

### Phase Meanings

| Phase | Meaning |
|-------|---------|
| `divide` | Range is being split at midpoint |
| `base` | Single-element base case reached |
| `compare` | Two elements being compared during merge |
| `copy-to-aux` | Element being copied from main array to auxiliary buffer |
| `copy-back` | Element being copied from auxiliary buffer back to main array |
| `merge-complete` | Merged range is now fully sorted |
| `completed` | Entire algorithm finished |

### Auxiliary Array Visualization

The auxiliary array is displayed in a second `ArrayCanvas` below the main array, labeled "Auxiliary Array (merge buffer)". It is visible only during merge operations (when `auxArray` is not null and has elements). During division phases, the auxiliary array is empty or not shown.

- Cells being copied into the buffer show `swapping` state (yellow).
- The current write position shows `active` state (green).
- After a merge completes, the auxiliary array clears (`null`) and the main array's merged range shows `sorted` state.

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/merge-sort/page.tsx` | Main Merge Sort visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer (reused for main and auxiliary arrays) |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` type and `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots using recursive `mergeSortRecursive` and `merge` helpers.
- `mergeSortRecursive(arr, left, right)` — recursively divides the range and calls `merge` on sorted halves.
- `merge(arr, left, mid, right)` — merges two sorted subarrays using an auxiliary buffer, recording comparison, copy-to-aux, and copy-back steps.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring statistics (comparisons, writes, merges) for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.

### Shared Component Usage

No changes to `ArrayCanvas`, `ArrayCell`, or `AlgorithmControls` were needed. The page renders two `ArrayCanvas` instances side by side (main array and auxiliary array), reusing the existing shared components without modification. Existing sorting visualizers (Bubble Sort, Selection Sort, Insertion Sort) remain unaffected.
