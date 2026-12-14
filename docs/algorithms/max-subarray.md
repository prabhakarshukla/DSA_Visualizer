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
    return {sum: arr[low], start: low, end: low}
mid = (low + high) / 2
leftMax = maxSubarray(arr, low, mid)
rightMax = maxSubarray(arr, mid + 1, high)
crossMax = maxCrossingSubarray(arr, low, mid, high)
return best(leftMax, rightMax, crossMax)

best(a, b):
    if a.sum != b.sum: return the one with larger sum
    if a.start != b.start: return the one with smaller start
    return the one with smaller end

maxCrossingSubarray(arr, low, mid, high):
    leftSum = -infinity, crossLow = mid
    for i = mid down to low:
        sum += arr[i]
        if sum >= leftSum:
            leftSum = sum
            crossLow = i
    rightSum = -infinity, crossHigh = mid + 1
    for j = mid + 1 to high:
        sum += arr[j]
        if sum > rightSum:
            rightSum = sum
            crossHigh = j
    return {sum: leftSum + rightSum, start: crossLow, end: crossHigh}
```

Each recursive call returns a structured result containing:

| Field | Description |
|-------|-------------|
| `sum` | Maximum subarray sum for the current range |
| `startIndex` | Starting index of the winning subarray |
| `endIndex` | Ending index of the winning subarray |

## Tie-Breaking

When multiple candidates have the same sum, the `best()` function applies deterministic tie-breaking:

1. Prefer the larger sum.
2. If sums are equal, prefer the smaller `startIndex`.
3. If start indices are equal, prefer the smaller `endIndex`.

This rule is applied consistently when comparing left, right, and crossing candidates at every combine step, and when comparing left and right scans within `maxCrossingSubarray`.

## Detailed Dry Run Example

Array: `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`

### Initial Call: maxSubarray(arr, 0, 8)

- mid = 4
- leftResult = maxSubarray(arr, 0, 4) → `{sum: 4, start: 3, end: 3}`
- rightResult = maxSubarray(arr, 5, 8) → `{sum: 3, start: 5, end: 6}`
- crossResult = maxCrossingSubarray(arr, 0, 4, 8) → `{sum: 6, start: 3, end: 6}`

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

crossResult = {sum: 6, start: 3, end: 6}

### Combine

best(left={4,[3,3]}, right={3,[5,6]}, cross={6,[3,6]}) = {sum: 6, start: 3, end: 6}

### Final Result

Maximum subarray sum = 6, subarray `[4, -1, 2, 1]` at indices [3, 6].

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

- **Empty array**: No valid subarray; the algorithm returns immediately with no result. `winner` is `null`.
- **Single-element array**: Returns that element with `startIndex = endIndex = 0`.
- **All negative values**: Returns the maximum (least negative) element; an empty subarray is not allowed.
- **All positive values**: Returns the sum of the entire array.
- **Two elements**: Returns the maximum of the two individual elements or their sum.
- **Equal-sum candidates**: Deterministic tie-breaking: prefer smaller `startIndex`, then smaller `endIndex`.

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
| `found` | Element is part of the winning maximum subarray | Dark green (`#4B5320`) |
| `swapping` | Not used in this algorithm | Yellow (`#FED66A`) |
| `sorted` | Not used in this algorithm | Light green (`#F1E8C7`) |

### Snapshot Fields

Each snapshot captures:

| Field | Description |
|-------|-------------|
| `array` | Copy of the array at this moment |
| `cellStates` | Cell state per index |
| `comparisons` | Total comparisons made so far |
| `recursionDepth` | Current recursion depth |
| `maxSum` | Best sum found so far |
| `low`, `high` | Current recursive range |
| `mid` | Current midpoint |
| `crossLow`, `crossHigh` | Crossing subarray boundaries |
| `leftResult` | `{sum, startIndex, endIndex}` from left recursive call |
| `rightResult` | `{sum, startIndex, endIndex}` from right recursive call |
| `crossResult` | `{sum, startIndex, endIndex}` from crossing subarray |
| `winner` | `{sum, startIndex, endIndex}` — best of left/right/crossing |
| `phase` | Current phase (`divide`, `conquer-left`, `conquer-right`, `crossing`, `combine`, `completed`) |
| `explanation` | Human-readable description |
| `pseudocodeLine` | Active pseudocode line |
| `result` | `running` or `completed` |
| `timestamp` | Step index |

The `winner` field represents the best subarray result known at that step. In the final `completed` snapshot, `winner` contains the global maximum subarray result, and all cells in `[winner.startIndex, winner.endIndex]` are marked with cell state `found`.
