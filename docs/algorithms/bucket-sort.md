# Bucket Sort

## What Bucket Sort Is

Bucket Sort is a distribution-based sorting algorithm. It works by distributing the elements of an array into a number of "buckets," sorting each bucket individually (typically using Insertion Sort), and then concatenating the sorted buckets back into the original array.

Bucket Sort works best when the input data is uniformly distributed over a range. In that case, each bucket contains only a small number of elements, making the per-bucket insertion sort very fast.

## How It Works

Bucket Sort follows three main stages:

1. **Distribute**: Determine the range of the input (min and max values). Create `n` empty buckets where `n` is the array length. For each element, compute its bucket index using a formula that maps the value to a bucket position, then place the element into that bucket.

2. **Sort buckets**: Sort each non-empty bucket individually using Insertion Sort (or another simple sort).

3. **Collect**: Concatenate all sorted buckets back into the original array in order, producing the final sorted array.

## Pseudocode

```
Input: arr, n
if n <= 1: return arr
minVal = min(arr), maxVal = max(arr)
Create n empty buckets
for each element x in arr:
    bucketIndex = floor((x - minVal) * n / (maxVal - minVal + 1))
    append x to bucket[bucketIndex]
for each bucket b:
    sort b using insertion sort
Concatenate all buckets back into arr
return arr
```

## Bucket Index Calculation

The bucket index for a value `x` is computed as:

```
bucketIndex = floor((x - minVal) * n / (maxVal - minVal + 1))
```

Where:
- `minVal` and `maxVal` are the minimum and maximum values in the array
- `n` is the number of buckets (equal to the array length)
- `+ 1` in the denominator ensures the index never equals `n` when `x = maxVal`

This formula maps values from `[minVal, maxVal]` into bucket indices `[0, n-1]`, correctly handling negative numbers through the `minVal` offset.

## Detailed Dry Run Example

Array: `[50, 30, 40, 10, 20]`

- `n = 5`, `minVal = 10`, `maxVal = 50`, `range = 50 - 10 + 1 = 41`

### Stage 1: Distribute into buckets
- `arr[0] = 50`: bucketIndex = floor((50 - 10) * 5 / 41) = floor(200 / 41) = 4
- `arr[1] = 30`: bucketIndex = floor((30 - 10) * 5 / 41) = floor(100 / 41) = 2
- `arr[2] = 40`: bucketIndex = floor((40 - 10) * 5 / 41) = floor(150 / 41) = 3
- `arr[3] = 10`: bucketIndex = floor((10 - 10) * 5 / 41) = floor(0 / 41) = 0
- `arr[4] = 20`: bucketIndex = floor((20 - 10) * 5 / 41) = floor(50 / 41) = 1

Buckets: `[[10], [20], [30], [40], [50]]`

### Stage 2: Sort buckets
Each bucket has only one element, so no sorting is needed.

### Stage 3: Collect back
Concatenate buckets: `[10, 20, 30, 40, 50]`

Array is fully sorted: `[10, 20, 30, 40, 50]`.

## Complexity

| Case | Complexity | Reason |
|------|-----------|--------|
| Best case | O(n + k) | Elements evenly distributed; each bucket has O(1) elements |
| Average case | O(n + k) | Uniform distribution leads to small buckets |
| Worst case | O(n²) | All elements fall into one bucket; insertion sort degrades |
| Space complexity | O(n + k) | `n` buckets, each potentially holding `k` elements |

Where `n` is the array length and `k` is the maximum bucket size.

## Properties

- **Stable**: Yes — Insertion Sort is stable, and elements are distributed in order, so equal elements maintain their relative order.
- **In-place**: No — requires O(n + k) auxiliary space for the buckets.
- **Adaptive**: No — performance depends on input distribution, not initial order.

## Edge Cases

- **Empty array**: Returns immediately as sorted.
- **Single-element array**: Already sorted; one bucket with one element.
- **All equal values**: All elements go to the same bucket; insertion sort handles them efficiently.
- **Negative values**: Handled via the `minVal` offset in the bucket index formula.
- **Already sorted**: Still performs distribution, bucket sorting, and collection (not adaptive).
- **Reverse sorted**: Same distribution behavior; each element likely goes to a different bucket.

## Comparison with Other Sorts

| Aspect | Bucket Sort | Merge Sort | Quick Sort | Insertion Sort |
|--------|------------|------------|------------|----------------|
| Best case | O(n + k) | O(n log n) | O(n log n) | O(n) |
| Average case | O(n + k) | O(n log n) | O(n log n) | O(n²) |
| Worst case | O(n²) | O(n log n) | O(n²) | O(n²) |
| Space | O(n + k) | O(n) | O(log n) | O(1) |
| Stable | Yes | Yes | No | Yes |
| In-place | No | No | Yes | Yes |

Bucket Sort excels when input is uniformly distributed, achieving near-linear time. It degrades to O(n²) when all elements cluster into a single bucket.

## How the Visualizer Implements Bucket Sort

### Precomputed Visualization Steps

Like the other sorting visualizers, Bucket Sort precomputes a complete timeline of snapshots before playback using a pure `generateSteps(array)` function. Each snapshot captures:

- A copy of the array at this moment.
- Cell states for each index (which element is being distributed, sorted, or collected).
- Current bucket being distributed into or sorted from.
- Current element being moved into or out of a bucket.
- Total comparisons, writes, bucket usage, and passes so far.
- Current phase (`distribute`, `sort-buckets`, `collect`, `completed`).
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not currently involved | Cream bg (`#F7F1DD`) |
| `comparing` | Element being compared during bucket sort | Light cream (`#F1E8C7`) |
| `active` | Current bucket being sorted or current element being placed | Green (`#AAB76A`) |
| `swapping` | Element being moved (distributed to bucket or collected back) | Yellow (`#FED66A`) |
| `sorted` | Element in final sorted position | Light green (`#F1E8C7`) |

### Phase Meanings

| Phase | Meaning |
|-------|---------|
| `distribute` | Distributing elements from the array into buckets |
| `sort-buckets` | Sorting each non-empty bucket with Insertion Sort |
| `collect` | Concatenating sorted buckets back into the array |
| `completed` | Entire algorithm finished |

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/bucket-sort/page.tsx` | Main Bucket Sort visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` type and `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots using distribution, bucket sorting (insertion sort), and collection phases.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring all statistics for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.

### Shared Component Usage

No changes to `ArrayCanvas`, `ArrayCell`, or `AlgorithmControls` were needed. The page uses a single `ArrayCanvas` instance, reusing the existing shared component without modification. Existing sorting visualizers remain unaffected.
