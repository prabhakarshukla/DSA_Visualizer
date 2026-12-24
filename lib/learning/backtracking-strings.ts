import type { BeginnerGuideData } from "@/components/learning/beginner-guide-panel";

export const BACKTRACKING_STRINGS_BEGINNER_GUIDES: Record<string, BeginnerGuideData> = {
  "n-queens": {
    id: "n-queens",
    title: "N-Queens Problem (Backtracking)",
    overview: {
      problem: "Place N chess queens on an N×N chessboard so no two queens attack each other (same row, column, or diagonal).",
      whyNeeded: "Demonstrates constraint-satisfaction backtracking: pruning invalid branches early instead of testing all N^N board placements.",
      whereUseful: "Constraint solvers, scheduling, register allocation, and combinatorial puzzles.",
      limitations: "Exponential worst-case search space as N grows.",
    },
    prerequisites: [
      { term: "Queen Attack Rules", definition: "A queen attacks any square in its row, column, or either diagonal." },
      { term: "Backtracking", definition: "Undoing the last placement when a dead end is reached and trying the next valid column." },
    ],
    intuition: {
      analogy: "Placing one queen per row from top to bottom: if a row has no safe column, step back to the previous row and move that queen to the next safe column.",
      steps: [
        "Place queens row by row (guaranteeing 1 queen per row).",
        "In row r, test columns c = 0..N-1 for safety against previously placed queens.",
        "If safe, place queen and recurse on row r + 1.",
        "If no column works (or after exploring), remove the queen (backtrack) and try the next column.",
      ],
    },
    dryRun: {
      title: "4-Queens (4×4 Board)",
      initialState: "Empty 4×4 board, row = 0",
      steps: [
        "Row 0: try (0, 0). Row 1: (1, 0) & (1, 1) attacked → place at (1, 2).",
        "Row 2: all columns attacked! Backtrack to Row 1 → try (1, 3) → Row 2: (2, 1) works → Row 3 dead end → backtrack to Row 0.",
        "Row 0: try (0, 1) → (1, 3) → (2, 0) → (3, 2): all 4 queens placed safely!",
      ],
      finalResult: "Valid solution: [(0,1), (1,3), (2,0), (3,2)]",
    },
    glossary: [
      { label: "Placements / Backtracks", meaning: "How many queen placements were attempted and how many were undone due to dead ends." },
      { label: "Solutions Found", meaning: "Valid N-queen arrangements discovered." },
    ],
    complexity: {
      best: "O(N!)",
      average: "O(N!)",
      worst: "O(N!)",
      space: "O(N²) board / O(N) recursion",
      reasoning: "Checking 1 column per row with diagonal pruning narrows choices to at most N! instead of N^N.",
    },
    edgeCases: [
      "N = 1: trivially 1 solution at (0, 0).",
      "N = 2 and N = 3: 0 valid solutions exist.",
    ],
    knowledgeCheck: [
      {
        question: "Why are there 0 solutions for N = 2 and N = 3?",
        options: [
          "Any queen placed in row 0 attacks almost all squares of row 1, leaving no conflict-free arrangement for N queens",
          "Chessboards cannot have odd sizes",
          "Backtracking skips row 0",
          "Queens only move diagonally",
        ],
        correctIndex: 0,
        explanation: "On 2×2 and 3×3 boards, row, column, and diagonal constraints conflict before all N queens can be placed.",
      },
    ],
  },
  "knights-tour": {
    id: "knights-tour",
    title: "Knight's Tour (Backtracking)",
    overview: {
      problem: "Move a chess knight so it visits every square of an N×N board exactly once.",
      whyNeeded: "Classic Hamiltonian path problem on a grid graph, showing how move-ordering heuristics (Warnsdorff's rule) speed up backtracking.",
      whereUseful: "Hamiltonian path search, puzzle solvers, and heuristic search.",
      limitations: "Without Warnsdorff's heuristic, plain backtracking explodes exponentially on N >= 6.",
    },
    prerequisites: [
      { term: "Knight Move", definition: "L-shaped jump: 2 squares in one axis and 1 square perpendicular (up to 8 moves)." },
      { term: "Visited Square", definition: "A square already stamped with a move number (cannot be revisited)." },
    ],
    intuition: {
      analogy: "Stepping across stepping-stones in a pond where each stone sinks after you leave it: if you visit stones with the fewest exits first (Warnsdorff), you avoid stranding isolated corners.",
      steps: [
        "Place move 1 at the starting square.",
        "Generate valid unvisited L-shaped knight moves.",
        "Try a move, stamp the next move number, and recurse.",
        "If stuck before reaching N×N moves, undo the move (backtrack) and try another candidate.",
      ],
    },
    dryRun: {
      title: "5×5 Board starting at (0, 0)",
      initialState: "Move 1 at (0, 0), 24 squares unvisited",
      steps: [
        "From (0, 0), valid moves are (2, 1) and (1, 2).",
        "Step through unvisited squares stamping 2, 3, ..., 25.",
        "Backtrack whenever a dead end leaves unvisited squares unreachable.",
      ],
      finalResult: "25/25 squares visited cleanly",
    },
    glossary: [
      { label: "Move Number", meaning: "Order (1 to N×N) in which each square was visited." },
      { label: "Backtracks", meaning: "Dead-end moves undone to try an alternative knight jump." },
    ],
    complexity: {
      best: "O(N²) (with Warnsdorff heuristic)",
      average: "O(8^(N²)) worst-case backtracking",
      worst: "O(8^(N²))",
      space: "O(N²)",
      reasoning: "Each of the N² squares has up to 8 candidate jumps; Warnsdorff's heuristic typically finds a tour in linear O(N²) steps.",
    },
    edgeCases: [
      "N = 2, 3, 4: no full Knight's Tour exists.",
      "Odd N starting on a minority-color square: impossible because knights alternate square colors every move.",
    ],
    knowledgeCheck: [
      {
        question: "Why does a knight's square color alternate on every single move?",
        options: [
          "Moving (±2, ±1) always changes (row + col) by ±1 or ±3, which is odd",
          "Chessboards only allow diagonal moves",
          "Warnsdorff's rule forces color alternation",
          "It only happens on 8×8 boards",
        ],
        correctIndex: 0,
        explanation: "Because ±2 ± 1 is always odd, parity flips every jump — a fundamental invariant.",
      },
    ],
  },
  tsp: {
    id: "tsp",
    title: "Traveling Salesperson Problem (TSP Backtracking)",
    overview: {
      problem: "Visit every city exactly once and return to the starting city with minimum total travel cost.",
      whyNeeded: "Introduces NP-hard permutation search and branch-and-bound pruning to skip paths already worse than the best tour found.",
      whereUseful: "Delivery routing, circuit board drilling, and logistics optimization.",
      limitations: "Exact search is O(N!) and practical only for small N.",
    },
    prerequisites: [
      { term: "Cost Matrix", definition: "N×N table where cost[i][j] is travel distance from city i to city j." },
      { term: "Branch-and-Bound Pruning", definition: "Stopping exploration of a partial tour when currentCost >= bestCost." },
    ],
    intuition: {
      analogy: "Planning the cheapest road trip through N cities: if halfway through a route you've already spent more gas than your best complete trip so far, turn back immediately instead of finishing that route.",
      steps: [
        "Start at the chosen origin city with cost 0.",
        "Try visiting each unvisited city next.",
        "If pruning is enabled and currentCost >= bestCost, prune immediately.",
        "When all N cities are visited, add return cost to start and update bestCost if smaller.",
      ],
    },
    dryRun: {
      title: "3 cities (0, 1, 2) starting at 0",
      initialState: "bestCost = ∞, path = [0]",
      steps: [
        "Explore 0 → 1 → 2 → 0: suppose total cost = 12 → bestCost = 12.",
        "Explore 0 → 2 → 1 → 0: if partial cost reaches 13 >= 12, prune!",
      ],
      finalResult: "Optimal Tour with minimum cost 12",
    },
    glossary: [
      { label: "Pruned Branches", meaning: "Partial tours abandoned early because they already cost >= bestCost." },
      { label: "Best Cost", meaning: "Lowest complete round-trip cost found so far." },
    ],
    complexity: {
      best: "O(N!) (pruned significantly in practice)",
      average: "O(N!)",
      worst: "O(N!)",
      space: "O(N)",
      reasoning: "Without pruning, all (N - 1)! city permutations are explored; recursion depth is N.",
    },
    edgeCases: [
      "Asymmetric costs (cost[i][j] != cost[j][i]): supported via full N×N matrix.",
    ],
    knowledgeCheck: [
      {
        question: "Why is branch-and-bound pruning safe when all edge costs are non-negative?",
        options: [
          "Adding more cities can never decrease a non-negative partial cost, so a partial path >= bestCost can never beat bestCost",
          "It deletes the most expensive city",
          "It sorts cities alphabetically",
          "It skips the return edge",
        ],
        correctIndex: 0,
        explanation: "With non-negative costs, partial cost is monotonically non-decreasing.",
      },
    ],
  },
  "15-puzzle": {
    id: "15-puzzle",
    title: "15-Puzzle Solver (IDA* Search)",
    overview: {
      problem: "Slide numbered tiles on a 4×4 board into the blank space to reach the ordered goal state [1..15, 0].",
      whyNeeded: "Shows how heuristic search (IDA* with Manhattan Distance) solves huge state spaces without running out of memory.",
      whereUseful: "Robot path planning, game AI, and heuristic state-space search.",
      limitations: "Half of all 16! tile permutations are mathematically unsolvable (checked via inversion parity).",
    },
    prerequisites: [
      { term: "Manhattan Distance", definition: "Sum of |row - goalRow| + |col - goalCol| for all 15 tiles (admissible lower bound)." },
      { term: "IDA*", definition: "Iterative Deepening A*: depth-first search bounded by f = g + h threshold." },
    ],
    intuition: {
      analogy: "Solving a sliding puzzle by estimating the minimum slides remaining (Manhattan distance) and only exploring move sequences within a gradually increasing budget.",
      steps: [
        "Verify solvability using inversion count + blank row parity.",
        "Set initial f-threshold = ManhattanDistance(start).",
        "Explore moves with DFS; prune any state where g + h > threshold.",
        "If not found, raise threshold to the smallest exceeded f-value and repeat.",
      ],
    },
    dryRun: {
      title: "Board 2 moves away from goal",
      initialState: "g = 0, h = 2 → threshold = 2",
      steps: [
        "Slide tile toward goal: g = 1, h = 1 (f = 2 <= 2).",
        "Slide final tile into place: g = 2, h = 0 → Goal reached!",
      ],
      finalResult: "Solved in 2 moves",
    },
    glossary: [
      { label: "Expanded Nodes", meaning: "Board states popped and explored." },
      { label: "Threshold", meaning: "Current f = g + h bound in IDA*." },
    ],
    complexity: {
      best: "O(b^d) (small d)",
      average: "Exponential in solution depth d",
      worst: "O(b^d)",
      space: "O(d)",
      reasoning: "IDA* keeps memory linear O(d) along the current DFS path while exploring states within f-threshold.",
    },
    edgeCases: [
      "Unsolvable permutation: detected upfront via inversion parity without wasting search budget.",
    ],
    knowledgeCheck: [
      {
        question: "Why is Manhattan Distance an admissible heuristic for the 15-Puzzle?",
        options: [
          "Each single slide moves 1 tile by 1 grid step, so actual remaining moves >= sum of Manhattan distances",
          "It always overestimates the cost",
          "It ignores the blank tile",
          "It only counts corners",
        ],
        correctIndex: 0,
        explanation: "Never overestimating the true cost guarantees IDA* finds an optimal shortest-move solution.",
      },
    ],
  },
  "brute-force": {
    id: "brute-force",
    title: "Brute-Force String Matching",
    overview: {
      problem: "Find every starting index where a pattern string appears inside a longer text string.",
      whyNeeded: "The simplest baseline for substring search; helps motivate why smarter shift algorithms (KMP, Boyer-Moore) exist.",
      whereUseful: "Short texts, simple string utilities, and baseline correctness testing.",
      limitations: "Re-checks characters on mismatches, causing O(n · m) worst-case work.",
    },
    prerequisites: [
      { term: "Text (length n) & Pattern (length m)", definition: "Search target string and the substring we want to locate." },
      { term: "Alignment Shift", definition: "Index i in text where pattern[0] is aligned." },
    ],
    intuition: {
      analogy: "Sliding a transparent stencil over a sentence one letter at a time and checking every letter from left to right.",
      steps: [
        "Align pattern at text index i = 0 .. n - m.",
        "Compare pattern[j] with text[i + j] for j = 0 .. m - 1.",
        "On mismatch, shift i by +1 and restart from j = 0.",
        "If j reaches m, record a match at index i.",
      ],
    },
    dryRun: {
      title: "Text = 'ABABA', Pattern = 'ABA'",
      initialState: "n = 5, m = 3",
      steps: [
        "i = 0: A=A, B=B, A=A → Match at index 0!",
        "i = 1: B!=A → Mismatch, shift to i = 2.",
        "i = 2: A=A, B=B, A=A → Match at index 2!",
      ],
      finalResult: "Matches at indices [0, 2]",
    },
    glossary: [
      { label: "Comparisons", meaning: "Total character-by-character checks performed." },
      { label: "Matches", meaning: "Number of pattern occurrences found." },
    ],
    complexity: {
      best: "O(n)",
      average: "O(n + m)",
      worst: "O(n · m) (e.g., 'AAAAA' with 'AAAB')",
      space: "O(1)",
      reasoning: "Up to n - m + 1 alignments × m comparisons each in the worst case.",
    },
    edgeCases: [
      "Overlapping matches (e.g., 'ABA' in 'ABABA'): both index 0 and index 2 are found.",
      "Pattern longer than text: rejected / 0 matches.",
    ],
    knowledgeCheck: [
      {
        question: "Which input triggers Brute-Force String Matching's O(n · m) worst case?",
        options: [
          "Text 'AAAAAAAAB' and pattern 'AAAB' (repeated prefix matches before failing at the last char)",
          "Text 'ABCDEF' and pattern 'Z'",
          "Pattern of length 1",
          "Empty text",
        ],
        correctIndex: 0,
        explanation: "Every alignment compares m characters before failing at the very last character, then shifts by only 1.",
      },
    ],
  },
  "boyer-moore": {
    id: "boyer-moore",
    title: "Boyer-Moore String Matching",
    overview: {
      problem: "Find pattern occurrences in text by comparing right-to-left and skipping large sections on mismatch.",
      whyNeeded: "Often faster than O(n) in practice (sublinear!) because mismatches near the end of the pattern let it jump up to m characters.",
      whereUseful: "Text editors (Ctrl+F), grep-style search tools, and DNA/byte scanning.",
      limitations: "Worst-case O(n · m) with bad-character rule alone if many matches repeat.",
    },
    prerequisites: [
      { term: "Right-to-Left Scan", definition: "Compares pattern from index m - 1 down to 0." },
      { term: "Bad-Character Table", definition: "Maps each character to its rightmost index inside the pattern." },
    ],
    intuition: {
      analogy: "Checking the last letter of a word first: if it's 'Z' and 'Z' doesn't even appear in your search word, you can jump past the entire word length at once!",
      steps: [
        "Precompute the last occurrence index of each character in pattern.",
        "Align pattern at shift s and compare from j = m - 1 down to 0.",
        "On mismatch at text[s + j], shift s forward using max(1, j - last[text[s + j]]).",
      ],
    },
    dryRun: {
      title: "Text = 'HERE IS A SIMPLE', Pattern = 'SIMPLE'",
      initialState: "Compare from right end of 'SIMPLE' ('E')",
      steps: [
        "s = 0: text[5] is 'I', last['I'] = 1 → jump forward by 5 - 1 = 4!",
        "Continue skipping large chunks until 'SIMPLE' aligns and matches.",
      ],
      finalResult: "Finds 'SIMPLE' with far fewer comparisons than Brute Force",
    },
    glossary: [
      { label: "Comparisons", meaning: "Character checks performed right-to-left." },
      { label: "Bad-Char Shift", meaning: "Number of positions skipped after a mismatch." },
    ],
    complexity: {
      best: "O(n / m)",
      average: "O(n)",
      worst: "O(n · m)",
      space: "O(Σ) (alphabet size)",
      reasoning: "When mismatched characters don't appear in the pattern, each mismatch skips m characters.",
    },
    edgeCases: [
      "Character not in pattern (`last = -1`): shifts by j + 1.",
      "Negative shift prevented by `Math.max(1, j - last)`.",
    ],
    knowledgeCheck: [
      {
        question: "Why does Boyer-Moore compare characters from right to left?",
        options: [
          "A mismatch at the rightmost position lets us jump the entire pattern forward if that text character doesn't appear earlier in the pattern",
          "Strings are stored backwards in memory",
          "To avoid building an LPS array",
          "It only works on palindromes",
        ],
        correctIndex: 0,
        explanation: "Right-to-left scanning maximizes the potential skip distance on early mismatches.",
      },
    ],
  },
  kmp: {
    id: "kmp",
    title: "Knuth-Morris-Pratt (KMP) String Matching",
    overview: {
      problem: "Find all occurrences of a pattern in text in guaranteed O(n + m) linear time without ever moving backward in the text.",
      whyNeeded: "Eliminates Brute-Force's O(n · m) backtracking by reusing prefix information already matched.",
      whereUseful: "Streaming text search, DNA motif matching, and guaranteed linear-time substring search.",
      limitations: "Requires O(m) preprocessing space for the LPS (Longest Prefix Suffix) table.",
    },
    prerequisites: [
      { term: "LPS Array", definition: "lps[j] = length of longest proper prefix of pattern[0..j] that is also its suffix." },
      { term: "Fallback (j = lps[j - 1])", definition: "On mismatch, shift pattern using lps without re-scanning text[i]." },
    ],
    intuition: {
      analogy: "If you matched 'ABAB' and failed on 'C', you already know the last two letters are 'AB', so you slide the pattern straight to 'AB' without re-reading earlier letters.",
      steps: [
        "Precompute the LPS array for the pattern in O(m).",
        "Scan text with pointer i (never decreases) and pattern pointer j.",
        "On match: i++, j++; if j == m, record match and set j = lps[j - 1].",
        "On mismatch: if j > 0, set j = lps[j - 1]; else i++.",
      ],
    },
    dryRun: {
      title: "Text = 'ABABDABAB', Pattern = 'ABAB'",
      initialState: "lps = [0, 0, 1, 2]",
      steps: [
        "i=0..3 matches 'ABAB' → Match at 0! j falls back to lps[3] = 2.",
        "i=4 ('D') mismatches pattern[2] ('A') → j = lps[1] = 0 → i advances to 5.",
        "i=5..8 matches 'ABAB' → Match at 5!",
      ],
      finalResult: "Matches at indices [0, 5] in linear time",
    },
    glossary: [
      { label: "Preprocessing Comparisons", meaning: "Comparisons used to build the LPS array." },
      { label: "Search Comparisons", meaning: "Comparisons made while scanning the text." },
    ],
    complexity: {
      best: "O(n + m)",
      average: "O(n + m)",
      worst: "O(n + m)",
      space: "O(m)",
      reasoning: "Text pointer i never moves backward and j increases at most n times, bounding total work to O(n + m).",
    },
    edgeCases: [
      "Overlapping matches: `j = lps[j - 1]` after a full match preserves overlap.",
    ],
    knowledgeCheck: [
      {
        question: "What does `lps[j]` store in KMP?",
        options: [
          "The length of the longest proper prefix of pattern[0..j] that is also a suffix of pattern[0..j]",
          "The last index of character j in the text",
          "The total number of matches",
          "The ASCII code of pattern[j]",
        ],
        correctIndex: 0,
        explanation: "This tells KMP how much of an already-matched prefix can be reused after a mismatch.",
      },
    ],
  },
};
