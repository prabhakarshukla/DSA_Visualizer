# Algorithm Playback System

## Precomputed Visualization Steps

Array algorithms in Phase 2 (starting with Linear Search) use a **precomputed timeline of visualization steps**. Before playback begins, the page generates the complete sequence of snapshots that the algorithm will pass through. Each snapshot captures everything needed to reproduce one frame of the visualization:

- A copy of the array at that moment.
- The visual state of each cell (`default`, `comparing`, `active`, `found`, `sorted`, `swapping`).
- The current index being operated on.
- The found index (for search algorithms).
- A human-readable explanation of what is happening.
- The active pseudocode line.
- The result so far (`running`, `found`, or `not-found`).
- A monotonic timestamp for ordering.

This means the algorithm logic runs once to produce the timeline, and the UI simply plays it back frame by frame.

## Timeline State

Each visualizer page owns the following React state:

| State | Type | Purpose |
|-------|------|---------|
| `steps` | `LinearSearchStep[]` | The full precomputed timeline |
| `currentStepIndex` | `number` | Which snapshot is currently displayed |
| `algorithmState` | `"idle" \| "running" \| "paused" \| "completed"` | Playback lifecycle |
| `speed` | `"slow" \| "medium" \| "fast"` | Animation speed multiplier |
| `comparisons` | `number` | Number of comparisons performed so far |

The current snapshot is derived as `steps[currentStepIndex]`.

## Play/Pause/Resume

- **Start**: Generates the step timeline, sets `algorithmState` to `"running"`, and begins advancing through snapshots with `await speedSleep(delay)` between each step.
- **Pause**: Sets `algorithmState` to `"paused"` and raises a pause flag. The playback loop checks this flag and waits.
- **Resume**: Clears the pause flag and sets `algorithmState` back to `"running"`, so the loop continues from the current step.

## Step Forward / Step Backward

- **Step Forward**: Increments `currentStepIndex` by 1 (clamped to the last step). Updates comparison count and result message if the new step is `found` or `not-found`.
- **Step Backward**: Decrements `currentStepIndex` by 1 (clamped to 0). Resets the algorithm state to `"idle"` and clears the result message.

These work whether the algorithm is idle or paused, but are disabled while running.

## Reset

Clears all state: `steps`, `currentStepIndex`, `algorithmState`, `comparisons`, and `resultMessage`. Returns the page to its initial view.

## Speed Control

A range input (0 = slow, 1 = medium, 2 = fast) maps to a multiplier:

| Speed | Multiplier | Effect |
|-------|-----------|--------|
| Slow | 1.8x | Longer delay between steps |
| Medium | 1x | Normal delay |
| Fast | 0.5x | Shorter delay between steps |

The base delay is 900ms. The actual wait is `900 * multiplier` milliseconds. Changing speed while running affects the next step's delay.

## How Algorithm State and UI Stay Synchronized

The synchronization flow is:

1. **User clicks Start** → `handleRun()` is called.
2. **Step generation** — `generateSteps(array, target)` produces the full timeline as a pure function (no React state mutations during generation).
3. **State set** — `setSteps(timeline)` and `setCurrentStepIndex(0)` trigger a re-render showing the first snapshot.
4. **Playback loop** — an `async` function iterates through snapshots:
   - Sets `currentStepIndex` to the current step (triggers re-render with new cell states).
   - Awaits `speedSleep(ms)` to yield control and let the user see the frame.
   - Repeats until the timeline ends or the user pauses/resets.
5. **Result** — when a `found` or `not-found` step is reached, `algorithmState` becomes `"completed"` and the result message is displayed.

Because every visual change is driven by React state (`currentStepIndex`, `steps`), the UI always reflects the current snapshot. No direct DOM manipulation is used.

## Important Source Files

| File | Purpose |
|------|---------|
| `app/searching-sorting/linear-search/page.tsx` | Linear Search page with step generation and playback |
| `components/algorithm-controls/algorithm-controls.tsx` | Shared playback control bar (Start/Pause/Resume/Reset/Step/Speed) |
| `components/algorithm-controls/types.ts` | Control props types |
| `components/array-visualizer/types.ts` | `AlgorithmSnapshot` and `CellState` types |
