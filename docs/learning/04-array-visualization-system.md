# Array Visualization System

## Why ArrayCanvas Was Created

Before Phase 2, array rendering was implemented inline inside `app/arrays/page.tsx`. Each array visualizer page duplicated the same motion cell layout, index labels, and highlight logic. As new searching and sorting modules were added (Linear Search, Binary Search, Bubble Sort, etc.), this duplication would grow.

`ArrayCanvas` was created to provide a **single, reusable array cell renderer** that any searching or sorting visualizer can use. It keeps array-specific rendering in one place, so future algorithms only need to provide cell values and cell states.

## Component Structure

```
components/array-visualizer/
├── types.ts          # CellState, AlgorithmSnapshot, CELL_STATE_COLORS
├── array-cell.tsx    # <ArrayCell> — single cell with state-based styling
└── array-canvas.tsx  # <ArrayCanvas> — renders a row of cells
```

### `types.ts`

Defines the shared types used by both `ArrayCell` and `ArrayCanvas`:

- **`CellState`** — a union type: `"default" | "comparing" | "active" | "found" | "sorted" | "swapping"`.
- **`ArrayCellProps`** — props for a single cell: `value`, `index`, `state`, optional `isLast`.
- **`AlgorithmSnapshot`** — a complete visualization frame: `array`, `cellStates`, `currentIndex`, `foundIndex`, `explanation`, `pseudocodeLine`, `result`, `timestamp`.
- **`CELL_STATE_COLORS`** — a record mapping each `CellState` to background, border, and text colors, using the project's existing design tokens (`#F7F1DD`, `#D8CCA3`, `#AAB76A`, `#556B2F`, `#4B5320`, `#FED66A`).

### `array-cell.tsx`

Renders a single array cell as a `motion.div` with:
- `layout` prop for position animation when cells reorder (used by sorting swaps).
- `animate` on `backgroundColor`, `borderColor`, and `color` based on the current cell state.
- `initial` and `exit` animations for enter/exit.
- Value text and an "index N" label below.

### `array-canvas.tsx`

Renders a row of `ArrayCell` components wrapped in `AnimatePresence`. Handles the empty-array case by showing an `emptyState` or a default "Array is empty." message. Accepts:

- `cells` — the array values to display.
- `cellStates` — a record mapping each index to its `CellState`.
- `className` — optional extra styling.
- `emptyState` — optional custom empty-state content.

## Props and TypeScript Types

### `ArrayCell` Props

| Prop | Type | Description |
|------|------|-------------|
| `value` | `string \| number` | The value displayed in the cell |
| `index` | `number` | The array index (shown as a label) |
| `state` | `CellState` | The visual state determining colors |
| `isLast?` | `boolean` | Optional flag for the last cell |

### `ArrayCanvas` Props

| Prop | Type | Description |
|------|------|-------------|
| `cells` | `(string \| number)[]` | Array values to render |
| `cellStates` | `Record<number, CellState>` | Per-index visual states |
| `className?` | `string` | Additional CSS classes |
| `emptyState?` | `React.ReactNode` | Custom content when array is empty |

### `CellState` Values

| State | Meaning | Typical Use |
|-------|---------|-------------|
| `default` | Normal, uninvolved element | Cells not currently part of the operation |
| `comparing` | Element being compared | Linear search current index; sort comparison pair |
| `active` | Currently active element | The element under focus in an operation |
| `found` | Target match found | Linear search match location |
| `sorted` | Element in final sorted position | Sorting algorithms marking sorted ranges |
| `swapping` | Element being swapped | Sorting algorithms during exchange |

## How Framer Motion Is Used

- **`layout` prop** on each cell: enables automatic position animation when cells move (e.g., during sort swaps).
- **`animate` prop**: transitions `backgroundColor`, `borderColor`, and `color` when the cell state changes.
- **`initial` / `exit`**: fade and scale effects when cells are added or removed.
- **`AnimatePresence`**: ensures exit animations play before cells are removed from the DOM.

## How Future Algorithms Can Reuse It

Any new searching or sorting visualizer can import `ArrayCanvas` and `ArrayCell`:

```tsx
import { ArrayCanvas } from "@/components/array-visualizer";
import type { CellState } from "@/components/array-visualizer/types";

// In your page component:
<ArrayCanvas cells={array} cellStates={currentStep.cellStates} />
```

The parent page owns the algorithm logic and step generation. It passes the current snapshot's `cellStates` to `ArrayCanvas`, which handles all rendering. No algorithm-specific code lives inside `ArrayCanvas`, keeping it reusable across linear search, binary search, and all sorting algorithms.
