# Project Architecture — DSA Visualizer Lite

## Next.js App Router Architecture

DSA Visualizer Lite uses Next.js 16 with the App Router. The file-system routing convention means every `page.tsx` under `app/` becomes a route:

```
app/
├── layout.tsx              # Root layout: fonts, metadata, analytics
├── page.tsx                # Homepage: module index cards
├── globals.css             # Tailwind v4 imports + design tokens
├── arrays/page.tsx         # Array visualizer
├── stack/page.tsx          # Stack visualizer
├── linked-list/page.tsx    # Linked list overview
├── linked-list/singly/page.tsx  # Singly linked list
├── ...                     # (other linked-list types)
├── queue/page.tsx          # Queue overview
├── queue/linear/page.tsx   # Linear queue
├── ...                     # (other queue types)
├── trees/page.tsx          # Trees overview
├── trees/binary/page.tsx   # Binary tree
├── ...                     # (other tree types)
├── graphs/page.tsx         # Graphs overview index
├── graphs/traversal/page.tsx   # BFS/DFS
├── graphs/dijkstra/page.tsx    # Dijkstra
├── graphs/prims/page.tsx       # Prim's
├── graphs/kruskal/page.tsx     # Kruskal's
├── graphs/topological-sort/page.tsx
├── graphs/cycle-detection/page.tsx
├── graphs/bellman-ford/page.tsx
├── graphs/floyd-warshall/page.tsx
├── searching-sorting/page.tsx  # Placeholder (not implemented)
├── sorting/page.tsx         # Placeholder (not implemented)
└── tree/page.tsx           # Redirects to /trees
```

Every visualizer page is a `"use client"` component. This means they run entirely in the browser and manage their own state with React hooks.

## How Pages, Components, and Reusable Libraries Interact

### Pages Own All State

Each visualizer page is self-contained. It declares its own `useState` hooks for the data structure, algorithm state, UI state, and explanation data. There is no global store (no Redux, Zustand, or Context) shared between pages. Navigating between modules resets all state.

### Reusable Component Library: `components/graph-engine/`

Added in July 2026, this is a generic graph rendering system used by graph algorithm pages. It exports:

| Export | Purpose |
|--------|---------|
| `GraphCanvas<TNode, TEdge>` | Generic SVG canvas wrapper with card, header, and mouse handlers |
| `GraphNodes<TNode>` | Renders nodes as `motion.g` elements with hover animation |
| `GraphEdges<TNode, TEdge>` | Resolves edge geometry and calls a consumer `renderEdge` callback |
| `GraphEdgePath` | Animated dashed path for active edges |
| `GraphControls` | Full playback bar: start, pause, resume, reset, step back, step forward, speed, generate random graph, clear |
| `GraphCard` | Styled bordered container |
| `AlgorithmPanel`, `ControlsPanel`, `ExplanationPanel` | Titled card shells |
| `StatisticsCards` | Metric tiles with tone variants (default, accent, warning, success) |
| `GraphLegend` | Key/indicator legend list |
| `GRAPH_COLORS`, `NODE_RADIUS`, stroke width constants | Shared design tokens |
| `generateNodePosition`, `getEdgeGeometry`, `getArrowPoints`, `toSvgPoint` | Geometry utilities |

### How a Page Uses Graph-Engine (Example: Dijkstra)

```tsx
import { ControlsPanel, GraphCanvas, GraphControls, GRAPH_COLORS, ... } from "@/components/graph-engine";

export default function DijkstraPage() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<WeightedEdge[]>([]);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");

  return (
    <GraphCanvas
      nodes={nodes}
      edges={edges}
      getNodePoint={(n) => ({ x: n.x, y: n.y })}
      renderEdge={({ edge, geometry }) => <GraphEdgePath ... />}
      renderNode={({ node, point }) => <motion.circle ... />}
    >
      <GraphControls ... />
    </GraphCanvas>
  );
}
```

## How Graph-Engine Is Structured

```
components/graph-engine/
├── index.ts              # Barrel re-exporting all modules
├── types.ts              # Point, EdgeGeometry, GraphStatisticItem, GraphLegendItem
├── utils.ts              # NODE_RADIUS, GRAPH_COLORS, generateNodePosition,
│                         # getEdgeGeometry, getArrowPoints, toSvgPoint
├── graph-canvas.tsx      # Generic <GraphCanvas<TNode, TEdge>> wrapper
├── graph-nodes.tsx       # <GraphNodes> motion node rendering
├── graph-edges.tsx       # <GraphEdges> geometry + <GraphEdgePath> animated path
├── graph-card.tsx        # <GraphCard> styled container
├── graph-controls.tsx    # <GraphControls> playback bar
├── controls-panel.tsx    # <ControlsPanel> titled card
├── algorithm-panel.tsx   # <AlgorithmPanel> titled card
├── explanation-panel.tsx # <ExplanationPanel> titled card
├── statistics-cards.tsx  # <StatisticsCards> metric tiles
└── graph-legend.tsx      # <GraphLegend> key/indicator list
```

**Key design:** `GraphCanvas<TNode, TEdge>` is generic over node and edge shapes. The consumer supplies `getNodePoint`, `renderEdge`, and `renderNode` callbacks, which decouples geometry from algorithm state.

**Adoption status:** Only `dijkstra` fully uses `GraphCanvas`/`GraphNodes`/`GraphEdges`. Other graph pages (prims, kruskal, traversal, etc.) import `GRAPH_COLORS` and constants but render their own inline SVG, duplicating the engine's functionality.

## How Algorithm State and Visualization Are Connected

### The Execution Loop (Graph Algorithm Example)

Each graph algorithm page follows this pattern:

1. **State declaration** — `useState` for nodes, edges, algorithm state (idle/running/paused/completed), distances, visited set, current node, etc.
2. **Derived values** — `useMemo` for adjacency list, shortest path edges, etc.
3. **Async execution function** — an `async` function (e.g., `handleDijkstra`) that:
   - Resets state
   - Sets `algorithmState` to `"running"`
   - Iterates through algorithm steps
   - After each step, updates React state (`setDistances`, `setVisited`, `setCurrentNode`, etc.)
   - Calls `await speedSleep(ms)` to yield to React between steps
   - Sets `algorithmState` to `"completed"` when done
4. **Speed control** — `getSpeedMultiplier("slow"|"medium"|"fast")` returns 1.8x, 1x, or 0.5x, applied to sleep durations
5. **Rendering** — Graph-engine or inline SVG reads the current state and renders nodes/edges with appropriate colors (default, visited, current, completed)

### Example: BFS Step Flow

```
User clicks "Run BFS"
  → handleBFS() async
    → setIsAnimating(true), reset visited/queue
    → while queue not empty:
        → dequeue node → setTraversalOrder, setActiveNode, setQueueState
        → await sleep(ms)          ← React re-renders here
        → for each unvisited neighbor:
            → setActiveEdges(...)  ← highlight edge
            → await sleep(ms)
            → mark visited → setVisitedNodes
    → setIsAnimating(false)
  → Re-render: nodes change color, edges highlight, queue panel updates
```

## Data Flow: User Input → Algorithm → Rendering

```
User Action
  → Event Handler (onClick, onDrag, keypress)
  → React State Update (useState setter)
  → Component Re-render
  → Algorithm Execution (async function with sleep yields)
  → More State Updates (step results)
  → More Re-renders
  → SVG/DOM Update (node colors, edge highlights, text)
  → User Sees New Frame
```

### Concrete Example: Click "Run BFS"

1. **User Action** — clicks "Run BFS" button
2. **Event Handler** — `handleBFS()` is called
3. **State Update** — `setVisitedNodes([startNode])`, `setQueueState({queue: [startNode], dequeued: []})`, `setIsAnimating(true)`
4. **Algorithm Execution** — `while` loop dequeues nodes, marks neighbors visited, pushes to queue
5. **Step Generation** — each dequeue/visit is a step; `speedSleep` pauses between steps so the user can see it
6. **UI Update** — React re-renders; `GraphCanvas` reads `visitedNodes` and `activeNode` and applies fill colors; queue panel shows current queue contents
7. **Final Result** — when the queue is empty, `algorithmState` becomes `"idle"` and the final traversal order is displayed

## Animation System

All animation uses **Framer Motion**:

- `motion.div`, `motion.circle`, `motion.line`, `motion.path` — animated elements
- `AnimatePresence` — enter/exit animations for conditional elements
- `whileTap`, `whileHover` — interactive feedback
- `animate` prop — property animations (opacity, scale, position)
- `transition` — timing and easing

Graph-engine nodes use `motion.g` with `initial={{scale: 0.8, opacity: 0}}` → `animate={{scale: 1, opacity: 1}}` and `whileHover={{scale: 1.12}}`.

## What Is NOT in the Architecture

- **No backend** — no API routes, no server-side logic
- **No database** — no persistence; refreshing the page loses all data
- **No authentication** — no user accounts or login
- **No global state** — no Context, Redux, or Zustand; each page is independent
- **No graph library** — no D3, Cytoscape, or VisX; all graph rendering is custom