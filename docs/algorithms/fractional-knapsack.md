# Fractional Knapsack

## Problem Statement

Given a set of items, each with a weight and a value, determine the number of each item to include in a collection so that the total weight is less than or equal to a given limit and the total value is as large as possible. Unlike the 0/1 Knapsack problem, items can be broken into smaller pieces, so you can take a fraction of an item.

## Core Intuition

The greedy strategy for Fractional Knapsack is to prioritize items with the highest value-to-weight ratio. By always taking the item with the best "value per unit of weight" first, we maximize the value added per unit of capacity consumed. When the remaining capacity is insufficient for the next whole item, we take a fraction of it to fill the knapsack exactly.

## Step-by-Step Working

1. **Compute ratios**: For each item, calculate `ratio = value / weight`.
2. **Sort**: Sort items in descending order of ratio.
3. **Select**: Iterate through sorted items:
   - If the item fits entirely in the remaining capacity, take it whole.
   - Otherwise, take a fraction `fraction = remaining_capacity / item.weight`.
4. **Stop**: When capacity is full or no more items remain.

## Pseudocode

```
Input: items, capacity
for each item:
    ratio = value / weight
sort items by ratio descending
totalWeight = 0
totalValue = 0
for each item in sorted order:
    if totalWeight + item.weight <= capacity:
        take whole item
        totalWeight += item.weight
        totalValue += item.value
    else:
        fraction = (capacity - totalWeight) / item.weight
        take fraction of item
        totalValue += fraction * item.value
        totalWeight = capacity
        break
return totalValue
```

## Dry Run with Example

**Items:** `[(60, 10), (100, 20), (120, 30)]`, Capacity: 50

| Step | Item | Ratio | Action | Weight | Value |
|------|------|-------|--------|--------|-------|
| 1 | A (60, 10) | 6.0 | Take whole | 10 | 60 |
| 2 | B (100, 20) | 5.0 | Take whole | 30 | 160 |
| 3 | C (120, 30) | 4.0 | Take fraction 20/30 | 50 | 240 |

**Result:** Total value = 240, Total weight = 50/50 (100%)

## Time and Space Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(n log n) | Sorting dominates |
| Space | O(n) | Item storage |

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty item list | No items to process, total value = 0 |
| Zero capacity | No items can be selected |
| All items fit | All items taken whole |
| No items fit (capacity < smallest weight) | Fraction of first item taken |
| Positive-value zero-weight item | Included without consuming capacity (ratio = Infinity) |
| Zero or negative-value item | Skipped (cannot improve objective) |
| Negative weight | Rejected as invalid input |
| Duplicate ratios | Stable sort preserves original input order |
| Decimal values and weights | Handled with floating-point arithmetic |

## Zero-Weight Item Policy

Positive-value zero-weight items have an infinite value-to-weight ratio and are sorted first. They are always taken whole since they consume no capacity. Zero-value zero-weight items are skipped since they add no value.

## Visualization Implementation

- **Route:** `/greedy/fractional-knapsack`
- **Source:** `app/greedy/fractional-knapsack/page.tsx`
- **Visualization:** `ItemBarCanvas` component showing items as horizontal bars with value/weight labels
- **Snapshot phases:** `sort`, `select`, `fraction`, `complete`
- **Statistics:** total value, total weight, capacity utilization, items processed, comparisons
- **Controls:** Start/Pause/Resume/Reset/Step Forward/Step Backward/speed/Random Items
- **Input:** Comma-separated `value:weight` pairs, capacity input
- **Original input:** Never mutated during algorithm execution

## Source File Reference

- `app/greedy/fractional-knapsack/page.tsx` — Complete visualizer implementation
