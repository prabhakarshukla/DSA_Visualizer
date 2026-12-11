# Project Overview — DSA Visualizer Lite

## What is DSA Visualizer Lite?

DSA Visualizer Lite is a web application that teaches Data Structures and Algorithms (DSA) through interactive, step-by-step visualizations. Instead of reading static text or watching pre-recorded videos, users can build data structures (arrays, stacks, queues, linked lists, trees, graphs) and run algorithms on them while watching animated state changes in real time.

Each visualizer shows:

- The data structure or graph being manipulated
- Controls to run operations (push, pop, insert, delete, traverse, find shortest path, etc.)
- Live explanations of what the algorithm is doing at each step
- Pseudocode that matches the running code
- Time and space complexity information
- Animation controls (play, pause, step forward, step backward, speed)

## What Problem It Solves

Learning DSA from textbooks can be abstract. Students often struggle to visualize how pointers move in a linked list, how elements shift in an array during insertion, or how a graph traversal explores nodes. DSA Visualizer Lite makes these concepts concrete by:

1. **Showing state changes live** — every insertion, deletion, or traversal step is animated
2. **Explaining in plain language** — concepts are written in simple, conversational text (including Hinglish — Hindi + English mix — for accessibility)
3. **Connecting pseudocode to execution** — the pseudocode panel highlights which line is currently executing
4. **Reinforcing complexity analysis** — time and space complexity are shown alongside each operation

## Major Modules

| Module | Route | What It Teaches |
|--------|-------|-----------------|
| Arrays | `/arrays` | Insert, delete, search in an indexed collection |
| Stack | `/stack` | LIFO: push, pop, peek, overflow, underflow |
| Linked List | `/linked-list/*` | Singly, doubly, circular, doubly-circular node linking |
| Queue | `/queue/*` | FIFO: linear, circular, deque, priority queue |
| Trees | `/trees/*` | Binary tree, BST, AVL, heap — hierarchy, traversals, balancing |
| Graphs | `/graphs/*` | BFS, DFS, Dijkstra, Prim's, Kruskal's, topological sort, cycle detection, Bellman-Ford, Floyd-Warshall |

## How a User Interacts With an Algorithm Visualizer

A typical user flow looks like this:

1. **Open a module** — from the homepage, click on a data structure (e.g., "Graphs")
2. **Choose an algorithm** — from the module overview, pick an algorithm (e.g., "Dijkstra's Algorithm")
3. **Build the input** — click on the canvas to add nodes, click nodes to connect them with edges, set weights
4. **Run the algorithm** — click "Start" or "Run" to begin step-by-step execution
5. **Watch the animation** — nodes light up, edges highlight, values update as the algorithm progresses
6. **Read the explanation** — the explanation panel describes what is happening at each step
7. **Control playback** — pause, resume, step forward/backward, adjust speed
8. **Reset** — clear the visualization and start over with a new input

## Technology Stack

| Technology | Version | Role |
|------------|---------|------|
| Next.js | 16.2.6 | App Router framework; handles routing, server-side rendering, and static page generation |
| React | 19 | UI library; components, state management, event handling |
| TypeScript | 5 | Static type checking; catches bugs before runtime |
| Tailwind CSS | 4 | Utility-first styling; colors, spacing, layout |
| Framer Motion | 12 | Animations; enter/exit, hover, tap effects, step-by-step transitions |
| Lucide React | 1.16 | Icon set; buttons, status indicators, decorative icons |
| Vercel Analytics | 1.6.1 | Production-only web analytics |
| shadcn / class-variance-authority / clsx / tailwind-merge | — | UI component primitives and class-merging utility |

## Key Design Decisions

- **No build step required for the visualizer logic** — all algorithm code runs in the browser
- **No external graph library** — graph layout, edges, and arrows are hand-rolled in `components/graph-engine/`
- **No global state management** — each visualizer page owns its own React state; no Redux or Zustand
- **Client-side only** — no backend, no database, no user accounts; everything runs in the browser