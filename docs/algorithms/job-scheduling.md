# Job Sequencing with Deadlines

## Problem Statement

Given a set of jobs, each with a deadline and a profit, schedule jobs to maximize total profit. Each job takes exactly one unit of time to complete, and only one job can be scheduled per time slot. A job must be completed by its deadline to earn its profit. Jobs that cannot be scheduled before their deadline are skipped.

## Chosen Variant

**Job Sequencing with Deadlines** (not Activity Selection). Each job has a unique ID, a deadline, and a profit. The goal is to find a schedule that maximizes total profit while respecting deadlines.

## Core Intuition

The greedy strategy sorts jobs by descending profit. For each job, we place it in the latest available time slot at or before its deadline. This leaves earlier slots available for other jobs with earlier deadlines. If no slot is available before the deadline, the job is skipped.

## Step-by-Step Working

1. **Sort**: Sort jobs by descending profit (stable sort preserves input order for equal profits).
2. **Determine slots**: The number of time slots is `min(max_deadline, number_of_jobs)`.
3. **Schedule**: For each job in sorted order:
   - Skip if profit ≤ 0 or deadline ≤ 0.
   - Find the latest available slot at or before the job's deadline.
   - If a slot exists, schedule the job there and add its profit.
   - Otherwise, skip the job.
4. **Result**: Return total profit and the schedule.

## Pseudocode

```
Input: jobs, each with deadline and profit
Sort jobs by descending profit
maxSlot = min(max deadline, number of jobs)
slots = array of maxSlot empty slots
totalProfit = 0
for each job in sorted order:
    if job.deadline <= 0 or job.profit <= 0:
        skip job
        continue
    slot = find latest available slot <= job.deadline
    if slot found:
        assign job to slot
        totalProfit += job.profit
    else:
        skip job
return totalProfit
```

## Dry Run with Example

**Jobs:** `[(a, 2, 100), (b, 1, 19), (c, 2, 27), (d, 1, 25), (e, 3, 15)]`

Sorted by profit: `a(100), c(27), d(25), b(19), e(15)`

| Step | Job | Deadline | Profit | Action | Slot | Total Profit |
|------|-----|----------|--------|--------|------|-------------|
| 1 | a | 2 | 100 | Schedule | Slot 2 | 100 |
| 2 | c | 2 | 27 | Schedule | Slot 1 | 127 |
| 3 | d | 1 | 25 | Skip | - | 127 |
| 4 | b | 1 | 19 | Skip | - | 127 |
| 5 | e | 3 | 15 | Schedule | Slot 3 | 142 |

**Result:** Total profit = 142, Jobs scheduled: a, c, e

## Time and Space Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(n²) | Slot search per job (O(n) each, n jobs) |
| Space | O(n) | Job + slot storage |

The O(n²) excludes sorting if using an efficient sort. With sorting included, total is O(n log n + n²).

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty job list | Total profit = 0 |
| Deadline zero or negative | Job is unschedulable, skipped |
| Duplicate deadlines | Jobs compete for same slots; higher profit gets priority |
| All deadlines identical | Only one job per deadline slot can be scheduled |
| All profits identical | Stable sort preserves input order; first jobs get slots |
| Deadline greater than job count | Effective slot count capped at number of jobs |
| Negative or zero profit | Job is not scheduled (cannot improve objective) |
| Deterministic tie-breaking | Equal profits preserve original input order |

## Timeline Slot Limit

The number of timeline slots is limited to `min(max_deadline, number_of_jobs)` to avoid unnecessarily large visualizations. This ensures the timeline remains readable while still being correct for scheduling purposes.

## Visualization Implementation

- **Route:** `/greedy/job-scheduling`
- **Source:** `app/greedy/job-scheduling/page.tsx`
- **Visualization:** `ItemBarCanvas` component showing jobs as horizontal bars and timeline slots
- **Snapshot phases:** `sort`, `schedule`, `skip`, `complete`
- **Statistics:** total profit, jobs scheduled, jobs skipped, slots used, comparisons
- **Controls:** Start/Pause/Resume/Reset/Step Forward/Step Backward/speed/Random Jobs
- **Input:** Comma-separated `id:deadline:profit` triples
- **Original input:** Never mutated during algorithm execution

## Source File Reference

- `app/greedy/job-scheduling/page.tsx` — Complete visualizer implementation
