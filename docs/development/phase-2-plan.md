# Phase 2 Plan — Searching & Sorting

**Project:** DSA Visualizer Lite  
**Location:** `C:\Users\prabh\dsa-visualizer`  
**Branch:** `main`  
**Phase:** 2 — Planning & Architecture Audit  
**Status:** Planning only (no application code modified)  
**Output file:** `docs/development/phase-2-plan.md`

---

## 1. Current Architecture Findings

### How the codebase is organized

The app is a Next.js 16 App Router client-side visualization suite. Every route under `app/` is a `"use client"` page that owns all its state locally with `useState`/`useMemo`. There is no global store (no Redux/Zustand/Context). Navigating between modules resets all state.

### Routes relevant to Phase 2

| Route | File | Current state |
|-------|------|---------------|
| `/searching-sorting` | `app/searching-sorting/page.tsx` | `PlaceholderPage` — "This visualizer will be added soon." |
| `/sorting` | `app/sorting/page.tsx` | Static text — "Visualizer coming soon." |

### How the existing Arrays visualizer works (`app/arrays/page.tsx`, 583 lines)

This is the reference pattern Phase 2 should follow:

- **State:** `array` (`string[]`), `valueInput`, `indexInput`, `highlightedIndex`, `activeOperation` (union of insert/delete/search/reset/idle), `explanation` (`ExplanationData`).
- **Pseudocode:** `pseudocodeMap` keyed by `OperationKey`, each value is `string[]`.
- **Explanation data:** `ExplanationData { operation, concept, steps, finalArray, timeComplexity, examNote }`.
- **Execution:** Each operation has a `handleXxx()` function that validates input, mutates state immediately, and sets an explanation. No play/pause/step — operations are instantaneous.
- **Animation:** `motion.div` array cells with `layout` prop + `animate` on `backgroundColor`/`borderColor` for highlight. `AnimatePresence` for enter/exit.
- **UI layout:** Top input row + operation button grid → visual area → two-column bottom (Step Explanation + Pseudocode).
- **Colors:** `#F7F1DD` cells, `#D8CCA3` borders, `#AAB76A`/`#7D8F3B` for highlights, `#4B5320` text.
- **No graph-engine usage:** Arrays renders inline SVG/DOM, not `components/graph-engine`.

### How the existing Graph controls work (`components/graph-engine/graph-controls.tsx`, 156 lines)

A reusable `GraphControls` playback bar with: Start, Pause, Resume, Reset, Step Back, Step Forward, speed slider (slow/medium/fast), Generate Random Graph, Clear Graph. Each button is a `motion.button` with `whileTap`. Disabled states and tooltips are configurable via props.

### Reusable panel shells (`components/graph-engine/`)

| Component | File | Purpose |
|-----------|------|---------|
| `GraphCard` | `graph-card.tsx` | Styled bordered container (`rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6`) |
| `ExplanationPanel` | `explanation-panel.tsx` | Titled card shell |
| `AlgorithmPanel` | `algorithm-panel.tsx` | Titled card shell with subtitle |
| `StatisticsCards` | `statistics-cards.tsx` | Metric tiles with tone variants (default/accent/warning/success) |
| `GraphLegend` | `graph-legend.tsx` | Key/indicator list |
| `GraphControls` | `graph-controls.tsx` | Full playback bar (start/pause/resume/reset/step/speed/generate/clear) |

### Design system (`app/globals.css`)

| Token | Hex | Use |
|-------|-----|-----|
| `--background` | `#f1e8c7` | Page background |
| `--foreground` | `#34331f` | Primary text |
| `--primary` | `#9ca763` | Primary actions |
| `--border` | `#e2d6ac` | Borders |
| Cards | `rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6` | Module cards |
| Graph node colors | `#F7F1DD`/`#D8CCA3` (default), `#AAB76A`/`#556B2F` (current), `#F1E8C7`/`#7D8F3B` (visited), `#4B5320`/`#4B5320` (completed) | From `GRAPH_COLORS` in `graph-engine/utils.ts` |

### Homepage module index (`app/page.tsx`)

`modules` array defines each module tile with `title, subtitle, href, status, icon, featured`. Searching & Sorting is currently `"Planned"`.

---

## 2. Existing Components That Can Be Reused

| Component/File | Reusable for Phase 2? | How |
|----------------|----------------------|-----|
| `GraphCard` | Yes | Wrap explanation/pseudocode/controls sections |
| `ExplanationPanel` / `AlgorithmPanel` | Yes | Titled cards for step explanation and concept |
| `StatisticsCards` | Yes | Show best/average/worst case, space complexity |
| `GraphLegend` | Yes | Legend for array cell colors (comparing/swapping/sorted) |
| `GraphControls` | Partially | Playback bar (start/pause/resume/step/speed/reset) — the search/sort algorithms need step-by-step execution, which matches this control set |
| `cn()` helper (`lib/utils.ts`) | Yes | Class merging |
| `framer-motion` (`motion`, `AnimatePresence`) | Yes | Array cell enter/exit, highlight animations |
| `lucide-react` icons | Yes | `Search`, `Sort`, `Play`, `Pause`, `RotateCcw`, `SkipBack`, `SkipForward`, `Trash2`, `Zap`, `ArrowRight` |
| `VisualizerCard` (`components/visualizer-card.tsx`) | Yes | Homepage module tile — add Searching & Sorting entries |

### What does NOT exist and must be built new

- A shared array-rendering component for searching/sorting (Arrays page inlines its `motion.div` cells)
- A shared playback-state hook for step-by-step algorithm execution (each graph page implements its own `sleep()` loop)
- Searching & Sorting route pages and sub-pages
- Algorithm-specific pseudocode maps and explanation data

---

## 3. Missing Functionality

| Item | Status |
|------|--------|
| Searching & Sorting homepage module tile | Missing (currently "Planned" badge, no sub-routes) |
| `/searching-sorting` overview page | Placeholder only |
| `/sorting` page | "coming soon" static text |
| Linear Search visualizer | Not implemented |
| Binary Search visualizer | Not implemented |
| Bubble/Selection/Insertion/Merge/Quick/Heap Sort | Not implemented |
| Step-by-step playback (pause/resume/step) for array algorithms | Arrays page does not have this; graph pages do |
| Shared array cell renderer | Not present |

---

## 4. Proposed Folder Structure

```
app/
├── searching-sorting/
│   ├── page.tsx                  # Overview: Linear Search, Binary Search tiles
│   ├── linear-search/
│   │   └── page.tsx              # Linear Search visualizer
│   └── binary-search/
│       └── page.tsx              # Binary Search visualizer
├── sorting/
│   ├── page.tsx                  # Overview: 6 sorting algorithm tiles
│   ├── bubble-sort/
│   │   └── page.tsx
│   ├── selection-sort/
│   │   └── page.tsx
│   ├── insertion-sort/
│   │   └── page.tsx
│   ├── merge-sort/
│   │   └── page.tsx
│   ├── quick-sort/
│       └── page.tsx
│   └── heap-sort/
│       └── page.tsx
components/
├── array-visualizer/             # NEW: shared array cell renderer
│   ├── array-canvas.tsx          # Renders array as motion cells
│   ├── array-cell.tsx            # Single cell with highlight states
│   └── types.ts                  # Cell state types (comparing|swapping|sorted|default)
├── algorithm-controls/           # NEW: shared playback controls for array algorithms
│   ├── algorithm-controls.tsx    # Start/Pause/Resume/Reset/Step/Step-back/Speed
│   └── types.ts
└── graph-engine/                 # existing — unchanged
```

**Why this structure:** Keeps array-specific rendering separate from graph-specific rendering (graph-engine is SVG/node-edge based). Array algorithms need a 1D cell renderer, not an SVG canvas. A shared `array-visualizer` component prevents duplication across 8 new pages. A shared `algorithm-controls` component gives consistent playback across all searching/sorting pages.

---

## 5. Searching Implementation Plan

### 5.1 Linear Search

**Core algorithm logic:** Iterate array left to right. Compare each element with target. On match, stop and return index. If loop completes without match, return -1.

**Input format:** Array of numbers/strings + target value input.

**Visualization approach:**
- Array cells rendered as a row (like Arrays visualizer).
- `currentIndex` highlight (the element being compared).
- `foundIndex` highlight (green) when match found.
- `searched` cells (dimmed/gray) for already-checked elements.

**Execution steps:**
1. Set `currentIndex = 0`, `searched = []`.
2. Compare `array[currentIndex]` with target.
3. If match → set `foundIndex`, stop.
4. If no match → add `currentIndex` to `searched`, increment `currentIndex`, repeat.
5. If `currentIndex >= array.length` → not found.

**Animation states:** `default` | `comparing` (current cell) | `found` (green) | `searched` (dimmed).

**Pseudocode:**
```
Input: arr, n, target
for i = 0 to n - 1:
    if arr[i] == target:
        return i
return -1
```

**Complexity:** Best O(1) (target at index 0), Worst O(n) (target at end or missing), Average O(n). Space O(1).

**Edge cases:** Empty array, target at first index, target at last index, target not present, duplicate values (return first match).

**User controls:** Input for array values, input for target value, Start/Pause/Resume/Reset/Step Back/Step Forward, speed slider.

**Required components:** `array-visualizer` (shared), `algorithm-controls` (shared), `ExplanationPanel`, `StatisticsCards`.

### 5.2 Binary Search

**Core algorithm logic:** Requires a **sorted** array. Repeatedly divide search interval in half. Compare middle element with target. If equal, return mid. If target < mid, search left half. If target > mid, search right half. Repeat until interval is empty.

**Input format:** Sorted array of numbers + target value input. **Must validate sortedness** — if array is not sorted, show validation error (binary search precondition).

**Visualization approach:**
- Array cells row.
- `low`, `high`, `mid` cell highlights (different colors).
- `searched` range highlighted.
- On not found, show where insertion point would be.

**Execution steps:**
1. Validate array is sorted. If not, stop with error explanation.
2. Set `low = 0`, `high = n - 1`.
3. While `low <= high`:
   - `mid = floor((low + high) / 2)`
   - Compare `array[mid]` with target.
   - If equal → found, return mid.
   - If target < mid → `high = mid - 1`.
   - If target > mid → `low = mid + 1`.
4. Not found → return -1.

**Animation states:** `default` | `active-range` (low..high) | `mid` (being compared) | `found` | `discarded-left` / `discarded-right`.

**Pseudocode:**
```
Input: sorted arr, n, target
low = 0, high = n - 1
while low <= high:
    mid = (low + high) / 2
    if arr[mid] == target:
        return mid
    if target < arr[mid]:
        high = mid - 1
    else:
        low = mid + 1
return -1
```

**Complexity:** Best O(1), Worst O(log n), Average O(log n). Space O(1) iterative.

**Edge cases:** Empty array, unsorted input (validation error), target at first/last, target not present, single-element array, duplicate values.

**User controls:** Same as Linear Search + sortedness validation message.

**Required components:** Same as Linear Search.

**Why Binary Search needs sorted validation:** Binary search is only correct on sorted input. Running it on unsorted data produces wrong results silently, which is misleading for a learning tool. The validation step is essential.

---

## 6. Sorting Implementation Plan

### 6.1 Bubble Sort

**Logic:** Repeatedly step through list, compare adjacent elements, swap if out of order. Largest element "bubbles" to end each pass.

**Array representation:** 1D array, compared pair highlighted, swap animated.

**Execution steps:** For each pass `i` from 0 to n-1: for each `j` from 0 to n-i-1: compare `array[j]` and `array[j+1]`, swap if `array[j] > array[j+1]`. Mark last `n-i` elements as sorted.

**Animation:** Comparing pair (highlight), swap (cells exchange positions with `layout` animation), sorted suffix (green).

**Pseudocode:**
```
for i = 0 to n-1:
    for j = 0 to n-i-2:
        if arr[j] > arr[j+1]:
            swap(arr[j], arr[j+1])
```

**Complexity:** Best O(n) (already sorted, with early-exit flag), Average O(n²), Worst O(n²). Space O(1).

### 6.2 Selection Sort

**Logic:** Find minimum element in unsorted portion, swap it with first unsorted element.

**Execution steps:** For `i` from 0 to n-1: find `minIdx` in `array[i..n-1]`, swap `array[i]` with `array[minIdx]`. Mark `array[0..i]` as sorted.

**Animation:** Scanning for min (highlight candidates), swap (place min at position i), sorted prefix (green).

**Pseudocode:**
```
for i = 0 to n-1:
    minIdx = i
    for j = i+1 to n-1:
        if arr[j] < arr[minIdx]:
            minIdx = j
    swap(arr[i], arr[minIdx])
```

**Complexity:** Best O(n²), Average O(n²), Worst O(n²). Space O(1).

### 6.3 Insertion Sort

**Logic:** Build sorted portion one element at a time. Insert each element into correct position by shifting larger elements right.

**Execution steps:** For `i` from 1 to n-1: `key = array[i]`, shift elements > key right, place key at correct position. Mark `array[0..i]` as sorted.

**Animation:** Key element highlighted, shifting elements (move right), insertion point (place key), sorted prefix (green).

**Pseudocode:**
```
for i = 1 to n-1:
    key = arr[i]
    j = i - 1
    while j >= 0 and arr[j] > key:
        arr[j+1] = arr[j]
        j--
    arr[j+1] = key
```

**Complexity:** Best O(n) (already sorted), Average O(n²), Worst O(n²). Space O(1).

### 6.4 Merge Sort

**Logic:** Divide-and-conquer. Split array in half, recursively sort each half, merge two sorted halves.

**Execution steps:** Recursively divide until single elements. Merge step: compare front elements of two halves, place smaller into result. Use auxiliary array during merge.

**Animation:** Division (highlight subarrays), merge comparison (compare two fronts), write-back (place merged result), sorted ranges (green).

**Pseudocode:**
```
mergeSort(arr, left, right):
    if left < right:
        mid = (left + right) / 2
        mergeSort(arr, left, mid)
        mergeSort(arr, mid+1, right)
        merge(arr, left, mid, right)
```

**Complexity:** Best O(n log n), Average O(n log n), Worst O(n log n). Space O(n) auxiliary.

**Note:** Divide-and-conquer execution is recursive — step generation needs to capture merge events in order. Use a snapshot/timeline approach (like Bellman-Ford's `TimelineSnapshot`).

### 6.5 Quick Sort

**Logic:** Pick pivot, partition array into elements < pivot and >= pivot, recursively sort partitions.

**Execution steps:** Choose pivot (last element), partition (swap elements around pivot), place pivot at final position, recursively sort left and right partitions.

**Animation:** Pivot highlighted, partitioning swaps, pivot placement (green), sorted partitions.

**Pseudocode:**
```
quickSort(arr, low, high):
    if low < high:
        pi = partition(arr, low, high)
        quickSort(arr, low, pi-1)
        quickSort(arr, pi+1, high)

partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j = low to high-1:
        if arr[j] <= pivot:
            i++
            swap(arr[i], arr[j])
    swap(arr[i+1], arr[high])
    return i + 1
```

**Complexity:** Best O(n log n), Average O(n log n), Worst O(n²) (already sorted with poor pivot). Space O(log n) recursion stack.

### 6.6 Heap Sort

**Logic:** Build max-heap, repeatedly extract max (swap root with last element, heapify reduced heap).

**Execution steps:** Build max-heap from array. For `i` from n-1 down to 1: swap `array[0]` (max) with `array[i]`, heapify `array[0..i-1]`. Mark suffix as sorted.

**Animation:** Heap structure (array cells with parent/child relationships implied), heapify swaps, root extraction, sorted suffix (green).

**Pseudocode:**
```
heapSort(arr, n):
    buildMaxHeap(arr, n)
    for i = n-1 down to 1:
        swap(arr[0], arr[i])
        heapify(arr, i, 0)

heapify(arr, n, i):
    largest = i
    left = 2*i + 1, right = 2*i + 2
    if left < n and arr[left] > arr[largest]: largest = left
    if right < n and arr[right] > arr[largest]: largest = right
    if largest != i:
        swap(arr[i], arr[largest])
        heapify(arr, n, largest)
```

**Complexity:** Best O(n log n), Average O(n log n), Worst O(n log n). Space O(1).

### Sorting algorithm comparison table

| Algorithm | Best | Average | Worst | Space | Pattern |
|-----------|------|---------|-------|-------|---------|
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | Comparison, adjacent swaps |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | Comparison, min-selection |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | Comparison, insertion/shift |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Divide-and-conquer |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) | Divide-and-conquer, partition |
| Heap Sort | O(n log n) | O(n log n) | O(n log n) | O(1) | Heap-based, extraction |

---

## 7. Reusable Component Architecture

### Recommended architecture (simple, student-maintainable)

```
components/array-visualizer/
├── array-canvas.tsx       # <ArrayCanvas> — renders array as row of cells
├── array-cell.tsx         # <ArrayCell> — single cell with state-based styling
└── types.ts               # CellState type, array item type

components/algorithm-controls/
├── algorithm-controls.tsx # <AlgorithmControls> — playback bar
└── types.ts               # control props type
```

### Shared state model

Each searching/sorting page owns:
- `array` — the data
- `steps` — array of `AlgorithmSnapshot` (array copy + active indices + explanation + timestamp)
- `currentStepIndex` — which snapshot is displayed
- `algorithmState` — idle/running/paused/completed
- `speed` — slow/medium/fast

### Execution pattern (step-based, like graph algorithms)

```ts
const handleRun = async () => {
  setAlgorithmState("running");
  const snapshots = generateSnapshots(array, target); // pure function, no React state
  setSteps(snapshots);
  for (let i = 0; i < snapshots.length; i++) {
    setCurrentStepIndex(i);
    await speedSleep(snapshots[i].delay);
  }
  setAlgorithmState("completed");
};
```

**Why step-based:** Matches the existing graph algorithm pattern (Bellman-Ford, Dijkstra, etc. all use timeline snapshots + `sleep()`). Consistent with `GraphControls`.

### Components to create

| Component | Responsibility |
|-----------|---------------|
| `ArrayCanvas` | Renders array cells row, accepts `cells` + `cellStates` + `onCellClick` |
| `ArrayCell` | Single cell: value, index label, state-based color (default/comparing/swapping/sorted/found) |
| `AlgorithmControls` | Start/Pause/Resume/Reset/Step Back/Step Forward/speed slider — modeled on `GraphControls` |
| `useStepPlayer` (hook, optional) | Manages `currentStepIndex`, `algorithmState`, `speedSleep` — shared logic |

**Do NOT create unnecessary abstractions:** Do not build a generic "algorithm framework" that wraps every possible algorithm. Keep it simple: shared cell renderer + shared controls + per-page algorithm logic.

### What to reuse from graph-engine

- `GraphCard` — card container for sections
- `ExplanationPanel` / `AlgorithmPanel` — titled cards
- `StatisticsCards` — complexity metrics
- `GraphLegend` — cell state legend
- `cn()` — class merging
- `framer-motion`, `lucide-react` — already installed

**Do not reuse `GraphCanvas`/`GraphNodes`/`GraphEdges`** — those are SVG node-edge based and inappropriate for 1D array visualization.

---

## 8. Testing Strategy

No test infrastructure currently exists. Recommended approach:

1. **Manual verification (Phase 2 minimum):** Open each page in browser, verify:
   - Array renders correctly with default values
   - Algorithm runs to completion with correct final state
   - Pause/Resume/Step controls work
   - Reset restores default array
   - Invalid input shows validation message (Binary Search unsorted, empty array)
   - Complexity info displays correctly

2. **Future automated tests (documented, not built in Phase 2):** Add Vitest/React Testing Library for:
   - Pure algorithm functions (snapshot generation)
   - Component rendering with default props
   - Control button click handlers

3. **Edge case testing per algorithm:** Empty input, single element, duplicates, already-sorted, reverse-sorted, target not found.

---

## 9. Documentation Strategy

| Document | Location | Content |
|----------|----------|---------|
| Phase 2 plan | `docs/development/phase-2-plan.md` | This file |
| Implementation checklists | In this file (section 10) | Per-algorithm checkbox lists |
| Algorithm docs | `docs/learning/` (future) | Per-algorithm explanation pages, written for CSE students |
| Code comments | In source files | JSDoc on complex functions |

**Why:** The Phase 1 documentation set (overview, architecture, TS/code quality, changelog) established the pattern. Phase 2 documentation should follow the same simple, student-friendly style.

---

## 10. Ordered Implementation Milestones

### Milestone 1: Shared infrastructure
- [ ] Create `components/array-visualizer/array-canvas.tsx`
- [ ] Create `components/array-visualizer/array-cell.tsx`
- [ ] Create `components/array-visualizer/types.ts`
- [ ] Create `components/algorithm-controls/algorithm-controls.tsx`
- [ ] Create `components/algorithm-controls/types.ts`

### Milestone 2: Searching module
- [ ] `app/searching-sorting/page.tsx` — overview with Linear Search + Binary Search tiles
- [ ] `app/searching-sorting/linear-search/page.tsx` — full visualizer
- [ ] `app/searching-sorting/binary-search/page.tsx` — full visualizer with sorted validation
- [ ] Add Searching & Sorting entries to homepage `modules` array (status: Ready)

### Milestone 3: Sorting module — simple sorts
- [ ] `app/sorting/page.tsx` — overview with 6 tiles
- [ ] `app/sorting/bubble-sort/page.tsx`
- [ ] `app/sorting/selection-sort/page.tsx`
- [ ] `app/sorting/insertion-sort/page.tsx`

### Milestone 4: Sorting module — advanced sorts
- [ ] `app/sorting/merge-sort/page.tsx`
- [ ] `app/sorting/quick-sort/page.tsx`
- [ ] `app/sorting/heap-sort/page.tsx`

### Milestone 5: Verification
- [ ] `npx tsc --noEmit` — 0 errors
- [ ] `npm run lint` — 0 errors
- [ ] `npm run build` — passes
- [ ] Manual testing of all 8 new visualizers

### Implementation order rationale

**Searching before sorting:** Linear Search is the simplest algorithm (single loop, one comparison per step) — ideal for validating the shared infrastructure. Binary Search adds the sortedness validation concept. Both use the same `ArrayCanvas` + `AlgorithmControls`, proving reusability before scaling to 6 sorting algorithms.

**Simple sorts before advanced sorts:** Bubble/Selection/Insertion are iterative (easy step generation). Merge/Quick/Heap are recursive/divide-and-conquer (need snapshot/timeline approach). Build complexity gradually.

**Infrastructure first:** Build and test `ArrayCanvas` + `AlgorithmControls` on Linear Search, then reuse unchanged for all remaining algorithms. This prevents rebuilding rendering logic 8 times.

---

## 11. Implementation Checklists

### Linear Search checklist
- [ ] Array input (default values, editable)
- [ ] Target value input
- [ ] Start/Pause/Resume/Reset/Step Back/Step Forward controls
- [ ] Speed slider
- [ ] `currentIndex` highlight (comparing)
- [ ] `foundIndex` highlight (green)
- [ ] `searched` cells dimmed
- [ ] Pseudocode panel with linear search pseudocode
- [ ] Explanation: operation, concept, steps, final array, complexity, exam note
- [ ] Statistics: comparisons made, result (found/not found)
- [ ] Empty array handling
- [ ] Target not found handling
- [ ] Duplicate values (first match)

### Binary Search checklist
- [ ] Array input (must be sorted — show validation if not)
- [ ] Target value input
- [ ] Sortedness validation before run
- [ ] Start/Pause/Resume/Reset/Step Back/Step Forward controls
- [ ] Speed slider
- [ ] `low`, `high`, `mid` highlights
- [ ] Active range highlight
- [ ] Discarded left/right highlights
- [ ] `foundIndex` highlight
- [ ] Pseudocode panel with binary search pseudocode
- [ ] Explanation: operation, concept, steps, final array, complexity, exam note
- [ ] Statistics: comparisons, iterations, result
- [ ] Empty array, single element, target not present
- [ ] Unsorted input → validation error (do not run)

### Bubble Sort checklist
- [ ] Array input (default values, editable, optional random generate)
- [ ] Start/Pause/Resume/Reset/Step Back/Step Forward controls
- [ ] Speed slider
- [ ] Comparing pair highlight
- [ ] Swap animation (layout position exchange)
- [ ] Sorted suffix (green)
- [ ] Early-exit optimization (no swaps in pass → done)
- [ ] Pseudocode panel
- [ ] Explanation + complexity (best/average/worst)
- [ ] Statistics: comparisons, swaps, passes
- [ ] Empty / single-element array

### Selection Sort checklist
- [ ] Same controls as Bubble Sort
- [ ] Scanning-for-min highlight
- [ ] Min element placement (swap)
- [ ] Sorted prefix (green)
- [ ] Pseudocode panel
- [ ] Explanation + complexity
- [ ] Statistics: comparisons, swaps

### Insertion Sort checklist
- [ ] Same controls
- [ ] Key element highlight
- [ ] Shift-animation (elements moving right)
- [ ] Insertion point highlight
- [ ] Sorted prefix (green)
- [ ] Pseudocode panel
- [ ] Explanation + complexity
- [ ] Statistics: comparisons, shifts

### Merge Sort checklist
- [ ] Same controls
- [ ] Subarray division highlight
- [ ] Merge comparison (two fronts)
- [ ] Write-back animation
- [ ] Sorted ranges (green)
- [ ] Pseudocode panel
- [ ] Explanation + complexity
- [ ] Statistics: comparisons, merges

### Quick Sort checklist
- [ ] Same controls
- [ ] Pivot highlight
- [ ] Partition swaps
- [ ] Pivot placement (green)
- [ ] Recursive partition highlights
- [ ] Pseudocode panel
- [ ] Explanation + complexity (best/average/worst)
- [ ] Statistics: comparisons, swaps, partitions

### Heap Sort checklist
- [ ] Same controls
- [ ] Heapify path highlight (parent-child)
- [ ] Root extraction (swap with end)
- [ ] Sorted suffix (green)
- [ ] Pseudocode panel
- [ ] Explanation + complexity
- [ ] Statistics: comparisons, swaps, heapifies

---

## 12. Potential Architectural Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Recursive algorithms (Merge/Quick/Heap) step generation** | Recursive execution doesn't naturally yield between steps; need to collect snapshots upfront or use an explicit stack | Generate the full snapshot timeline before animation (like Bellman-Ford's `captureTimelineSnapshot`), then play it back step by step |
| **Shared `ArrayCanvas` not flexible enough** | Different algorithms need different highlight semantics (comparing vs swapping vs sorted vs found) | Use a `cellStates: Record<index, CellState>` map with a small fixed set of states; keep it simple |
| **Animation blocking React renders** | `await sleep()` in render would break; must be in event handler only | Keep all algorithm execution in `async` event handlers, never in render body (follows existing graph pattern) |
| **Layout animations on cell reorder** | Swap operations need cells to visually exchange positions; `layout` prop in framer-motion handles this | Use `layout` prop on `motion.div` cells (already used in Arrays page) |
| **Inconsistent playback UX across 8 pages** | Each page implementing controls independently leads to drift | Single shared `AlgorithmControls` component used by all 8 pages |
| **Binary Search on unsorted data** | Silent wrong results would mislead learners | Mandatory sortedness validation before execution starts |

---

## 13. What Already Exists vs. What Needs to Be Created

### Already exists (verified in source)
- Arrays visualizer pattern (state, pseudocode, explanation, inline motion rendering)
- Graph `GraphControls` playback bar (start/pause/resume/step/speed/reset)
- Graph-engine panel shells (`GraphCard`, `ExplanationPanel`, `AlgorithmPanel`, `StatisticsCards`, `GraphLegend`)
- Design system colors, typography, card styles (`globals.css`)
- `cn()` helper, `framer-motion`, `lucide-react`
- Homepage `VisualizerCard` module tiles
- Placeholder routes for `/searching-sorting` and `/sorting`

### Can be reused (no modification)
- `GraphCard`, `ExplanationPanel`, `AlgorithmPanel`, `StatisticsCards`, `GraphLegend`
- `cn()` from `lib/utils.ts`
- `framer-motion` animation primitives
- `lucide-react` icons
- `VisualizerCard` homepage tile

### Needs to be created (new files)
- `components/array-visualizer/` (3 files) — shared array renderer
- `components/algorithm-controls/` (2 files) — shared playback bar
- `app/searching-sorting/page.tsx` — overview
- `app/searching-sorting/linear-search/page.tsx`
- `app/searching-sorting/binary-search/page.tsx`
- `app/sorting/page.tsx` — overview
- `app/sorting/bubble-sort/page.tsx`
- `app/sorting/selection-sort/page.tsx`
- `app/sorting/insertion-sort/page.tsx`
- `app/sorting/merge-sort/page.tsx`
- `app/sorting/quick-sort/page.tsx`
- `app/sorting/heap-sort/page.tsx`

### Needs modification (existing files)
- `app/page.tsx` — add Searching & Sorting module entries (status: Ready)

**No existing application code should be refactored** per task constraints. The Arrays visualizer is not touched; its pattern is only used as a reference.