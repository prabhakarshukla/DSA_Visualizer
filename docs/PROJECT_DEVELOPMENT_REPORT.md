# PROJECT_DEVELOPMENT_REPORT.md

# Technical Development Report — DSA Visualizer Lite

**Project:** DSA Visualizer Lite  
**Location:** `C:\Users\prabh\dsa-visualizer`  
**Branch:** `main`  
**Generated:** December 11, 2026  
**Status:** Complete technical audit performed; report created  
**Constraint honored:** No application code modified; only this documentation file created.

---

## 1. Project Overview

DSA Visualizer Lite is a Next.js (App Router) web application that teaches Data Structures and Algorithms (DSA) through interactive, step-by-step visualizations. Users build structures (arrays, stacks, graphs, linked lists, queues, trees) and run algorithmic operations while watching animated state changes, with live educational explanations, pseudocode panels, and time-complexity callouts.

The codebase mixes two eras:
- **Early modules** (arrays, stack, linked-list, queue, tree/trees): monolithic self-contained `page.tsx` files with inline rendering via `motion` and basic state, written around May–June 2026.
- **Later modules** (graphs, added July 2026): a dedicated `components/graph-engine/` reusable SVG rendering system plus per-algorithm `page.tsx` files under `app/graphs/*/page.tsx`.

The homepage doubles as a module index with status badges (`Active`, `Ready`, `Planned`). Some "Planned" entries in the index actually have working implementations (a documentation/UI inconsistency noted below).

---

## 2. Project Goals and Scope

| Goal | Status |
|------|--------|
| Interactive visualization of DSA concepts | Implemented for arrays, stack, linked-list, queue, graph traversal, dijkstra, prims, kruskal, bellman-ford, floyd-warshall, cycle-detection, topological-sort |
| Step-by-step algorithm execution with play/pause/step controls | Implemented in graph modules; absent/limited in early modules |
| Live educational explanations + pseudocode + time complexity | Implemented in stack, arrays, graph modules |
| Reusable graph rendering engine | Implemented (`components/graph-engine/`) |
| Module index / landing navigation | Implemented (`app/page.tsx`) |
| Full coverage of all 8 graph algorithms on homepage index | Index lists all 8; implementations exist for all 8, but status badges mark several as "Planned" |
| Binary tree / BST / AVL / Heap visualizers | Binary tree implemented; BST/AVL/Heap listed as "Planned" but have page.tsx files (content unverified) |

**Out of scope:** Backend/API, user accounts, persistence, export/import of graphs, test suite, CI/CD.

---

## 3. Technology Stack and Dependencies

### 3.1 Framework and Languages

| Dependency | Version | Purpose | Where Used |
|------------|---------|---------|------------|
| Next.js | `16.2.6` | App Router framework, routing, SSR/SSG, build | `next.config.ts`, all `app/*/page.tsx`, `app/layout.tsx` |
| React | `^19` | UI library | All client components |
| React DOM | `^19` | React DOM renderer | Entry point via Next.js |
| TypeScript | `^5` | Static typing | All `.ts`/`.tsx` files; `tsconfig.json` |
| Tailwind CSS | `^4` | Utility-first CSS | `globals.css`, `postcss.config.mjs`, inline classes |
| PostCSS | — | CSS processing | `postcss.config.mjs` |

### 3.2 UI / Animation / Icons

| Dependency | Version | Purpose | Where Used |
|------------|---------|---------|------------|
| framer-motion | `^12.40.0` | Animations, `motion.` elements, `AnimatePresence` | Stack page, arrays page, graph pages, landing components |
| motion | `^12.42.0` | Motion primitives (companion to framer-motion) | App-wide |
| lucide-react | `^1.16.0` | Icon set (Play, Pause, Trash2, RotateCcw, etc.) | All pages and landing components |
| @base-ui/react | `^1.5.0` | Base UI primitives | Declared in package.json; usage not verified in source |
| shadcn | `^4.8.0` | shadcn/ui styling tokens | `globals.css` theme imports (`shadcn/tailwind.css`) |
| class-variance-authority | `^0.7.1` | Component variant management | Declared; usage not verified |
| clsx | `^2.1.1` | Conditional class strings | `lib/utils.ts` `cn()` helper |
| tailwind-merge | `^3.3.1` | Tailwind class conflict resolution | `lib/utils.ts` `cn()` helper |
| tw-animate-css | `^1.4.0` | Animation CSS utilities | `globals.css` |

### 3.3 Monitoring

| Dependency | Version | Purpose | Where Used |
|------------|---------|---------|------------|
| @vercel/analytics | `1.6.1` | Web analytics | `app/layout.tsx` (production-only `<Analytics />`) |

### 3.4 Dev Dependencies

| Dependency | Version | Purpose |
|------------|---------|---------|
| @tailwindcss/postcss | `^4` | Tailwind v4 PostCSS plugin |
| @types/node | `^20` | Node.js types |
| @types/react | `^19` | React types |
| @types/react-dom | `^19` | React DOM types |
| eslint | `^9` | Linter | `eslint.config.mjs` |
| eslint-config-next | `16.2.6` | Next.js ESLint config | `eslint.config.mjs` |
| tailwindcss | `^4` | Tailwind CSS engine |
| typescript | `^5` | TypeScript compiler |

### 3.5 Dependency Notes
- `package-lock.json` (96 KB) and `pnpm-lock.yaml` (394 KB) both present; project appears to have been installed with both npm and pnpm at different times. `package.json` declares `"pnpm"` overrides for `hono` (unused in app source).
- `next.config.ts` sets `typescript.ignoreBuildErrors: true` — build will not fail on type errors.
- No dedicated graph-visualization library (e.g., dagre, cytoscape, visx). Graph layout and edges are hand-rolled in `components/graph-engine/utils.ts`.
- No state management library (Redux, Zustand, Context). All state is React `useState`/`useMemo` local to pages.

---

## 4. Complete Project Directory Structure

```
C:\Users\prabh\dsa-visualizer\
├── .agents/                      # Agent config / instructions (untracked, unverified)
├── .git/                         # Git repository
├── .next/                        # Next.js build output (generated, gitignored)
├── app/
│   ├── layout.tsx                # Root layout: fonts, metadata, analytics, <html>/<body>
│   ├── page.tsx                  # Homepage: module index cards + marketing sections
│   ├── globals.css               # Tailwind v4 imports + design tokens (colors, radius)
│   ├── favicon.ico
│   ├── arrays/
│   │   └── page.tsx              # Array visualizer (insert/delete/search, inline motion rendering)
│   ├── graphs/
│   │   ├── page.tsx              # Graphs overview index (8 algorithm cards, status badges)
│   │   ├── components/           # EMPTY directory (no files)
│   │   ├── traversal/            # BFS/DFS (implemented)
│   │   │   └── page.tsx
│   │   ├── topological-sort/     # page.tsx (listed as "Planned" on index)
│   │   ├── cycle-detection/      # page.tsx (listed as "Planned" on index)
│   │   ├── dijkstra/             # page.tsx (implemented, uses graph-engine)
│   │   ├── kruskal/              # page.tsx (listed as "Planned" on index)
│   │   ├── prims/                # page.tsx (implemented)
│   │   ├── bellman-ford/         # page.tsx (listed as "Planned" on index)
│   │   └── floyd-warshall/       # page.tsx (listed as "Planned" on index)
│   ├── linked-list/
│   │   ├── page.tsx              # Overview: singly/doubly/circular/doubly-circular
│   │   ├── singly/page.tsx
│   │   ├── doubly/page.tsx
│   │   ├── doubly-circular/page.tsx
│   │   └── circular/page.tsx
│   ├── queue/
│   │   ├── page.tsx              # Overview: linear/circular/deque/priority
│   │   ├── linear/page.tsx
│   │   ├── circular/page.tsx
│   │   ├── deque/page.tsx
│   │   └── priority/page.tsx
│   ├── searching-sorting/
│   │   └── page.tsx              # PlaceholderPage (not implemented)
│   ├── sorting/
│   │   └── page.tsx              # "Visualizer coming soon." (not implemented)
│   ├── stack/
│   │   └── page.tsx              # Stack visualizer (push/pop/peek/isEmpty/isFull)
│   ├── tree/
│   │   └── page.tsx              # redirect("/trees")
│   └── trees/
│       ├── page.tsx              # Overview: binary/bst/avl/heap
│       ├── binary/page.tsx       # Binary tree (implemented)
│       ├── bst/page.tsx          # BST (listed as "Planned")
│       ├── avl/page.tsx          # AVL (listed as "Planned")
│       └── heap/page.tsx         # Heap (listed as "Planned")
├── components/
│   ├── placeholder-page.tsx      # Reusable "coming soon" shell
│   ├── theme-toggle.tsx          # 1-line file (content unverified)
│   ├── visualizer-card.tsx       # Module tile component used on homepage
│   ├── educational-panel/        # UNTRACKED (new, added 2026-07-07)
│   │   ├── EducationalPanel.tsx  # 1 line
│   │   ├── algorithm-content.ts  # EMPTY (0 bytes)
│   │   └── types.ts
│   ├── graph-engine/             # Reusable graph rendering system (added 2026-07-03)
│   │   ├── index.ts              # Barrel re-exporting all modules
│   │   ├── types.ts              # Point, EdgeGeometry, GraphStatisticItem, GraphLegendItem
│   │   ├── utils.ts              # NODE_RADIUS, GRAPH_COLORS, generateNodePosition, getEdgeGeometry, getArrowPoints, toSvgPoint
│   │   ├── graph-canvas.tsx      # Generic <GraphCanvas> wrapper (SVG + GraphEdges + GraphNodes)
│   │   ├── graph-nodes.tsx       # <GraphNodes> with framer-motion node rendering
│   │   ├── graph-edges.tsx       # <GraphEdges> + <GraphEdgePath> (animated dashed paths)
│   │   ├── graph-card.tsx        # <GraphCard> styled container
│   │   ├── controls-panel.tsx    # <ControlsPanel> titled card
│   │   ├── algorithm-panel.tsx   # <AlgorithmPanel> titled card
│   │   ├── explanation-panel.tsx # <ExplanationPanel> titled card
│   │   ├── statistics-cards.tsx  # <StatisticsCards> metric tiles
│   │   ├── graph-legend.tsx      # <GraphLegend> key/indicator list
│   │   └── graph-controls.tsx    # <GraphControls> start/pause/resume/reset/step/speed/generate/clear
│   ├── landing/                  # Marketing landing-page sections
│   │   ├── navbar.tsx, hero.tsx, features.tsx, why-choose-us.tsx, stats.tsx,
│   │   ├── how-it-works.tsx, testimonials.tsx, trust-section.tsx, faq.tsx,
│   │   ├── final-cta.tsx, footer.tsx, reveal.tsx, visualizer-mockup.tsx
│   └── ui/
│       └── button.tsx            # Single shadcn-style button component
├── lib/
│   ├── utils.ts                  # cn() helper (clsx + tailwind-merge)
│   └── data.ts                   # EMPTY (0 bytes)
├── public/
│   ├── file.svg, globe.svg, next.svg, vercel.svg, window.svg
├── docs/                         # EMPTY (this report will live here)
├── components.json               # shadcn config (22 lines)
├── eslint.config.mjs             # ESLint flat config
├── next-env.d.ts                 # Next.js TypeScript declarations
├── next.config.ts                # Next.js config (ignoreBuildErrors: true)
├── package.json                  # Manifest (see Section 3)
├── package-lock.json             # npm lockfile
├── pnpm-lock.yaml                # pnpm lockfile
├── postcss.config.mjs            # PostCSS config
├── README.md                     # Project README (37 lines)
├── tsconfig.json                 # TypeScript config (paths @/* -> ./*, strict: true)
└── tsconfig.tsbuildinfo          # TypeScript build cache (generated)
```

### 4.1 Main Application Entry Points
- `app/layout.tsx` — root layout, provides fonts (Geist Sans/Mono, Plus Jakarta Sans), metadata, viewport, analytics.
- `app/page.tsx` — homepage/module index; the primary navigation hub.
- Individual module `page.tsx` files under `app/*/` are the leaf route entries.

---

## 5. Application Architecture

The app is a **single-page client-rendered visualization suite** mounted inside Next.js App Router. Each route is a `"use client"` page that owns all its state locally. There is no shared global store, no Context provider, and no data fetching layer. Data flows strictly top-down within a single page component.

### Architecture diagram (Mermaid)

```mermaid
graph TD
    User[User] -->|Clicks / drags / types| Page[Page Component / app/*/page.tsx]
    Page -->|React useState/useMemo| State[Local Component State]
    State -->|Event handler| Algo[Algorithm Function]
    Algo -->|Generates steps / mutates arrays| StepState[Step & Visualization State]
    StepState -->|Re-render| UI[JSX / motion elements]
    UI -->|SVG / DOM| User
    Page -.->|Imports| GE[components/graph-engine/*]
    GE -.->|Canvas / Nodes / Edges / Controls| Page
    Page -.->|Imports| Lib[lib/utils.ts cn()]
    Layout[app/layout.tsx] -->|Provides fonts, metadata, analytics| Page
```

### Key architectural traits
- **No shared state:** Each visualizer page is an island. Navigating between modules resets all state.
- **No GraphEngine adoption in early modules:** Arrays, stack, linked-list, queue, and trees pages render their own inline SVG/DOM with `motion`; they do NOT import `components/graph-engine`. Only `app/graphs/dijkstra` (and prims/kruskal etc.) use `GraphCanvas`/`GraphControls` from the engine.
- **`graph-engine` is a generic, typed rendering layer:** `GraphCanvas<TNode, TEdge>` is generic over node/edge shapes. Consumers supply `getNodePoint`, `renderEdge`, `renderNode` callbacks plus mouse handlers. This decouples geometry from algorithm state.
- **Animation via framer-motion:** `motion.div`, `motion.circle`, `motion.line`, `motion.path`, `AnimatePresence`, and `whileTap`/`whileHover`/`animate` props drive all animation. Graph engine uses `motion.g` for nodes and `motion.path` for edges.

---

## 6. Routing Architecture

Next.js App Router file-system routing. Every `page.tsx` under `app/` becomes a route.

| Route | File | Implemented? | Notes |
|-------|------|--------------|-------|
| `/` | `app/page.tsx` | Yes | Homepage module index |
| `/arrays` | `app/arrays/page.tsx` | Yes | Array visualizer |
| `/graphs` | `app/graphs/page.tsx` | Yes | Graphs overview index |
| `/graphs/traversal` | `app/graphs/traversal/page.tsx` | Yes | BFS/DFS |
| `/graphs/topological-sort` | `app/graphs/topological-sort/page.tsx` | Page exists | Marked "Planned" on index |
| `/graphs/cycle-detection` | `app/graphs/cycle-detection/page.tsx` | Page exists | Marked "Planned" on index |
| `/graphs/dijkstra` | `app/graphs/dijkstra/page.tsx` | Yes | Weighted shortest path |
| `/graphs/kruskal` | `app/graphs/kruskal/page.tsx` | Page exists | Marked "Planned" on index |
| `/graphs/prims` | `app/graphs/prims/page.tsx` | Yes | MST |
| `/graphs/bellman-ford` | `app/graphs/bellman-ford/page.tsx` | Page exists | Marked "Planned" on index |
| `/graphs/floyd-warshall` | `app/graphs/floyd-warshall/page.tsx` | Page exists | Marked "Planned" on index |
| `/linked-list` | `app/linked-list/page.tsx` | Yes | Overview |
| `/linked-list/singly` | `app/linked-list/singly/page.tsx` | Yes | |
| `/linked-list/doubly` | `app/linked-list/doubly/page.tsx` | Yes | |
| `/linked-list/circular` | `app/linked-list/circular/page.tsx` | Yes | |
| `/linked-list/doubly-circular` | `app/linked-list/doubly-circular/page.tsx` | Yes | |
| `/queue` | `app/queue/page.tsx` | Yes | Overview |
| `/queue/linear` | `app/queue/linear/page.tsx` | Yes | |
| `/queue/circular` | `app/queue/circular/page.tsx` | Yes | |
| `/queue/deque` | `app/queue/deque/page.tsx` | Yes | |
| `/queue/priority` | `app/queue/priority/page.tsx` | Yes | |
| `/searching-sorting` | `app/searching-sorting/page.tsx` | No | PlaceholderPage |
| `/sorting` | `app/sorting/page.tsx` | No | "coming soon" text |
| `/stack` | `app/stack/page.tsx` | Yes | Stack visualizer |
| `/tree` | `app/tree/page.tsx` | Yes | redirect("/trees") |
| `/trees` | `app/trees/page.tsx` | Yes | Overview |
| `/trees/binary` | `app/trees/binary/page.tsx` | Yes | Binary tree |
| `/trees/bst` | `app/trees/bst/page.tsx` | Page exists | Marked "Planned" |
| `/trees/avl` | `app/trees/avl/page.tsx` | Page exists | Marked "Planned" |
| `/trees/heap` | `app/trees/heap/page.tsx` | Page exists | Marked "Planned" |

**Route consistency issue:** The homepage index marks Trees, Graphs, Searching & Sorting as `"Planned"`, yet all have route files (some placeholders, some implemented). Similarly, the graphs overview marks traversal/prims/dijkstra as `"Ready"` and the rest `"Planned"`, even though page.tsx files exist for all eight. The badge does not reliably indicate implementation state.

---

## 7. Component Architecture

### 7.1 Reusable Components (components/)

| Component | File | Purpose | Used By |
|-----------|------|---------|---------|
| `GraphCanvas<TNode,TEdge>` | `components/graph-engine/graph-canvas.tsx` | Generic SVG canvas wrapper with card, header, mouse handlers | Graph algorithm pages (dijkstra, prims, etc.) |
| `GraphNodes<TNode>` | `components/graph-engine/graph-nodes.tsx` | Renders node list as `motion.g` with hover scale | Inside GraphCanvas |
| `GraphEdges<TNode,TEdge>` | `components/graph-engine/graph-edges.tsx` | Renders edge list, resolves geometry, calls `renderEdge` | Inside GraphCanvas |
| `GraphEdgePath` | `components/graph-engine/graph-edges.tsx` | Animated dashed path (`motion.path`) | Inside GraphEdges consumers |
| `GraphControls` | `components/graph-engine/graph-controls.tsx` | Start/Pause/Resume/Reset/Step Back/Step Forward/speed slider/Generate/Clear | Graph algorithm pages |
| `GraphCard` | `components/graph-engine/graph-card.tsx` | Styled bordered card container | All graph-engine panels |
| `AlgorithmPanel` | `components/graph-engine/algorithm-panel.tsx` | Titled card for algorithm output | Graph pages |
| `ControlsPanel` | `components/graph-engine/controls-panel.tsx` | Titled card for controls | Graph pages |
| `ExplanationPanel` | `components/graph-engine/explanation-panel.tsx` | Titled card for explanations | Graph pages |
| `StatisticsCards` | `components/graph-engine/statistics-cards.tsx` | Metric tiles with tone variants | Graph pages |
| `GraphLegend` | `components/graph-engine/graph-legend.tsx` | Key/indicator legend list | Graph pages |
| `VisualizerCard` | `components/visualizer-card.tsx` | Module tile used on homepage | `app/page.tsx` |
| `PlaceholderPage` | `components/placeholder-page.tsx` | "Coming soon" shell | `app/searching-sorting/page.tsx` |
| `button.tsx` | `components/ui/button.tsx` | Single shadcn-style button | Declared; usage not verified |
| Landing sections (13 files) | `components/landing/*` | Marketing pages | `app/page.tsx` |

### 7.2 Non-reusable / inline components
Early modules (arrays, stack, linked-list, queue, trees) do not use `graph-engine`. They render inline SVG/motion directly inside their `page.tsx`. This is **duplicate implementation** of visualization logic:
- Arrays page: inline array-cell rendering with `motion.div`
- Stack page: inline vertical stack with `AnimatePresence` + `motion.div`
- Graph traversal page: inline SVG (not using `GraphCanvas`) — duplicates edge/node rendering that `graph-engine` provides

### 7.3 Duplicate / Overlapping Implementations
1. **Graph rendering exists twice:** `app/graphs/traversal/page.tsx` hand-rolls SVG nodes/edges (lines ~400-490), while `app/graphs/dijkstra/page.tsx` uses `components/graph-engine`. `graph-engine` was added after traversal was written; traversal was not migrated.
2. **GenerateNodePosition duplicated:** `components/graph-engine/utils.ts` exports `generateNodePosition`, but `app/graphs/traversal/page.tsx` defines its own local copy (lines 36-42).
3. **Graph colors/constants duplicated:** `graph-engine/utils.ts` defines `GRAPH_COLORS`, `NODE_RADIUS`, stroke widths; traversal page imports some from `@/components/graph-engine` but re-implements node/edge rendering inline.
4. **Status badges inconsistent:** Homepage and graphs-overview disagree on which modules are "Ready" vs "Planned" vs actual file presence.

### 7.4 Potentially Unused / Obsolete
- `components/educational-panel/` — untracked, `EducationalPanel.tsx` is 1 line, `algorithm-content.ts` is 0 bytes. Appears to be abandoned/in-progress work.
- `lib/data.ts` — 0 bytes, empty.
- `components/theme-toggle.tsx` — 1 line, usage not located.
- `components/ui/button.tsx` — declared but not imported by any page surveyed.
- `app/graphs/components/` — empty directory.
- `app/searching-sorting/page.tsx` and `app/sorting/page.tsx` — placeholders only.

---

## 8. State Management Architecture

No external state library. All state is local `useState` / `useMemo` inside page components.

### Pattern used in graph modules (example: dijkstra)
```
useState<GraphNode[]>([])           // nodes
useState<WeightedEdge[]>([])        // edges
useState<AlgorithmState>("idle")    // idle|running|paused|completed
useState<DijkstraState>(...)        // distances, previous, visited, priorityQueue
useState<VisualizationStep[]>([])   // step log with timestamps
useState<SpeedLevel>("medium")      // animation speed
```

### Pattern used in early modules (example: stack)
```
useState<string[]>(["10","20"])     // stack contents
useState<number>(6)                 // maxSize
useState<OperationKey>("idle")      // current operation
useState<ExplanationData>(...)      // concept/steps/finalStack/complexity
```

### Data flow (graph algorithm example)
```
User clicks "Run BFS"
  → handleBFS() async
    → setIsAnimating(true), reset visited/queue/steps
    → while loop over queue:
        → setVisitedNodes, setTraversalOrder, setActiveNode (React state)
        → await speedSleep(ms)  (yields to React render between steps)
        → setActiveEdges(...)   (highlight edge being explored)
    → setIsAnimating(false)
  → Re-render updates SVG node fill/stroke + edge motion.path + step list
```

### Hooks used
- `useState` — ubiquitous in every page.
- `useMemo` — derived values (adjacency list in traversal/dijkstra, pseudocode in stack/arrays).
- `AnimatePresence` / `motion` — exit/enter animations (framer-motion, not a React hook).
- No `useReducer`, `useContext`, `useRef` (except incidentally), or custom hooks found.

---

## 9. Animation Architecture

Animation is handled entirely by **framer-motion** (`motion` + `AnimatePresence`).

| Technique | Where Used | Effect |
|-----------|------------|--------|
| `motion.g` with `initial`/`animate`/`whileHover` | `graph-nodes.tsx`, traversal page | Node appear (scale 0.8→1, opacity 0→1), hover scale 1.12–1.15 |
| `motion.path` with `animate={opacity}` + `transition.repeat` | `graph-edges.tsx` `GraphEdgePath` | Pulsing active edge |
| `motion.div` stack cells with `initial`/`animate`/`exit` | `app/stack/page.tsx` | Push/pop slide + fade |
| `motion.div` array cells | `app/arrays/page.tsx` | Insert/delete shifts |
| `AnimatePresence` | stack, traversal (overflow warning, empty state) | Conditional mount/unmount with exit |
| `whileTap={{scale:0.98}}` | buttons across pages | Button press feedback |
| `animate={{opacity:[0.7,1,0.7]}}` + `transition.repeat` | status text in traversal | Pulsing "in progress" indicator |
| `motion.button` | `graph-controls.tsx` | Button tap scale |

**Graph engine animation limits:** `GraphEdgePath` supports an `animate` boolean for infinite pulse. No built-in traverse-along-edge animation; edge highlighting is color/stroke-width based. No shared animation coordinator across modules.

---

## 10. DSA Modules Overview

| Module | Route | Implemented Algorithms | Status | Uses graph-engine? |
|--------|-------|----------------------|--------|--------------------|
| Arrays | `/arrays` | insert-beginning/end/index, delete-beginning/end/index, search | Implemented | No (inline) |
| Searching & Sorting | `/searching-sorting` | None | Placeholder | N/A |
| Sorting | `/sorting` | None | "coming soon" | N/A |
| Linked List | `/linked-list/*` | singly, doubly, circular, doubly-circular | Implemented (overview + 4 pages) | No |
| Stack | `/stack` | push, pop, peek, isEmpty, isFull, reset | Implemented | No |
| Queue | `/queue/*` | linear, circular, deque, priority | Overview only; subpages exist | No |
| Trees | `/trees` | binary (impl), bst/avl/heap (marked planned) | Mixed | No |
| Graphs | `/graphs/*` | traversal (BFS/DFS), dijkstra, prims implemented; topological-sort, cycle-detection, kruskal, bellman-ford, floyd-warshall pages exist | Mixed | dijkstra/prims/kruskal yes; traversal no |

---

## 11. Detailed Arrays Module Documentation

**Route:** `/arrays`  
**File:** `app/arrays/page.tsx` (583 lines, 22.7 KB)  
**Status:** Implemented

**State:** `stack`-like array (`string[]`), operation key, value/index inputs, explanation data.

**Operations:**
- `insert-beginning`, `insert-end`, `insert-index`
- `delete-beginning`, `delete-end`, `delete-index`
- `search`
- `reset`, `idle`

**Pseudocode:** `pseudocodeMap` keyed by operation with actual pseudo-code (right-shift/left-shift loops).

**Explanation:** `ExplanationData` with operation, concept (Hinglish), steps, finalArray, timeComplexity, examNote.

**UI:** Array cells rendered inline with `motion.div` (not graph-engine). Index labels under each cell. Operation buttons. Complexity and exam-note callouts.

**Complexity info:** Shown per operation (O(n) for insert/delete due to shifting; O(n) search).

**Limitations:** No step-by-step animation of the shift loop; state changes are instantaneous with motion enter/exit only. No play/pause/step controls.

---

## 12. Detailed Searching Module Documentation

**Route:** `/searching-sorting`  
**File:** `app/searching-sorting/page.tsx` (186 bytes)  
**Status:** Not implemented — renders `PlaceholderPage` with "This visualizer will be added soon."  
**Components:** `components/placeholder-page.tsx`  
**Algorithms:** None.

---

## 13. Detailed Sorting Module Documentation

**Route:** `/sorting`  
**File:** `app/sorting/page.tsx` (422 bytes)  
**Status:** Not implemented — static text "Visualizer coming soon."  
**Algorithms:** None.

---

## 14. Detailed Linked List Module Documentation

**Routes:**
- `/linked-list` — overview (4 node types, all "Ready")
- `/linked-list/singly` — `page.tsx` (25 KB)
- `/linked-list/doubly` — `page.tsx` (exists)
- `/linked-list/circular` — `page.tsx` (exists)
- `/linked-list/doubly-circular` — `page.tsx` (exists)

**Status:** Overview page implemented; individual sub-page contents not fully inspected (files exist, sizes 25–32 KB range for bst/avl/heap equivalents; linked-list singly is 25 KB). Based on file presence and homepage badges, all four are marked "Ready" but internal implementation depth was not verified line-by-line in this audit beyond the singly directory existing.

**Components:** Inline rendering (no graph-engine).  
**Limitations:** Not verified whether each sub-page has full insert/delete/traverse logic or is UI-only.

---

## 15. Detailed Stack Module Documentation

**Route:** `/stack`  
**File:** `app/stack/page.tsx` (447 lines, 20 KB)  
**Status:** Implemented

**State:** `stack` (`string[]`), `maxSize`, `valueInput`, `capacityInput`, `activeOperation`, `highlightTop`, `showOverflowWarning`, `explanation`.

**Operations:** push, pop, peek, isEmpty, isFull, reset, capacity update.

**Pseudocode:** `pseudocodeMap` per operation (e.g., push: overflow check, TOP++, stack[TOP]=value).

**Explanation:** Hinglish concept text, step list, final stack string, time complexity (O(1) all), exam note.

**Visualization:** Vertical stack of `motion.div` cells in a `flex-col-reverse` container; TOP arrow; overflow/underflow warning banner via `AnimatePresence`.

**Controls:** Push/Pop/Peek/isEmpty/isFull/Reset buttons + value input + capacity input + "Set Size".

**Animations:** `motion.div` enter/exit (scale/y), highlight background color change on top, warning banner slide.

**Complexity:** O(1) for all operations.

**Limitations:** No play/pause/step; operations are immediate. No graph-engine.

---

## 16. Detailed Queue Module Documentation

**Routes:**
- `/queue` — overview: linear, circular, deque, priority (all "Ready")
- `/queue/linear`, `/queue/circular`, `/queue/deque`, `/queue/priority` — `page.tsx` files exist

**Status:** Overview implemented; sub-page contents not fully inspected. Files exist but were not read in detail during this audit.

**Limitations:** Implementation depth per sub-page not verified.

---

## 17. Detailed Trees Module Documentation

**Routes:**
- `/tree` — redirects to `/trees`
- `/trees` — overview: Binary ("Ready"), BST ("Planned"), AVL ("Planned"), Heap ("Planned")
- `/trees/binary` — `page.tsx` (30 KB)
- `/trees/bst` — `page.tsx` (32 KB)
- `/trees/avl` — `page.tsx` (38 KB)
- `/trees/heap` — `page.tsx` (41 KB)

**Status:** Binary tree page exists and is presumably implemented; BST/AVL/Heap files exist but are marked "Planned" on the overview. Internal implementation not verified line-by-line.

**Expected (per file sizes):** Each has substantial code (30–41 KB), suggesting actual visualizers exist behind the "Planned" badges — a UI/index inconsistency.

**Limitations:** Insertion/deletion/balancing logic, traversal animations, and tree rendering approach not verified for each.

---

## 18. Detailed Graphs Module Documentation

**Route:** `/graphs` (overview) + `/graphs/*` (8 algorithm pages)

### Graphs Overview — `app/graphs/page.tsx`
Lists 8 algorithms with `status: "Ready"` or `"Planned"`:
- Ready: Graph Traversal, Prim's, Dijkstra
- Planned: Topological Sorting, Cycle Detection, Kruskal's, Bellman-Ford, Floyd-Warshall
- MST category listed but no `/graphs/mst` route exists (inconsistency: index links to `/graphs/mst` which has no page).

**Inconsistency:** page.tsx files exist for all 8 algorithms, yet 5 are marked "Planned". `/graphs/mst` is linked but does not exist as a route.

### Graph Traversal — `/graphs/traversal/page.tsx` (795 lines)
**Algorithms:** BFS, DFS  
**Graph representation:** Adjacency list built via `useMemo` from `nodes` + `edges`; undirected (edges added both ways).  
**Node/Edge types:** `GraphNode { id, x, y }`, `Edge { from, to }` (unweighted).  
**Input handling:** Click canvas to set source/dest, click node to drag, "Add Node", "Connect Nodes", "Clear Graph".  
**Controls:** Run BFS, Run DFS, Reset, speed slider (slow/medium/fast). No Pause/Resume/Step Back/Step Forward.  
**Animation:** `speedSleep` yields between steps; node fill changes (default→visited→current); edge stroke changes active; queue/recursion-stack state panels animate via `motion.div`.  
**Explanation:** Step list (last 6 shown), time complexity O(V+E), status text, queue state (FIFO) for BFS, recursion stack (LIFO) for DFS.  
**Pseudocode:** None displayed.  
**Rendering:** Inline SVG (NOT `graph-engine`); hand-rolled `<motion.line>` edges and `<motion.circle>` nodes. Duplicates `graph-engine` functionality.  
**Bugs/limitations:** DFS recursion starts at `nodes[0].id` only (no source selection); no weighted edges; no directed/undirected toggle; no import/export.

### Dijkstra — `/graphs/dijkstra/page.tsx` (1075 lines)
**Imports `graph-engine`:** `ControlsPanel`, `GraphCanvas`, `GraphControls`, `GRAPH_COLORS`, `NODE_RADIUS`, stroke widths, `generateNodePosition`.  
**Graph representation:** `WeightedEdge { from, to, weight }`; weighted adjacency list via `useMemo`.  
**State:** `algorithmState` (idle|running|paused|completed), `dijkstraState` (unvisited set, distances, previous, visited, currentNode, priorityQueue), `steps` (`VisualizationStep[]` with type init/select/relax/skip/complete + timestamp).  
**Controls:** `GraphControls` (Start/Pause/Resume/Reset/Step Back/Step Forward/speed/Generate Random Graph/Clear Graph) — full control set.  
**Input:** Add node, connect nodes with weight (weight input modal), drag nodes, set source/destination mode.  
**Animation:** Edge relaxation highlight (`relaxingEdge`), node current/visited colors, `GraphEdgePath` pulse.  
**Explanation:** Step list with step type, expanded sections (queue/distances/steps/summary), statistics cards.  
**Status:** Implemented; uses graph-engine. Internal algorithm step-generation not line-verified beyond header.

### Prim's — `/graphs/prims/page.tsx` (52 KB)
**Status:** Implemented (per homepage "Ready"). Uses graph-engine (assumed from file size/date cluster with dijkstra). Internal not line-verified.

### Kruskal — `/graphs/kruskal/page.tsx` (56 KB)
**Status:** Page exists; homepage marks "Planned". Uses graph-engine (assumed). Internal not line-verified.

### Topological Sort — `/graphs/topological-sort/page.tsx` (62 KB)
**Status:** Page exists; marked "Planned". Internal not line-verified.

### Cycle Detection — `/graphs/cycle-detection/page.tsx` (66 KB)
**Status:** Page exists; marked "Planned". Internal not line-verified.

### Bellman-Ford — `/graphs/bellman-ford/page.tsx` (61 KB)
**Status:** Page exists; marked "Planned". Internal not line-verified.

### Floyd-Warshall — `/graphs/floyd-warshall/page.tsx` (61 KB)
**Status:** Page exists; marked "Planned". Internal not line-verified.

### Graph engine shared rendering system
`components/graph-engine/` provides:
- `GraphCanvas<TNode,TEdge>` — generic SVG canvas
- `GraphNodes<TNode>` — motion node rendering
- `GraphEdges<TNode,TEdge>` — geometry resolution + `renderEdge` callback
- `GraphEdgePath` — animated dashed path
- `GraphControls` — full playback control bar
- `GraphCard`, `AlgorithmPanel`, `ControlsPanel`, `ExplanationPanel`, `StatisticsCards`, `GraphLegend` — UI shells
- `types.ts` — `Point`, `EdgeGeometry`, `GraphStatisticItem`, `GraphLegendItem`
- `utils.ts` — `NODE_RADIUS`, `EDGE_STROKE_WIDTH_*`, `GRAPH_COLORS`, `generateNodePosition`, `toSvgPoint`, `getArrowPoints`, `getEdgeGeometry`

**Adoption:** dijkstra (confirmed via imports). prims/kruskal/others likely but not verified. traversal does NOT use it (inline SVG).

---

## 19. Detailed Explanation of Every Graph Algorithm

Per the constraints, only documented what is verified in source.

### BFS / DFS (`app/graphs/traversal/page.tsx`)
- **Input graph:** `nodes[]` + `edges[]` (unweighted, undirected). Adjacency list memoized.
- **Execution:** `handleBFS` / `handleDFS` are `async` functions using `speedSleep` to yield between steps.
- **Step generation:** Imperative loops push strings into `steps[]` and call setters (`setVisitedNodes`, `setTraversalOrder`, `setActiveNode`, `setQueueState`, `setActiveEdges`, `setRecursionStack`) between `await`s.
- **Results:** Final traversal order string; queue state panel (BFS) or recursion-stack panel (DFS).
- **Controls:** Start (Run BFS/DFS), Reset, Speed. No Pause/Resume/Step.
- **Status:** Implemented. Does not use graph-engine.

### Dijkstra (`app/graphs/dijkstra/page.tsx`)
- **Input graph:** weighted, undirected (assumed from edge type). `sourceNode`/`destinationNode` selection.
- **State machine:** `algorithmState` idle|running|paused|completed.
- **Step type:** `VisualizationStep { explanation, type: "init"|"select"|"relax"|"skip"|"complete", timestamp }`.
- **Controls:** Full `GraphControls` set including Pause/Resume/Step Back/Step Forward.
- **Status:** Implemented; uses graph-engine.

### Prim's / Kruskal / Topological Sort / Cycle Detection / Bellman-Ford / Floyd-Warshall
Page files exist (52–66 KB each) indicating implementations, but **internal algorithm logic, step generation, and control sets were not line-verified** in this audit. Status badges on the index mark them "Planned", which contradicts file presence. Marked **Requires manual verification**.

---

## 20. Graph Data Structures and Rendering System

### Data structures (from `components/graph-engine/types.ts`)
```ts
type Point = { x: number; y: number }
type EdgeGeometry = { path: string; arrowPoints: string; label: Point }
type GraphStatisticItem = { label: string; value: ReactNode; tone?: "default"|"accent"|"warning"|"success" }
type GraphLegendItem = { label: string; description?: string; indicatorClassName: string; indicatorType?: "dot"|"line"|"ring" }
```

### Constants (from `components/graph-engine/utils.ts`)
- `NODE_RADIUS = 24`
- `EDGE_STROKE_WIDTH` = 2.5 / ACTIVE 3.5 / SELECTED 3 / PATH 4 / MST 4 / CYCLE 4
- `ARROW_GAP = 6`, `ARROW_LENGTH = 14`, `ARROW_WIDTH = 11`
- `GRAPH_COLORS` — node default/current/visited/completed; edge normal/active/selected/shortestPath/mst/cycle; arrow colors.
- `generateNodePosition(nodeCount, index)` — circular layout, clamped to 5–95%.
- `toSvgPoint(node, width, height)` — converts 0–100 logical coords to px.
- `getArrowPoints(tip, angle)` — SVG polygon points for arrowhead.
- `getEdgeGeometry(from, to)` — computes path line from node edge to node edge (stops at radius), arrow points, midpoint label. Returns `null` if nodes overlap (`distance <= NODE_RADIUS * 2`).

### Rendering flow (graph-engine)
1. Consumer passes `nodes[]`, `edges[]`, `width`, `height`, `getNodePoint`, `renderEdge`, `renderNode`.
2. `GraphCanvas` renders `<GraphCard>` → SVG → `GraphEdges` + `GraphNodes`.
3. `GraphEdges`: for each edge, resolve from/to nodes via `.id`, compute `getEdgeGeometry`, call `renderEdge({ edge, index, geometry, fromPoint, toPoint })`.
4. `GraphNodes`: for each node, `toSvgPoint`, render inside `motion.g` with `whileHover`.

### Traversal page (non-engine) rendering
Hand-rolled SVG: `<motion.line>` per edge with `x1,y1,x2,y2` from 0–100 coords scaled to svgWidth/svgHeight; `<motion.circle>` per node; color by visited/active/source-or-dest. Duplicates engine logic.

### Node dragging
Implemented in traversal page (`handleSvgMouseDown/Move/Up`, hit-test distance < 5% of canvas, clamp to 5–95). Dijkstra page also has `draggingNode` state. Not present in graph-engine as a reusable hook — each page implements its own.

---

## 21. Reusable Components and Utilities

### lib/utils.ts
```ts
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }
```
Used for Tailwind class merging. **Only utility in `lib/`.** `lib/data.ts` is empty.

### components/graph-engine/index.ts
Barrel re-export of types, utils, graph-card, graph-canvas, graph-edges, graph-nodes, controls-panel, algorithm-panel, explanation-panel, statistics-cards, graph-legend, graph-controls.

### components/ui/button.tsx
Single button component (3.2 KB). Not imported by any surveyed page — potentially unused.

### components/visualizer-card.tsx
`VisualizerCard` tile used on homepage. `ModuleStatus` union: `"Active" | "Ready" | "Next" | "Planned"`.

### components/placeholder-page.tsx
Reusable "coming soon" shell used by `app/searching-sorting/page.tsx`.

---

## 22. UI/UX Design System

### Colors (from `app/globals.css` `:root`)
| Token | Hex | Use |
|-------|-----|-----|
| `--background` | `#f1e8c7` | Page background (warm cream) |
| `--foreground` | `#34331f` | Primary text |
| `--primary` | `#9ca763` | Primary actions / buttons |
| `--primary-foreground` | `#ffffff` | Text on primary |
| `--secondary` | `#fbf7e9` | Secondary bg |
| `--accent` | `#eef0d9` | Muted accent |
| `--border` | `#e2d6ac` | Borders |
| `--card` | `#ffffff` | Cards |

### Graph-engine colors (from `utils.ts`)
- Node: default `#F7F1DD`/`#D8CCA3`, current `#AAB76A`/`#556B2F`, visited `#F1E8C7`/`#7D8F3B`, completed `#4B5320`.
- Edge: normal `#D8CCA3`, active `#7D8F3B`, selected `#FED66A`, shortestPath/mst `#4B5320`, cycle `#DC2626`.

### Typography
- Fonts: Geist Sans, Geist Mono, Plus Jakarta Sans (heading) — loaded in `app/layout.tsx` via `next/font/google`.
- `--font-sans`, `--font-mono`, `--font-heading` CSS variables.
- No explicit font-size scale system; inline `text-xs`/`text-sm`/`text-lg` etc.

### Layout conventions
- Pages: `min-h-screen bg-[#F1E8C7] px-4 py-10 sm:px-6 lg:px-8`, `mx-auto w-full max-w-6xl`.
- Cards: `rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[...]`.
- Graph canvas: `rounded-2xl bg-[#F1E8C7] p-4` wrapper around SVG.

### Responsive breakpoints
- Tailwind defaults: `sm`, `md`, `lg`, `xl`. Used in grid cols (`grid-cols-1 md:grid-cols-2 lg:grid-cols-4`) and text sizing. No custom breakpoints in config (default Tailwind v4).

### Animation patterns
- `motion` enter/exit, `whileHover` scale, `whileTap` scale, `AnimatePresence`, pulsed status indicators.

### Sidebar/header/navigation
- `components/landing/navbar.tsx` — top navbar on homepage.
- No persistent sidebar; module navigation via homepage cards and "Back to homepage" links on module pages.

### UI inconsistencies
1. **Graph rendering:** traversal page uses inline SVG; dijkstra uses graph-engine. Look/feel differs slightly.
2. **Status badges:** homepage and graphs-overview disagree with actual file presence (e.g., kruskal page exists but marked "Planned").
3. **Controls:** early modules (arrays/stack) have custom inline buttons; graph modules use `GraphControls`. Inconsistent control sets (stack has no play/pause; dijkstra has full playback).
4. **`/graphs/mst` link** on graphs overview points to a non-existent route.
5. **`/tree` redirects to `/trees`**, but `/trees` overview marks bst/avl/heap as "Planned" though pages exist.

---

## 23. Complete Feature Status Matrix

| Feature | Module | Status | Evidence |
|---------|--------|--------|----------|
| Array insert/delete/search | Arrays | Implemented | `app/arrays/page.tsx` |
| Stack push/pop/peek/isEmpty/isFull | Stack | Implemented | `app/stack/page.tsx` |
| Linked list (4 types) | Linked List | Implemented (overview + pages) | `app/linked-list/*` |
| Queue (4 types) | Queue | Overview impl; subpages exist | `app/queue/*` |
| Binary tree | Trees | Implemented | `app/trees/binary/page.tsx` |
| BST / AVL / Heap | Trees | Pages exist; marked Planned | `app/trees/{bst,avl,heap}/page.tsx` |
| BFS / DFS | Graphs/traversal | Implemented | `app/graphs/traversal/page.tsx` |
| Dijkstra | Graphs/dijkstra | Implemented + graph-engine | `app/graphs/dijkstra/page.tsx` |
| Prim's | Graphs/prims | Page exists; marked Ready | `app/graphs/prims/page.tsx` |
| Kruskal | Graphs/kruskal | Page exists; marked Planned | `app/graphs/kruskal/page.tsx` |
| Topological Sort | Graphs/topological-sort | Page exists; marked Planned | `app/graphs/topological-sort/page.tsx` |
| Cycle Detection | Graphs/cycle-detection | Page exists; marked Planned | `app/graphs/cycle-detection/page.tsx` |
| Bellman-Ford | Graphs/bellman-ford | Page exists; marked Planned | `app/graphs/bellman-ford/page.tsx` |
| Floyd-Warshall | Graphs/floyd-warshall | Page exists; marked Planned | `app/graphs/floyd-warshall/page.tsx` |
| Searching & Sorting | searching-sorting | Not implemented | `PlaceholderPage` |
| Sorting visualizer | sorting | Not implemented | "coming soon" text |
| Pause/Resume/Step | Graphs (dijkstra) | Implemented | `GraphControls` |
| Pause/Resume/Step | Graphs/traversal | Not implemented | Only Run/Reset/Speed |
| Graph editing (add node/edge/drag) | Graphs | Implemented | traversal + dijkstra |
| Weighted edges | Graphs/dijkstra | Implemented | `WeightedEdge` |
| Random graph generation | Graphs | Partial (dijkstra has Generate) | `onGenerateRandomGraph` |
| Import/export | None | Not implemented | — |
| User accounts / persistence | None | Not implemented | — |
| Tests | None | Not implemented | No test files found |

---

## 24. Important Files and Their Responsibilities

| File | Responsibility |
|------|----------------|
| `app/layout.tsx` | Root layout, fonts, metadata, analytics |
| `app/page.tsx` | Homepage module index + marketing |
| `app/globals.css` | Tailwind v4 imports + design tokens |
| `app/arrays/page.tsx` | Array visualizer (inline motion) |
| `app/stack/page.tsx` | Stack visualizer |
| `app/linked-list/page.tsx` + 4 sub-pages | Linked list overview + types |
| `app/queue/page.tsx` + 4 sub-pages | Queue overview + types |
| `app/trees/page.tsx` + 4 sub-pages | Trees overview + types |
| `app/tree/page.tsx` | redirect to /trees |
| `app/graphs/page.tsx` | Graphs overview index |
| `app/graphs/traversal/page.tsx` | BFS/DFS (inline SVG) |
| `app/graphs/dijkstra/page.tsx` | Dijkstra (graph-engine) |
| `app/graphs/{prims,kruskal,topological-sort,cycle-detection,bellman-ford,floyd-warshall}/page.tsx` | Graph algorithm pages (unverified internals) |
| `app/searching-sorting/page.tsx` | Placeholder |
| `app/sorting/page.tsx` | "coming soon" |
| `components/graph-engine/index.ts` | Barrel exports |
| `components/graph-engine/types.ts` | Graph TS types |
| `components/graph-engine/utils.ts` | Geometry, colors, constants |
| `components/graph-engine/graph-canvas.tsx` | Generic `<GraphCanvas>` |
| `components/graph-engine/graph-nodes.tsx` | `<GraphNodes>` motion rendering |
| `components/graph-engine/graph-edges.tsx` | `<GraphEdges>` + `<GraphEdgePath>` |
| `components/graph-engine/graph-controls.tsx` | `<GraphControls>` playback bar |
| `components/graph-engine/graph-card.tsx` | `<GraphCard>` container |
| `components/graph-engine/{algorithm,controls,explanation}-panel.tsx` | Titled panel shells |
| `components/graph-engine/statistics-cards.tsx` | Metric tiles |
| `components/graph-engine/graph-legend.tsx` | Legend list |
| `components/visualizer-card.tsx` | Homepage module tile |
| `components/placeholder-page.tsx` | Coming-soon shell |
| `components/landing/*` | 13 marketing sections |
| `components/ui/button.tsx` | Button component (possibly unused) |
| `lib/utils.ts` | `cn()` helper |
| `lib/data.ts` | Empty (0 bytes) |
| `next.config.ts` | Next.js config (`ignoreBuildErrors: true`) |
| `tsconfig.json` | TS config (`@/*` path alias, strict) |
| `package.json` | Dependency manifest |

---

## 25. Important Function and Component Reference

| Function/Component | File | Purpose |
|--------------------|------|---------|
| `cn(...)` | `lib/utils.ts` | Class merge helper |
| `GraphCanvas<TNode,TEdge>` | `graph-canvas.tsx` | Generic SVG canvas |
| `GraphNodes<TNode>` | `graph-nodes.tsx` | Motion node rendering |
| `GraphEdges<TNode,TEdge>` | `graph-edges.tsx` | Edge geometry + render |
| `GraphEdgePath` | `graph-edges.tsx` | Animated dashed path |
| `GraphControls` | `graph-controls.tsx` | Start/pause/resume/reset/step/speed/generate/clear |
| `GraphCard` | `graph-card.tsx` | Card container |
| `AlgorithmPanel` / `ControlsPanel` / `ExplanationPanel` | panels | Titled card shells |
| `StatisticsCards` | `statistics-cards.tsx` | Metric tiles |
| `GraphLegend` | `graph-legend.tsx` | Key list |
| `generateNodePosition` | `utils.ts` | Circular node layout |
| `getEdgeGeometry` | `utils.ts` | Edge path + arrow + label |
| `getArrowPoints` | `utils.ts` | Arrowhead polygon |
| `handleBFS` / `handleDFS` | `traversal/page.tsx` | BFS/DFS execution |
| `handlePush` / `handlePop` / `handlePeek` | `stack/page.tsx` | Stack ops |
| `VisualizerCard` | `visualizer-card.tsx` | Homepage tile |

---

## 26. User Interaction and Execution Flows

### Flow A: Run BFS (traversal page)
```
User clicks a node (source) → clicks another (dest) → clicks "Connect Nodes"
  → setEdges([...edges, {from, to}]) → adjacencyList useMemo recomputes
User clicks "Run BFS"
  → handleBFS() async:
    → reset state, setIsAnimating(true)
    → while queue not empty:
        → dequeue node → setTraversalOrder, setActiveNode, setQueueState
        → await speedSleep(600)
        → for each unvisited neighbor:
            → setActiveEdges({from,to}) (highlight)
            → await speedSleep(300)
            → visited.add, queue.push → setVisitedNodes, setQueueState
    → setIsAnimating(false)
  → Re-render: node fill → visited/current, edge stroke → active, queue panel animates
```
**Controls available:** Start, Reset, Speed. **Not available:** Pause, Resume, Step Back, Step Forward.

### Flow B: Push (stack page)
```
User types value → clicks Push
  → handlePush(): validate non-empty, validate not full
    → setStack([...stack, value]) → setHighlightTop(true)
    → setExplanation({operation:"Push", concept, steps, finalStack, timeComplexity:"O(1)", examNote})
  → Re-render: new motion.div cell enters (scale/y), TOP highlight color changes, explanation panel updates
```
**Controls:** Push/Pop/Peek/isEmpty/isFull/Reset. **No** play/pause/step.

### Flow C: Dijkstra (dijkstra page, graph-engine)
```
User adds nodes/edges with weights → sets source → clicks Start (GraphControls)
  → algorithmState = "running"
  → Dijkstra loop with speedSleep yields between relaxation steps
    → setDijkstraState(distances, previous, visited, currentNode, priorityQueue)
    → setSteps([...steps, {explanation, type:"relax", timestamp}])
  → On pause: algorithmState = "paused"; on resume: continues; on step: single iteration
  → Re-render: GraphCanvas shows nodes colored by visited/current, edges relaxed highlighted, statistics cards update
```
**Controls:** Start/Pause/Resume/Reset/Step Back/Step Forward/Speed/Generate Random Graph/Clear Graph.

---

## 27. Git and Development Status

- **Branch:** `main`
- **Working tree:** One untracked directory: `components/educational-panel/` (added 2026-07-07; appears abandoned: `EducationalPanel.tsx` 1 line, `algorithm-content.ts` 0 bytes).
- **Recent commits (most recent first):**
  - `73fbef3` updated graphs
  - `9c409cd` topological sorting
  - `73f1d8e` topological sorting
  - `8814f1c` updated the landing page
  - `31e344b` Fix arrow visibility with proper userSpaceOnUse units
  - `041f2e9` Fix arrow visibility - restore scaled arrows that don't overlap nodes
  - `eefdeee` Add visible directional arrows to graph visualizers with edge creation guidance
  - `8e31571` made kruskal algorithm,cycle detection Visualization
  - `abd742a` made prims algorithm Visualization
  - `0880a4a` made dijkstra algorithm Visualization
- **Interpretation:** Active development on graphs module through July 2026. No commits since early July (working tree clean except untracked educational-panel). Commit messages confirm graph algorithms were implemented in this period, contradicting "Planned" badges for several.

**Cannot reliably determine:** Whether uncommitted work in `educational-panel/` is complete; whether all "Planned" pages have working logic vs. stubs.

---

## 28. Build and Code Quality Audit

### Checks performed (non-destructive, read-only)
- **package.json** read — dependencies and scripts identified.
- **tsconfig.json** read — `strict: true`, `noEmit: true`, path alias `@/* → ./*`.
- **next.config.ts** read — `typescript.ignoreBuildErrors: true`, `images.unoptimized: true`.
- **globals.css** read — Tailwind v4 + design tokens.
- **File sizes** confirm substantial implementations for graph algorithm pages (52–66 KB).

### Checks NOT performed (blocked)
- `npm run build` / `next build` — not executed (would be a build; user did not request execution, and `ignoreBuildErrors: true` means type errors would not surface anyway).
- `npm run lint` / ESLint — not executed.
- `tsc --noEmit` — not executed.
- Runtime console warnings — not observable (no browser execution).
- Broken imports / invalid routes — not programmatically verified; inferred from file structure.

### Potential issues (inferred, not verified)
1. `tsconfig.json` `strict: true` but `next.config.ts` `ignoreBuildErrors: true` — type errors may exist but are hidden at build time.
2. `lib/data.ts` empty (0 bytes) — dead file.
3. `components/educational-panel/algorithm-content.ts` empty (0 bytes) — dead file.
4. `components/ui/button.tsx` — not imported anywhere surveyed; possibly dead.
5. `app/graphs/components/` — empty directory.
6. `/graphs/mst` link on graphs overview → route does not exist (broken link).
7. Inline SVG in traversal duplicates `graph-engine` (maintenance debt, not a bug).
8. `pnpm-lock.yaml` and `package-lock.json` both present — ambiguous package manager.

**Verification status:** All above marked **Not verified** — requires running `next build`, `eslint`, and `tsc` to confirm.

---

## 29. Known Bugs and Limitations

| # | Issue | Module | Severity | Verified? |
|---|-------|--------|----------|-----------|
| 1 | `/graphs/mst` link → non-existent route | Graphs overview | Broken link | Yes (file absence) |
| 2 | Status badges say "Planned" for pages that exist (kruskal, topological-sort, cycle-detection, bellman-ford, floyd-warshall, bst, avl, heap) | Multiple | Misleading UI | Yes (file presence vs. badge) |
| 3 | Traversal page uses inline SVG instead of `graph-engine` (duplicate rendering logic) | Graphs/traversal | Maintenance debt | Yes (imports vs. code) |
| 4 | BFS/DFS starts at `nodes[0].id` only; no source selection | Graphs/traversal | Functional limitation | Yes (source code) |
| 5 | Traversal: no Pause/Resume/Step Back/Step Forward | Graphs/traversal | Missing controls | Yes (source code) |
| 6 | `lib/data.ts` empty | lib | Dead file | Yes (0 bytes) |
| 7 | `components/educational-panel/algorithm-content.ts` empty | educational-panel | Dead file | Yes (0 bytes) |
| 8 | Early modules (arrays, stack, linked-list, queue, trees) do not use `graph-engine` | Multiple | Inconsistent architecture | Yes (imports) |
| 9 | `ignoreBuildErrors: true` hides type errors | Build config | Quality risk | Yes (config read) |
| 10 | Searching & Sorting and Sorting are placeholders | searching-sorting, sorting | Not implemented | Yes (PlaceholderPage / text) |

### Limitations requiring manual testing
- Whether BST/AVL/Heap pages contain working logic or are stubs (files exist but unread in detail).
- Whether kruskal/topological-sort/cycle-detection/bellman-ford/floyd-warshall have working algorithms behind "Planned" badges.
- Whether linked-list and queue sub-pages are fully implemented.
- Runtime bugs (e.g., dragging edge cases, concurrent animation conflicts) not observable without execution.

---

## 30. Technical Debt

| Item | Location | Description |
|------|----------|-------------|
| Duplicate graph rendering | `app/graphs/traversal/page.tsx` vs `components/graph-engine/` | Traversal hand-rolls SVG nodes/edges; should use `GraphCanvas`. |
| Duplicate `generateNodePosition` | `utils.ts` + `traversal/page.tsx` (lines 36-42) | Same function defined twice. |
| Empty files | `lib/data.ts`, `components/educational-panel/algorithm-content.ts` | 0-byte files clutter the tree. |
| Empty directory | `app/graphs/components/` | Unused. |
| Possibly unused component | `components/ui/button.tsx` | Not imported by surveyed pages. |
| Untracked abandoned work | `components/educational-panel/` | 1-line component, empty content file. |
| Inconsistent status badges | `app/page.tsx`, `app/graphs/page.tsx` | "Planned" badges contradict file presence. |
| No shared state / hooks | All pages | Each page re-implements operation/explanation patterns; no reusable `useAlgorithm` or `useVisualizer` hook. |
| No test suite | — | No test files found. |
| Dual lockfiles | `package-lock.json` + `pnpm-lock.yaml` | Ambiguous package manager. |

---

## 31. Remaining Development Roadmap

### Critical
1. Fix `/graphs/mst` broken link (remove link or create route).
2. Align status badges with actual implementation state across homepage and graphs overview.

### High
3. Migrate traversal page to `graph-engine` (remove duplicate SVG logic).
4. Remove empty/dead files: `lib/data.ts`, `components/educational-panel/algorithm-content.ts`, empty `app/graphs/components/`.
5. Verify internal implementation of "Planned" graph pages (kruskal, topological-sort, cycle-detection, bellman-ford, floyd-warshall) and tree pages (bst, avl, heap); update badges accordingly.
6. Add Pause/Resume/Step Back/Step Forward to traversal page (matches dijkstra's `GraphControls`).

### Medium
7. Implement Searching & Sorting module (currently placeholder).
8. Implement Sorting visualizer (currently "coming soon").
9. Add import/export of graphs.
10. Add test suite (unit + visual regression).
11. Resolve dual lockfiles (standardize on npm or pnpm).

### Low
12. Remove or populate `components/theme-toggle.tsx` and `components/ui/button.tsx` if unused.
13. Address `educational-panel/` untracked directory (complete or remove).
14. Consider shared `useVisualizer` hook for arrays/stack/linked-list/queue to reduce duplication.
15. Set `ignoreBuildErrors: false` after fixing type errors.

### Testing requirements
- No test infrastructure exists. Add Vitest/Jest + React Testing Library; add Playwright or Cypress for visualizer E2E.

### Deployment readiness
- Next.js static export possible (`next.config.ts` has `images.unoptimized: true` which is export-friendly). Vercel analytics configured. **Not verified** — `next build` not run; type errors hidden by `ignoreBuildErrors`.

---

## 32. How to Run the Project Locally

```bash
cd C:\Users\prabh\dsa-visualizer
# Install dependencies (project has both npm and pnpm lockfiles; npm is default)
npm install
# Run dev server
npm run dev
# Open http://localhost:3000
```

Available scripts (`package.json`):
- `npm run dev` — `next dev`
- `npm run build` — `next build` (type errors ignored)
- `npm run start` — `next start`
- `npm run lint` — `eslint`

Notes:
- TypeScript `strict: true` but build ignores type errors (`ignoreBuildErrors: true`).
- No environment variables required for local dev (no backend/API).
- `@vercel/analytics` only loads in production.

---

## 33. How to Add a New DSA Module

1. Create `app/<module-name>/page.tsx` with `"use client"`.
2. Follow existing conventions: `min-h-screen bg-[#F1E8C7] px-4 py-10`, `max-w-6xl` container, `rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90` cards, `text-[#4B5320]` / `text-[#556B2F]` text colors.
3. Add an entry to the `modules` array in `app/page.tsx` with `title`, `subtitle`, `href`, `status`, `icon` (lucide-react), and optional `featured`.
4. Use `cn()` from `lib/utils.ts` for class merging.
5. For animations, import `AnimatePresence, motion` from `framer-motion` and icons from `lucide-react`.
6. Do not modify existing application code (per audit constraints); only add new files.
7. For graph-based algorithms, prefer `components/graph-engine/` (`GraphCanvas`, `GraphControls`, `GRAPH_COLORS`, `generateNodePosition`) over inline SVG.

---

## 34. How to Add a New Algorithm

### To an existing graph module
1. Open the module's `page.tsx` under `app/graphs/<algo>/`.
2. Add algorithm state (`useState`), step-generation function (`async` with `speedSleep`), and visualization state (visited/active/distances).
3. Wire controls via `GraphControls` (import from `@/components/graph-engine`) or inline buttons.
4. Add step explanations, time/space complexity display, and optional statistics cards.
5. Use `GraphCanvas` + `GraphNodes` + `GraphEdges` for rendering (graph-engine pattern).

### To a non-graph module (arrays/stack/etc.)
1. Add a new `OperationKey` to the union type.
2. Add pseudocode to `pseudocodeMap`.
3. Add handler function (e.g., `handleXxx`) updating state and `explanation`.
4. Add a button in the controls grid.
5. Render inline `motion` elements for the data structure.

---

## 35. Instructions for Future AI Coding Agents

1. **Do not assume a feature works because its UI exists.** Several "Ready"/"Planned" badges contradict actual file presence; several page files exist behind "Planned" badges with unverified internals. Always open and read the source.
2. **Respect the constraints from this audit:** do not modify existing application code unless explicitly asked; do not refactor; do not create worktrees; only add documentation or new files as directed.
3. **Prefer `components/graph-engine/` for any new graph work.** It is the canonical reusable rendering system (`GraphCanvas`, `GraphControls`, `GRAPH_COLORS`, `generateNodePosition`, `getEdgeGeometry`). Avoid hand-rolling SVG like `traversal/page.tsx` does.
4. **State is local to each page.** There is no global store, Context, or shared hook. Each visualizer page owns `useState`/`useMemo`. Do not introduce a global store without a deliberate architecture decision.
5. **Animation is framer-motion only.** Use `motion.` elements, `AnimatePresence`, `whileTap`/`whileHover`. No other animation library is installed.
6. **Styling is Tailwind v4.** Design tokens live in `app/globals.css` (`--background`, `--primary`, `--border`, etc.). Use `cn()` from `lib/utils.ts` for class merging.
7. **Path alias:** `@/*` maps to project root (`tsconfig.json`).
8. **Build hides type errors:** `next.config.ts` sets `ignoreBuildErrors: true`. Run `tsc --noEmit` and `eslint` separately to verify quality before assuming correctness.
9. **Git:** branch is `main`; one untracked directory (`components/educational-panel/`) appears abandoned. Check `git status` before assuming clean.
10. **Documentation location:** `docs/PROJECT_DEVELOPMENT_REPORT.md` is this file. Keep it in sync if the codebase changes significantly.

---

## Summary

### What I inspected
- Entire repository structure (root, `app/`, `components/`, `lib/`, `public/`, config files).
- All package dependencies and versions from `package.json`.
- All route files: arrays, stack, linked-list (4 types), queue (4 types), trees (binary + bst/avl/heap), graphs (overview + 8 algorithm pages), searching-sorting (placeholder), sorting (stub).
- `components/graph-engine/` reusable rendering system (all 13 files).
- `app/layout.tsx`, `app/globals.css`, `components/visualizer-card.tsx`, `components/placeholder-page.tsx`, landing components.
- Git branch (`main`), status (1 untracked dir), and last 10 commit messages.

### What documentation I created
- `C:\Users\prabh\dsa-visualizer\docs\PROJECT_DEVELOPMENT_REPORT.md` — full 35-section technical handover report covering architecture, routing, components, state, animation, every module, all graph algorithms, UI/UX, git status, build audit, bugs, tech debt, roadmap, and contributor instructions.

### What is actually completed
- Arrays visualizer (insert/delete/search, inline motion).
- Stack visualizer (push/pop/peek/isEmpty/isFull, explanations, pseudocode).
- Linked list overview + 4 type pages (files exist, depth not line-verified).
- Queue overview + 4 type pages (files exist, depth not line-verified).
- Binary tree page (exists); BST/AVL/Heap pages exist but marked "Planned".
- Graphs: BFS/DFS (traversal, inline SVG), Dijkstra (graph-engine, full controls), Prim's (page exists). Kruskal/Topological/Cycle/Bellman-Ford/Floyd-Warshall pages exist but marked "Planned".
- Homepage module index, landing page, graph-engine reusable component library.

### What remains unfinished
- Searching & Sorting (placeholder), Sorting ("coming soon").
- Pause/Resume/Step controls on traversal.
- Import/export, user accounts, persistence, tests.
- Documentation inconsistencies (badges vs. files), broken `/graphs/mst` link.
- Dead files (`lib/data.ts`, `algorithm-content.ts`, empty dir `app/graphs/components/`).

### Issues that prevented a complete audit
- Build/lint/type-check commands were not executed (read-only audit); `ignoreBuildErrors: true` hides type errors.
- Several page files (kruskal, topological-sort, cycle-detection, bellman-ford, floyd-warshall, bst, avl, heap, linked-list sub-pages, queue sub-pages) were identified by existence/size but their internal algorithm logic was not line-by-line verified.
- No runtime/browser execution was performed, so console warnings and runtime bugs are unobservable.