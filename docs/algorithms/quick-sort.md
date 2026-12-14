# Quick Sort

## What Quick Sort Is

Quick Sort is a comparison-based, divide-and-conquer sorting algorithm. It works by selecting a "pivot" element from the array, partitioning the other elements into two sub-arrays (those less than or equal to the pivot, and those greater than the pivot), and then recursively sorting the sub-arrays.

It is an in-place sorting algorithm — it sorts within the original array without needing an auxiliary array. It is **not stable** — equal elements may not maintain their relative order because swaps can move elements past equal values.

## How It Works

Quick Sort follows three steps:

1. **Choose pivot**: Select a pivot element (this implementation uses the last element of the active range).
2. **Partition**: Rearrange the array so all elements <= pivot are on the left and all elements > pivot are on the right. The pivot ends up in its final sorted position.
3. **Recurse**: Recursively apply Quick Sort to the left and right sub-arrays.

## Pseudocode

```
Input: arr, low, high
if low < high:
    pivotIndex = partition(arr, low, high)
    quickSort(arr, low, pivotIndex - 1)
    quickSort(arr, pivotIndex + 1, high)
return arr

partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j = low to high - 1:
        if arr[j] <= pivot:
            i = i + 1
            swap(arr[i], arr[j])
    swap(arr[i + 1], arr[high])
    return i + 1
```

### Lomuto Partition Scheme

This implementation uses the **Lomuto partition scheme** with the last element as the pivot:

1. Set `pivot = arr[high]` (the last element of the range).
2. Set `i = low - 1` (boundary pointer; elements at or before `i` are <= pivot).
3. Scan `j` from `low` to `high - 1`:
   - If `arr[j] <= pivot`, increment `i` and swap `arr[i]` with `arr[j]`.
4. After the loop, swap `arr[i + 1]` with `arr[high]` to place the pivot in its final position.
5. Return `i + 1` as the pivot's final index.

Using `<=` (not `<`) when comparing ensures that elements equal to the pivot are placed on the left side.

## Detailed Dry Run Example

Array: `[50, 30, 40, 10, 20]`

### First Partition: range [0, 4], pivot = arr[4] = 20

- `i = -1`, `j = 0`
- j=0: arr[0]=50 > 20 → no swap, i stays -1
- j=1: arr[1]=30 > 20 → no swap, i stays -1
- j=2: arr[2]=40 > 20 → no swap, i stays -1
- j=3: arr[3]=10 <= 20 → i=0, swap arr[0] and arr[3] → `[10, 30, 40, 50, 20]`
- Loop ends (j reached high)
- Swap arr[i+1]=arr[1] with arr[high]=arr[4] → `[10, 20, 40, 50, 30]`
- Pivot 20 finalized at index 1

### Recurse Left: range [0, 0], pivot = arr[0] = 10

- Single element, base case. Already sorted.

### Recurse Right: range [2, 4], pivot = arr[4] = 30

- `i = 1`, `j = 2`
- j=2: arr[2]=40 > 30 → no swap, i stays 1
- j=3: arr[3]=50 > 30 → no swap, i stays 1
- Loop ends
- Swap arr[i+1]=arr[2] with arr[high]=arr[4] → `[10, 20, 30, 50, 40]`
- Pivot 30 finalized at index 2

### Recurse Right: range [3, 4], pivot = arr[4] = 40

- `i = 2`, `j = 3`
- j=3: arr[3]=50 > 40 → no swap, i stays 2
- Loop ends
- Swap arr[i+1]=arr[3] with arr[high]=arr[4] → `[10, 20, 30, 40, 50]`
- Pivot 40 finalized at index 3

Array is fully sorted: `[10, 20, 30, 40, 50]`.

## Complexity

| Case | Complexity | Reason |
|------|-----------|--------|
| Best case | O(n log n) | Pivot always splits array into two nearly equal halves |
| Average case | O(n log n) | Random input produces balanced partitions on average |
| Worst case | O(n²) | Pivot is always smallest or largest (already sorted or reverse sorted) |
| Auxiliary space | O(log n) | Recursion stack depth (average case) |

## Properties

- **Stable**: No — swaps during partitioning can move equal elements past each other, changing their relative order.
- **In-place**: Yes — sorts within the original array with O(log n) stack space for recursion.
- **Adaptive**: No — does not take advantage of existing order; already sorted input triggers worst case.

## Edge Cases

- **Empty array**: Immediately returns as sorted.
- **Single-element array**: Already sorted, base case reached immediately.
- **Two elements**: One partition, one comparison, at most one swap.
- **Odd-length array**: Handled correctly by pivot selection and partition bounds.
- **Already sorted**: Worst case O(n²) — each partition splits off one element (pivot is largest).
- **Reverse sorted**: Worst case O(n²) — each partition splits off one element (pivot is smallest).
- **Duplicate values**: `<=` comparison places equal elements on the left; stability not guaranteed.
- **Negative numbers**: Compared numerically, work correctly.
- **All-equal array**: Every element <= pivot, so i advances every step; O(n²) due to unbalanced partitions.

## Comparison with Other Sorts

| Aspect | Quick Sort | Merge Sort | Bubble Sort | Insertion Sort |
|--------|-----------|------------|-------------|----------------|
| Best case | O(n log n) | O(n log n) | O(n) | O(n) |
| Average case | O(n log n) | O(n log n) | O(n²) | O(n²) |
| Worst case | O(n²) | O(n log n) | O(n²) | O(n²) |
| Space | O(log n) | O(n) | O(1) | O(1) |
| Stable | No | Yes | Yes | Yes |
| In-place | Yes | No | Yes | Yes |

Quick Sort is typically the fastest in practice on random data due to good cache locality and low constant factors, despite having O(n²) worst case.

## How the Visualizer Implements Quick Sort

### Precomputed Visualization Steps

Like the other sorting visualizers, Quick Sort precomputes a complete timeline of snapshots before playback using a pure `generateSteps(array)` function. Each snapshot captures:

- A copy of the array at this moment.
- Cell states for each index.
- Current recursive range (`low`, `high`).
- Pivot index and pivot value.
- Boundary pointer `i` and scanning pointer `j`.
- Current partition phase.
- Total comparisons, swaps, and partitions so far.
- Recursion depth.
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not currently involved | Cream bg (`#F7F1DD`) |
| `comparing` | Element `arr[j]` being compared with pivot | Light cream (`#F1E8C7`) |
| `active` | Pivot element or boundary pointer `i` | Green (`#AAB76A`) |
| `swapping` | Elements being exchanged | Yellow (`#FED66A`) |
| `sorted` | Pivot in final position | Light green (`#F1E8C7`) |

### Phase Meanings

| Phase | Meaning |
|-------|---------|
| `divide` | New active range `[low, high]` entered |
| `base` | Single-element base case reached |
| `pivot-selected` | Pivot chosen (last element of range) |
| `compare` | `arr[j]` being compared with pivot |
| `boundary-move` | Boundary pointer `i` advanced |
| `swap` | Elements `arr[i]` and `arr[j]` exchanged |
| `pivot-place` | Pivot swapped into final position |
| `pivot-finalized` | Pivot at final position, marked sorted |
| `recurse-left` | Entering left partition recursion |
| `recurse-right` | Entering right partition recursion |
| `completed` | Entire algorithm finished |

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time.

### Pointer Indicators

The page shows the pivot value and index, plus boundary pointer `i` and scanning pointer `j`, whenever they are active. These help beginners understand which elements are being compared and where the partition boundary is.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/quick-sort/page.tsx` | Main Quick Sort visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` type and `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots using recursive `quickSortRecursive` helper.
- `quickSortRecursive(arr, low, high, depth)` — recursively partitions the range and recurses on left and right sub-arrays.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring statistics (comparisons, swaps, partitions) for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.

### Shared Component Usage

No changes to `ArrayCanvas`, `ArrayCell`, or `AlgorithmControls` were needed. The page uses a single `ArrayCanvas` instance (Quick Sort is in-place, so no auxiliary array is needed), reusing the existing shared component without modification. Existing sorting visualizers (Bubble Sort, Selection Sort, Insertion Sort, Merge Sort) remain unaffected.

### Swap Counting Convention

Self-swaps are not counted:
- When `i === j` during the scan phase, swapping `arr[i]` with `arr[j]` is a no-op — no swap step is generated and the counter is not incremented.
- When `i + 1 === high` during pivot placement, swapping `arr[i+1]` with `arr[high]` is a no-op — no swap step is generated and the counter is not incremented.
- The `swaps` counter only counts actual element exchanges that change the array.

### Persistent Pivot Visualization

Each snapshot records all previously finalized pivot positions in a `sortedPivots` array. Every cell state is initialized with these pivots marked `sorted` before applying the current step's visualization states. This ensures:

- Once a pivot reaches its final position, it remains visually marked as `sorted` (light green) throughout all subsequent recursive partitions.
- Stepping backward or forward reconstructs the exact same set of sorted pivots — no visual drift.
- Temporary states (`comparing`, `active`, `swapping`) never apply to already-finalized pivot positions, since sorted pivots are always outside the active `[low, high]` partition range.

