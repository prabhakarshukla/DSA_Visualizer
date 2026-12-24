import type { BeginnerGuideData } from "@/components/learning/beginner-guide-panel";

export const GRAPH_BEGINNER_GUIDES: Record<string, BeginnerGuideData> = {
  traversal: {
    id: "traversal",
    title: "Graph Traversal (BFS & DFS)",
    overview: {
      problem: "Visit every reachable vertex in a graph systematically without getting stuck in loops.",
      whyNeeded: "Graphs can have cycles and multiple paths between vertices, so simple linear loops cannot explore them safely.",
      whereUseful: "Social network friend suggestions (BFS), web crawlers, maze solving (DFS), and finding connected components.",
      limitations: "BFS uses extra memory for its queue on wide graphs; DFS does not guarantee shortest paths in unweighted graphs.",
    },
    prerequisites: [
      { term: "Vertex (Node)", definition: "A point or entity in a graph (e.g., a city or person)." },
      { term: "Edge", definition: "A connection between two vertices." },
      { term: "Visited Set", definition: "A record of vertices already seen so we never process the same vertex twice." },
      { term: "Queue (FIFO) / Stack (LIFO)", definition: "BFS uses a First-In-First-Out queue for level-by-level exploration; DFS uses a Last-In-First-Out stack/recursion." },
    ],
    intuition: {
      analogy: "BFS is like ripples spreading outward in a pond (all neighbors 1 step away, then 2 steps away). DFS is like exploring a maze by walking down one corridor until a dead end, then backtracking.",
      steps: [
        "Pick a starting vertex and mark it as visited.",
        "For BFS: enqueue the start vertex, repeatedly dequeue a vertex, and enqueue its unvisited neighbors.",
        "For DFS: visit a vertex, recursively explore its first unvisited neighbor, and backtrack when none remain.",
        "Stop when all reachable vertices have been visited.",
      ],
    },
    dryRun: {
      title: "BFS on 4 vertices (1-2, 1-3, 2-4) starting at 1",
      initialState: "Queue: [1], Visited: {1}, Order: []",
      steps: [
        "Dequeue 1 → Order: [1]. Unvisited neighbors 2, 3 → Queue: [2, 3], Visited: {1, 2, 3}.",
        "Dequeue 2 → Order: [1, 2]. Unvisited neighbor 4 → Queue: [3, 4], Visited: {1, 2, 3, 4}.",
        "Dequeue 3 → Order: [1, 2, 3]. No unvisited neighbors.",
        "Dequeue 4 → Order: [1, 2, 3, 4]. Queue empty.",
      ],
      finalResult: "BFS Order: 1 → 2 → 3 → 4",
    },
    glossary: [
      { label: "Visited Nodes", meaning: "Vertices already discovered so they are not revisited in cycles." },
      { label: "Queue / Recursion Stack", meaning: "Pending vertices waiting to be explored next." },
      { label: "Active Edge", meaning: "The connection currently being inspected from the active vertex." },
      { label: "Traversal Order", meaning: "Exact sequence in which vertices were processed." },
    ],
    complexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)",
      reasoning: "Every vertex (V) is marked visited once and every edge (E) is inspected at most once (twice in undirected graphs). The visited set and queue/stack hold at most V vertices.",
    },
    edgeCases: [
      "Disconnected graphs: starting from one vertex only visits its connected component.",
      "Cycles: handled safely because visited vertices are skipped.",
      "Empty graph: 0 steps executed.",
    ],
    knowledgeCheck: [
      {
        question: "Why does BFS find the shortest path (fewest edges) in an unweighted graph while DFS does not?",
        options: [
          "BFS explores all vertices at distance d before any vertex at distance d + 1",
          "DFS cannot handle graphs with more than 5 nodes",
          "BFS sorts edges by weight first",
          "DFS skips unvisited neighbors",
        ],
        correctIndex: 0,
        explanation: "Because BFS uses a FIFO queue, vertices are discovered in non-decreasing order of edge distance from the source.",
      },
      {
        question: "What happens if we remove the Visited set on a graph with a cycle?",
        options: [
          "The algorithm runs faster",
          "The traversal can loop infinitely around the cycle",
          "It automatically finds a minimum spanning tree",
          "Nothing changes",
        ],
        correctIndex: 1,
        explanation: "Without tracking visited vertices, BFS/DFS will repeatedly revisit vertices in the cycle.",
      },
    ],
  },
  "topological-sort": {
    id: "topological-sort",
    title: "Topological Sort (Kahn's Algorithm)",
    overview: {
      problem: "Order the vertices of a Directed Acyclic Graph (DAG) so every directed edge u → v places u before v.",
      whyNeeded: "Tasks with prerequisites (like course schedules or build targets) must execute only after all dependencies finish.",
      whereUseful: "Build systems (Make/Webpack), course prerequisite planners, and package dependency resolution.",
      limitations: "Impossible if the graph contains a cycle (circular dependency).",
    },
    prerequisites: [
      { term: "Directed Edge (u → v)", definition: "A one-way dependency meaning u must come before v." },
      { term: "Indegree", definition: "Number of incoming edges into a vertex (how many prerequisites it still waits on)." },
      { term: "DAG", definition: "Directed Acyclic Graph — a directed graph with no cycles." },
      { term: "Zero-Indegree Queue", definition: "Vertices whose prerequisites are all satisfied (indegree = 0)." },
    ],
    intuition: {
      analogy: "Like taking college courses: you first take courses with 0 prerequisites. Each time you pass a course, it unlocks the next courses that depended on it.",
      steps: [
        "Count incoming edges (indegree) for every vertex.",
        "Put all vertices with indegree 0 into a queue.",
        "Pop a vertex from the queue, add it to the output order, and reduce its neighbors' indegrees by 1.",
        "Whenever a neighbor's indegree drops to 0, push it into the queue.",
      ],
    },
    dryRun: {
      title: "Edges: 1→3, 2→3, 3→4",
      initialState: "Indegrees: 1:0, 2:0, 3:2, 4:1 | Queue: [1, 2]",
      steps: [
        "Pop 1 → Order: [1]. Decrement indegree[3] to 1.",
        "Pop 2 → Order: [1, 2]. Decrement indegree[3] to 0 → Enqueue 3.",
        "Pop 3 → Order: [1, 2, 3]. Decrement indegree[4] to 0 → Enqueue 4.",
        "Pop 4 → Order: [1, 2, 3, 4]. Queue empty.",
      ],
      finalResult: "Topological Order: 1 → 2 → 3 → 4",
    },
    glossary: [
      { label: "Indegree", meaning: "Remaining unresolved prerequisites for a vertex." },
      { label: "Ready Queue", meaning: "Vertices with indegree 0 ready to be scheduled next." },
      { label: "Processed Nodes", meaning: "Vertices already placed into the valid topological order." },
    ],
    complexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V + E)",
      reasoning: "Computing indegrees takes O(V + E), and each vertex enters/leaves the queue once while each edge decrements an indegree once.",
    },
    edgeCases: [
      "Graph with a cycle: queue empties before all V vertices are processed.",
      "Multiple valid topological orders can exist for the same DAG.",
      "Disconnected DAG: all zero-indegree components are still processed.",
    ],
    knowledgeCheck: [
      {
        question: "How does Kahn's algorithm detect a cycle?",
        options: [
          "The queue becomes empty before all V vertices are added to the output",
          "An edge weight becomes negative",
          "A vertex starts with indegree 0",
          "The graph has more edges than vertices",
        ],
        correctIndex: 0,
        explanation: "Vertices inside a cycle always have at least 1 incoming edge from the cycle, so their indegree never reaches 0.",
      },
      {
        question: "Can a DAG have more than one valid topological ordering?",
        options: [
          "No, it is always unique",
          "Yes, whenever multiple vertices have indegree 0 at the same time",
          "Only if the graph is undirected",
          "Only if there is a cycle",
        ],
        correctIndex: 1,
        explanation: "Any vertex currently in the zero-indegree queue can be chosen next without violating dependencies.",
      },
    ],
  },
  "cycle-detection": {
    id: "cycle-detection",
    title: "Graph Cycle Detection",
    overview: {
      problem: "Determine whether a graph contains a closed loop (cycle) of edges.",
      whyNeeded: "Cycles break dependency ordering (deadlocks), infinite-loop naive traversals, and disqualify graphs from being trees or DAGs.",
      whereUseful: "Deadlock detection in operating systems, circular dependency checks, and validating DAGs.",
      limitations: "Directed and undirected graphs require different rules (recursion stack vs parent check).",
    },
    prerequisites: [
      { term: "Visited Set", definition: "Vertices already seen during DFS." },
      { term: "Recursion Stack (inStack)", definition: "Vertices currently active along the current DFS path (used for directed graphs)." },
      { term: "Back-Edge", definition: "An edge pointing back to an ancestor currently on the active DFS path." },
      { term: "Parent Vertex", definition: "The immediate vertex we came from in an undirected graph (going straight back along the same edge is not a cycle)." },
    ],
    intuition: {
      analogy: "Walking through a forest leaving breadcrumbs behind: if you step onto your own active trail of breadcrumbs, you walked in a loop.",
      steps: [
        "Start DFS from each unvisited vertex.",
        "Mark the current vertex visited and push it onto the active recursion stack.",
        "For each neighbor: if unvisited, recurse; if in directed mode and neighbor is on the active stack, a cycle exists.",
        "In undirected mode, any already-visited neighbor other than the immediate parent proves a cycle.",
      ],
    },
    dryRun: {
      title: "Directed graph: 1→2, 2→3, 3→1",
      initialState: "Visited: {}, Stack: []",
      steps: [
        "Visit 1 → Visited: {1}, Stack: [1].",
        "Visit 2 → Visited: {1, 2}, Stack: [1, 2].",
        "Visit 3 → Visited: {1, 2, 3}, Stack: [1, 2, 3].",
        "Check neighbor 1 of 3 → 1 is in Stack! Back-edge 3 → 1 proves cycle.",
      ],
      finalResult: "Cycle Found: 1 → 2 → 3 → 1",
    },
    glossary: [
      { label: "Visited Nodes", meaning: "All vertices discovered so far." },
      { label: "Recursion Stack", meaning: "Vertices currently on the active DFS call path." },
      { label: "Cycle Length", meaning: "Number of edges forming the detected cycle." },
    ],
    complexity: {
      best: "O(1) (cycle found immediately)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)",
      reasoning: "Each vertex and edge is explored at most once by DFS before either finding a back-edge or finishing all components.",
    },
    edgeCases: [
      "Directed cross-edges (e.g., 1→2, 1→3, 3→2) are NOT cycles because 2 is already popped off the recursion stack.",
      "Undirected parent edge (u—v—u) is NOT a cycle.",
      "Disconnected graphs must check every unvisited component.",
    ],
    knowledgeCheck: [
      {
        question: "Why isn't `visited[neighbor]` alone enough to detect cycles in a directed graph?",
        options: [
          "A vertex visited in an earlier finished branch (cross-edge) does not form a directed cycle",
          "Directed graphs never have cycles",
          "Visited sets only work for weighted graphs",
          "DFS cannot visit directed edges",
        ],
        correctIndex: 0,
        explanation: "A directed cycle only exists if the neighbor is still on the active recursion stack (an ancestor of the current node).",
      },
      {
        question: "In an undirected graph, why do we ignore `neighbor === parent`?",
        options: [
          "Undirected edges can be traversed both ways, so stepping back to your immediate parent is just the same edge",
          "Parents are never visited",
          "Self-loops are ignored",
          "It reduces space complexity to O(1)",
        ],
        correctIndex: 0,
        explanation: "A real undirected cycle needs at least 3 vertices (or a self-loop), not just going back along the edge you arrived from.",
      },
    ],
  },
  prims: {
    id: "prims",
    title: "Prim's Minimum Spanning Tree",
    overview: {
      problem: "Connect all vertices in a weighted undirected graph with minimum total edge weight and no cycles.",
      whyNeeded: "Minimizes wiring, piping, or network cable cost while keeping every node connected.",
      whereUseful: "Network design, electrical grids, road networks, and clustering.",
      limitations: "If the graph is disconnected, Prim's only builds a spanning tree for the source's connected component.",
    },
    prerequisites: [
      { term: "Spanning Tree", definition: "A subgraph connecting all V vertices with exactly V - 1 edges and no cycles." },
      { term: "Minimum Spanning Tree (MST)", definition: "A spanning tree whose sum of edge weights is as small as possible." },
      { term: "Cut / Candidate Edges", definition: "Edges connecting an already-visited vertex to an unvisited vertex." },
    ],
    intuition: {
      analogy: "Growing a power grid from one power plant: at each step, connect the closest unpowered town using the cheapest available cable.",
      steps: [
        "Start at the source vertex and mark it visited.",
        "List all edges connecting a visited vertex to an unvisited vertex.",
        "Pick the minimum-weight candidate edge and add it to the MST.",
        "Mark the newly reached vertex visited and repeat until all reachable vertices are connected.",
      ],
    },
    dryRun: {
      title: "Edges: (1-2:1), (1-3:4), (2-3:2) starting at 1",
      initialState: "Visited: {1}, MST: [], Total Weight: 0",
      steps: [
        "Candidates from {1}: (1-2:1), (1-3:4). Pick min (1-2:1) → Visited: {1, 2}, Weight: 1.",
        "Candidates from {1, 2}: (1-3:4), (2-3:2). Pick min (2-3:2) → Visited: {1, 2, 3}, Weight: 3.",
      ],
      finalResult: "MST Edges: (1-2), (2-3) | Total Weight = 3",
    },
    glossary: [
      { label: "Visited / Unvisited", meaning: "Vertices already inside the growing MST vs vertices not yet connected." },
      { label: "Candidate Edges", meaning: "Edges crossing from the MST to unvisited vertices." },
      { label: "Total Weight", meaning: "Sum of weights of all edges currently chosen for the MST." },
    ],
    complexity: {
      best: "O(E log V)",
      average: "O(E log V)",
      worst: "O(E log V) with priority queue",
      space: "O(V + E)",
      reasoning: "With a min-heap/priority queue, each vertex is extracted once and each edge relaxation takes O(log V).",
    },
    edgeCases: [
      "Disconnected graph: stops early when no candidate edge crosses to unvisited vertices.",
      "Equal edge weights: multiple valid MSTs can have the same minimum total weight.",
    ],
    knowledgeCheck: [
      {
        question: "Why can Prim's algorithm never create a cycle?",
        options: [
          "Every chosen edge connects a visited vertex to an unvisited vertex",
          "It sorts all edges globally first",
          "It deletes edges with negative weight",
          "It only works on directed graphs",
        ],
        correctIndex: 0,
        explanation: "Connecting a tree vertex to a brand-new unvisited vertex can never close a loop.",
      },
      {
        question: "How many edges does a Minimum Spanning Tree of a connected graph with V vertices have?",
        options: ["V", "V - 1", "V + 1", "E / 2"],
        correctIndex: 1,
        explanation: "Any tree on V vertices has exactly V - 1 edges.",
      },
    ],
  },
  kruskal: {
    id: "kruskal",
    title: "Kruskal's Minimum Spanning Tree",
    overview: {
      problem: "Build a Minimum Spanning Tree (or Minimum Spanning Forest) by greedily picking the cheapest edges globally without forming cycles.",
      whyNeeded: "Often simpler and faster on sparse graphs where sorting edges is cheaper than maintaining vertex-cut heaps.",
      whereUseful: "Telecom cabling, circuit wiring, and sparse graph clustering.",
      limitations: "Requires sorting all E edges upfront and using Union-Find to reject cycle-forming edges.",
    },
    prerequisites: [
      { term: "Disjoint Set (Union-Find)", definition: "Tracks which connected component each vertex belongs to." },
      { term: "find(x)", definition: "Returns the representative root of vertex x's component." },
      { term: "union(x, y)", definition: "Merges the components of x and y if they are currently separate." },
    ],
    intuition: {
      analogy: "Building bridges between islands: sort all bridge proposals from cheapest to most expensive, and build each bridge unless the two islands are already connected.",
      steps: [
        "Sort all edges in ascending order of weight.",
        "Start with each vertex in its own separate component.",
        "Inspect edges from cheapest to costliest: if endpoints have different roots (find(u) != find(v)), accept the edge and union them.",
        "Otherwise reject the edge because it would form a cycle.",
      ],
    },
    dryRun: {
      title: "Edges: (1-2:1), (2-3:2), (1-3:4)",
      initialState: "Components: {1}, {2}, {3} | Sorted: (1-2:1), (2-3:2), (1-3:4)",
      steps: [
        "Check (1-2:1): find(1) != find(2) → Accept! Components: {1,2}, {3}. Weight: 1.",
        "Check (2-3:2): find(2) != find(3) → Accept! Components: {1,2,3}. Weight: 3.",
        "Check (1-3:4): find(1) == find(3) → Reject (would create cycle).",
      ],
      finalResult: "MST Edges: (1-2), (2-3) | Total Weight = 3",
    },
    glossary: [
      { label: "Components", meaning: "Number of separate vertex groups remaining (reaches 1 for a connected MST)." },
      { label: "Rejected Edges", meaning: "Edges skipped because both endpoints were already connected." },
      { label: "Total Weight", meaning: "Total cost of accepted MST edges." },
    ],
    complexity: {
      best: "O(E log E)",
      average: "O(E log E)",
      worst: "O(E log E)",
      space: "O(V + E)",
      reasoning: "Sorting E edges dominates at O(E log E); Union-Find operations take nearly O(1) amortized time with path compression and rank.",
    },
    edgeCases: [
      "Disconnected graph: naturally produces a Minimum Spanning Forest.",
      "Parallel edges: cheapest edge is considered first; duplicates are rejected as cycles.",
    ],
    knowledgeCheck: [
      {
        question: "What is Union-Find used for in Kruskal's algorithm?",
        options: [
          "To check in nearly O(1) time whether adding an edge would create a cycle",
          "To sort the edges",
          "To compute shortest paths from a source",
          "To reverse directed edges",
        ],
        correctIndex: 0,
        explanation: "If find(u) === find(v), u and v are already connected, so adding (u, v) would create a cycle.",
      },
      {
        question: "What happens if a graph is disconnected when running Kruskal's algorithm?",
        options: [
          "It crashes",
          "It produces a Minimum Spanning Forest across each connected component",
          "It loops forever",
          "It ignores all edges",
        ],
        correctIndex: 1,
        explanation: "Kruskal's simply finishes with more than 1 component remaining, forming an MST per component.",
      },
    ],
  },
  dijkstra: {
    id: "dijkstra",
    title: "Dijkstra's Shortest Path",
    overview: {
      problem: "Find the shortest path from a source vertex to every other vertex in a graph with non-negative edge weights.",
      whyNeeded: "BFS only works when all edges have weight 1; real-world road/network links have varying costs.",
      whereUseful: "GPS navigation, IP packet routing (OSPF), and game pathfinding.",
      limitations: "Does NOT work reliably with negative edge weights.",
    },
    prerequisites: [
      { term: "Edge Weight", definition: "The cost/distance to travel across an edge." },
      { term: "Relaxation", definition: "Checking if going through vertex u gives a shorter path to v: dist[u] + w < dist[v]." },
      { term: "Infinity (∞)", definition: "Initial distance for all vertices other than the source, meaning 'not yet reached'." },
    ],
    intuition: {
      analogy: "Like water flowing through pipes from a source: the closest unvisited junction is reached first, and once reached via the shortest path, no longer detour can beat it (when all pipe lengths are non-negative).",
      steps: [
        "Set dist[source] = 0 and all other distances to ∞.",
        "Pick the unvisited vertex u with the smallest known distance.",
        "Relax all outgoing edges from u to update neighbor distances if a shorter path is found.",
        "Mark u visited (settled) and repeat until all reachable vertices are settled.",
      ],
    },
    dryRun: {
      title: "Edges: 1-2(2), 1-3(5), 2-3(1) starting at 1",
      initialState: "dist: {1: 0, 2: ∞, 3: ∞}",
      steps: [
        "Pick 1 (dist 0): relax 1→2 (dist[2]=2) and 1→3 (dist[3]=5). Mark 1 visited.",
        "Pick 2 (dist 2): relax 2→3: 2 + 1 = 3 < 5 → update dist[3]=3. Mark 2 visited.",
        "Pick 3 (dist 3): mark 3 visited.",
      ],
      finalResult: "Shortest distances from 1: 1→0, 2→2, 3→3",
    },
    glossary: [
      { label: "Nodes Processed", meaning: "Number of vertices settled with their final shortest distance." },
      { label: "Distances Updated", meaning: "How many times edge relaxation found a strictly shorter path." },
      { label: "Relaxing Edge", meaning: "Testing whether dist[u] + weight(u,v) improves dist[v]." },
    ],
    complexity: {
      best: "O((V + E) log V)",
      average: "O((V + E) log V)",
      worst: "O((V + E) log V) with min-heap",
      space: "O(V + E)",
      reasoning: "With a binary heap, each vertex is settled once and each edge triggers at most one O(log V) priority update.",
    },
    edgeCases: [
      "Negative edge weights: blocked/invalid because greedy settlement assumes distances never decrease later.",
      "Unreachable vertices: remain at ∞.",
    ],
    knowledgeCheck: [
      {
        question: "Why does Dijkstra fail when negative edge weights exist?",
        options: [
          "A negative edge discovered later could shorten a vertex that was already marked visited/final",
          "Negative numbers cannot be stored in arrays",
          "Dijkstra only works on trees",
          "The priority queue overflows",
        ],
        correctIndex: 0,
        explanation: "Dijkstra never revisits a settled vertex, assuming non-negative weights can only increase path lengths.",
      },
      {
        question: "What does 'relaxing' edge (u, v, w) mean?",
        options: [
          "Deleting the edge",
          "Checking if dist[u] + w < dist[v] and updating dist[v] if true",
          "Setting weight w to 0",
          "Reversing the edge direction",
        ],
        correctIndex: 1,
        explanation: "Relaxation tests whether routing through u improves the best-known distance to v.",
      },
    ],
  },
  "bellman-ford": {
    id: "bellman-ford",
    title: "Bellman-Ford Shortest Path",
    overview: {
      problem: "Find shortest paths from a source vertex even when edges have negative weights, and detect negative-weight cycles.",
      whyNeeded: "Dijkstra fails on negative weights; Bellman-Ford handles them safely by relaxing all edges up to V - 1 times.",
      whereUseful: "Currency arbitrage detection, distance-vector routing (RIP), and graphs with rebates/penalties.",
      limitations: "Slower than Dijkstra (O(V·E)) on graphs without negative weights.",
    },
    prerequisites: [
      { term: "Negative Edge Weight", definition: "An edge with weight < 0 that reduces total path cost." },
      { term: "Negative-Weight Cycle", definition: "A reachable loop whose edge weights sum to < 0, making shortest paths undefined (-∞)." },
      { term: "Edge Relaxation", definition: "Checking if dist[u] + w < dist[v] and updating dist[v] when true." },
    ],
    intuition: {
      analogy: "Checking every flight deal repeatedly: in 1 pass you discover 1-hop deals, in 2 passes 2-hop deals, and after V - 1 passes every simple path is settled. One extra pass reveals any infinite-discount loop.",
      steps: [
        "Set dist[source] = 0 and all other vertices to ∞.",
        "Repeat V - 1 times: check every directed edge (u, v, w) and relax if dist[u] + w < dist[v].",
        "Run 1 final pass over all edges: if any edge can still relax, a reachable negative cycle exists.",
      ],
    },
    dryRun: {
      title: "Edges: 1→2(4), 1→3(5), 2→3(-3) from source 1",
      initialState: "dist: {1: 0, 2: ∞, 3: ∞}",
      steps: [
        "Pass 1: 1→2 sets dist[2]=4; 1→3 sets dist[3]=5; 2→3 gives 4+(-3)=1 < 5 → dist[3]=1.",
        "Pass 2: no edge improves any distance.",
        "Pass V (cycle check): no edge improves → no negative cycle.",
      ],
      finalResult: "dist: {1: 0, 2: 4, 3: 1}",
    },
    glossary: [
      { label: "Edge Relaxation Attempts", meaning: "Total number of edge checks performed (whether or not a distance changed)." },
      { label: "Successful Distance Updates", meaning: "Checks that actually found a strictly shorter distance." },
      { label: "Pass", meaning: "One full sweep over all E directed edges." },
    ],
    complexity: {
      best: "O(V · E)",
      average: "O(V · E)",
      worst: "O(V · E)",
      space: "O(V)",
      reasoning: "The algorithm performs V - 1 passes (plus 1 cycle-check pass), each inspecting all E edges.",
    },
    edgeCases: [
      "Reachable negative cycle: reported in pass V because distances keep shrinking.",
      "Unreachable vertices: stay at ∞ and cannot relax outgoing edges.",
    ],
    knowledgeCheck: [
      {
        question: "Why does Bellman-Ford run at most V - 1 relaxation passes?",
        options: [
          "Any shortest simple path has at most V - 1 edges",
          "There are always V - 1 edges in a graph",
          "V passes would cause integer overflow",
          "It only checks V - 1 vertices",
        ],
        correctIndex: 0,
        explanation: "A simple path through V vertices can contain at most V - 1 edges, so V - 1 passes propagate all shortest paths.",
      },
      {
        question: "If an edge still relaxes during the V-th pass, what does that prove?",
        options: [
          "A reachable negative-weight cycle exists",
          "The graph is disconnected",
          "All weights are positive",
          "The source node was invalid",
        ],
        correctIndex: 0,
        explanation: "If no negative cycle existed, all shortest paths would already be optimal after V - 1 passes.",
      },
    ],
  },
  "biconnected-components": {
    id: "biconnected-components",
    title: "Biconnected Components (Tarjan's Algorithm)",
    overview: {
      problem: "Partition an undirected graph into maximal subgraphs that stay connected even if any single vertex is removed, and identify articulation points.",
      whyNeeded: "Finds single points of failure (cut vertices) in communication, power, and road networks.",
      whereUseful: "Network fault tolerance, bridge/cut-vertex analysis, and VLSI circuit reliability.",
      limitations: "Defined for undirected graphs; requires tracking discovery and low-link times carefully.",
    },
    prerequisites: [
      { term: "Articulation Point", definition: "A vertex whose removal disconnects the graph (or increases connected components)." },
      { term: "Discovery Time (disc[u])", definition: "Timestamp when DFS first visits vertex u." },
      { term: "Low-Link Value (low[u])", definition: "Earliest discovery time reachable from u's subtree via at most one back-edge." },
    ],
    intuition: {
      analogy: "Think of cities connected by roads: if removing one hub city splits the map into isolated regions, that city is an articulation point, and each resilient cluster is a biconnected component.",
      steps: [
        "Run DFS and assign each vertex a discovery time and initial low-link value.",
        "Push visited tree/back edges onto an edge stack.",
        "When returning from child v to u, update low[u] = min(low[u], low[v]).",
        "If low[v] >= disc[u], u cannot bypass v to reach an ancestor — pop edges up to (u, v) as one BCC and mark u an articulation point (unless u is a root with ≤ 1 DFS child).",
      ],
    },
    dryRun: {
      title: "Triangle (1-2-3) attached to 4 via 3-4",
      initialState: "Vertices {1, 2, 3, 4}, Edge Stack: []",
      steps: [
        "DFS visits 1(0) → 2(1) → 3(2) → 4(3). Backtrack from 4: low[4]=3 >= disc[3]=2 → pop edge (3,4) as BCC #1; 3 is an articulation point.",
        "Back-edge 3→1 sets low[3]=0, propagating low[2]=0, low[1]=0. Pop (2,3), (3,1), (1,2) as BCC #2.",
      ],
      finalResult: "2 BCCs: {(3,4)} and {(1,2),(2,3),(3,1)}; Articulation Point: {3}",
    },
    glossary: [
      { label: "disc[u]", meaning: "Step timestamp when vertex u was first discovered." },
      { label: "low[u]", meaning: "Lowest discovery timestamp reachable from u's DFS subtree." },
      { label: "Edge Stack", meaning: "Edges belonging to the current biconnected component being built." },
    ],
    complexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V + E)",
      reasoning: "A single DFS traversal visits each vertex once and pushes/pops each edge on the stack at most once.",
    },
    edgeCases: [
      "DFS root vertex: is an articulation point ONLY if it has 2 or more independent DFS children.",
      "Single bridge edge (u, v): forms a 2-vertex biconnected component.",
    ],
    knowledgeCheck: [
      {
        question: "When is a DFS root vertex an articulation point?",
        options: [
          "Whenever it has at least 2 children in the DFS tree",
          "Whenever it has a back-edge",
          "Always",
          "Never",
        ],
        correctIndex: 0,
        explanation: "If the root has 2 or more DFS subtrees, removing the root disconnects those subtrees from each other.",
      },
      {
        question: "What does `low[v] >= disc[u]` tell us for a non-root vertex u?",
        options: [
          "No vertex in v's subtree has a back-edge above u, so removing u disconnects v's subtree",
          "v is unreachable",
          "The graph has a negative cycle",
          "u and v are in different graphs",
        ],
        correctIndex: 0,
        explanation: "Without a back-edge reaching strictly above u (disc < disc[u]), u is the only gateway into v's subtree.",
      },
    ],
  },
  "floyd-warshall": {
    id: "floyd-warshall",
    title: "Floyd-Warshall All-Pairs Shortest Path",
    overview: {
      problem: "Compute the shortest path distance between every pair of vertices (i, j) in a weighted graph.",
      whyNeeded: "Running single-source shortest path V times is messy with negative weights; Floyd-Warshall solves all pairs cleanly in one DP table.",
      whereUseful: "Transitive closure, dense-graph routing tables, and detecting negative cycles anywhere in a graph.",
      limitations: "O(V³) time makes it unsuitable for very large graphs (thousands of vertices).",
    },
    prerequisites: [
      { term: "Adjacency Matrix", definition: "A V × V grid where cell (i, j) stores the shortest known distance from i to j." },
      { term: "Intermediate Vertex (k)", definition: "A stopover vertex tested as a potential shortcut: i → k → j." },
      { term: "Negative Diagonal (dist[i][i] < 0)", definition: "Indicates vertex i can reach itself with negative total cost (negative cycle)." },
    ],
    intuition: {
      analogy: "Updating an airline distance chart: first allow only direct flights, then allow layovers through City 1, then Cities 1–2, until all cities can serve as layovers.",
      steps: [
        "Initialize dist[i][j] with direct edge weights (0 on diagonal, ∞ if no edge).",
        "For each intermediate vertex k from 1 to V:",
        "Test every pair (i, j): if dist[i][k] + dist[k][j] < dist[i][j], update dist[i][j].",
        "Check diagonal dist[i][i]: any negative value means a negative cycle exists.",
      ],
    },
    dryRun: {
      title: "3 vertices: 1→2(3), 2→3(2), 1→3(10)",
      initialState: "dist[1][3] = 10, dist[1][2] = 3, dist[2][3] = 2",
      steps: [
        "k = 1: no shortcuts through 1.",
        "k = 2: check (1, 3) via 2 → dist[1][2] + dist[2][3] = 3 + 2 = 5 < 10 → update dist[1][3] = 5.",
        "k = 3: no further improvements.",
      ],
      finalResult: "All-pairs shortest path 1 → 3 is 5",
    },
    glossary: [
      { label: "Intermediate k", meaning: "The layover vertex currently being tested across all pairs (i, j)." },
      { label: "Distance Matrix", meaning: "V × V table of best-known shortest distances between all vertex pairs." },
    ],
    complexity: {
      best: "O(V³)",
      average: "O(V³)",
      worst: "O(V³)",
      space: "O(V²)",
      reasoning: "Three nested loops over k, i, and j each run V times, and the distance matrix stores V × V entries.",
    },
    edgeCases: [
      "Negative cycle: detected when any dist[i][i] < 0.",
      "Negative edge weights without cycles: handled accurately.",
    ],
    knowledgeCheck: [
      {
        question: "Why must the `k` loop be the outermost loop in Floyd-Warshall?",
        options: [
          "Each phase k builds on optimal subpaths that only use vertices {1..k-1} as intermediates",
          "It is just a coding convention",
          "To save memory",
          "To avoid using Infinity",
        ],
        correctIndex: 0,
        explanation: "DP correctness requires all (i, k) and (k, j) subproblems using intermediates < k to be finalized before testing k.",
      },
      {
        question: "What does `dist[i][i] < 0` mean after Floyd-Warshall finishes?",
        options: [
          "Vertex i lies on (or reaches) a negative-weight cycle",
          "Vertex i is isolated",
          "The graph is undirected",
          "All paths from i have weight 0",
        ],
        correctIndex: 0,
        explanation: "A path from i back to i with negative cost means you can loop around it to lower cost indefinitely.",
      },
    ],
  },
};
