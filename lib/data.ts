export type AlgorithmStatus = "Ready" | "Next" | "Planned";

export type AlgorithmEntry = {
  id: string;
  title: string;
  description: string;
  href: string;
  category: string;
  status: AlgorithmStatus;
  icon: string;
  preview?: string[];
};

/**
 * Single source of truth for all implemented DSA visualizers.
 * Only routes that genuinely exist as working pages are listed here.
 * Status values match the existing index pages.
 */
export const ALGORITHMS: AlgorithmEntry[] = [
  // Arrays
  {
    id: "arrays",
    title: "Arrays",
    description: "Index-based operations: insert, delete, search and traverse elements step by step.",
    href: "/arrays",
    category: "Arrays",
    status: "Ready",
    icon: "Boxes",
    preview: ["Insert", "Delete", "Search", "Traverse"],
  },
  // Linked List
  {
    id: "linked-list-singly",
    title: "Singly Linked List",
    description: "One-way node linking where each node stores only the next pointer.",
    href: "/linked-list/singly",
    category: "Linked List",
    status: "Ready",
    icon: "Link2",
    preview: ["10 -> 20 -> NULL"],
  },
  {
    id: "linked-list-doubly",
    title: "Doubly Linked List",
    description: "Previous + next pointers for bidirectional traversal.",
    href: "/linked-list/doubly",
    category: "Linked List",
    status: "Ready",
    icon: "Network",
    preview: ["NULL <- 10 <-> 20 -> NULL"],
  },
  {
    id: "linked-list-circular",
    title: "Circular Linked List",
    description: "The last node links back to the first node in a loop.",
    href: "/linked-list/circular",
    category: "Linked List",
    status: "Ready",
    icon: "CircleDot",
    preview: ["10 -> 20 -> 30 -> back to 10"],
  },
  {
    id: "linked-list-doubly-circular",
    title: "Doubly Circular Linked List",
    description: "Prev and next pointers with both head/tail circularly connected.",
    href: "/linked-list/doubly-circular",
    category: "Linked List",
    status: "Ready",
    icon: "Repeat2",
    preview: ["30 <- 10 <-> 20 <-> 30 -> 10"],
  },
  // Stack
  {
    id: "stack",
    title: "Stack",
    description: "LIFO behavior: push, pop, peek, and overflow/underflow animated.",
    href: "/stack",
    category: "Stack",
    status: "Ready",
    icon: "Unplug",
    preview: ["Push", "Pop", "Peek"],
  },
  // Queue
  {
    id: "queue-linear",
    title: "Linear Queue",
    description: "FIFO queue: enqueue at REAR, dequeue at FRONT.",
    href: "/queue/linear",
    category: "Queue",
    status: "Ready",
    icon: "ArrowRight",
    preview: ["FRONT -> 10 20 30 <- REAR"],
  },
  {
    id: "queue-circular",
    title: "Circular Queue",
    description: "Wrap-around indexing to reuse empty space efficiently.",
    href: "/queue/circular",
    category: "Queue",
    status: "Ready",
    icon: "CircleDot",
    preview: ["10 -> 20 -> 30 -> back to 10"],
  },
  {
    id: "queue-deque",
    title: "Double Ended Queue",
    description: "Insertion and deletion from both FRONT and REAR.",
    href: "/queue/deque",
    category: "Queue",
    status: "Ready",
    icon: "Layers3",
    preview: ["Front <-> [ 10 20 30 ] <-> Rear"],
  },
  {
    id: "queue-priority",
    title: "Priority Queue",
    description: "Elements served by priority; highest priority processed first.",
    href: "/queue/priority",
    category: "Queue",
    status: "Ready",
    icon: "ListOrdered",
    preview: ["P1(40) -> P2(20) -> P3(10)"],
  },
  // Trees (only Binary is Ready; BST, AVL, Heap are marked Planned)
  {
    id: "trees-binary",
    title: "Binary Tree",
    description: "Parent-child structure where each node has at most two children.",
    href: "/trees/binary",
    category: "Trees",
    status: "Ready",
    icon: "Binary",
    preview: ["   10", "  /  \\\\", " 5   20"],
  },
  // Graphs
  {
    id: "graphs-traversal",
    title: "Graph Traversal",
    description: "BFS and DFS algorithms to traverse graphs systematically.",
    href: "/graphs/traversal",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "Route",
    preview: ["1 → 2 → 3", "4 → 5 → 6", "(BFS/DFS order)"],
  },
  {
    id: "graphs-topological-sort",
    title: "Topological Sorting",
    description: "Order vertices in a DAG based on dependency relationships.",
    href: "/graphs/topological-sort",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Task ordering", "Dependency graph", "(linear order)"],
  },
  {
    id: "graphs-cycle-detection",
    title: "Cycle Detection",
    description: "Identify cycles in directed and undirected graphs.",
    href: "/graphs/cycle-detection",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "Share2",
    preview: ["A → B → C", "C → A (cycle!)", "(detect loops)"],
  },
  {
    id: "graphs-prims",
    title: "Prim's Algorithm",
    description: "Build MST by growing tree from a starting vertex.",
    href: "/graphs/prims",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "CheckCircle2",
    preview: ["Greedy approach", "Add min edge", "(O(V²) or O(E log V))"],
  },
  {
    id: "graphs-kruskal",
    title: "Kruskal's Algorithm",
    description: "Build MST by sorting edges and adding with union-find.",
    href: "/graphs/kruskal",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "Zap",
    preview: ["Sort edges first", "Union-find check", "(O(E log E))"],
  },
  {
    id: "graphs-dijkstra",
    title: "Dijkstra's Algorithm",
    description: "Find shortest paths from source to all vertices.",
    href: "/graphs/dijkstra",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Shortest paths", "Non-negative weights", "(O(E log V))"],
  },
  {
    id: "graphs-bellman-ford",
    title: "Bellman-Ford Algorithm",
    description: "Compute shortest paths handling negative edge weights.",
    href: "/graphs/bellman-ford",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "Network",
    preview: ["Negative weights OK", "Detect neg cycles", "(O(VE))"],
  },
  {
    id: "graphs-biconnected-components",
    title: "Biconnected Components",
    description: "Tarjan's DFS algorithm finds vertex-biconnected components using discovery times, low-link values, and an edge stack.",
    href: "/graphs/biconnected-components",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "Share2",
    preview: ["Discovery time", "Low-link values", "Articulation points"],
  },
  {
    id: "graphs-floyd-warshall",
    title: "Floyd-Warshall Algorithm",
    description: "Find shortest paths between all pairs of vertices.",
    href: "/graphs/floyd-warshall",
    category: "Graph Algorithms",
    status: "Ready",
    icon: "Share2",
    preview: ["All-pairs shortest", "Dynamic programming", "(O(V³))"],
  },
  // Searching & Sorting
  {
    id: "searching-sorting-linear-search",
    title: "Linear Search",
    description: "Scan array elements one by one from left to right until the target is found.",
    href: "/searching-sorting/linear-search",
    category: "Searching Algorithms",
    status: "Ready",
    icon: "Search",
    preview: ["Compare arr[0] with target", "Compare arr[1] with target", "... (stop on match)"],
  },
  {
    id: "searching-sorting-binary-search",
    title: "Binary Search",
    description: "Repeatedly divide a sorted search interval in half.",
    href: "/searching-sorting/binary-search",
    category: "Searching Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Requires sorted array", "Compare middle element", "... (narrow range)"],
  },
  // Sorting
  {
    id: "sorting-bubble-sort",
    title: "Bubble Sort",
    description: "Compare adjacent elements and swap if out of order. Largest element bubbles to the end each pass.",
    href: "/sorting/bubble-sort",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "SortAsc",
    preview: ["Compare adjacent pair", "Swap if out of order", "Largest bubbles to end"],
  },
  {
    id: "sorting-selection-sort",
    title: "Selection Sort",
    description: "Find minimum element and place it at the front.",
    href: "/sorting/selection-sort",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "Clock",
    preview: ["Find minimum", "Swap to front", "Repeat for rest"],
  },
  {
    id: "sorting-insertion-sort",
    title: "Insertion Sort",
    description: "Build sorted portion one element at a time.",
    href: "/sorting/insertion-sort",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "SortAsc",
    preview: ["Take next element", "Insert in correct spot", "Shift larger elements"],
  },
  {
    id: "sorting-merge-sort",
    title: "Merge Sort",
    description: "Divide array in half, sort recursively, merge.",
    href: "/sorting/merge-sort",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Split in half", "Sort each half", "Merge sorted halves"],
  },
  {
    id: "sorting-quick-sort",
    title: "Quick Sort",
    description: "Pick pivot, partition around it, recurse.",
    href: "/sorting/quick-sort",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "SortAsc",
    preview: ["Choose pivot", "Partition elements", "Recurse on sides"],
  },
  {
    id: "sorting-bucket-sort",
    title: "Bucket Sort",
    description: "Distribute elements into buckets, sort each bucket, collect.",
    href: "/sorting/bucket-sort",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Distribute to buckets", "Sort each bucket", "Collect back"],
  },
  {
    id: "sorting-max-subarray",
    title: "Maximum Subarray",
    description: "Find contiguous subarray with largest sum (divide & conquer).",
    href: "/sorting/max-subarray",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Divide at midpoint", "Find crossing subarray", "Combine results"],
  },
  {
    id: "sorting-heap-sort",
    title: "Heap Sort",
    description: "Build max-heap, extract root repeatedly.",
    href: "/sorting/heap-sort",
    category: "Sorting Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Build heap", "Extract root", "Rebuild heap"],
  },
  // Greedy
  {
    id: "greedy-fractional-knapsack",
    title: "Fractional Knapsack",
    description: "Maximize value in a knapsack by taking items fractionally, sorted by value/weight ratio.",
    href: "/greedy/fractional-knapsack",
    category: "Greedy Algorithms",
    status: "Ready",
    icon: "TrendingUp",
    preview: ["Sort by value/weight ratio", "Take whole items", "Take fractional last item"],
  },
  {
    id: "greedy-job-scheduling",
    title: "Job Scheduling",
    description: "Maximize profit by scheduling jobs before their deadlines, one job per time slot.",
    href: "/greedy/job-scheduling",
    category: "Greedy Algorithms",
    status: "Ready",
    icon: "Clock",
    preview: ["Sort by profit descending", "Place in latest available slot", "Skip unschedulable jobs"],
  },
  {
    id: "greedy-huffman-coding",
    title: "Huffman Coding",
    description: "Build optimal prefix-free binary codes using a greedy min-priority queue.",
    href: "/greedy/huffman-coding",
    category: "Greedy Algorithms",
    status: "Ready",
    icon: "Code2",
    preview: ["Count frequencies", "Merge two minimum nodes", "Generate prefix-free codes"],
  },
  // Dynamic Programming
  {
    id: "dynamic-programming-knapsack",
    title: "0/1 Knapsack",
    description: "Maximize value in a knapsack using bottom-up DP. Each item selected at most once.",
    href: "/dynamic-programming/knapsack",
    category: "Dynamic Programming",
    status: "Ready",
    icon: "Database",
    preview: ["Fill DP table", "Include/exclude decision", "Reconstruct selected items"],
  },
  // Backtracking
  {
    id: "backtracking-n-queens",
    title: "N-Queens",
    description: "Place N queens on an N×N board so no two queens attack each other.",
    href: "/backtracking/n-queens",
    category: "Backtracking",
    status: "Ready",
    icon: "RefreshCcw",
    preview: ["Place queens row by row", "Backtrack on conflict", "Find all solutions"],
  },
  {
    id: "backtracking-knights-tour",
    title: "Knight's Tour",
    description: "Move a knight across an N×N board so it visits every square exactly once.",
    href: "/backtracking/knights-tour",
    category: "Backtracking",
    status: "Ready",
    icon: "Play",
    preview: ["Genuine backtracking", "Warnsdorff heuristic", "Visit every square"],
  },
  {
    id: "backtracking-tsp",
    title: "Traveling Salesman",
    description: "Find the minimum-cost Hamiltonian cycle visiting every city exactly once.",
    href: "/backtracking/tsp",
    category: "Backtracking",
    status: "Ready",
    icon: "Zap",
    preview: ["Weighted graph", "Safe pruning", "Optimal tour"],
  },
  {
    id: "backtracking-15-puzzle",
    title: "15-Puzzle",
    description: "Slide tiles 1–15 into order using IDA* with Manhattan Distance heuristic.",
    href: "/backtracking/15-puzzle",
    category: "Backtracking",
    status: "Ready",
    icon: "Shuffle",
    preview: ["IDA* search", "Manhattan heuristic", "Sliding tiles"],
  },
  // Strings
  {
    id: "strings-brute-force",
    title: "Brute Force String Matching",
    description: "Naive string matching: slide pattern across text, comparing character by character.",
    href: "/strings/brute-force",
    category: "String Matching",
    status: "Ready",
    icon: "Search",
    preview: ["Character comparison", "Pattern alignment", "All occurrences"],
  },
  {
    id: "strings-boyer-moore",
    title: "Boyer-Moore String Matching",
    description: "Fast string matching using bad character and good suffix heuristics to skip ahead.",
    href: "/strings/boyer-moore",
    category: "String Matching",
    status: "Ready",
    icon: "Zap",
    preview: ["Bad character heuristic", "Good suffix heuristic", "Right-to-left scan"],
  },
  {
    id: "strings-kmp",
    title: "Knuth–Morris–Pratt",
    description: "Linear-time string matching using an LPS (Longest Prefix-Suffix) array to skip ahead.",
    href: "/strings/kmp",
    category: "String Matching",
    status: "Ready",
    icon: "RefreshCcw",
    preview: ["LPS preprocessing", "Right-to-left skip", "Linear time"],
  },
];

/**
 * Number of implemented visualizer routes (Ready status only).
 */
export const ALGORITHM_COUNT = ALGORITHMS.filter((a) => a.status === "Ready").length;

/**
 * Group algorithms by category, preserving insertion order.
 */
export function groupAlgorithmsByCategory(algorithms: AlgorithmEntry[] = ALGORITHMS) {
  const groups = new Map<string, AlgorithmEntry[]>();
  for (const algo of algorithms) {
    if (!groups.has(algo.category)) {
      groups.set(algo.category, []);
    }
    groups.get(algo.category)!.push(algo);
  }
  return Array.from(groups.entries());
}
