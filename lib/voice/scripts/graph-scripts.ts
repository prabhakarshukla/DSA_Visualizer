import type { AlgorithmNarrationScript } from "../voice-types";

export const GRAPH_NARRATION_SCRIPTS: Record<string, AlgorithmNarrationScript> = {
  "graphs-traversal": {
    "slug": "graphs-traversal",
    "title": "BFS & DFS Graph Traversal",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Graph traversal visits every reachable node in a network in a systematic order. We need BFS and DFS to check connectivity, explore mazes, find unweighted shortest paths, and power many advanced graph algorithms.\n\nBFS is like ripples spreading outward on a pond, reaching closer rings before farther ones. DFS is like walking down a maze corridor as far as you can, then backtracking only when you hit a dead end.\n\nBFS uses a Queue, which is First In, First Out, so it explores nodes layer by layer. DFS uses a Stack or recursion, which is Last In, First Out, so it dives deep down one branch before returning.\n\nA visited set is essential in both traversals. Without marking nodes visited as soon as they are discovered, cycles in the graph would trap the traversal forever.\n\nIn practice, this is widely used for Social network friend suggestions (BFS), web crawlers, maze solving (DFS), and finding connected components.\n\nBoth BFS and DFS visit every vertex and edge at most once, so time complexity is O(V + E), where V is vertices and E is edges. Space complexity is O(V) for the visited set and queue or stack.\n\nKeep its main limitation in mind: BFS uses extra memory for its queue on wide graphs; DFS does not guarantee shortest paths in unweighted graphs. Marking a node visited too late in BFS—on dequeue instead of enqueue—can add the same node to the queue multiple times. Also remember that a disconnected graph may leave unreachable nodes unvisited.\n\nBFS explores level by level with a queue, while DFS explores deep branches first with a stack, both running in O(V + E) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through BFS & DFS Graph Traversal step by step using the visualizer. Consider this concrete run: BFS on 4 vertices (1-2, 1-3, 2-4) starting at 1.\n\nInitially, the visualizer starts in this state: Queue: [1], Visited: {1}, Order: [].\n\nStep 1: Dequeue 1 → Order: [1]. Unvisited neighbors 2, 3 → Queue: [2, 3], Visited: {1, 2, 3}.\n\nStep 2: Dequeue 2 → Order: [1, 2]. Unvisited neighbor 4 → Queue: [3, 4], Visited: {1, 2, 3, 4}.\n\nStep 3: Dequeue 3 → Order: [1, 2, 3]. No unvisited neighbors.\n\nStep 4: Dequeue 4 → Order: [1, 2, 3, 4]. Queue empty.\n\nAt completion, the final result is: BFS Order: 1 → 2 → 3 → 4.\n\nSuppose node A connects to B and C, and B connects to D. Starting BFS at A, we enqueue A, visit A, and enqueue B and C. We visit B and C before D. Starting DFS at A, we go A, then B, then D deep first, and visit C only after backtracking."
      }
    }
  },
  "graphs-topological-sort": {
    "slug": "graphs-topological-sort",
    "title": "Topological Sort",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Topological sort arranges the nodes of a directed acyclic graph in a linear order where every prerequisite appears before the task that depends on it. We need it for course prerequisites, build systems, and task scheduling.\n\nWhen getting dressed, you must put on socks before shoes. Topological sort gives a valid order for all tasks so no dependency rule is broken.\n\nKahn's algorithm tracks each node's in-degree, which is the number of incoming prerequisites. Any node with in-degree zero has no remaining prerequisites, so we can complete it right away and reduce the in-degrees of its neighbours.\n\nA valid topological ordering exists only if the graph is a DAG, meaning it has no directed cycles. If the queue empties before all nodes are output, the remaining nodes are trapped in a cycle.\n\nIn practice, this is widely used for Build systems (Make/Webpack), course prerequisite planners, and package dependency resolution.\n\nComputing in-degrees and processing every vertex and edge once takes O(V + E) time. Space complexity is O(V) for the in-degree array and ready queue.\n\nKeep its main limitation in mind: Impossible if the graph contains a cycle (circular dependency). Trying to run topological sort on an undirected graph or a graph with a cycle will fail to include all nodes. Also remember that a graph can have more than one valid topological order.\n\nKahn's topological sort repeatedly processes zero-prerequisite nodes and updates neighbours in O(V + E) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Topological Sort step by step using the visualizer. Consider this concrete run: Edges: 1→3, 2→3, 3→4.\n\nInitially, the visualizer starts in this state: Indegrees: 1:0, 2:0, 3:2, 4:1 | Queue: [1, 2].\n\nStep 1: Pop 1 → Order: [1]. Decrement indegree[3] to 1.\n\nStep 2: Pop 2 → Order: [1, 2]. Decrement indegree[3] to 0 → Enqueue 3.\n\nStep 3: Pop 3 → Order: [1, 2, 3]. Decrement indegree[4] to 0 → Enqueue 4.\n\nStep 4: Pop 4 → Order: [1, 2, 3, 4]. Queue empty.\n\nAt completion, the final result is: Topological Order: 1 → 2 → 3 → 4.\n\nSuppose A -> B and A -> C, while B -> D and C -> D. Initially A has in-degree 0, B and C have 1, and D has 2. We process A first, lowering B and C to 0. Next we process B and C, lowering D to 0, and finish with D."
      }
    }
  },
  "graphs-cycle-detection": {
    "slug": "graphs-cycle-detection",
    "title": "Cycle Detection",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Cycle detection checks whether a graph contains a closed loop where a path leads back to a node already on the path. We need it to spot deadlocks, circular dependencies, and invalid prerequisite graphs.\n\nImagine walking through hallways and dropping breadcrumbs behind you. If you walk into a room that still has your fresh breadcrumbs from the current walk, you have walked in a circle.\n\nIn an undirected graph, seeing an already-visited neighbour that is not your immediate parent proves a cycle. In a directed graph, we track both visited nodes and nodes on the active recursion path so we do not confuse converging paths with cycles.\n\nIn directed graphs, a node whose DFS call has already finished is marked done, not active. Reaching a finished node from another branch is a harmless cross path, not a cycle.\n\nIn practice, this is widely used for Deadlock detection in operating systems, circular dependency checks, and validating DAGs.\n\nDFS inspects each vertex and edge at most once, taking O(V + E) time. Space complexity is O(V) for visited markers and the recursion stack.\n\nKeep its main limitation in mind: Directed and undirected graphs require different rules (recursion stack vs parent check). In an undirected graph, forgetting to ignore the parent node makes every single edge look like a two-node cycle. In a directed graph, using only one visited boolean causes false positives.\n\nCycle detection spots loops in O(V + E) time by checking parent links in undirected graphs and active recursion paths in directed graphs."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Cycle Detection step by step using the visualizer. Consider this concrete run: Directed graph: 1→2, 2→3, 3→1.\n\nInitially, the visualizer starts in this state: Visited: {}, Stack: [].\n\nStep 1: Visit 1 → Visited: {1}, Stack: [1].\n\nStep 2: Visit 2 → Visited: {1, 2}, Stack: [1, 2].\n\nStep 3: Visit 3 → Visited: {1, 2, 3}, Stack: [1, 2, 3].\n\nStep 4: Check neighbor 1 of 3 → 1 is in Stack! Back-edge 3 → 1 proves cycle.\n\nAt completion, the final result is: Cycle Found: 1 → 2 → 3 → 1.\n\nSuppose A -> B, B -> C, and C -> A. During DFS from A, A, B, and C are all in the active recursion stack. When C inspects edge C -> A, A is still active on the current path, which immediately confirms a cycle."
      }
    }
  },
  "graphs-prims": {
    "slug": "graphs-prims",
    "title": "Prim's Algorithm",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Prim's algorithm finds a Minimum Spanning Tree, which connects every node in a weighted undirected graph with the lowest total edge cost. We need it to design cheap power grids, water pipelines, and fiber networks.\n\nPicture connecting houses in a village with cable. Start at one house, and at every step connect the nearest unconnected house to your growing network.\n\nPrim's grows one tree from a chosen starting vertex. At each step, it picks the cheapest edge that connects a node inside the tree to a node outside the tree, ensuring no cycle is ever formed.\n\nA Minimum Spanning Tree for V vertices always contains exactly V minus 1 edges and zero cycles. Prim's greedy cut property guarantees that the cheapest crossing edge is always safe to add.\n\nIn practice, this is widely used for Network design, electrical grids, road networks, and clustering.\n\nWith a binary heap priority queue, Prim's runs in O(E log V) time, or O(V squared) with a simple scan on dense graphs. Space complexity is O(V + E).\n\nKeep its main limitation in mind: If the graph is disconnected, Prim's only builds a spanning tree for the source's connected component. Adding an edge between two nodes that are already inside the tree creates a cycle and breaks the spanning tree. Prim's also assumes the graph is connected.\n\nPrim's algorithm grows a single Minimum Spanning Tree step by step by always picking the cheapest edge to an unvisited node."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Prim's Algorithm step by step using the visualizer. Consider this concrete run: Edges: (1-2:1), (1-3:4), (2-3:2) starting at 1.\n\nInitially, the visualizer starts in this state: Visited: {1}, MST: [], Total Weight: 0.\n\nStep 1: Candidates from {1}: (1-2:1), (1-3:4). Pick min (1-2:1) → Visited: {1, 2}, Weight: 1.\n\nStep 2: Candidates from {1, 2}: (1-3:4), (2-3:2). Pick min (2-3:2) → Visited: {1, 2, 3}, Weight: 3.\n\nAt completion, the final result is: MST Edges: (1-2), (2-3) | Total Weight = 3.\n\nStart at node A with edges A-B weight 2 and A-C weight 5. Prim's picks A-B (cost 2) first, adding B to the tree. Now if B-C has weight 1, Prim's compares A-C (5) with B-C (1) and adds B-C, reaching all three nodes for total cost 3."
      }
    }
  },
  "graphs-kruskal": {
    "slug": "graphs-kruskal",
    "title": "Kruskal's Algorithm",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Kruskal's algorithm builds a Minimum Spanning Tree by sorting all edges from cheapest to most expensive and adding them one by one if they do not form a cycle. We use it when edges are already listed or the graph is sparse.\n\nImagine building roads between towns on a tight budget. You sort all possible roads by cost, build the cheapest ones first, and skip any road between two towns that can already reach each other.\n\nUnlike Prim's, Kruskal's does not grow from one single root. Separate small trees merge together using a Disjoint Set Union structure until all vertices belong to one connected tree.\n\nDisjoint Set Union, with Find and Union operations, checks in nearly O(1) time whether two endpoints are already connected. Once V minus 1 edges are accepted, we can stop early.\n\nIn practice, this is widely used for Telecom cabling, circuit wiring, and sparse graph clustering.\n\nSorting all E edges dominates the runtime at O(E log E), which is equivalent to O(E log V). Space complexity is O(V + E) for the edge list and union-find arrays.\n\nKeep its main limitation in mind: Requires sorting all E edges upfront and using Union-Find to reject cycle-forming edges. Accepting an edge whose endpoints already share the same root creates a cycle. Forgetting to sort edges before scanning them also breaks optimality.\n\nKruskal's algorithm sorts edges by weight and uses Union-Find to greedily build a cycle-free Minimum Spanning Tree in O(E log E) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Kruskal's Algorithm step by step using the visualizer. Consider this concrete run: Edges: (1-2:1), (2-3:2), (1-3:4).\n\nInitially, the visualizer starts in this state: Components: {1}, {2}, {3} | Sorted: (1-2:1), (2-3:2), (1-3:4).\n\nStep 1: Check (1-2:1): find(1) != find(2) → Accept! Components: {1,2}, {3}. Weight: 1.\n\nStep 2: Check (2-3:2): find(2) != find(3) → Accept! Components: {1,2,3}. Weight: 3.\n\nStep 3: Check (1-3:4): find(1) == find(3) → Reject (would create cycle).\n\nAt completion, the final result is: MST Edges: (1-2), (2-3) | Total Weight = 3.\n\nSuppose edges are B-C (1), A-B (2), and A-C (5). Sorted by weight, we take B-C (cost 1) and A-B (cost 2). Next is A-C (cost 5), but A and C are already in the same component through B, so we skip it. Total cost is 3."
      }
    }
  },
  "graphs-dijkstra": {
    "slug": "graphs-dijkstra",
    "title": "Dijkstra's Algorithm",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Suppose you want to travel from your college to the central library, and there are several roads with different travel times. How do you find the quickest route without checking every possible detour? Dijkstra's algorithm solves this exact problem for graphs with non-negative weights.\n\nThink of finding the fastest drive from home to every landmark in your city. You always lock in the closest unvisited landmark first, because any detour through a farther landmark would only add more distance.\n\nWe set the source distance to 0 and all other distances to infinity. At each step, we pick the unvisited node with the smallest known distance, and relax its outgoing edges—meaning we update a neighbour's distance if going through the current node is shorter.\n\nEdge relaxation simply asks: is known distance(u) + weight(u, v) smaller than distance(v)? Because all edge weights are non-negative, once a node is picked as the minimum, its shortest distance is final.\n\nIn practice, this is widely used for GPS navigation, IP packet routing (OSPF), and game pathfinding.\n\nWith a binary heap priority queue, Dijkstra's runs in O((V + E) log V) time. Without a heap, scanning for the minimum takes O(V squared) time. Space complexity is O(V + E).\n\nKeep its main limitation in mind: Does NOT work reliably with negative edge weights. Using Dijkstra's on graphs with negative edge weights can lock in a wrong answer, because a negative edge later could make a longer path cheaper. For negative edges, use Bellman-Ford.\n\nDijkstra's greedily locks in the closest unvisited node and relaxes its neighbours to find shortest paths with non-negative weights."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Dijkstra's Algorithm step by step using the visualizer. Consider this concrete run: Edges: 1-2(2), 1-3(5), 2-3(1) starting at 1.\n\nInitially, the visualizer starts in this state: dist: {1: 0, 2: ∞, 3: ∞}.\n\nStep 1: Pick 1 (dist 0): relax 1→2 (dist[2]=2) and 1→3 (dist[3]=5). Mark 1 visited.\n\nStep 2: Pick 2 (dist 2): relax 2→3: 2 + 1 = 3 < 5 → update dist[3]=3. Mark 2 visited.\n\nStep 3: Pick 3 (dist 3): mark 3 visited.\n\nAt completion, the final result is: Shortest distances from 1: 1→0, 2→2, 3→3.\n\nStart at A with distance 0. Edge A->B costs 4 and A->C costs 1, so we set B to 4 and C to 1. Next we pick C (distance 1). If C->B costs 2, going A -> C -> B totals 3, which beats 4, so we relax B down to 3."
      }
    }
  },
  "graphs-bellman-ford": {
    "slug": "graphs-bellman-ford",
    "title": "Bellman-Ford Algorithm",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Bellman-Ford finds shortest paths from a single source even when some edges have negative weights, and it can detect negative-weight cycles. We need it for currency exchange arbitrage checks and routing protocols where costs can decrease.\n\nImagine asking every airline counter for cheaper connecting flights over multiple rounds. With V cities, any simple route uses at most V minus 1 flights, so after V minus 1 rounds of updates, every best fare is settled.\n\nInstead of greedily picking the closest node like Dijkstra's, Bellman-Ford relaxes every edge in the graph, repeating this full pass V minus 1 times. Then it runs one extra check: if any edge can still improve a distance, a negative cycle exists.\n\nSkip relaxing an edge (u, v) if distance(u) is still infinity, because an unreachable node cannot offer a valid path. Negative cycles make shortest paths undefined because looping around them shrinks cost endlessly.\n\nIn practice, this is widely used for Currency arbitrage detection, distance-vector routing (RIP), and graphs with rebates/penalties.\n\nRelaxing E edges across V minus 1 passes takes O(V * E) time. Space complexity is O(V) for the distance and predecessor arrays.\n\nKeep its main limitation in mind: Slower than Dijkstra (O(V·E)) on graphs without negative weights. Stopping after one pass misses multi-hop improvements, especially when edges are listed in reverse order. Forgetting the V-th verification pass misses negative cycles.\n\nBellman-Ford relaxes all edges V minus 1 times to handle negative weights and detect negative cycles in O(V * E) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Bellman-Ford Algorithm step by step using the visualizer. Consider this concrete run: Edges: 1→2(4), 1→3(5), 2→3(-3) from source 1.\n\nInitially, the visualizer starts in this state: dist: {1: 0, 2: ∞, 3: ∞}.\n\nStep 1: Pass 1: 1→2 sets dist[2]=4; 1→3 sets dist[3]=5; 2→3 gives 4+(-3)=1 < 5 → dist[3]=1.\n\nStep 2: Pass 2: no edge improves any distance.\n\nStep 3: Pass V (cycle check): no edge improves → no negative cycle.\n\nAt completion, the final result is: dist: {1: 0, 2: 4, 3: 1}.\n\nWith 4 nodes, we run 3 passes over all edges. In pass 1, direct neighbours of the source update. In pass 2, two-hop paths—including ones improved by a negative edge—propagate. In pass 4, any further drop flags a negative cycle."
      }
    }
  },
  "graphs-biconnected-components": {
    "slug": "graphs-biconnected-components",
    "title": "Biconnected Components",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Biconnected components split an undirected graph into resilient subgraphs that stay connected even if any single vertex fails. Finding them also reveals articulation points—critical nodes whose removal disconnects the network.\n\nThink of a city road map. If closing one central roundabout splits the city into two isolated halves, that roundabout is an articulation point, and the neighbourhoods on each side are separate biconnected components.\n\nUsing DFS, we assign each node a discovery time, disc, and a lowest reachable ancestor time, low. We push visited edges onto an edge stack; whenever a child cannot reach above its parent without going through the parent, we pop edges to form one biconnected component.\n\nA root node in DFS is an articulation point if it has two or more independent DFS children. Any non-root node u is an articulation point if some child v has low[v] >= disc[u].\n\nIn practice, this is widely used for Network fault tolerance, bridge/cut-vertex analysis, and VLSI circuit reliability.\n\nTarjan's DFS visits every vertex and edge once, taking O(V + E) time. Space complexity is O(V + E) for the discovery arrays, recursion stack, and edge stack.\n\nKeep its main limitation in mind: Defined for undirected graphs; requires tracking discovery and low-link times carefully. Confusing articulation points (cut vertices) with bridges (cut edges), or applying the non-root rule to the DFS root without checking child count, leads to wrong results.\n\nUsing discovery and low-link values in DFS, we find critical articulation points and group resilient biconnected components in O(V + E) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Biconnected Components step by step using the visualizer. Consider this concrete run: Triangle (1-2-3) attached to 4 via 3-4.\n\nInitially, the visualizer starts in this state: Vertices {1, 2, 3, 4}, Edge Stack: [].\n\nStep 1: DFS visits 1(0) → 2(1) → 3(2) → 4(3). Backtrack from 4: low[4]=3 >= disc[3]=2 → pop edge (3,4) as BCC #1; 3 is an articulation point.\n\nStep 2: Back-edge 3→1 sets low[3]=0, propagating low[2]=0, low[1]=0. Pop (2,3), (3,1), (1,2) as BCC #2.\n\nAt completion, the final result is: 2 BCCs: {(3,4)} and {(1,2),(2,3),(3,1)}; Articulation Point: {3}.\n\nSuppose A-B-C forms a triangle and C-D hangs off C. While exploring A-B-C, a back edge from C to A pulls C's low value up to A's discovery time, keeping A, B, and C in one component. Edge C-D cannot reach back to A or B, so C is an articulation point and C-D pops as its own component."
      }
    }
  },
  "graphs-floyd-warshall": {
    "slug": "graphs-floyd-warshall",
    "title": "Floyd-Warshall Algorithm",
    "category": "Graphs",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "What if you do not just want the shortest route from one starting point, but between every single pair of cities on a map? Floyd-Warshall builds that complete distance table in one clean pass.\n\nImagine building a distance chart between every pair of cities. One by one, you ask: if we allow layovers through city k, does going from i to k and then k to j beat our current best route from i to j?\n\nIt uses dynamic programming over a 2D distance matrix. The outer loop picks an intermediate node k, and the inner loops test every pair (i, j) to see if routing through k improves matrix[i][j].\n\nThe diagonal starts at 0 because the distance from any node to itself is zero. After the algorithm finishes, any negative value on the diagonal reveals a negative-weight cycle.\n\nIn practice, this is widely used for Transitive closure, dense-graph routing tables, and detecting negative cycles anywhere in a graph.\n\nThree nested loops over V vertices give O(V cubed) time complexity. Space complexity is O(V squared) for the distance matrix.\n\nKeep its main limitation in mind: O(V³) time makes it unsuitable for very large graphs (thousands of vertices). Putting the k loop inside the i and j loops instead of as the outermost loop breaks the dynamic programming order and produces wrong distances.\n\nFloyd-Warshall tests each vertex k as a layover across all pairs (i, j) to solve all-pairs shortest paths in O(V cubed) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Floyd-Warshall Algorithm step by step using the visualizer. Consider this concrete run: 3 vertices: 1→2(3), 2→3(2), 1→3(10).\n\nInitially, the visualizer starts in this state: dist[1][3] = 10, dist[1][2] = 3, dist[2][3] = 2.\n\nStep 1: k = 1: no shortcuts through 1.\n\nStep 2: k = 2: check (1, 3) via 2 → dist[1][2] + dist[2][3] = 3 + 2 = 5 < 10 → update dist[1][3] = 5.\n\nStep 3: k = 3: no further improvements.\n\nAt completion, the final result is: All-pairs shortest path 1 → 3 is 5.\n\nSuppose direct distance from 0 to 2 is 10, while 0 to 1 is 3 and 1 to 2 is 4. When k equals 1, we check matrix[0][1] + matrix[1][2] = 3 + 4 = 7. Since 7 is less than 10, we update matrix[0][2] to 7."
      }
    }
  }
};
