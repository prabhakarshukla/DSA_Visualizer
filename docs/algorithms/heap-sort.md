# Heap Sort

## What Heap Sort Is

Heap Sort is a comparison-based sorting algorithm that uses a binary heap data structure. It works by first building a max heap from the input array, then repeatedly extracting the maximum element (the root) and placing it at the end of the array, reducing the heap size each time.

It is an in-place sorting algorithm — it sorts within the original array without needing an auxiliary array. It is **not stable** — equal elements may not maintain their relative order because swaps during heapify can move elements past equal values.

## How It Works

Heap Sort follows two main stages:

1. **Build Max Heap**: Rearrange the array so it satisfies the max heap property — every parent node is greater than or equal to its children. This is done by heapifying each non-leaf node from the last non-leaf index down to the root.

2. **Extract**: Repeatedly swap the root (maximum element) with the last element of the active heap, reduce the heap size, and heapify the new root to restore the max heap property. The swapped element is now in its final sorted position at the end of the array.

## Index Mapping

The array is treated as a complete binary tree with these index relationships (0-indexed):

- **Parent** of index `i`: `Math.floor((i - 1) / 2)`
- **Left child** of index `i`: `2 * i + 1`
- **Right child** of index `i`: `2 * i + 2`

## Pseudocode

```
Input: arr, n
buildHeap(arr, n)
for i = n - 1 down to 1:
    swap(arr[0], arr[i])
    heapSize = i
    heapify(arr, 0, heapSize)
return arr

buildHeap(arr, n):
    for i = floor(n / 2) - 1 down to 0:
        heapify(arr, i, n)

heapify(arr, i, heapSize):
    largest = i
    left = 2 * i + 1
    right = 2 * i + 2

    if left < heapSize and arr[left] > arr[largest]:
        largest = left
    if right < heapSize and arr[right] > arr[largest]:
        largest = right

    if largest != i:
        swap(arr[i], arr[largest])
        heapify(arr, largest, heapSize)
```

## Detailed Dry Run Example

Array: `[50, 30, 40, 10, 20]`

### Stage 1: Build Max Heap

- Start: `[50, 30, 40, 10, 20]`
- Non-leaf nodes: indices 1 and 0 (floor(5/2)-1 = 1)
- Heapify index 1 (value 30): left child = index 3 (10), right child = index 4 (20). 30 > 10 and 30 > 20, so 30 is largest. No swap.
- Heapify index 0 (value 50): left child = index 1 (30), right child = index 2 (40). 50 > 30 and 50 > 40, so 50 is largest. No swap.
- Max heap: `[50, 30, 40, 10, 20]`

Tree:
```
      50
     /  \
   30    40
  /  \
 10   20
```

### Stage 2: Extract

**Extract 1**: i = 4
- Swap root arr[0]=50 with arr[4]=20 → `[20, 30, 40, 10, 50]`
- Reduce heapSize to 4
- Mark index 4 (50) as sorted
- Heapify index 0 (20): left=30, right=40. largest=40. Swap 20 with 40 → `[40, 30, 20, 10, 50]`
- Heapify index 2 (20): no children in heap (2*2+1=5 >= 4). Done.

Tree after extract 1:
```
      40
     /  \
   30    20
  /
 10
```
Sorted suffix: `[50]` at index 4

**Extract 2**: i = 3
- Swap root arr[0]=40 with arr[3]=10 → `[10, 30, 20, 40, 50]`
- Reduce heapSize to 3
- Mark index 3 (40) as sorted
- Heapify index 0 (10): left=30, right=20. largest=30. Swap 10 with 30 → `[30, 10, 20, 40, 50]`
- Heapify index 1 (10): left child = index 3 (40) but 3 >= heapSize(3), so no children in heap. Done.

Tree after extract 2:
```
      30
     /  \
   10    20
```
Sorted suffix: `[40, 50]` at indices 3-4

**Extract 3**: i = 2
- Swap root arr[0]=30 with arr[2]=20 → `[20, 10, 30, 40, 50]`
- Reduce heapSize to 2
- Mark index 2 (30) as sorted
- Heapify index 0 (20): left=10. 20 > 10, so 20 is largest. No swap.

Tree after extract 3:
```
      20
     /
   10
```
Sorted suffix: `[30, 40, 50]` at indices 2-4

**Extract 4**: i = 1
- Swap root arr[0]=20 with arr[1]=10 → `[10, 20, 30, 40, 50]`
- Reduce heapSize to 1
- Mark index 1 (20) as sorted
- Heapify index 0 (10): no children in heap. Done.

Tree after extract 4:
```
      10
```
Sorted suffix: `[20, 30, 40, 50]` at indices 1-4

Array is fully sorted: `[10, 20, 30, 40, 50]`.

## Complexity

| Operation | Complexity |
|-----------|-----------|
| Build heap | O(n) |
| Extract phase | O(n log n) |
| Total (best / average / worst) | O(n log n) |
| Auxiliary space | O(1) |

## Properties

- **Stable**: No — swaps during heapify can move equal elements past each other, changing their relative order.
- **In-place**: Yes — sorts within the original array with O(1) extra space (only a few variables for indices and temporary swap storage).
- **Adaptive**: No — performs the same O(n log n) work regardless of input order.

## Edge Cases

- **Empty array**: Immediately returns as sorted.
- **Single-element array**: Already sorted, no heapify needed.
- **Two elements**: One build heap + one extract, at most one comparison and one swap.
- **Odd-length array**: Handled correctly; last non-leaf index is `floor(n/2) - 1`.
- **Already sorted**: Build heap still performs all work (not adaptive), extract still runs O(n log n).
- **Reverse sorted**: Same O(n log n) complexity; heapify may perform more swaps.
- **Duplicate values**: `>` comparison means equal elements don't trigger swaps during comparison, but heapify can still move them; stability is not guaranteed.
- **Negative numbers**: Compared numerically, work correctly.
- **All-equal array**: No swaps during comparisons (no element is strictly greater), but build heap and extract still run.

## Comparison with Other Sorts

| Aspect | Heap Sort | Merge Sort | Quick Sort | Insertion Sort |
|--------|-----------|------------|------------|----------------|
| Best case | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Average case | O(n log n) | O(n log n) | O(n log n) | O(n²) |
| Worst case | O(n log n) | O(n log n) | O(n²) | O(n²) |
| Space | O(1) | O(n) | O(log n) | O(1) |
| Stable | No | Yes | No | Yes |
| In-place | Yes | No | Yes | Yes |

Heap Sort guarantees O(n log n) in all cases like Merge Sort, but uses O(1) auxiliary space instead of O(n). Unlike Quick Sort, it has no O(n²) worst case. Unlike Merge Sort, it is in-place. However, it is not stable and typically has worse cache performance than Quick Sort.

## How the Visualizer Implements Heap Sort

### Precomputed Visualization Steps

Like the other sorting visualizers, Heap Sort precomputes a complete timeline of snapshots before playback using a pure `generateSteps(array)` function. Each snapshot captures:

- A copy of the array at this moment.
- Cell states for each index.
- Current heap size.
- Parent index, left child index, right child index, and largest index during heapify.
- Current stage (`build` or `extract`).
- Current phase (`build-heap`, `heapify-start`, `compare`, `swap`, `heapify-complete`, `extract`, `reduce-heap`, `completed`).
- Total comparisons, swaps, heapify operations, and extracted elements so far.
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not currently involved | Cream bg (`#F7F1DD`) |
| `comparing` | Child being compared against largest candidate | Light cream (`#F1E8C7`) |
| `active` | Current parent being heapified | Green (`#AAB76A`) |
| `swapping` | Elements being exchanged | Yellow (`#FED66A`) |
| `sorted` | Element in final sorted position (sorted suffix) | Light green (`#F1E8C7`) |

### Phase Meanings

| Phase | Meaning |
|-------|---------|
| `build-heap` | Building the initial max heap |
| `heapify-start` | Starting to heapify a subtree at a given index |
| `compare` | Comparing a child against the current largest candidate |
| `swap` | Swapping parent with larger child, or root with last element |
| `heapify-complete` | Heapify complete for a subtree (no swap needed) |
| `extract` | Swapping root (max) with last element in active heap |
| `reduce-heap` | Reducing heap size and marking extracted element as sorted |
| `completed` | Entire algorithm finished |

### Persistent Sorted Suffix

Each snapshot records all previously extracted positions in a `sortedPositions` array. Every cell state is initialized with these positions marked `sorted` before applying the current step's visualization states. This ensures:

- Once an element is extracted to the sorted suffix, it remains visually marked as `sorted` throughout all subsequent extractions.
- Stepping backward or forward reconstructs the exact same set of sorted positions — no visual drift.
- Temporary states (`comparing`, `active`, `swapping`) never apply to already-finalized sorted positions.

### Array and Tree Visualization

The page renders two visualizations side by side on desktop (stacked on mobile):

1. **Array Canvas**: Shows the array with cell states indicating parent/child/swap involvement.
2. **Binary Heap Tree**: Shows the same array as a tree with node values, indices, parent-child connections, and highlighting that matches the array canvas.

Both visualizations are driven by the same snapshot, guaranteeing perfect synchronization.

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/heap-sort/page.tsx` | Main Heap Sort visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` type and `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots using iterative `heapify` helper.
- `heapify(arr, i, heapSize)` — iterative sift-down that restores the max heap property at index `i`.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring all statistics for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.

### Shared Component Usage

No changes to `ArrayCanvas`, `ArrayCell`, or `AlgorithmControls` were needed. The page uses a single `ArrayCanvas` instance plus a local tree visualization component, reusing existing shared components without modification. Existing sorting visualizers remain unaffected.

### Swap Counting Convention

Self-swaps are not counted:
- When `largest === current` during heapify, no swap is generated and the counter is not incremented.
- During extract, if the root and last element are the same index (heap size 1), no swap occurs.
- The `swaps` counter only counts actual element exchanges that change the array.