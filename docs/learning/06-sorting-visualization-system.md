# Sorting Visualization System

## How Sorting Snapshots Work

Sorting visualizers (Bubble Sort, and future Selection Sort, Insertion Sort, Merge Sort, Quick Sort, Heap Sort) follow the same **precomputed timeline** pattern established by Linear Search and Binary Search:

1. Before playback, a pure function `generateSteps(array)` runs the algorithm logic and produces the complete sequence of snapshots.
2. Each snapshot is an immutable record of the array state, cell highlighting, counters, explanation, pseudocode line, and result at one moment.
3. During playback, the page simply walks through the snapshots one at a time, updating React state to re-render the canvas and panels.

This keeps algorithm logic separate from rendering and ensures step forward/backward always shows a consistent, previously computed state.

## Snapshot Structure (`BubbleSortStep`)

Each snapshot in `app/sorting/bubble-sort/page.tsx` contains:

| Field | Type | Meaning |
|-------|------|---------|
| `array` | `number[]` | Copy of the array at this moment |
| `cellStates` | `Record<number, CellState>` | Per-index visual state |
| `comparisons` | `number` | Total comparisons performed so far |
| `swaps` | `number` | Total swaps performed so far |
| `pass` | `number` | Current pass number (1-indexed) |
| `explanation` | `string` | Human-readable description of this step |
| `pseudocodeLine` | `string \| null` | Active pseudocode line |
| `result` | `"running" \| "completed" \| null` | Algorithm result at this step |
| `timestamp` | `number` | Monotonic step index |

## Cell State Representation

The `CellState` type in `components/array-visualizer/types.ts` includes these values used by sorting:

| State | Meaning | Used by |
|-------|---------|---------|
| `default` | Not currently involved | All sorting algorithms |
| `comparing` | Pair being compared (`arr[j]` vs `arr[j+1]`) | Bubble Sort, Insertion Sort, Quick Sort |
| `swapping` | Pair currently being exchanged | Bubble Sort, Selection Sort, Quick Sort |
| `sorted` | Element in final sorted position | Bubble Sort (suffix), Selection Sort (prefix), Insertion Sort (prefix) |

The corresponding colors live in `CELL_STATE_COLORS`:
- `default`: cream bg (`#F7F1DD`), cream border (`#D8CCA3`)
- `comparing`: light cream bg (`#F1E8C7`), green border (`#7D8F3B`)
- `swapping`: yellow bg (`#FED66A`), yellow border (`#AAB76A`)
- `sorted`: light green bg (`#F1E8C7`), green border (`#7D8F3B`)

No new cell states were needed for Bubble Sort — the existing `comparing`, `swapping`, and `sorted` states cover all sorting visualization needs. Linear Search and Binary Search remain unaffected because they only use `default`, `comparing`, `active`, `found`, and `eliminated`.

## How Comparisons and Swaps Are Represented

### Comparison Step
When Bubble Sort compares `arr[j]` and `arr[j+1]`:
- `cellStates[j] = "comparing"`
- `cellStates[j+1] = "comparing"`
- The `comparisons` counter increments by 1
- Pseudocode line highlights `"if arr[j] > arr[j + 1]:"`

### Swap Step
When `arr[j] > arr[j+1]` and a swap occurs:
- `cellStates[j] = "swapping"`
- `cellStates[j+1] = "swapping"`
- The array values are exchanged
- The `swaps` counter increments by 1
- Pseudocode line highlights `"swap(arr[j], arr[j + 1])"`

### Sorted Suffix
After each pass completes, the last unsorted element (`arr[n-1-i]`) is marked `"sorted"`. All positions from `n-1-i` to `n-1` show the `"sorted"` state, visually indicating the sorted suffix that no longer participates in comparisons.

## How Statistics Are Calculated

Statistics are derived directly from each precomputed snapshot, not recomputed during playback:

- **Comparisons**: `step.comparisons` — cumulative count of `arr[j] > arr[j+1]` evaluations up to this step.
- **Swaps**: `step.swaps` — cumulative count of element exchanges up to this step.
- **Passes**: `step.pass` — the current 1-indexed pass number.

When stepping backward or forward, the page sets `comparisons`, `swaps`, and `passes` from the target snapshot, guaranteeing that statistics always match the displayed array state.

## How Playback Reconstructs Previous States

Playback is driven entirely by `currentStepIndex`:

1. **Start**: `generateSteps(array)` builds the full snapshot array; `currentStepIndex` is set to 0.
2. **Forward step**: `currentStepIndex` increments; the page reads `steps[currentStepIndex]` and re-renders the canvas, statistics, explanation, and pseudocode from that snapshot.
3. **Backward step**: `currentStepIndex` decrements; same reconstruction from the earlier snapshot.
4. **Pause/Resume**: `algorithmState` toggles between `"running"` and `"paused"`; the playback loop respects the pause flag between snapshot advances.
5. **Reset**: All state (`steps`, `currentStepIndex`, counters, `algorithmState`) clears to initial values.

Because every frame's data is precomputed and stored, stepping backward shows the exact same array state, cell highlighting, and statistics that were shown when that step was first reached — no drift or desync is possible.

## Reusable Components for Future Sorting Algorithms

All sorting algorithms in Phase 2 can reuse the following without modification:

| Component | File | Role in sorting |
|-----------|------|-----------------|
| `ArrayCanvas` | `components/array-visualizer/array-canvas.tsx` | Renders the array as a row of motion cells with `layout` animations for position changes during swaps |
| `ArrayCell` | `components/array-visualizer/array-cell.tsx` | Single cell with `CellState`-based styling (colors, enter/exit animation) |
| `AlgorithmControls` | `components/algorithm-controls/algorithm-controls.tsx` | Start/Pause/Resume/Reset/Step Back/Step Forward/speed slider |
| `GraphCard` | `components/graph-engine/graph-card.tsx` | Styled card container for sections |
| `ExplanationPanel` / `AlgorithmPanel` | `components/graph-engine/*-panel.tsx` | Titled cards for step explanation and pseudocode |
| `StatisticsCards` | `components/graph-engine/statistics-cards.tsx` | Metric tiles (comparisons, swaps, passes) |
| `cn()` | `lib/utils.ts` | Class merging for conditional styles |

### Cell States Available for Future Algorithms

| State | Suitable for |
|-------|--------------|
| `comparing` | Any algorithm that compares two elements (Bubble, Insertion, Quick, Merge, Selection) |
| `swapping` | Any algorithm that exchanges elements (Bubble, Selection, Quick) |
| `sorted` | Any algorithm that produces a sorted prefix/suffix (Bubble suffix, Selection prefix, Insertion prefix) |
| `active` | Current candidate being tracked (Selection Sort minimum candidate, Insertion Sort key position) |
| `default` | Elements not currently involved |

### Adding a New Sorting Algorithm

1. Create `app/sorting/<algorithm-name>/page.tsx`.
2. Follow the Bubble Sort pattern: define a step type, write a `generateSteps(array)` pure function, own `useState` for array/steps/currentStepIndex/algorithmState/speed, and use `AlgorithmControls` + `ArrayCanvas` for playback and rendering.
3. Add an entry to the `sortingOptions` array in `app/sorting/page.tsx`.
4. Add documentation to `docs/algorithms/<algorithm-name>.md`.

No changes to `ArrayCanvas`, `ArrayCell`, or `AlgorithmControls` are needed for future sorting algorithms — all required cell states (`default`, `comparing`, `swapping`, `sorted`, `active`) already exist.

### Selection Sort Visualization Specifics

Selection Sort uses the cell states differently from Bubble Sort:

| State | Selection Sort Meaning |
|-------|----------------------|
| `active` | Current minimum candidate `arr[minIndex]` — updated whenever a smaller element is found |
| `comparing` | Element `arr[j]` currently being compared against `arr[minIndex]` |
| `swapping` | Pair `arr[i]` and `arr[minIndex]` currently being exchanged |
| `sorted` | Sorted prefix `arr[0..i]` — elements in their final positions |
| `default` | Unsorted elements not currently involved |

Key differences from Bubble Sort:

1. **Sorted prefix vs. sorted suffix**: Selection Sort builds the sorted prefix from the left (`arr[0..i]`), while Bubble Sort builds the sorted suffix from the right (`arr[n-i..n-1]`).
2. **Minimum candidate tracking**: The `active` state highlights `arr[minIndex]`, which changes whenever a smaller element is found during the inner scan.
3. **Comparison pattern**: Selection Sort compares `arr[j]` against `arr[minIndex]` (not against an adjacent element), so both cells are highlighted but with different states — `arr[minIndex]` as `active` and `arr[j]` as `comparing`.
4. **Fewer swaps**: Selection Sort performs at most n-1 swaps (only when `minIndex !== i`), compared to Bubble Sort's potentially O(n²) swaps.
5. **No early exit**: Selection Sort always completes all n-1 passes regardless of input order — it is not adaptive.

### Insertion Sort Visualization Specifics

Insertion Sort uses the cell states differently from both Bubble Sort and Selection Sort:

| State | Insertion Sort Meaning |
|-------|----------------------|
| `active` | Current key position `arr[i]` — during pass start this is where the key starts; during insertion step this is `j + 1` where the key is inserted |
| `comparing` | Element `arr[j]` currently compared against `key` |
| `swapping` | Element `arr[j]` being shifted right to make room for key |
| `sorted` | Sorted prefix `arr[0..i]` — elements in their final positions |
| `default` | Unsorted elements not currently involved |

Key differences from Bubble Sort and Selection Sort:

1. **Sorted prefix**: Insertion Sort builds the sorted prefix from the left (`arr[0..i]`), same as Selection Sort but grows by inserting rather than selecting minimum.
2. **Key tracking**: The `active` state highlights `arr[i]` (the key) during the pass start. During shifts, the key is removed from position `i` — `arr[i]` is overwritten by `arr[j]`'s value and marked `default` (or `swapping` if `j + 1 === i`). A separate key indicator above the array canvas shows the held key value and original index throughout the algorithm.
3. **Comparison pattern**: Insertion Sort compares `arr[j]` against `key` (not against an adjacent element), so both cells are highlighted but with different states — `arr[j]` as `comparing` and `arr[i]` as `active`.
4. **Shift instead of swap**: Insertion Sort shifts larger elements right (`arr[j + 1] = arr[j]`) rather than swapping two elements. The `swapping` state highlights the element being shifted right. When `j + 1 === i`, position `i` is also `swapping` since it's the destination of the shift.
5. **Adaptive**: Insertion Sort runs in O(n) on already-sorted input — each key is compared once and no shifts occur. This is visible as the `comparing` state being set once per pass with no subsequent `swapping` state.
6. **At most n-1 shifts**: Each pass performs at most one shift per comparison step, but only when `arr[j] > key`.
7. **Key held separately**: The key value is stored separately from the array. During shifts, position `i` is overwritten by `arr[j]`'s value. A separate key indicator above the array canvas shows the held key value and original index throughout the algorithm.

### Merge Sort Visualization Specifics

Merge Sort introduces the **auxiliary array**, a new visualization concept not used by Bubble Sort, Selection Sort, or Insertion Sort. The page renders two `ArrayCanvas` instances side by side:

| Canvas | Purpose | Visible When |
|--------|---------|--------------|
| Main Array | The working array being sorted | Always |
| Auxiliary Array | Temporary merge buffer | During merge/copy-back operations only |

| State | Merge Sort Meaning |
|-------|-------------------|
| `comparing` | Left and right elements being compared during merge; also marks active subarrays during division |
| `swapping` | Element being copied to/from auxiliary array; during copy-back, all range elements show `swapping` |
| `active` | Current write position (`writeIdx`) or active range during division |
| `sorted` | Completed merged range `[left, right]` |
| `default` | Elements not currently involved |

Key differences from Bubble/Selection/Insertion Sort:

1. **Auxiliary array**: A second array canvas shows the merge buffer during merge operations. Cells being copied into the buffer show `swapping`; the write position shows `active`.
2. **Recursive division**: Before any merging, the algorithm recursively divides the array. Each division step marks the current range `[left, right]` as `active` and shows the midpoint `mid`.
3. **Base case**: Single-element ranges are marked `sorted` immediately.
4. **Three-phase merge**: Each merge has comparison steps (`compare`), copy-to-auxiliary steps (`copy-to-aux`), and copy-back steps (`copy-back`). Statistics track comparisons, writes (each aux write and copy-back write), and merges completed.
5. **Stability**: Uses `<=` comparison so equal elements from the left half are selected first.
6. **Not adaptive**: Performs the same O(n log n) work regardless of input order — no early exit.
7. **No in-place optimization**: Always uses O(n) auxiliary space.

Merge Sort snapshots extend the existing step type with optional auxiliary-array fields (`auxArray`, `auxCellStates`) and merge-specific metadata (`rangeStart`, `rangeEnd`, `mid`, `leftIdx`, `rightIdx`, `writeIdx`, `phase`, `writes`, `merges`). All existing sorting algorithms remain unaffected because these fields are optional and only used by Merge Sort.

### Quick Sort Visualization Specifics

Quick Sort is an **in-place** algorithm — it uses a single `ArrayCanvas` (no auxiliary array). It introduces **partition-based visualization** with two moving pointers (`i` boundary, `j` scan) and a pivot element.

| State | Quick Sort Meaning |
|-------|-------------------|
| `active` | Pivot element (`arr[high]`) or boundary pointer `i` |
| `comparing` | Element `arr[j]` being compared against pivot |
| `swapping` | Elements `arr[i]` and `arr[j]` being exchanged, or pivot being placed |
| `sorted` | Pivot in its final sorted position |
| `default` | Elements not currently involved |

Key differences from Bubble/Selection/Insertion/Merge Sort:

1. **Pivot tracking**: The pivot (`arr[high]`) is shown as `active` throughout the partition. After placement, it becomes `sorted` and never moves again.
2. **Two pointers**: `i` (boundary, elements <= pivot are at or before `i`) and `j` (scan pointer). Both are shown as separate indicators above the canvas.
3. **Partition phases**: Each partition has compare → boundary-move → swap steps, followed by pivot-place and pivot-finalized.
4. **Recursive ranges**: Each recursive call enters a new `[low, high]` range marked `active` during the `divide` phase. Base cases (single element) are marked `sorted`.
5. **Not stable**: Swaps during partitioning can reorder equal elements. The visualization does not attempt to track stability.
6. **In-place**: No auxiliary array needed — a single `ArrayCanvas` renders the working array.
7. **Worst case O(n²)**: Already sorted or reverse sorted input produces unbalanced partitions (one element per partition), visible as many small recursive ranges.
8. **Persistent pivot visualization**: Every snapshot tracks all previously finalized pivot positions. Once a pivot is placed in its final position, it remains visually marked as `sorted` throughout all subsequent recursive partitions. Stepping backward or forward reconstructs the exact same set of sorted pivots — no visual drift.

Quick Sort snapshots extend the existing step type with partition-specific metadata (`low`, `high`, `pivotIndex`, `pivotValue`, `i`, `j`, `depth`, `phase`, `partitions`, `sortedPivots`). All existing sorting algorithms remain unaffected because these fields are optional and only used by Quick Sort.

### Heap Sort Visualization Specifics

Heap Sort is an **in-place** algorithm — it uses a single `ArrayCanvas` (no auxiliary array). It introduces **heap-based visualization** with a max heap structure tracked through the array.

| State | Heap Sort Meaning |
|-------|-------------------|
| `active` | Current parent being heapified (`arr[i]`) |
| `comparing` | Child element being compared against largest candidate |
| `swapping` | Elements being exchanged (parent with child, or root with last element) |
| `sorted` | Element in final sorted position (sorted suffix from extract phase) |
| `default` | Elements not currently involved |

Key differences from Bubble/Selection/Insertion/Merge/Quick Sort:

1. **Heap structure**: The array is treated as a binary heap with index relationships: parent = `Math.floor((i-1)/2)`, left child = `2*i+1`, right child = `2*i+2`. Parent and child pointers are shown as separate indicators above the canvas.
2. **Build heap phase**: Before any extraction, the algorithm builds a max heap by heapifying each non-leaf node from `Math.floor(n/2)-1` down to 0.
3. **Extract phase**: After building the heap, the root (maximum) is repeatedly swapped with the last element of the active heap, heap size is reduced, and the new root is heapified.
4. **Heapify-down**: Each heapify operation is an iterative sift-down that compares a parent with both children, swaps with the larger child if needed, and continues down the tree.
5. **Two-stage algorithm**: Build heap is O(n), extract phase is O(n log n). Total is O(n log n) in all cases.
6. **Not stable**: Swaps during heapify can reorder equal elements. The visualization does not attempt to track stability.
7. **In-place**: No auxiliary array needed — a single `ArrayCanvas` renders the working array.
8. **Persistent sorted suffix**: Every snapshot tracks all previously extracted positions. Once an element is extracted to the sorted suffix, it remains visually marked as `sorted` throughout all subsequent extractions.

Heap Sort snapshots extend the existing step type with heap-specific metadata (`heapSize`, `parentIndex`, `leftChildIndex`, `rightChildIndex`, `largestIndex`, `stage`, `heapifyCount`, `extractedCount`, `phase`). All existing sorting algorithms remain unaffected because these fields are optional and only used by Heap Sort.

### Adding Heap Sort

1. Created `app/sorting/heap-sort/page.tsx` — follows the Quick Sort pattern with iterative `heapify` helper generating precomputed snapshots, plus a local binary heap tree visualization.
2. Added Heap Sort entry to `sortingOptions` in `app/sorting/page.tsx` (status: `"Ready"`).
3. Added documentation to `docs/algorithms/heap-sort.md`.
4. Updated this file (`docs/learning/06-sorting-visualization-system.md`) with Heap Sort visualization specifics.

### Adding Quick Sort
1. Created `app/sorting/quick-sort/page.tsx` — follows the Insertion Sort pattern with recursive `quickSortRecursive` helper generating precomputed snapshots.
2. Added Quick Sort entry to `sortingOptions` in `app/sorting/page.tsx` (status: `"Ready"`).
3. Added documentation to `docs/algorithms/quick-sort.md`.
4. Updated this file (`docs/learning/06-sorting-visualization-system.md`) with Quick Sort visualization specifics.

### Bucket Sort Visualization Specifics

Bucket Sort is a **distribution-based** sorting algorithm. It distributes elements into buckets, sorts each bucket individually, then concatenates the buckets back. It uses a single `ArrayCanvas`.

| State | Bucket Sort Meaning |
|-------|-------------------|
| `active` | Current element being distributed into a bucket or sorted within a bucket |
| `comparing` | Element being compared during insertion sort within a bucket |
| `swapping` | Element being moved (distributed to bucket or collected back to array) |
| `sorted` | Element in final sorted position |
| `default` | Elements not currently involved |

Key differences from Bubble/Selection/Insertion/Merge/Quick/Heap Sort:

1. **Bucket distribution**: Elements are distributed into `n` buckets based on their value range. The bucket index uses `Math.floor((value - minVal) * n / (maxVal - minVal + 1))`, which correctly handles negative numbers via the `minVal` offset.
2. **Two-phase sort**: First, elements are distributed into buckets (O(n)). Then each non-empty bucket is sorted using Insertion Sort (O(k²) per bucket where k is bucket size). Finally, sorted buckets are concatenated back (O(n)).
3. **Not in-place**: Requires O(n + k) auxiliary space for the buckets.
4. **Stable**: Yes — Insertion Sort preserves the relative order of equal elements within buckets, and distribution preserves input order.
5. **Distribution-sensitive**: Best case O(n + k) when elements are uniformly distributed; worst case O(n²) when all elements fall into one bucket.

Bucket Sort snapshots extend the existing step type with bucket-specific metadata (`bucketsUsed`, `distributionTarget`, `distributionSource`, `bucketSorting`, `bucketIndex`, `passes`, `phase`). All existing sorting algorithms remain unaffected because these fields are optional and only used by Bucket Sort.

### Maximum Subarray Visualization Specifics

Maximum Subarray is a **divide-and-conquer** algorithm (not a sorting algorithm per se, but included in the sorting module for algorithmic diversity). It finds the contiguous subarray with the largest sum using recursion. It uses a single `ArrayCanvas`.

| State | Maximum Subarray Meaning |
|-------|-------------------|
| `comparing` | Element being added to the running sum during crossing subarray computation |
| `active` | Current element tracked as best left/right boundary during crossing computation |
| `found` | Element is part of the winning maximum subarray |
| `swapping` | Not used (no swapping involved) |
| `sorted` | Not used (no sorting involved) |
| `default` | Elements not currently involved |

Key differences from sorting algorithms:

1. **Divide & conquer**: Recursively divides the array at midpoint, solves left and right halves, and finds the crossing subarray.
2. **Crossing subarray**: Found in O(n) by extending from the midpoint to the left (max left sum) and right (max right sum), then combining.
3. **Three-way combination**: Returns max(leftMax, rightMax, crossMax).
4. **Handles negatives**: Returns the maximum (least negative) element when all values are negative.
5. **Not adaptive**: Performs the same O(n log n) work regardless of input order.
6. **Result tracking**: Each recursive call returns `{sum, startIndex, endIndex}` with deterministic tie-breaking (prefer larger sum, then smaller startIndex, then smaller endIndex).

Maximum Subarray snapshots extend the existing step type with max-subarray-specific metadata (`recursionDepth`, `maxSum`, `low`, `high`, `mid`, `crossLow`, `crossHigh`, `phase`, `leftResult`, `rightResult`, `crossResult`, `winner`). All existing sorting algorithms remain unaffected because these fields are optional and only used by Maximum Subarray.

In the final `completed` snapshot, the `winner` field contains the global maximum subarray result, and all cells in `[winner.startIndex, winner.endIndex]` are marked with cell state `found`.

### Adding Bucket Sort and Maximum Subarray

1. Created `app/sorting/bucket-sort/page.tsx` — bucket sort visualizer with min-offset bucket index, pure `generateSteps`, single `ArrayCanvas`.
2. Created `app/sorting/max-subarray/page.tsx` — maximum subarray divide & conquer visualizer, pure `generateSteps` with recursive `maxSubarrayRecursive` and `maxCrossingSubarray`, single `ArrayCanvas`.
3. Added Bucket Sort and Maximum Subarray entries to `sortingOptions` in `app/sorting/page.tsx` (status: `"Ready"`).
4. Added documentation to `docs/algorithms/bucket-sort.md` and `docs/algorithms/max-subarray.md`.
5. Updated this file (`docs/learning/06-sorting-visualization-system.md`) with Bucket Sort and Maximum Subarray visualization specifics.


