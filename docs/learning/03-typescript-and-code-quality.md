# TypeScript and Code Quality — DSA Visualizer Lite

This guide explains the TypeScript and ESLint issues found during Phase 1 stabilization, why they happened, and how they were fixed. Written for a second-year CSE student.

## What TypeScript Errors Were Found

Before stabilization, running `npx tsc --noEmit` produced 18+ errors across 6 graph algorithm files:

| File | Error Type | Location |
|------|-----------|----------|
| `app/graphs/cycle-detection/page.tsx` | TS2322 | Color type mismatch (lines 1172-1182) |
| `app/graphs/dijkstra/page.tsx` | TS2322 | Color type mismatch (lines 686-696) |
| `app/graphs/kruskal/page.tsx` | TS2322 | Color type mismatch (lines 681-740) |
| `app/graphs/prims/page.tsx` | TS2322 | Color type mismatch (lines 635-704) |
| `app/graphs/topological-sort/page.tsx` | TS2322 | Color type mismatch (lines 946-959) |
| `app/graphs/traversal/page.tsx` | TS2322 | Color type mismatch (lines 445-452) |

**All errors were TS2322:** "Type `'"#4B5320"'` is not assignable to type `'"#F7F1DD"'`."

## Why the Color Type Mismatches Occurred

The root cause is in `components/graph-engine/utils.ts`. The `GRAPH_COLORS` object is declared with `as const`:

```ts
export const GRAPH_COLORS = {
  node: {
    default: { fill: "#F7F1DD", stroke: "#D8CCA3" },
    current: { fill: "#AAB76A", stroke: "#556B2F" },
    visited: { fill: "#F1E8C7", stroke: "#7D8F3B" },
    completed: { fill: "#4B5320", stroke: "#4B5320" },
  },
  // ...
} as const;
```

The `as const` makes TypeScript treat every property as a **literal type**. So `GRAPH_COLORS.node.default.fill` has the exact type `"#F7F1DD"`, not `string`.

In each graph page, code looked like this:

```ts
let fillColor = GRAPH_COLORS.node.default.fill;  // Type: "#F7F1DD"
let strokeColor = GRAPH_COLORS.node.default.stroke;  // Type: "#D8CCA3"

// Later, reassigning to a different color:
fillColor = GRAPH_COLORS.node.current.fill;  // ERROR: "#AAB76A" not assignable to "#F7F1DD"
```

TypeScript inferred `fillColor` as the literal type `"#F7F1DD"` because the initializer was a const-asserted property. When the code tried to assign a different color literal (like `"#AAB76A"`), TypeScript rejected it.

## How the Fixes Resolve Them

The fix was to explicitly annotate the variables as `string`:

```ts
let fillColor: string = GRAPH_COLORS.node.default.fill;
let strokeColor: string = GRAPH_COLORS.node.default.stroke;
```

This tells TypeScript that `fillColor` and `strokeColor` can hold any string value, not just the specific literal they were initialized with. The `string` type is the correct choice here because SVG `fill` and `stroke` attributes accept any valid CSS color string.

This fix was applied to all 6 graph files, covering both `fillColor` and `strokeColor` declarations where they appeared.

## What ESLint Checks

ESLint with `@typescript-eslint` and `react-hooks` plugins checks for:

| Rule Category | What It Catches | Example |
|--------------|-----------------|---------|
| `@typescript-eslint/no-unused-vars` | Unused variables and imports | Importing an icon but never using it |
| `react-hooks/purity` | Impure functions during render | Calling `Date.now()` or `Math.random()` in render body |
| `react-hooks/immutability` | Variables accessed before declaration | Using a function before it's defined |
| `react-hooks/refs` | Ref mutation during render | Setting `ref.current = value` in render body |
| `react/no-unescaped-entities` | Unescaped HTML entities in JSX | Writing `Prim's` instead of `Prim&apos;s` |
| `prefer-const` | Variables never reassigned | `let x = []` when `x` is never assigned again |

## Why `Date.now()` Is Problematic During Render

ESLint's `react-hooks/purity` rule flagged this in `app/graphs/bellman-ford/page.tsx`:

```ts
const [steps, setSteps] = useState<VisualizationStep[]>([
  { explanation: "...", timestamp: Date.now(), type: "init" },
]);
```

**Why it's a problem:** `Date.now()` is an impure function — it returns a different value every time it's called. React components should be pure: given the same inputs (props and state), they should always produce the same output. If `Date.now()` is called during render, the component produces different results on each render, which can cause:

- Unstable timestamps that change on every re-render
- Unpredictable behavior when React batches or reorders renders
- Hard-to-debug timing issues in animations

**The fix:** Replace `Date.now()` with a stable value (like `0`) since the timestamp is just metadata for the initial step and gets replaced when real algorithm steps run.

## Why `Math.random()` Is Problematic During Render

Similarly, `Math.random()` was flagged in graph generation functions (dijkstra, floyd-warshall, kruskal, prims, cycle-detection). Even though these are inside `handleGenerateGraph` event handlers, ESLint's purity rule flagged them because the functions are defined in the component body.

**The fix:** A pure pseudo-random function was added to `lib/utils.ts`:

```ts
export const pseudoRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};
```

This is deterministic — the same seed always returns the same value. A `useRef(0)` counter increments on each "Generate" call, providing different seeds per generation while remaining pure.

## Why Build-Time TypeScript Errors Should Not Be Suppressed

`next.config.ts` had `typescript.ignoreBuildErrors: true`, which means `next build` succeeds even when TypeScript has errors. This is dangerous because:

1. **False confidence** — the build passes, but the code has type errors that could cause runtime bugs
2. **Silent degradation** — developers assume the code is type-safe when it isn't
3. **Harder debugging** — runtime errors from type mismatches are harder to trace than compile-time errors

**The fix:** All TypeScript errors were fixed, then `ignoreBuildErrors: true` was removed from `next.config.ts`. Now `npm run build` will fail if new TypeScript errors are introduced, preventing regressions.

## Current Status

After stabilization:

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run lint` | 0 errors (73 warnings remain — unused vars, etc.) |
| `npm run build` | Passes (all 33 static pages generated) |
| `ignoreBuildErrors` | Removed from `next.config.ts` |

The 73 remaining lint warnings are non-critical (unused imports, unused variables) and were left as-is per the stabilization scope of fixing errors only.