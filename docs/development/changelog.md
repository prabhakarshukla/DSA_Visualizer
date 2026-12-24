# Changelog — DSA Visualizer Lite

## Phase 1: Stabilization

### Changes Made

#### TypeScript Error Fixes

Fixed 18+ TS2322 color type mismatch errors across 6 graph algorithm files. The `GRAPH_COLORS` object is declared with `as const`, which makes each color property a literal type (e.g., `"#F7F1DD"`). Variables declared as `let fillColor = GRAPH_COLORS.node.default.fill` inherited that literal type, causing errors when reassigned to a different color.

**Fix:** Added explicit `: string` type annotations to `fillColor` and `strokeColor` declarations.

Files fixed:
- `app/graphs/cycle-detection/page.tsx`
- `app/graphs/dijkstra/page.tsx`
- `app/graphs/kruskal/page.tsx`
- `app/graphs/prims/page.tsx`
- `app/graphs/topological-sort/page.tsx`
- `app/graphs/traversal/page.tsx`

#### Bellman-Ford ESLint Error Fixes

Fixed 2 errors in `app/graphs/bellman-ford/page.tsx`:

1. **`Date.now()` called during render (react-hooks/purity)** — Replaced `Date.now()` with `0` in two `useState` initializers (lines 195 and 283). Timestamps are metadata only and get replaced when real algorithm steps run.

2. **`applyTimelineSnapshot` accessed before declaration (react-hooks/immutability)** — Moved the `applyTimelineSnapshot` function declaration to before the `useEffect` that calls it, ensuring it's defined before first use.

#### Random Graph Generation Fixes

Replaced all `Math.random()` calls (impure during render) with a new pure `pseudoRandom(seed)` utility in `lib/utils.ts`. Added a `generateSeedRef` (`useRef(0)`) counter to each graph page for per-generation seed variation.

Files fixed:
- `app/graphs/dijkstra/page.tsx` — 3 calls in `handleGenerateGraph`
- `app/graphs/floyd-warshall/page.tsx` — 2 calls in `generateGraph`
- `app/graphs/kruskal/page.tsx` — 8 calls in `handleGenerateGraph` and `handleGenerateDenseGraph`, plus 2 in standalone `generateNodePosition`
- `app/graphs/prims/page.tsx` — 7 calls in `handleGenerateGraph`
- `app/graphs/cycle-detection/page.tsx` — 4 calls in `generateDenseGraph` and `handleGenerateRandomGraph`
- `app/graphs/topological-sort/page.tsx` — 1 call in `handleGenerateRandomDag`

#### Trees Binary Ref Fix

Fixed `react-hooks/refs` error in `app/trees/binary/page.tsx` — `explanationRef.current = explanation` was called during render. Moved into a `useEffect(() => { explanationRef.current = explanation; }, [explanation])`. Added `useEffect` to imports.

#### Unescaped Entity Fixes

Fixed `react/no-unescaped-entities` errors by escaping apostrophes in JSX text:

- `app/graphs/prims/page.tsx` — `Prim's` → `Prim&apos;s` (2 occurrences)
- `app/graphs/topological-sort/page.tsx` — `Kahn's` → `Kahn&apos;s` (7 occurrences)
- `app/graphs/kruskal/page.tsx` — `Kruskal's`, `don't`, `Prim's` → escaped (3 occurrences)

#### Kruskal Prefer-Const Fix

Changed `let mstEdges` and `let rejectedEdges` to `const` in `app/graphs/kruskal/page.tsx` since they are never reassigned.

#### Broken Navigation Fix

Fixed `app/graphs/page.tsx` — the "Minimum Spanning Tree" card linked to `/graphs/mst`, which does not exist. Changed `href` to `/graphs/prims` (Prim's is an MST algorithm that is implemented) and updated status from `"Planned"` to `"Ready"`.

#### Status Badge Corrections

Updated inaccurate `"Planned"` badges to `"Ready"` where real implementations exist:

**`app/page.tsx` (homepage):**
- Trees: `"Planned"` → `"Ready"`
- Graphs: `"Planned"` → `"Ready"`

**`app/graphs/page.tsx` (graphs overview):**
- Topological Sorting: `"Planned"` → `"Ready"`
- Cycle Detection: `"Planned"` → `"Ready"`
- Minimum Spanning Tree: `"Planned"` → `"Ready"`
- Kruskal's Algorithm: `"Planned"` → `"Ready"`
- Bellman-Ford Algorithm: `"Planned"` → `"Ready"`
- Floyd-Warshall Algorithm: `"Planned"` → `"Ready"`

Searching & Sorting remains `"Planned"` on the homepage because it is genuinely a placeholder (no implementation).

#### Build Configuration

Removed `typescript.ignoreBuildErrors: true` from `next.config.ts`. All TypeScript errors were fixed first, confirmed with `npx tsc --noEmit` (0 errors), then the setting was removed. The production build now validates types and passes successfully.

#### New Utility

Added `pseudoRandom(seed)` to `lib/utils.ts` — a deterministic pseudo-random number generator for use during React render, replacing impure `Math.random()` calls.

#### Documentation Created

- `docs/learning/01-project-overview.md` — What the project is, problem it solves, modules, user interaction flow, tech stack
- `docs/learning/02-project-architecture.md` — Next.js App Router structure, component interaction, graph-engine structure, state-to-visualization flow, data flow diagram
- `docs/learning/03-typescript-and-code-quality.md` — TypeScript errors found, why they happened, how they were fixed, ESLint rules, why `Date.now()`/`Math.random()` are problematic, why `ignoreBuildErrors` should not be used
- `docs/development/changelog.md` — This file

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (73 warnings remain) |
| `npm run build` | Passes — all 33 static pages generated |

### Files Modified

- `app/graphs/cycle-detection/page.tsx` — TS color types, `Math.random` → `pseudoRandom`
- `app/graphs/dijkstra/page.tsx` — TS color types, `Math.random` → `pseudoRandom`, imports
- `app/graphs/kruskal/page.tsx` — TS color types, prefer-const, unescaped entities, `Math.random` → `pseudoRandom`, imports
- `app/graphs/prims/page.tsx` — TS color types, unescaped entities, `Math.random` → `pseudoRandom`, imports
- `app/graphs/topological-sort/page.tsx` — TS color types, unescaped entities, `Math.random` → `pseudoRandom`, imports
- `app/graphs/traversal/page.tsx` — TS color types
- `app/graphs/bellman-ford/page.tsx` — `Date.now` → `0`, `applyTimelineSnapshot` ordering, `Math.random` → `pseudoRandom`, imports
- `app/graphs/page.tsx` — Fixed `/graphs/mst` broken link, status badges
- `app/page.tsx` — Status badges for Trees and Graphs
- `app/trees/binary/page.tsx` — Ref during render → `useEffect`, imports
- `lib/utils.ts` — Added `pseudoRandom` utility
- `next.config.ts` — Removed `ignoreBuildErrors: true`

### Files Created

- `docs/learning/01-project-overview.md`
- `docs/learning/02-project-architecture.md`
- `docs/learning/03-typescript-and-code-quality.md`
- `docs/development/changelog.md`

### Remaining Issues (Documented, Not Fixed)

The following were identified but intentionally left for a future phase:

1. **73 lint warnings** — unused imports and variables across multiple files (non-critical)
2. **Duplicate graph rendering** — traversal page uses inline SVG instead of graph-engine; `generateNodePosition` defined in multiple places
3. **Empty/dead files** — `lib/data.ts`, `components/educational-panel/algorithm-content.ts` (0 bytes), `components/educational-panel/EducationalPanel.tsx` (1-line placeholder)
4. **Unimplemented modules** — Sorting (`"coming soon"` text), Binary Search (marked `"Planned"` but no implementation)
5. **Traversal page missing controls** — no Pause/Resume/Step Back/Step Forward (unlike other graph algorithms)
6. **No test suite** — no test files exist

---

## Phase 2: Searching & Sorting (Milestone 1)

### Changes Made

#### New Reusable Components

- **`components/array-visualizer/types.ts`** — `CellState` union type, `ArrayCellProps`, `AlgorithmSnapshot`, `SpeedLevel`, and `CELL_STATE_COLORS` record mapping each state to project design colors (`#F7F1DD`, `#D8CCA3`, `#AAB76A`, `#556B2F`, `#4B5320`, `#FED66A`).
- **`components/array-visualizer/array-cell.tsx`** — `<ArrayCell>` single cell renderer using `motion.div` with `layout` prop, state-based `animate` on background/border/text color, enter/exit animations, value + index label.
- **`components/array-visualizer/array-canvas.tsx`** — `<ArrayCanvas>` row renderer wrapping `ArrayCell` in `AnimatePresence`, handles empty-array state, accepts `cells`, `cellStates`, `className`, `emptyState`.
- **`components/algorithm-controls/types.ts`** — `SpeedLevel` and `AlgorithmControlsProps` types.
- **`components/algorithm-controls/algorithm-controls.tsx`** — `<AlgorithmControls>` playback bar modeled on `graph-engine/graph-controls.tsx`: Start, Pause, Resume, Reset, Step Back, Step Forward, speed slider (slow/medium/fast). Strongly typed props, disabled states, `aria-label` attributes, `motion.button` with `whileTap`. No graph-specific coupling.

#### Linear Search Visualizer

- **`app/searching-sorting/linear-search/page.tsx`** — full step-by-step Linear Search visualizer:
  - Precomputed timeline of `LinearSearchStep` snapshots generated by `generateSteps(array, target)` (pure function, no React state mutation during generation).
  - Each step contains: array copy, cell states (`default`/`comparing`/`found`), current index, found index, explanation, active pseudocode line, result (`running`/`found`/`not-found`), timestamp.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array.
  - Input: editable comma-separated array values, target value input with validation (rejects non-numeric/empty).
  - Edge cases handled: empty array, single element, duplicates (first match), target at first/last index, target not present.
  - Does not mutate the original input array during execution.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparison count, result badge.
  - Complexity panel: best O(1), average/worst O(n), space O(1).

#### Searching & Sorting Overview

- **`app/searching-sorting/page.tsx`** — replaced `PlaceholderPage` with a real overview page showing Linear Search (status: `"Ready"`) and Binary Search (status: `"Planned"`, coming soon) tiles using `VisualizerCard`.
- **`app/page.tsx`** — Searching & Sorting module badge changed from `"Planned"` to `"Ready"` because Linear Search is now implemented.

#### Documentation Created

- `docs/algorithms/linear-search.md` — what Linear Search is, real-world analogy, algorithm steps, pseudocode, dry-run examples, complexity table, edge cases, implementation details, source file reference.
- `docs/learning/04-array-visualization-system.md` — why `ArrayCanvas` was created, component structure, props/types, cell state representation, Framer Motion usage, reuse guide for future algorithms.
- `docs/learning/05-algorithm-playback-system.md` — precomputed visualization steps, timeline state, play/pause/resume, step forward/backward, reset, speed control, state-to-UI synchronization.

#### Build Configuration

- No changes (Phase 1 already removed `ignoreBuildErrors: true`).

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated |

### Files Modified

- `app/searching-sorting/page.tsx` — replaced placeholder with overview (Linear Search Ready, Binary Search Planned)
- `app/page.tsx` — Searching & Sorting badge `"Planned"` → `"Ready"`

### Files Created

- `components/array-visualizer/types.ts`
- `components/array-visualizer/array-cell.tsx`
- `components/array-visualizer/array-canvas.tsx`
- `components/algorithm-controls/types.ts`
- `components/algorithm-controls/algorithm-controls.tsx`
- `app/searching-sorting/linear-search/page.tsx`
- `docs/algorithms/linear-search.md`
- `docs/learning/04-array-visualization-system.md`
- `docs/learning/05-algorithm-playback-system.md`

### Remaining Issues (Documented, Not Fixed)

- Sorting module (`/sorting`) still shows `"coming soon"` — planned for Milestones 3-4.
- 73 lint warnings from Phase 1 (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 2: Searching & Sorting (Milestone 2)

### Changes Made

#### Shared Component Changes

- **`components/array-visualizer/types.ts`** — Added `"eliminated"` to the `CellState` union type and `CELL_STATE_COLORS` record (bg `#E9DFBA`, border `#D8CCA3`, text `#7A8650`) for marking cells outside the current binary search range. `swapping` state preserved. No impact on Linear Search (does not use `"eliminated"`).

#### Binary Search Visualizer

- **`app/searching-sorting/binary-search/page.tsx`** — full step-by-step Binary Search visualizer:
  - Precomputed timeline of `BinarySearchStep` snapshots generated by `generateSteps(array, target)` (pure function).
  - Each step contains: array copy, cell states (`default`/`comparing`/`active`/`found`/`eliminated`), low/high/mid indices, found index, explanation, active pseudocode line, result (`running`/`found`/`not-found`), timestamp.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Sorted Array.
  - Input: editable comma-separated array values, target value input with validation.
  - Sortedness validation: rejects unsorted input with clear error message, preserves user input (never silently sorts).
  - Edge cases handled: empty array, single element, duplicates (any match), target at first/last/middle, target not present, negative values, unsorted input.
  - Does not mutate the original input array during execution.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparison count, result badge.
  - Complexity panel: best O(1), average/worst O(log n), space O(1).

#### Searching & Sorting Overview

- **`app/searching-sorting/page.tsx`** — Binary Search badge changed from `"Planned"` to `"Ready"`; description updated to remove `"Coming soon."`

#### Documentation Created

- `docs/algorithms/binary-search.md` — what Binary Search is, real-world analogy, working principle, sorted-array requirement, algorithm steps, pseudocode, detailed dry-run examples, complexity table, edge cases, comparison with Linear Search, implementation details, source file reference.

#### Documentation Created (from Milestone 1, referenced here for completeness)

- `docs/algorithms/linear-search.md`
- `docs/learning/04-array-visualization-system.md`
- `docs/learning/05-algorithm-playback-system.md`

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/searching-sorting/binary-search` |

### Files Modified

- `components/array-visualizer/types.ts` — added `"eliminated"` `CellState` + color
- `app/searching-sorting/page.tsx` — Binary Search badge `"Planned"` → `"Ready"`
- `docs/development/changelog.md` — this file

### Files Created

- `app/searching-sorting/binary-search/page.tsx`
- `docs/algorithms/binary-search.md`

### Remaining Issues (Documented, Not Fixed)

- Sorting module (`/sorting`): Bubble Sort and Selection Sort implemented; Insertion, Merge, Quick, Heap still `"Planned"` — planned for Milestones 3-4.
- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 2: Searching & Sorting (Milestone 4)

### Changes Made

#### Selection Sort Visualizer

- **`app/sorting/selection-sort/page.tsx`** — full step-by-step Selection Sort visualizer:
  - Precomputed timeline of `SelectionSortStep` snapshots generated by `generateSteps(array)` (pure function).
  - Each step contains: array copy, cell states (`default`/`comparing`/`active`/`sorted`/`swapping`), minIndex, comparisons, swaps, pass number, explanation, active pseudocode line, result (`running`/`completed`), timestamp.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array.
  - Input: editable comma-separated array values.
  - Edge cases handled: empty array, single element, duplicates, negative values, already sorted, reverse sorted, minimum already at current position, minimum at final position.
  - Does not mutate the original input array during execution.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, swaps, passes.
  - Complexity panel: best/average/worst O(n²), space O(1).
  - Self-swap convention: no swap performed when `minIndex === i`, swap counter not incremented.

#### Sorting Overview

- **`app/sorting/page.tsx`** — Selection Sort badge changed from `"Planned"` to `"Ready"`; Bubble Sort remains `"Ready"`; Insertion/Merge/Quick/Heap remain `"Planned"`.

#### Documentation Created

- `docs/algorithms/selection-sort.md` — what Selection Sort is, working principle, algorithm steps, pseudocode, detailed dry-run examples, complexity table, properties (stable/in-place/adaptive), edge cases, comparison with Bubble Sort, implementation details, source file reference.
- `docs/learning/06-sorting-visualization-system.md` — updated with Selection Sort visualization specifics: minimum candidate tracking, sorted prefix representation, comparison/swap snapshots, statistics reconstruction, differences from Bubble Sort.

#### Shared Component Changes

- None required — `CellState` already included `"active"`, `"swapping"`, `"sorted"`, `"comparing"`, `"default"`; `ArrayCanvas`/`ArrayCell`/`AlgorithmControls` reused without modification.

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/sorting/selection-sort` |

### Files Modified

- `app/sorting/selection-sort/page.tsx` — new file
- `app/sorting/page.tsx` — Selection Sort badge `"Planned"` → `"Ready"`
- `docs/development/changelog.md` — this file
- `docs/learning/06-sorting-visualization-system.md` — added Selection Sort visualization specifics

### Files Created

- `app/sorting/selection-sort/page.tsx`
- `docs/algorithms/selection-sort.md`

### Remaining Issues (Documented, Not Fixed)

- Sorting module: Insertion, Merge, Quick, Heap Sort still `"Planned"` — not implemented yet.
- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 2: Searching & Sorting (Milestone 5)

### Changes Made

#### Insertion Sort Visualizer

- **`app/sorting/insertion-sort/page.tsx`** — full step-by-step Insertion Sort visualizer:
  - Precomputed timeline of `InsertionSortStep` snapshots generated by `generateSteps(array)` (pure function).
  - Each step contains: array copy, cell states (`default`/`comparing`/`active`/`sorted`/`swapping`), key value/position, comparisons, shifts, pass number, explanation, active pseudocode line, result (`running`/`completed`), timestamp.
  - **`keyValue` and `keyPosition`** added to each step snapshot — the held key is tracked separately from the array so it remains visible during shifts even when position `i` has been overwritten by a shifted value.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array.
  - Input: editable comma-separated array values.
  - Edge cases handled: empty array, single element, duplicates, negative values, already sorted (best case O(n)), reverse sorted (worst case O(n²)), key inserted at beginning, key stays at original position, multiple consecutive shifts.
  - Does not mutate the original input array during execution.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, shifts, passes.
  - Complexity panel: best O(n), average/worst O(n²), space O(1).
  - Key position tracking: key highlighted as `active` at `arr[i]`, shifts highlighted as `swapping`, sorted prefix marked as `sorted`.
  - Self-shift convention: no shift when `j + 1 === i` (key already in place).
  - **Key visibility fix**: During shift steps, position `i` (original key position) is marked `default` (not `active`) since `arr[i]` has been overwritten by `arr[j]`. A separate key indicator above the array canvas shows the held key value and original index throughout all steps, including during shifts.

#### Sorting Overview

- **`app/sorting/page.tsx`** — Insertion Sort badge changed from `"Planned"` to `"Ready"`; Bubble Sort and Selection Sort remain `"Ready"`; Merge/Quick/Heap remain `"Planned"`.

#### Documentation Created

- `docs/algorithms/insertion-sort.md` — what Insertion Sort is, real-world analogy, working principle, algorithm steps, pseudocode, detailed dry-run examples, complexity table, properties (stable/in-place/adaptive), edge cases, comparison with Bubble/Selection Sort, implementation details, source file reference.
- `docs/learning/06-sorting-visualization-system.md` — updated with Insertion Sort visualization specifics: key representation, sorted prefix, right-shift snapshots, insertion snapshots, statistics reconstruction, differences from Bubble/Selection Sort.

#### Shared Component Changes

- None required — `CellState` already included `"active"`, `"swapping"`, `"sorted"`, `"comparing"`, `"default"`; `ArrayCanvas`/`ArrayCell`/`AlgorithmControls` reused without modification.

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/sorting/insertion-sort` |

### Files Modified

- `app/sorting/insertion-sort/page.tsx` — new file
- `app/sorting/page.tsx` — Insertion Sort badge `"Planned"` → `"Ready"`
- `docs/development/changelog.md` — this file
- `docs/learning/06-sorting-visualization-system.md` — added Insertion Sort visualization specifics

### Files Created

- `app/sorting/insertion-sort/page.tsx`
- `docs/algorithms/insertion-sort.md`

### Remaining Issues (Documented, Not Fixed)

- Sorting module: Merge, Quick, Heap Sort still `"Planned"` — not implemented yet.
- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 2: Searching & Sorting (Milestone 6)

### Changes Made

#### Merge Sort Visualizer

- **`app/sorting/merge-sort/page.tsx`** — full step-by-step Merge Sort visualizer:
  - Top-down recursive Merge Sort using `mergeSortRecursive(arr, left, right)` and `merge(arr, left, mid, right)` helpers.
  - Precomputed timeline of `MergeSortStep` snapshots generated by `generateSteps(array)` (pure function).
  - Each step contains: main array copy, auxiliary array copy (during merge), cell states for both arrays, comparisons, writes, merges, range start/end, midpoint, left/right comparison indices, write index, phase (`divide`/`base`/`compare`/`copy-to-aux`/`copy-back`/`merge-complete`/`completed`), explanation, active pseudocode line, result (`running`/`completed`), timestamp.
  - Two `ArrayCanvas` instances side by side: Main Array (always visible) and Auxiliary Array (visible during merge/copy-back operations only).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array.
  - Input: editable comma-separated array values.
  - Edge cases handled: empty array, single element, duplicates, negative values, odd-length arrays, even-length arrays, already sorted (O(n log n)), reverse sorted (O(n log n)), all-equal array.
  - Does not mutate the original input array during execution.
  - Stability preserved: uses `<=` comparison so equal elements from left half are selected first.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, writes (aux writes + copy-back writes), merges.
  - Complexity panel: best/avg/worst O(n log n), auxiliary space O(n), stable Yes, in-place No.
  - Self-shift convention: n/a (Merge Sort copies to aux, not shifts).

#### Sorting Overview

- **`app/sorting/page.tsx`** — Merge Sort badge changed from `"Planned"` to `"Ready"`; Bubble/Selection/Insertion Sort remain `"Ready"`; Quick/Heap remain `"Planned"`.

#### Documentation Created

- `docs/algorithms/merge-sort.md` — what Merge Sort is, divide-and-conquer approach, step-by-step dry run, pseudocode, merge subroutine details, stability explanation (`<=` preserves stability), complexity table, properties (stable/in-place/not adaptive), edge cases, comparison with other sorts, implementation details, source file reference.
- `docs/learning/06-sorting-visualization-system.md` — updated with Merge Sort visualization specifics: auxiliary array, cell state meanings, phase meanings, three-phase merge, recursive division, differences from other sorts.

#### Shared Component Changes

- None required — `CellState` already included `"default"`, `"comparing"`, `"active"`, `"sorted"`, `"swapping"`; `ArrayCanvas`/`ArrayCell`/`AlgorithmControls` reused without modification. Two `ArrayCanvas` instances render side by side (main + auxiliary).

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/sorting/merge-sort` |

### Files Modified

- `app/sorting/merge-sort/page.tsx` — new file
- `app/sorting/page.tsx` — Merge Sort badge `"Planned"` → `"Ready"`
- `docs/development/changelog.md` — this file
- `docs/learning/06-sorting-visualization-system.md` — added Merge Sort visualization specifics

### Files Created

- `app/sorting/merge-sort/page.tsx`
- `docs/algorithms/merge-sort.md`

### Remaining Issues (Documented, Not Fixed)

- Sorting module: Quick, Heap Sort still `"Planned"` — not implemented yet.
- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 2: Searching & Sorting (Milestone 7)

### Changes Made

#### Quick Sort Visualizer

- **`app/sorting/quick-sort/page.tsx`** — full step-by-step Quick Sort visualizer:
  - Top-down recursive Quick Sort using `quickSortRecursive(arr, low, high, depth)` helper with Lomuto partition scheme.
  - Precomputed timeline of `QuickSortStep` snapshots generated by `generateSteps(array)` (pure function).
  - Each step contains: array copy, cell states, comparisons, swaps, partitions, range low/high, pivot index/value, boundary pointer `i`, scan pointer `j`, recursion depth, phase (`divide`/`base`/`pivot-selected`/`compare`/`boundary-move`/`swap`/`pivot-place`/`pivot-finalized`/`recurse-left`/`recurse-right`/`completed`), explanation, active pseudocode line, result (`running`/`completed`), timestamp.
  - Single `ArrayCanvas` (Quick Sort is in-place, no auxiliary array needed).
  - Pivot indicator (value + index) and pointer indicators (boundary `i`, scan `j`) shown above canvas when active.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array.
  - Input: editable comma-separated array values.
  - Edge cases handled: empty array, single element, duplicates, negative values, odd-length arrays, even-length arrays, already sorted (worst case O(n²)), reverse sorted (worst case O(n²)), all-equal array.
  - Does not mutate the original input array during execution.
  - Lomuto partition scheme with last element as pivot.
  - Self-swap convention: no swap counted when `i === j` (scan) or `i + 1 === high` (pivot placement).
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, swaps, partitions.
  - Complexity panel: best/avg O(n log n), worst O(n²), auxiliary space O(log n), stable No, in-place Yes.

#### Sorting Overview

- **`app/sorting/page.tsx`** — Quick Sort badge changed from `"Planned"` to `"Ready"`; Bubble/Selection/Insertion/Merge Sort remain `"Ready"`; Heap Sort remains `"Planned"`.

#### Documentation Created

- `docs/algorithms/quick-sort.md` — what Quick Sort is, divide-and-conquer approach, Lomuto partition scheme, step-by-step dry run, pseudocode, complexity table, properties (stable/in-place/not adaptive), edge cases, comparison with other sorts, implementation details, source file reference, snapshot architecture, swap counting convention.
- `docs/learning/06-sorting-visualization-system.md` — updated with Quick Sort visualization specifics: pivot tracking, two pointers, partition phases, recursive ranges, in-place vs auxiliary array, worst case O(n²).

#### Shared Component Changes

- None required — `CellState` already included `"default"`, `"comparing"`, `"active"`, `"sorted"`, `"swapping"`; `ArrayCanvas`/`ArrayCell`/`AlgorithmControls` reused without modification. Single `ArrayCanvas` instance (in-place).

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/sorting/quick-sort` |

### Files Modified

- `app/sorting/quick-sort/page.tsx` — new file
- `app/sorting/page.tsx` — Quick Sort badge `"Planned"` → `"Ready"`
- `docs/development/changelog.md` — this file
- `docs/learning/06-sorting-visualization-system.md` — added Quick Sort visualization specifics

### Files Created

- `app/sorting/quick-sort/page.tsx`
- `docs/algorithms/quick-sort.md`

### Remaining Issues (Documented, Not Fixed)

- Sorting module: Heap Sort still `"Planned"` — not implemented yet.
- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 2: Searching & Sorting (Milestone 7 — Fix)

### Targeted Fix: Persistent Pivot Visualization

- **`app/sorting/quick-sort/page.tsx`** — fixed previously finalized pivot positions losing their `sorted` cell state when Quick Sort enters a new recursive sub-range:
  - Added `sortedPivots: number[]` field to `QuickSortStep` type to track all finalized pivot positions in every snapshot.
  - Added `cellStatesWithSorted()` helper that initializes every snapshot's cell states with all previously finalized pivots marked `sorted`.
  - Every `addStep` call now records `sortedPivots: [...sortedPivots]` so backward/forward playback reconstructs the exact key indicator state.
  - `divide` step initializes cell states with existing sorted pivots, then marks the current active range.
  - `pivot-finalized` step adds the new pivot position to `sortedPivots` and marks it `sorted`.
  - Base case adds the single element to `sortedPivots` and marks it `sorted`.
  - All intermediate steps (compare, boundary-move, swap, pivot-place, recurse-left, recurse-right) preserve sorted pivots via `cellStatesWithSorted`.
  - Temporary visualization states (`comparing`, `active`, `swapping`) never overwrite a finalized pivot's `sorted` state since sorted pivots are always outside the active partition range.

### Verification Results (Fix)

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/sorting/quick-sort` |

---

## Phase 2: Searching & Sorting (Milestone 8)

### Changes Made

#### Heap Sort Visualizer

- **`app/sorting/heap-sort/page.tsx`** — full step-by-step Heap Sort visualizer:
  - Genuine iterative Heap Sort using a Max Heap with `buildHeap` and `heapify` (sift-down) helpers.
  - Precomputed timeline of `HeapSortStep` snapshots generated by `generateSteps(array)` (pure function).
  - Each step contains: array copy, cell states, comparisons, swaps, heapifyCount, extractedCount, heapSize, parentIndex, leftChildIndex, rightChildIndex, largestIndex, stage (`build`/`extract`/`null`), phase (`build-heap`/`heapify-start`/`compare`/`swap`/`heapify-complete`/`extract`/`reduce-heap`/`completed`), explanation, active pseudocode line, result (`running`/`completed`), timestamp.
  - Single `ArrayCanvas` (Heap Sort is in-place, no auxiliary array needed) plus a local binary heap tree visualization showing node values, indices, and parent-child connections.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array.
  - Input: editable comma-separated array values.
  - Edge cases handled: empty array, single element, duplicates, negative values, odd-length arrays, even-length arrays, already sorted, reverse sorted, all-equal array.
  - Does not mutate the original input array during execution.
  - Max heap property: parent >= children, built bottom-up from `Math.floor(n/2)-1` down to 0.
  - Extract phase: swap root with last element, reduce heap size, heapify new root.
  - Self-swap convention: no swap counted when `largest === current` during heapify or when root and last element are the same index.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, swaps, heapify operations, extracted elements.
  - Complexity panel: build heap O(n), total O(n log n) best/avg/worst, auxiliary space O(1), stable No, in-place Yes.

#### Sorting Overview

- **`app/sorting/page.tsx`** — Heap Sort badge changed from `"Planned"` to `"Ready"`; all other algorithms remain unchanged.

#### Documentation Created

- `docs/algorithms/heap-sort.md` — what Heap Sort is, max heap concept, array-to-tree index mapping, build heap and extract phases, pseudocode, step-by-step dry run, complexity table, properties (stable/in-place/not adaptive), edge cases, comparison with other sorts, implementation details, source file reference, snapshot architecture, swap counting convention.
- `docs/learning/06-sorting-visualization-system.md` — updated with Heap Sort visualization specifics: heap structure, build/extract phases, heapify-down, two-stage algorithm, persistent sorted suffix, snapshot metadata.

#### Shared Component Changes

- None required — `CellState` already included `"default"`, `"comparing"`, `"active"`, `"sorted"`, `"swapping"`; `ArrayCanvas`/`ArrayCell`/`AlgorithmControls` reused without modification. Single `ArrayCanvas` instance (in-place) plus local tree visualization.

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/sorting/heap-sort` |

### Files Modified

- `app/sorting/heap-sort/page.tsx` — new file
- `app/sorting/page.tsx` — Heap Sort badge `"Planned"` → `"Ready"`
- `docs/development/changelog.md` — this file
- `docs/learning/06-sorting-visualization-system.md` — added Heap Sort visualization specifics

### Files Created

- `app/sorting/heap-sort/page.tsx`
- `docs/algorithms/heap-sort.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3: Searching & Sorting (Milestone 9)

### Changes Made

#### Bucket Sort Visualizer

- **`app/sorting/bucket-sort/page.tsx`** — full step-by-step Bucket Sort visualizer:
  - Genuine bucket sort with min-offset bucket index formula (handles negative numbers).
  - Precomputed timeline of `BucketSortStep` snapshots generated by `generateSteps(array)` (pure function).
  - Each step contains: array copy, cell states, comparisons, writes, passes, buckets used, distribution target/source, bucket sorting index, bucket index, phase (`distribute`/`sort-buckets`/`collect`/`completed`), explanation, active pseudocode line, result (`running`/`completed`), timestamp.
  - Single `ArrayCanvas` (Bucket Sort uses the main array; buckets are tracked in metadata).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array (generates values -25 to 50 to test negative handling).
  - Input: editable comma-separated array values.
  - Edge cases handled: empty array, single element, duplicates, negative values, odd/even lengths, all-equal array, already sorted, reverse sorted.
  - Does not mutate the original input array during execution.
  - Bucket index: `floor((value - minVal) * n / (maxVal - minVal + 1))` — handles negatives via min offset.
  - Self-swap convention: n/a (Bucket Sort distributes to buckets, not swaps).
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, writes, buckets used, passes.
  - Complexity panel: best/avg O(n+k), worst O(n²), space O(n+k), stable Yes, in-place No.

#### Maximum Subarray Visualizer

- **`app/sorting/max-subarray/page.tsx`** — full step-by-step Maximum Subarray (Divide & Conquer) visualizer:
  - Genuine recursive divide-and-conquer Maximum Subarray using `maxSubarrayRecursive` and `maxCrossingSubarray` helpers.
  - Precomputed timeline of `MaxSubarrayStep` snapshots generated by `generateSteps(array)` (pure function).
  - Each step contains: array copy, cell states, comparisons, recursion depth, max sum, low/high range, mid, crossLow/crossHigh, phase (`divide`/`conquer-left`/`conquer-right`/`crossing`/`combine`/`completed`), explanation, active pseudocode line, result (`running`/`completed`), timestamp.
  - Single `ArrayCanvas` (Maximum Subarray is in-place; no auxiliary array needed).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Array (generates values -20 to 20 to test negative handling).
  - Input: editable comma-separated array values.
  - Edge cases handled: empty array, single element, duplicates, negative values, odd/even lengths, all-equal array, already sorted, reverse sorted, all-negative array.
  - Does not mutate the original input array during execution.
  - Divide & conquer: recursively solves left half, right half, and crossing subarray; returns max of three.
  - Crossing subarray found in linear time by extending from midpoint left and right.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, recursion depth, max sum.
  - Complexity panel: O(n log n) best/avg/worst, space O(log n), handles negatives Yes.

#### Sorting Overview

- **`app/sorting/page.tsx`** — Bucket Sort and Maximum Subarray badges changed from `Planned` to `Ready`; all other algorithms remain `Ready`.

#### Documentation Created

- `docs/algorithms/bucket-sort.md` — what Bucket Sort is, distribution/sort/collect phases, pseudocode, step-by-step dry run, complexity table, properties (stable/in-place/not adaptive), edge cases, comparison with other sorts, implementation details, source file reference, snapshot architecture.
- `docs/algorithms/max-subarray.md` — what Maximum Subarray is, divide & conquer approach, pseudocode, step-by-step dry run, complexity table, comparison with Kadane's, edge cases, implementation details, source file reference, snapshot architecture.
- `docs/learning/06-sorting-visualization-system.md` — updated with Bucket Sort and Maximum Subarray visualization specifics.

#### Shared Component Changes

- None required — `CellState` already included `"default"`, `"comparing"`, `"active"`, `"sorted"`, `"swapping"`; `ArrayCanvas`/`ArrayCell`/`AlgorithmControls` reused without modification. Single `ArrayCanvas` instance for both algorithms (in-place).

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/sorting/bucket-sort` and `/sorting/max-subarray` |

### Files Modified

- `app/sorting/bucket-sort/page.tsx` — new file
- `app/sorting/max-subarray/page.tsx` — new file
- `app/sorting/page.tsx` — Bucket Sort and Maximum Subarray badges `Planned` → `Ready`
- `docs/development/changelog.md` — this file
- `docs/learning/06-sorting-visualization-system.md` — added Bucket Sort and Maximum Subarray visualization specifics

### Files Created

- `app/sorting/bucket-sort/page.tsx`
- `app/sorting/max-subarray/page.tsx`
- `docs/algorithms/bucket-sort.md`
- `docs/algorithms/max-subarray.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3 Milestone 1 — Maximum Subarray Winning Indices

### Changes Made

- **`app/sorting/max-subarray/page.tsx`** — Updated to track winning subarray indices:
  - Added `SubarrayResult` type (`{sum, startIndex, endIndex}`) returned by both `maxSubarrayRecursive` and `maxCrossingSubarray`.
  - Added `better()` tie-breaking function: prefer larger sum, then smaller `startIndex`, then smaller `endIndex`.
  - `maxCrossingSubarray` now returns `{sum, startIndex, endIndex}` with deterministic left-scan tie-breaking (`>=` for smaller start index on ties).
  - `maxSubarrayRecursive` returns `{sum, startIndex, endIndex}` by comparing left, right, and crossing candidates via `better()`.
  - Snapshots now include `leftResult`, `rightResult`, `crossResult`, and `winner` fields, each containing `{sum, startIndex, endIndex}`.
  - Cell state `found` marks the winning subarray cells in the final `completed` snapshot and each combine step.
  - UI displays: Max Sum, Start Index, Ending Index, Winning Subarray (with index range).
  - Added `found` to `CellState` usage in step type (already existed in shared types).

- **`docs/algorithms/max-subarray.md`** — Updated pseudocode, dry run, tie-breaking rules, snapshot fields, cell states (`found`), and edge cases.
- **`docs/learning/06-sorting-visualization-system.md`** — Added `found` cell state, new snapshot fields (`leftResult`, `rightResult`, `crossResult`, `winner`), and tie-breaking documentation.
- **`docs/development/changelog.md`** — this file.

### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — `/sorting/max-subarray` generated |

### Files Modified

- `app/sorting/max-subarray/page.tsx` — winning indices tracking
- `docs/algorithms/max-subarray.md` — documentation update
- `docs/learning/06-sorting-visualization-system.md` — documentation update
- `docs/development/changelog.md` — this file

### Test Results (all pass)

| Input | Expected Sum | Expected Subarray | Actual |
|-------|-------------|-------------------|--------|
| `[-2,1,-3,4,-1,2,1,-5,4]` | 6 | `[4,-1,2,1]` [3,6] | PASS |
| `[1]` | 1 | `[1]` [0,0] | PASS |
| `[-1,-2,-3]` | -1 | `[-1]` [0,0] | PASS |
| `[5,4,-1,7,8]` | 23 | `[5,4,-1,7,8]` [0,4] | PASS |
| `[0,0,0]` | 0 | `[0]` [0,0] | PASS |
| `[-5,-1,-3]` | -1 | `[-1]` [1,1] | PASS |
| `[1,2,-3,3]` | 3 | `[1,2]` [0,1] | PASS (tie-break: smaller start) |
| `[5,-5,5]` | 5 | `[5]` [0,0] | PASS (tie-break: smaller start) |

---

## Phase 3: Greedy Algorithms (Milestone 9)

### Changes Made

#### Fractional Knapsack Visualizer

- **`app/greedy/fractional-knapsack/page.tsx`** — full step-by-step Fractional Knapsack visualizer:
  - Genuine greedy algorithm: sort by value/weight ratio descending, take whole items, take fraction of last item.
  - Precomputed timeline of `KnapsackStep` snapshots generated by `generateSteps(items, capacity)` (pure function).
  - Each step contains: items array, current item index, cell states, knapsack weight/value, fraction taken, selected items, phase (`sort`/`select`/`fraction`/`complete`), comparisons, items processed, explanation, pseudocode line, result, timestamp.
  - Single `ItemBarCanvas` showing items as horizontal bars with value/weight labels and ratio-based bar width.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Items.
  - Input: editable comma-separated `value:weight` pairs and capacity input.
  - Edge cases handled: empty item list, zero capacity, all items fit, no items fit, positive-value zero-weight items (Infinity ratio), zero/negative-value items (skipped), duplicate ratios (stable sort), decimal values/weights.
  - Does not mutate the original input array during execution.
  - Zero-weight policy: positive-value zero-weight items sorted first (Infinity ratio), taken whole without consuming capacity.
  - Pseudocode panel with active line highlighting.
  - Statistics: total value, total weight, capacity utilization, items processed, comparisons.
  - Complexity panel: O(n log n) time, O(n) space.

#### Job Scheduling Visualizer

- **`app/greedy/job-scheduling/page.tsx`** — full step-by-step Job Sequencing with Deadlines visualizer:
  - Genuine greedy algorithm: sort by profit descending, place each job in latest available slot at or before deadline.
  - Precomputed timeline of `JobSchedulingStep` snapshots generated by `generateSteps(jobs)` (pure function).
  - Each step contains: jobs array, slots assignments, current job index, scheduled/skipped job ids, total profit, scheduled/skipped counts, phase (`sort`/`schedule`/`skip`/`complete`), comparisons, explanation, pseudocode line, result, timestamp.
  - `ItemBarCanvas` showing jobs as horizontal bars (profit-based) and timeline slots as bars (assigned/empty).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Jobs.
  - Input: editable comma-separated `id:deadline:profit` triples.
  - Edge cases handled: empty job list, zero/negative deadline (skipped), zero/negative profit (skipped), duplicate deadlines, all deadlines identical, all profits identical, deadline > job count (slot count capped), deterministic tie-breaking (stable sort).
  - Does not mutate the original input array during execution.
  - Timeline slot count limited to `min(max_deadline, number_of_jobs)`.
  - Pseudocode panel with active line highlighting.
  - Statistics: total profit, jobs scheduled, jobs skipped, slots used, comparisons.
  - Complexity panel: O(n²) time, O(n) space.

#### Shared Component

- **`components/item-bar-canvas.tsx`** — new shared component for rendering items as horizontal bars with labels, value bars, and cell-state-based highlighting. Generic over item type `T`.

#### Greedy Overview

- **`app/greedy/page.tsx`** — new greedy algorithms overview page with Fractional Knapsack and Job Scheduling entries (status: `Ready`).

#### Documentation Created

- `docs/algorithms/fractional-knapsack.md` — problem statement, core intuition, step-by-step working, pseudocode, dry run, complexity, edge cases, zero-weight policy, visualization implementation, source file reference.
- `docs/algorithms/job-scheduling.md` — problem statement, chosen variant, core intuition, step-by-step working, pseudocode, dry run, complexity, edge cases, timeline slot limit, visualization implementation, source file reference.
- `docs/learning/07-greedy-algorithms.md` — greedy algorithm overview, shared architecture, ItemBarCanvas component, algorithm-specific details, implementation decisions, source files.

#### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — all static pages generated including `/greedy/fractional-knapsack` and `/greedy/job-scheduling` |

### Files Modified

- `app/greedy/page.tsx` — new file
- `docs/development/changelog.md` — this file
- `docs/learning/07-greedy-algorithms.md` — new file

### Files Created

- `app/greedy/fractional-knapsack/page.tsx`
- `app/greedy/job-scheduling/page.tsx`
- `components/item-bar-canvas.tsx`
- `docs/algorithms/fractional-knapsack.md`
- `docs/algorithms/job-scheduling.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3: Greedy Algorithms (Milestone 3)

### Changes Made

#### Huffman Coding Visualizer

- **`app/greedy/huffman-coding/page.tsx`** — full step-by-step Huffman Coding visualizer:
  - Genuine greedy algorithm using a binary min-heap: count frequencies, build queue, repeatedly extract two minimum nodes, merge into parent, reinsert, generate codes, encode text.
  - Precomputed timeline of `HuffmanStep` snapshots generated by `generateSteps(text, manualFreqs)` (pure function).
  - Each step contains: frequency map, queue, nodes, edges, current extracted nodes, current parent, codes, encoded text, phase (`count-freq`/`build-queue`/`merge-nodes`/`build-tree`/`generate-codes`/`encode`/`complete`), comparisons, merges, unique chars, total frequency, explanation, pseudocode line, result, timestamp.
  - Three synchronized visualization areas: Frequency Table (`ItemBarCanvas`), Min Priority Queue (`ItemBarCanvas`), Huffman Binary Tree (inline SVG with hierarchical layout).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Generate Random Text.
  - Input: editable text input or comma-separated `char:frequency` pairs.
  - Edge cases handled: empty input, single unique character (code = `"0"`), repeated characters, equal frequencies (deterministic tie-breaking by sequence number), spaces/punctuation, Unicode/emoji, zero/negative/non-finite frequencies (rejected), duplicate manual character entries (rejected).
  - Does not mutate the original input during execution.
  - Binary min-heap for priority queue with deterministic tie-breaking: lower frequency first, then lower sequence number.
  - Single unique character convention: code = `"0"`.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, merges, unique chars, total frequency, original bits, encoded bits, compression ratio, space saved.
  - Complexity panel: O(n + Σ log Σ) time, O(Σ + n × L) space.
  - Tree/header storage overhead excluded from compression calculations.

#### Greedy Overview

- **`app/greedy/page.tsx`** — Huffman Coding entry added (status: `Ready`).

#### Documentation Created

- `docs/algorithms/huffman-coding.md` — problem statement, core intuition, step-by-step working, pseudocode, compression statistics, tie-breaking rules, edge cases, single character convention, manual frequency mode, visualization implementation, source file reference.
- `docs/learning/07-greedy-algorithms.md` — added Huffman Coding section covering algorithm, snapshot fields, phases, statistics, edge cases, deterministic tie-breaking, and implementation decisions.

#### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — `/greedy/huffman-coding` route generated |

### Files Modified

- `app/greedy/page.tsx` — Huffman Coding entry added
- `docs/development/changelog.md` — this file
- `docs/learning/07-greedy-algorithms.md` — added Huffman Coding section

### Files Created

- `app/greedy/huffman-coding/page.tsx`
- `docs/algorithms/huffman-coding.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3: Dynamic Programming (Milestone 4)

### Changes Made

#### 0/1 Knapsack Visualizer

- **`app/dynamic-programming/knapsack/page.tsx`** — full step-by-step 0/1 Knapsack visualizer:
  - Genuine bottom-up dynamic programming: fills DP table cell by cell, then reconstructs selected items via backtracking.
  - Precomputed timeline of `KnapsackStep` snapshots generated by `generateSteps(items, capacity)` (pure function).
  - Each step contains: items, capacity, full DP table copy, current item/capacity, include/exclude candidates, chosen candidate, selected items, backtracking state, comparisons, table cells filled, phase (`fill-table`/`reconstruct`/`complete`), explanation, pseudocode line, result, timestamp.
  - Three synchronized visualization areas: Item Panel, DP Table (2D grid with cell highlighting), Reconstruction view.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Random Items, Add Item, Remove Item.
  - Input: editable comma-separated `id:value:weight` triples, capacity input.
  - Edge cases handled: empty item list, capacity zero, one item fitting exactly, no item fitting, all items fitting, zero-value item, equal-value alternatives, invalid negative weight/capacity, non-finite input, duplicate weights.
  - Does not mutate the original input during execution.
  - Each item selected at most once (true 0/1 Knapsack, not unbounded).
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, table cells filled, max value, total weight, selected items count.
  - Complexity panel: O(n × W) time, O(n × W) space.

#### Dynamic Programming Overview

- **`app/dynamic-programming/page.tsx`** — new DP algorithms overview page with 0/1 Knapsack entry (status: `Ready`).

#### Documentation Created

- `docs/algorithms/01-knapsack.md` — problem statement, greedy vs DP distinction, recurrence relation, table explanation, dry run, reconstruction, complexity, edge cases, implementation decisions, source file reference.
- `docs/learning/08-dynamic-programming.md` — DP overview covering overlapping subproblems, optimal substructure, why 0/1 Knapsack fits DP, recurrence derivation, snapshot fields, phases, statistics, edge cases, implementation decisions.

#### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — `/dynamic-programming/knapsack` route generated |

### Files Modified

- `app/dynamic-programming/page.tsx` — new file
- `docs/development/changelog.md` — this file
- `docs/learning/08-dynamic-programming.md` — new file

### Files Created

- `app/dynamic-programming/knapsack/page.tsx`
- `docs/algorithms/01-knapsack.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3: Backtracking Algorithms (Milestone 5)

### Changes Made

#### N-Queens Visualizer

- **`app/backtracking/n-queens/page.tsx`** — full step-by-step N-Queens visualizer:
  - Genuine backtracking algorithm: places queens row by row, checks column and diagonal conflicts, backtracks when no safe position exists.
  - Precomputed timeline of `NQueensStep` snapshots generated by `generateSteps(n)` (pure function).
  - Each step contains: board state, placed queens, current row/column, isSafe flag, candidate column, solutions found, comparisons, placements, backtracks, phase (`placing`/`backtracking`/`complete`), explanation, pseudocode line, result, timestamp.
  - N×N chessboard visualization with alternating cell colors, queen icons (♕), current candidate highlighting, conflict highlighting, placed queen highlighting.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, Random N, board size input (1-10).
  - Edge cases handled: N=1 (one solution), N=2 and N=3 (zero solutions), N=4 (two solutions), N=5 (ten solutions), N=6 (four solutions), larger N up to 10.
  - Does not mutate the original board during execution.
  - Each queen placed at most once per row (genuine backtracking, not precomputed solutions).
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, placements, backtracks, solutions found, current row.
  - Complexity panel: O(N!) time, O(N²) space.

#### Backtracking Overview

- **`app/backtracking/page.tsx`** — new backtracking algorithms overview page with N-Queens entry (status: `Ready`).

#### Documentation Created

- `docs/algorithms/n-queens.md` — problem statement, core intuition, algorithm steps, pseudocode, dry run for N=4, complexity, edge cases, implementation decisions, source file reference.
- `docs/learning/09-backtracking-algorithms.md` — backtracking overview covering overlapping subproblems, optimal substructure, state-space tree, pruning, snapshot mapping.

#### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — `/backtracking/n-queens` route generated |

### Files Modified

- `app/backtracking/page.tsx` — new file
- `docs/development/changelog.md` — this file
- `docs/learning/09-backtracking-algorithms.md` — new file

### Files Created

- `app/backtracking/n-queens/page.tsx`
- `docs/algorithms/n-queens.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3: Backtracking Algorithms (Milestone 6)

### Changes Made

#### Knight's Tour Visualizer

- **`app/backtracking/knights-tour/page.tsx`** — full step-by-step Knight's Tour visualizer:
  - Genuine backtracking algorithm: places knight on starting square, evaluates all 8 knight moves recursively, backtracks when no continuation exists.
  - Optional Warnsdorff's heuristic (default on): orders candidate moves by fewest onward moves first, drastically reducing backtracking.
  - Precomputed timeline of `KnightsTourStep` snapshots generated by `generateSteps(n, startRow, startCol, useWarnsdorff)` (pure function).
  - Each step contains: board state, knight position, visited count, current move, candidates, candidate scores, selected candidate, isValidMove flag, solution found, comparisons, placements, backtracks, phase (`selecting`/`moving`/`backtracking`/`complete`/`failed`), explanation, pseudocode line, result, timestamp.
  - N×N chessboard visualization with alternating light/dark squares, custom SVG knight illustration (Staunton-style horse head profile), visited squares show move numbers, current position highlighted, candidates highlighted, backtracking shown.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, board size input (1-6), starting row/column controls, Warnsdorff toggle.
  - Edge cases handled: N=1 (trivially solved), N=2 (no valid moves), N=3 (no complete tour), N=4 (open tours from some positions), N=5 and N=6 (tours exist with Warnsdorff).
  - Does not mutate the original board during execution.
  - Each square visited at most once per tour (genuine backtracking, not precomputed solutions).
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, moves, backtracks, squares visited, current move, candidates.
  - Complexity panel: O(8^(N²)) time, O(N²) space.

#### Backtracking Overview

- **`app/backtracking/page.tsx`** — added Knight's Tour entry (status: `Ready`) alongside N-Queens.

#### Documentation Created

- `docs/algorithms/knights-tour.md` — problem statement, core intuition, algorithm steps, pseudocode, Warnsdorff's heuristic, dry run for N=3 and N=5, complexity, edge cases, why some configurations have no solution, implementation decisions, source file reference.

#### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — `/backtracking/knights-tour` route generated |

### Files Modified

- `app/backtracking/page.tsx` — Knight's Tour entry added
- `docs/development/changelog.md` — this file

### Files Created

- `app/backtracking/knights-tour/page.tsx`
- `docs/algorithms/knights-tour.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3: Backtracking Algorithms (Milestone 7)

### Changes Made

#### Traveling Salesman Problem Visualizer

- **`app/backtracking/tsp/page.tsx`** — full step-by-step TSP visualizer:
  - Genuine recursive backtracking: explores all permutations of cities, finds minimum-cost Hamiltonian cycle.
  - Optional safe pruning (default on): prunes branches where `currentCost >= bestCost` (safe for non-negative edge weights).
  - Precomputed timeline of `TspStep` snapshots generated by `generateSteps(n, costMatrix, startCity, usePruning)` (pure function).
  - Each step contains: cost matrix, current city, path, visited flags, current cost, recursion depth, candidates, candidate costs, selected candidate, best path, best cost, backtracked from, counts (recursive calls, candidates explored, pruned branches, backtracks), phase (`selecting`/`moving`/`backtracking`/`complete`/`failed`/`pruning`), explanation, pseudocode line, result, timestamp.
  - Weighted graph visualization using GraphCanvas: cities as nodes in a circular layout, edges with weight labels, best tour edges highlighted (dark solid), current path edges (dashed green), candidate edges (yellow), current city node highlighted, start city marked.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, city count input (2-8), starting city input, safe pruning toggle, random graph generator.
  - Input: editable symmetric cost matrix (semicolon-separated rows, comma-separated values).
  - Edge cases handled: N=2 (trivial), invalid matrix dimensions, non-finite or negative weights, invalid starting city, diagonal costs.
  - Does not mutate the original cost matrix during execution.
  - Each city visited at most once per tour (genuine backtracking, not precomputed solutions).
  - Pseudocode panel with active line highlighting.
  - Statistics: recursive calls, candidates explored, backtracks, pruned branches, best cost, current cost.
  - Complexity panel: O(N!) time, O(N²) space.

#### Backtracking Overview

- **`app/backtracking/page.tsx`** — added Traveling Salesman entry (status: `Ready`) alongside N-Queens and Knight's Tour.

#### Documentation Created

- `docs/algorithms/traveling-salesman-problem.md` — problem statement, real-world analogy, Hamiltonian cycle explanation, backtracking approach, state representation, candidate selection, safe pruning, pseudocode, dry run for 4 cities, complexity, limitations, edge cases, visualization mapping, source file reference.

#### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — `/backtracking/tsp` route generated |

### Files Modified

- `app/backtracking/page.tsx` — Traveling Salesman entry added
- `docs/development/changelog.md` — this file

### Files Created

- `app/backtracking/tsp/page.tsx`
- `docs/algorithms/traveling-salesman-problem.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3: Backtracking Algorithms (Milestone 8)

### Changes Made

#### 15-Puzzle Visualizer

- **`app/backtracking/15-puzzle/page.tsx`** — full step-by-step 15-Puzzle visualizer:
  - Genuine IDA* (Iterative Deepening A*) algorithm with Manhattan Distance heuristic.
  - Solvability validation using inversion count + blank row parity test before search begins.
  - Precomputed timeline of `PuzzleStep` snapshots generated by `generateSteps(initialBoard)` (pure function).
  - Each step contains: board state, blank position, selected tile, move direction, g/h/f values, threshold, depth, counts (expanded nodes, generated successors, backtracks, pruned states, iterations), phase (`exploring`/`pruning`/`backtracking`/`threshold-increase`/`solved`/`budget-exhausted`/`failed`), explanation, pseudocode line, result, timestamp.
  - 4×4 sliding puzzle visualization: numbered tiles, empty cell, candidate tile highlighting, current blank position highlighting.
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider, default puzzle, random solvable puzzle generator.
  - Edge cases handled: goal state (0 moves), unsolvable configurations (rejected before search), one-move-away puzzles, search budget exhaustion.
  - Random generation guaranteed solvable (applies legal moves from goal state).
  - Search budget capped at 200,000 expanded nodes to prevent UI freezing.
  - Does not mutate the original board during execution.
  - Pseudocode panel with active line highlighting.
  - Statistics: expanded nodes, generated successors, backtracks, pruned states, IDA* iterations, current threshold, current depth, g/h/f, solution moves.
  - Complexity panel: O(b^d) time, O(d) space.

#### Backtracking Overview

- **`app/backtracking/page.tsx`** — added 15-Puzzle entry (status: `Ready`) alongside N-Queens, Knight's Tour, and Traveling Salesman.

#### Documentation Created

- `docs/algorithms/15-puzzle.md` — problem statement, board representation, legal movement rules, solvability and parity, IDA* explanation, Manhattan Distance, g/h/f and threshold, search process, pseudocode, dry run, complexity, search-budget limitations, edge cases, visualization mapping, source file reference.

#### Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (warnings remain) |
| `npm run build` | Passes — `/backtracking/15-puzzle` route generated |

### Files Modified

- `app/backtracking/page.tsx` — 15-Puzzle entry added
- `docs/development/changelog.md` — this file

### Files Created

- `app/backtracking/15-puzzle/page.tsx`
- `docs/algorithms/15-puzzle.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3 Milestone 10: Boyer–Moore String Matching

### Changes Made

#### Boyer–Moore String Matching Visualizer

- **`app/strings/boyer-moore/page.tsx`** — full step-by-step Boyer–Moore string matching visualizer:
  - Genuine Boyer–Moore algorithm using BOTH bad character and good suffix heuristics.
  - Preprocesses pattern before searching (bad character rightmost occurrence table, good suffix shift table).
  - Compares characters right-to-left; on mismatch, computes both shifts and takes the maximum.
  - Precomputed timeline of `BoyerMooreStep` snapshots generated by `generateSteps(text, pattern)` (pure function).
  - Each step contains: text, pattern, text index, pattern index, start index, match indices, comparisons, matches count, bad char shift, good suffix shift, actual shift, phase (`preprocessing`/`scanning`/`matching`/`mismatch`/`match-found`/`shift`/`complete`), explanation, pseudocode line, result, timestamp.
  - Dual-row alignment visualization: text row and pattern row with character-level highlighting (comparing/active/eliminated/found).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider.
  - Input: editable text input, editable pattern input.
  - Edge cases handled: empty text, empty pattern, pattern longer than text, pattern equal to text, match at index 0, match at last valid index, no match, multiple matches, overlapping matches, repeated characters, single-character pattern, single-character text, characters absent from text.
  - Does not mutate the original input strings during execution.
  - Case-sensitive matching.
  - Pseudocode panel with active line highlighting.
  - Statistics: comparisons, matches, text length, pattern length.
  - Complexity panel: best O(n/m), worst O(n×m), space O(k) where k = alphabet size.

#### String Matching Overview

- **`lib/data.ts`** — added Boyer–Moore String Matching entry to `ALGORITHMS` array under category "String Matching" (status: "Ready"). `ALGORITHM_COUNT` auto-updates.

#### Documentation Created

- **`docs/algorithms/boyer-moore.md`** — problem statement, how Boyer–Moore works, bad character heuristic, good suffix heuristic, pattern preprocessing, pseudocode, dry-run example, complexity table, edge cases, practical comparison with Brute Force, usage instructions.

#### Verification Results

|| Check | Result |
||-------|--------|
|| `npx tsc --noEmit` | 0 errors |
|| `npm run lint` | 0 errors (warnings remain — pre-existing) |
|| `npm run build` | Passes — `/strings/brute-force` and `/strings/boyer-moore` routes generated |

### Files Modified

- `app/strings/boyer-moore/page.tsx` — new file
- `lib/data.ts` — added Boyer–Moore entry to shared algorithm registry
- `docs/development/changelog.md` — this file

### Files Created

- `app/strings/boyer-moore/page.tsx`
- `docs/algorithms/boyer-moore.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3 Milestone 11: Knuth–Morris–Pratt String Matching

### Changes Made

#### Knuth–Morris–Pratt String Matching Visualizer

- **`app/strings/kmp/page.tsx`** — full step-by-step KMP string matching visualizer:
  - Genuine KMP algorithm using LPS (Longest Proper Prefix which is also Suffix) array.
  - Phase A: LPS preprocessing with two-pointer algorithm.
  - Phase B: Pattern search with left-to-right comparison and LPS-based fallback.
  - Precomputed timeline of `KMPStep` snapshots generated by `generateSteps(text, pattern)` (pure function).
  - Each step contains: text, pattern, text index, pattern index, lps index, lps len, match indices, preprocessing comparisons, search comparisons, total comparisons, matches count, phase, explanation, pseudocode line, result, timestamp.
  - Dual-row alignment visualization: text row and pattern row with character-level highlighting (comparing/active/eliminated/found).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider.
  - Input: editable text input, editable pattern input.
  - Edge cases handled: empty text, empty pattern, pattern longer than text, pattern equal to text, match at index 0, match at last valid index, no match, multiple matches, overlapping matches, repeated characters, single-character pattern, single-character text, all-identical text and pattern, patterns with long repeated prefixes, patterns with no proper prefix-suffix overlap.
  - Does not mutate the original input strings during execution.
  - Case-sensitive matching.
  - Pseudocode panel with active line highlighting.
  - Statistics: preprocessing comparisons, search comparisons, total comparisons, matches count, text length, pattern length.
  - Complexity panel: LPS preprocessing O(m), search O(n), total O(n+m), auxiliary space O(m).

#### String Matching Overview

- **`lib/data.ts`** — added Knuth–Morris–Pratt entry to `ALGORITHMS` array under category "String Matching" (status: "Ready"). `ALGORITHM_COUNT` auto-updates.

#### Documentation Created

- **`docs/algorithms/kmp.md`** — problem statement, how KMP works, LPS definition, LPS preprocessing, searching phase, pseudocode, dry-run example, complexity table, edge cases, comparison with Brute Force and Boyer–Moore.

#### Verification Results

|| Check | Result |
||-------|--------|
|| `npx tsc --noEmit` | 0 errors |
|| `npm run lint` | 0 errors (warnings remain — pre-existing) |
|| `npm run build` | Passes — `/strings/kmp` route generated |

### Files Modified

- `app/strings/kmp/page.tsx` — new file
- `lib/data.ts` — added KMP entry to shared algorithm registry
- `docs/development/changelog.md` — this file

### Files Created

- `app/strings/kmp/page.tsx`
- `docs/algorithms/kmp.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.

---

## Phase 3 Milestone 13: Biconnected Components (Tarjan)

### Changes Made

#### Biconnected Components Visualizer

- **`app/graphs/biconnected-components/page.tsx`** — full step-by-step BCC visualizer:
  - Genuine Tarjan's DFS-based algorithm for vertex-biconnected components.
  - Maintains discovery time, low-link values, parent array, and edge stack.
  - Runs DFS from every unvisited vertex to support disconnected graphs.
  - Tree edges and back edges are pushed onto the edge stack.
  - On `low[child] >= discovery[parent]`, pops edges through `(parent, child)` to form one BCC.
  - Articulation points: non-root vertex when child satisfies condition; root only with >1 DFS child.
  - Isolated vertices handled explicitly as trivial BCCs with no edges.
  - Precomputed timeline of `BCCStep` snapshots generated by `generateSteps(nodes, edges)` (pure function).
  - Each step contains: nodes, edges, current vertex, neighbor vertex, active edge, discovery, low, parent, edge stack, visited, BCCs, articulation points, component index, phase, explanation, pseudocode line, result, timestamp.
  - Graph visualization: SVG with nodes showing discovery/low values, edges colored by state (completed BCC/active/on stack).
  - Controls: Start, Pause, Resume, Reset, Step Forward, Step Backward, speed slider.
  - Graph editor: add node, add edge, load default graph, clear graph.
  - Edge cases handled: single vertex, single edge, simple cycle, tree, two cycles sharing articulation vertex, disconnected components, bridge, isolated vertices, DFS root with one/multiple children.
  - Does not mutate input nodes/edges during execution.
  - Pseudocode panel with active line highlighting.
  - Statistics: BCCs found, articulation points, edges on stack, vertices, edges.
  - Complexity panel: O(V + E) time, O(V + E) space.
  - Results panel showing all BCCs and articulation points after completion.

#### Graph Algorithms Overview

- **`lib/data.ts`** — added Biconnected Components entry to `ALGORITHMS` array under category "Graph Algorithms" (status: "Ready"). `ALGORITHM_COUNT` auto-updates.

#### Documentation Created

- **`docs/algorithms/biconnected-components.md`** — definition of vertex-biconnected components, difference from edge-biconnectivity, DFS discovery time and low-link values, edge-stack approach, articulation points, worked example, disconnected graphs/bridges/isolated vertices, complexity table, comparison with other graph algorithms.

#### Verification Results

|| Check | Result |
||-------|--------|
|| `npx tsc --noEmit` | 0 errors |
|| `npm run lint` | 0 errors (warnings remain — pre-existing) |
|| `npm run build` | Passes — `/graphs/biconnected-components` route generated |

### Files Modified

- `app/graphs/biconnected-components/page.tsx` — new file
- `lib/data.ts` — added BCC entry to shared algorithm registry
- `docs/development/changelog.md` — this file

### Files Created

- `app/graphs/biconnected-components/page.tsx`
- `docs/algorithms/biconnected-components.md`

### Remaining Issues (Documented, Not Fixed)

- 91 lint warnings (unused imports/variables — non-critical).
- No automated test suite — manual verification only.


---

## Phase 4 Milestone 1: User Authentication (Supabase SSR)

### Changes Made

- Installed `@supabase/supabase-js` and `@supabase/ssr`.
- Added Supabase SSR utilities (`lib/supabase/config.ts`, `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/supabase/middleware.ts`), open-redirect validation (`lib/auth/redirect.ts`), and Next.js 16 `proxy.ts`.
- Added server-backed auth actions (`app/auth/actions.ts`), OAuth/email callback handler (`app/auth/callback/route.ts`), `/login`, `/signup`, and server-protected `/dashboard`.
- Updated `components/landing/navbar.tsx` with responsive Login/Sign Up and Dashboard/Logout controls.

---

## Phase 4 Milestone 2: User-wise DSA Progress Tracker

### Changes Made

- Added PostgreSQL migration `supabase/migrations/20261224_user_algorithm_progress.sql` with `user_algorithm_progress` table, `(user_id, algorithm_slug)` unique constraint, indexes, `updated_at` trigger, and strict RLS policies (`auth.uid() = user_id`).
- Added progress registry helpers, pure calculation utilities, and server loader (`lib/progress/types.ts`, `lib/progress/algorithms.ts`, `lib/progress/calculations.ts`, `lib/progress/server.ts`).
- Added authenticated `GET` / `POST /api/progress` route handler (`app/api/progress/route.ts`) with slug validation and idempotent `upsert`.
- Added `ProgressProvider` (`components/progress/progress-provider.tsx`) and shared `AlgorithmCompletionBar` (`components/progress/algorithm-completion-bar.tsx`) in `app/layout.tsx` so all 41 registered algorithm pages support completion toggling without per-page duplication.
- Extended `/dashboard` (`app/dashboard/page.tsx`) with Overall Progress, Category-wise Progress, Recently Completed, and Continue Learning sections.
- Extended `/algorithms` (`app/algorithms/page.tsx`) and `components/visualizer-card.tsx` with completion badges, overall progress bar, and `All` / `Completed` / `Incomplete` filtering.
- Added architecture and setup documentation at `docs/development/user-progress-tracker.md`.


---

## Phase 5 Milestone 2A & 2B: Visualizer Fixes, Keys, Navigation & Docs

### Changes Made

- **Huffman Coding (`app/greedy/huffman-coding/page.tsx`):** Replaced hardcoded `x=300` / `sequenceNumber % 5` layout with recursive `computeHuffmanTreeLayout()` and fixed `marker-end` → `markerEnd`.
- **Biconnected Components (`app/graphs/biconnected-components/page.tsx`):** Fixed pseudocode container background (`bg-[#4B5320]`) for proper text contrast.
- **0/1 Knapsack & Fractional Knapsack (`app/dynamic-programming/knapsack/page.tsx`, `app/greedy/fractional-knapsack/page.tsx`):** Added visible input/capacity validation, enforced integer/positive constraints, removed silent `catch` blocks and unsafe `!` non-null assertions, and prevented item ID overflow past 26 items.
- **Pseudocode React Keys:** Replaced `key={line}` with index-based `key={\`pseudocode-${index}\`}` across 22 algorithm pages.
- **Navigation Consistency:** Added `<Navbar />` to `app/about/page.tsx` and all 9 category overview pages (`backtracking`, `dynamic-programming`, `graphs`, `greedy`, `linked-list`, `queue`, `searching-sorting`, `sorting`, `trees`).
- **Progress Route Docs:** Updated current route references in `docs/development/user-progress-tracker.md` from `/dashboard` (`app/dashboard/page.tsx`) to `/my-progress` (`app/my-progress/page.tsx`). (Historical Phase 4 changelog entries preserved.)

---

## Phase 5 Milestone 3: Responsive Layouts & UI Polish

### Changes Made

- Standardized desktop/mobile container widths and gutters across the landing page, `/algorithms`, `/about`, `/my-progress`, category pages, and algorithm visualizers.
- Updated landing page statistics and FAQ to reflect all **41 algorithms** across **12 categories**, and linked the **Launch Visualizer** CTA to `/algorithms`.

---

## Phase 6: Codebase Cleanup, Comment Refinement & Simplification

### Changes Made

- Removed verified empty/unused files and obsolete leftovers while preserving Next.js special files, migrations, and documentation.
- Consolidated duplicated icon and progress-fetch helpers and refined comments across `app/`, `components/`, and `lib/`.
- Reduced ESLint warnings across algorithm pages and shared components with zero TypeScript or build regressions.

---

## Phase 7: Visualization & Animation Polish

### Changes Made

- **Backtracking Chessboards:** Upgraded N-Queens (`app/backtracking/n-queens/page.tsx`) and Knight's Tour (`app/backtracking/knights-tour/page.tsx`) to responsive chessboard visualizations with Queen/Knight SVG pieces, move numbering, and backtracking highlights.
- **Graph Engine (`components/graph-engine/`):** Improved dynamic node sizing (`getNodeRadius`), two-ring collision-free positioning (`generateNodePosition`), and edge weight/arrow readability across 4–20 node graphs.
- **Async Playback Cancellation:** Added `runIdRef` / cancellation guards across async visualizers including Dijkstra, Kruskal, and Prim's (`app/graphs/dijkstra/page.tsx`, `kruskal/page.tsx`, `prims/page.tsx`).
- **Bellman-Ford & Progress Widget:** Fixed Bellman-Ford Framer Motion animation and compacted the floating `AlgorithmCompletionBar` (`components/progress/algorithm-completion-bar.tsx`).

---

## Phase 8: Beginner-First Learning Experience & QA Remediation

### Changes Made

- **Beginner-First Learning Modules:** Added `BeginnerGuidePanel` (`components/learning/beginner-guide-panel.tsx`), `StepExplanationCard` (`components/learning/step-explanation-card.tsx`), and four domain content modules (`lib/learning/graphs.ts`, `searching-sorting.ts`, `greedy-dp.ts`, `backtracking-strings.ts`) covering intuition, analogies, prerequisites, dry runs, complexity, edge cases, and knowledge checks.
- **Execution-Linked Pseudocode & Step Explanations:** Synchronized full-list pseudocode highlighting and beginner-friendly step explanations across Graph, Searching & Sorting, Greedy, DP, Backtracking, and String Matching visualizers.
- **41-Algorithm QA Remediation:** Fixed 15-Puzzle `state` TDZ `ReferenceError`, Floyd-Warshall step/progress (`101%`) overflow and mobile grid overflow, Graph Traversal node overlap and node selection/`Connect Nodes`, shared `<motion.circle>` `r="undefined"` warnings across 7 graph pages, Topological Sort spring keyframe error, Bellman-Ford completion pseudocode highlight, Kruskal `"Need -1 edges"` empty-state text, UTF-8 mojibake across visualizer pages, and minor UI defects (`0/$50` typo, `No items.` pre-start text, target preservation on Linear/Binary Search, Huffman Pause→Step state, Deque `O(n)` shift complexity, duplicate Binary Tree `Reset Tree` button, and KMP mobile alignment scroll).
