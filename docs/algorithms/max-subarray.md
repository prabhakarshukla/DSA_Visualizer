# Maximum Subarray (Divide & Conquer)

## What Maximum Subarray Is

The Maximum Subarray problem asks: given an array of numbers (which may include negatives), find the contiguous subarray with the largest sum.

For example, given `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`, the maximum subarray is `[4, -1, 2, 1]` with sum `6`.

## How It Works (Divide & Conquer)

Maximum Subarray follows a divide-and-conquer approach with three steps:

1. **Divide**: Split the array into two halves at the midpoint.
2. **Conquer**: Recursively find the maximum subarray in the left half and the right half.
3. **Combine**: Find the maximum subarray that crosses the midpoint (contains elements from both halves), then return the maximum of the three candidates.

The key insight is that any subarray either lies entirely in the left half, entirely in the right half, or crosses the midpoint. The crossing subarray can be found in linear time by extending from the midpoint to the left and right.

## Pseudocode

```
Input: arr, low, high
if low == high:
    return arr[low]
mid = (low + high) / 2
leftMax = maxSubarray(arr, low, mid)
rightMax = maxSubarray(arr, mid + 1, high)
crossMax = maxCrossingSubarray(arr, low, mid, high)
return max(leftMax, rightMax, crossMax)

maxCrossingSubarray(arr, low, mid, high):
    leftSum = -infinity
    sum = 0
    for i = mid down to low:
        sum += arr[i]
        if sum > leftSum:
            leftSum = sum
            crossLow = i
    rightSum = -infinity
    sum = 0
    for j = mid + 1 to high:
        sum += arr[j]
        if sum > rightSum:
            rightSum = sum
            crossHigh = j
    return leftSum + rightSum
```

## Detailed Dry Run Example

Array: `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`

### Initial Call: maxSubarray(arr, 0, 8)

- mid = 4
- leftMax = maxSubarray(arr, 0, 4) → finds max in `[-2, 1, -3, 4, -1]`
- rightMax = maxSubarray(arr, 5, 8) → finds max in `[2, 1, -5, 4]`
- crossMax = maxCrossingSubarray(arr, 0, 4, 8) → finds max crossing subarray

### Crossing Subarray (low=0, mid=4, high=8)

Left side (from mid=4 down to 0):
- i=4: sum = -1, leftSum = -1, crossLow = 4
- i=3: sum = 3, leftSum = 3, crossLow = 3
- i=2: sum = 0, leftSum = 3 (no change)
- i=1: sum = 1, leftSum = 3 (no change)
- i=0: sum = -1, leftSum = 3 (no change)

Right side (from mid+1=5 up to 8):
- j=5: sum = 2, rightSum = 2, crossHigh = 5
- j=6: sum = 3, rightSum = 3, crossHigh = 6
- j=7: sum = -2, rightSum = 3 (no change)
- j=8: sum = 2, rightSum = 3 (no change)

crossMax = leftSum + rightSum = 3 + 3 = 6, crossing subarray [3, 6] = `[4, -1, 2, 1]`

### Final Result
max(-1, 3, 6) = 6

Maximum subarray: `[4, -1, 2, 1]` with sum `6`.

## Complexity

| Operation | Complexity |
|-----------|-----------|
| Divide | O(1) |
| Conquer (two recursive calls) | 2 × T(n/2) |
| Combine (crossing subarray) | O(n) |
| **Total time** | **O(n log n)** |
| **Auxiliary space** | **O(log n)** recursion stack |

## Properties

- **Stable**: N/A — Maximum Subarray is not a sorting algorithm; stability does not apply.
- **In-place**: Yes — the algorithm only reads the array and uses O(log n) recursion stack space.
- **Adaptive**: No — the algorithm performs the same work regardless of input order.

## Edge Cases

- **Empty array**: No valid subarray; the algorithm returns immediately with no result.
- **Single-element array**: Returns that element as the maximum subarray.
- **All negative values**: Returns the maximum (least negative) element; an empty subarray is not allowed.
- **All positive values**: Returns the sum of the entire array.
- **Two elements**: Returns the maximum of the two individual elements or their sum.

## Comparison with Kadane's Algorithm

| Aspect | Divide & Conquer | Kadane's Algorithm |
|--------|-----------------|-------------------|
| Time complexity | O(n log n) | O(n) |
| Space complexity | O(log n) | O(1) |
| Approach | Recursive divide & conquer | Single-pass iterative |
| Simplicity | More complex | Simpler |

Kadane's algorithm is more efficient for this problem, but the divide-and-conquer approach demonstrates important recursive problem-solving techniques.

## How the Visualizer Implements Maximum Subarray

### Precomputed Visualization Steps

Like the other sorting visualizers, Maximum Subarray precomputes a complete timeline of snapshots before playback using a pure `generateSteps(array)` function. Each snapshot captures:

- A copy of the array at this moment.
- Cell states for each index (which element is being processed in the crossing subarray).
- Current recursive range `[low, high]`.
- Midpoint and crossing subarray boundaries `[crossLow, crossHigh]`.
- Current recursion depth.
- Current phase (`divide`, `conquer-left`, `conquer-right`, `crossing`, `combine`, `completed`).
- Total comparisons and current maximum sum so far.
- Explanation text and active pseudocode line.
- The result (`running` or `completed`).

### Cell State Visualization

| State | Meaning | Color |
|-------|---------|-------|
| `default` | Not currently involved | Cream bg (`#F7F1DD`) |
| `comparing` | Element being added to the running sum during crossing subarray computation | Light cream (`#F1E8C7`) |
| `active` | Current element being tracked as best left/right boundary | Green (`#AAB76A`) |
| `swapping` | Not used in this algorithm | Yellow (`#FED66A`) |
| `sorted` | Not used in this algorithm | Light green (`#F1E8C7`) |

### Phase Meanings

| Phase | Meaning |
|-------|---------|
| `divide` | Array is being split at midpoint; entering recursive subproblem |
| `conquer-left` | Recursively solving the left half |
| `conquer-right` | Recursively solving the right half |
| `crossing` | Computing the maximum crossing subarray (left and right scans) |
| `combine` | Combining leftMax, rightMax, and crossMax into the final result |
| `completed` | Entire algorithm finished |

### Playback

The `AlgorithmControls` component provides Start, Pause, Resume, Reset, Step Forward, Step Backward, and speed control. Playback advances through the precomputed snapshots one at a time.

### Important Source Files

| File | Purpose |
|------|---------|
| `app/sorting/max-subarray/page.tsx` | Main Maximum Subarray visualizer page |
| `components/array-visualizer/array-canvas.tsx` | Shared array cell renderer |
| `components/array-visualizer/array-cell.tsx` | Single array cell with state-based styling |
| `components/array-visualizer/types.ts` | `CellState` type and `CELL_STATE_COLORS` |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar |
| `components/algorithm-controls/types.ts` | Control props types |

### Key Functions

- `generateSteps(array)` — builds the precomputed timeline of snapshots using recursive divide-and-conquer with `maxSubarrayRecursive` and `maxCrossingSubarray` helpers.
- `maxSubarrayRecursive(arr, low, high, depth)` — recursively divides the array and combines results.
- `maxCrossingSubarray(arr, low, mid, high, depth)` — finds the maximum subarray crossing the midpoint in linear time.
- `handleRun()` — starts playback by advancing through snapshots with `speedSleep` delays between steps.
- `handleStepForward()` / `handleStepBack()` — moves one snapshot forward or backward, correctly restoring all statistics for each step.
- `handlePause()` / `handleResume()` — toggles playback pause state.
- `handleReset()` — clears all state and returns to the initial view.

### Shared Component Usage

No changes to `ArrayCanvas`, `ArrayCell`, or `AlgorithmControls` were needed. The page uses a single `ArrayCanvas` instance, reusing the existing shared component without modification. Existing sorting visualizers remain unaffected.
