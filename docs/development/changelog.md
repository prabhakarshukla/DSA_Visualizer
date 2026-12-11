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

- `app/graphs/cycle-detection/page.tsx` — TS color types, Math.random → pseudoRandom
- `app/graphs/dijkstra/page.tsx` — TS color types, Math.random → pseudoRandom, imports
- `app/graphs/kruskal/page.tsx` — TS color types, prefer-const, unescaped entities, Math.random → pseudoRandom, imports
- `app/graphs/prims/page.tsx` — TS color types, unescaped entities, Math.random → pseudoRandom, imports
- `app/graphs/topological-sort/page.tsx` — TS color types, unescaped entities, Math.random → pseudoRandom, imports
- `app/graphs/traversal/page.tsx` — TS color types
- `app/graphs/bellman-ford/page.tsx` — Date.now → 0, applyTimelineSnapshot ordering, Math.random → pseudoRandom, imports
- `app/graphs/page.tsx` — Fixed /graphs/mst broken link, status badges
- `app/page.tsx` — Status badges for Trees and Graphs
- `app/trees/binary/page.tsx` — Ref during render → useEffect, imports
- `lib/utils.ts` — Added pseudoRandom utility
- `next.config.ts` — Removed ignoreBuildErrors: true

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
4. **Unimplemented modules** — Searching & Sorting (`PlaceholderPage`), Sorting ("coming soon" text)
5. **Traversal page missing controls** — no Pause/Resume/Step Back/Step Forward (unlike other graph algorithms)
6. **No test suite** — no test files exist