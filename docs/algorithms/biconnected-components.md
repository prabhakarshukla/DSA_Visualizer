# Biconnected Components (Tarjan's Algorithm)

## Problem Statement

Given an undirected graph, find all **vertex-biconnected components (BCCs)**. A biconnected component is a maximal subgraph such that removing any single vertex (and its incident edges) does not disconnect the subgraph. Equivalently, every pair of edges in a BCC lies on a common simple cycle.

## Definitions

### Vertex-Biconnected Components

Two edges belong to the same BCC if they lie on a common simple cycle. A BCC can be:
- A maximal 2-connected subgraph (no articulation point inside)
- A single bridge edge (forms a BCC of its own)
- A single isolated vertex (trivial BCC with no edges)

### Articulation Points

An articulation point (cut vertex) is a vertex whose removal increases the number of connected components. A vertex belongs to multiple BCCs if and only if it is an articulation point.

### Bridges

A bridge is an edge whose removal increases the number of connected components. Every bridge forms a BCC containing exactly that edge.

### Vertex-Biconnectivity vs Edge-Biconnectivity

| Aspect | Vertex-Biconnectivity | Edge-Biconnectivity |
|--------|----------------------|---------------------|
| What stays connected | Removing any single **vertex** | Removing any single **edge** |
| Key concept | Articulation points | Bridges |
| Algorithm | Tarjan's BCC (edge stack) | Tarjan's bridge-finding (low-link) |
| A bridge forms... | A BCC with that single edge | A BCC of size ≥ 2 edges |

This visualizer implements **vertex-biconnected components**.

## DFS Discovery Time and Low-Link Values

During DFS traversal:

### Discovery Time (`discovery[u]`)
The time at which vertex `u` is first visited by DFS. Discovery times are assigned incrementally starting from 0.

### Low-Link Value (`low[u]`)
The earliest discovery time reachable from vertex `u` or its DFS subtree using:
- Tree edges (forward edges in the DFS tree)
- At most one back edge

Computed as:
```
low[u] = min(
  discovery[u],
  discovery[v] for each back edge (u, v) to an ancestor,
  low[v] for each tree edge (u, v) where v is a child
)
```

## Edge-Stack Approach

Tarjan's algorithm maintains a stack of edges. During DFS:

1. **Tree edge** `(u, v)`: push onto the edge stack before recursing into `v`.
2. **Back edge** `(u, v)` to an ancestor: push onto the edge stack.
3. **Component extraction**: When `low[v] >= discovery[u]` after returning from child `v`, pop edges from the stack until edge `(u, v)` is popped. All popped edges form one BCC.

This works because edges above `(u, v)` on the stack are exactly those in the subtree of `v` that cannot reach any ancestor of `u`, meaning they form a maximal biconnected subgraph separated by articulation point `u`.

## Pseudocode

```
function tarjanBCC(graph, startVertex):
    time = 0
    discovery = {}
    low = {}
    parent = {}
    edgeStack = []
    bccs = []
    articulationPoints = set()
    for each vertex v in graph:
        if v not visited:
            dfs(v)
    return bccs, articulationPoints

function dfs(u):
    visited.add(u)
    discovery[u] = low[u] = time++
    children = 0
    for each neighbor v of u:
        if v not visited:
            parent[v] = u
            children += 1
            push edge (u,v) onto edgeStack
            dfs(v)
            low[u] = min(low[u], low[v])
            if low[v] >= discovery[u]:
                u is articulation point (unless root with one child)
                pop edges from stack until (u,v) -> forms one BCC
        else if v != parent[u] and discovery[v] < discovery[u]:
            low[u] = min(low[u], discovery[v])
            push edge (u,v) onto edgeStack
    if u is root and children > 1:
        u is articulation point
```

## Articulation Points

- **Non-root vertex** `u`: articulation point if it has a child `v` such that `low[v] >= discovery[u]`.
- **DFS root**: articulation point only if it has more than one child in the DFS tree.

A root with only one DFS child is **not** an articulation point — removing it leaves the tree connected through its single subtree.

## Worked Example

Consider this default graph:

```
Vertices: {1, 2, 3, 4, 5, 6, 7}
Edges: (1,2), (2,3), (3,4), (4,5), (5,2), (5,6), (6,1), (4,7)
```

This graph contains:
- A cycle `1-2-5-6-1` (BCC #1)
- A cycle `2-3-4-5-2` (BCC #2)
- Bridge edge `(5, 6)` — actually part of cycle `1-2-5-6-1`
- Bridge edge `(4, 7)` (BCC with single edge)

Starting DFS from vertex 1:

```
Visit 1: discovery[1]=0, low[1]=0
  Tree edge (1,2): push onto stack
  Visit 2: discovery[2]=1, low[2]=1
    Tree edge (2,3): push onto stack
    Visit 3: discovery[3]=2, low[3]=2
      Tree edge (3,4): push onto stack
      Visit 4: discovery[4]=3, low[4]=3
        Tree edge (4,5): push onto stack
        Visit 5: discovery[5]=4, low[5]=4
          Tree edge (5,2): skip (2 is parent)
          Tree edge (5,6): push onto stack
          Visit 6: discovery[6]=5, low[6]=5
            Back edge (6,1): discovery[1]=0 < discovery[6], push edge
            low[6] = min(5, 0) = 0
            Return to 5: low[5] = min(4, 0) = 0
            low[6]=0 < discovery[5]=4, no component
          Back edge? No more neighbors for 6
          Return to 5
        Tree edge (4,7): push onto stack
        Visit 7: discovery[7]=6, low[7]=6
          No unvisited neighbors
          Return to 4: low[4] = min(3, 6) = 3
          low[7]=6 >= discovery[4]=3: articulation point 4
          Pop edges through (4,7): BCC #1 = [(4,7)] — bridge
        Return to 5 from 4: low[5] = min(0, 3) = 0
        low[4]=3 >= discovery[5]=4? No (3 < 4), no component
      Return to 3 from 4: low[3] = min(2, 3) = 2
      low[4]=3 >= discovery[3]=2: articulation point 3
      Pop edges through (3,4): BCC #2 = [(3,4),(4,5),(5,2),(2,3)] — cycle
      Return to 2 from 3: low[2] = min(1, 2) = 1
    Tree edge? No more neighbors of 2 except 1 (parent), 5 (visited, discovery[5]=4 > discovery[2]=1, skip)
    Back edge (2,5): discovery[5]=4 > discovery[2]=1, not a back edge to ancestor
    Return to 1 from 2: low[1] = min(0, 1) = 0
    low[2]=1 >= discovery[1]=0: articulation point? Root 1 has only 1 child (2), so NO
    Pop edges through (1,2): BCC #3 = [(1,2),(2,5),(5,6),(6,1)] — cycle
```

**Final results:**
- BCC #1: `[(4,7)]` — bridge edge
- BCC #2: `[(3,4),(4,5),(5,2),(2,3)]` — cycle 2-3-4-5-2
- BCC #3: `[(1,2),(2,5),(5,6),(6,1)]` — cycle 1-2-5-6-1
- Articulation points: `{3, 4}`

## Disconnected Graphs

The algorithm runs DFS from every unvisited vertex, so each connected component is processed independently. Each component produces its own set of BCCs.

## Isolated Vertices

A vertex with no edges is an isolated vertex. It forms a trivial BCC containing no edges. These are reported as separate entries in the BCC output.

## Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(V + E) | Each vertex visited once, each edge processed once |
| Space | O(V + E) | Edge stack, discovery/low/parent arrays, adjacency list |

## Visualization Behavior

### DFS Traversal Order

Vertices are discovered in DFS order. Each discovery shows:
- The current vertex being visited
- Its discovery time and low-link value

### Edge Stack

Edges are pushed onto the stack as tree edges or back edges are traversed. The stack contents are displayed so you can see which edges belong to the current component being built.

### Component Extraction

When `low[child] >= discovery[parent]`, edges are popped from the stack until the tree edge `(parent, child)` is reached. The popped edges form one BCC and are highlighted with a distinct color.

### Articulation Points

Articulation points are highlighted in red when identified. A vertex is marked as an articulation point as soon as the condition `low[child] >= discovery[vertex]` is satisfied.

## Comparison with Other Graph Algorithms

| Algorithm | Purpose | Key Structure | Complexity |
|-----------|---------|---------------|------------|
| BFS/DFS | Graph traversal | Queue/Stack | O(V + E) |
| Cycle Detection | Find cycles | DFS with coloring | O(V + E) |
| Prim's / Kruskal | Minimum Spanning Tree | Priority queue / Union-Find | O(E log V) |
| Dijkstra | Shortest paths | Priority queue | O(E log V) |
| Bellman-Ford | Shortest paths with negative weights | Edge relaxation | O(VE) |
| **Tarjan's BCC** | **Biconnected components** | **Edge stack + low-link** | **O(V + E)** |
