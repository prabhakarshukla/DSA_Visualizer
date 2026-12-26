import type { AlgorithmNarrationScript } from "../voice-types";

export const GREEDY_DP_BT_STR_NARRATION_SCRIPTS: Record<string, AlgorithmNarrationScript> = {
  "greedy-fractional-knapsack": {
    "slug": "greedy-fractional-knapsack",
    "title": "Fractional Knapsack",
    "category": "Greedy",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Fractional knapsack maximizes the total value you can pack into a weight-limited bag when items can be broken into fractions. We use it for divisible cargo like grains, liquids, or bandwidth allocation.\n\nImagine filling a backpack with spices at a market. Gold-grade saffron gives more value per gram than rice, so you pack as much saffron as possible first, and scoop a fraction of the next best spice to fill any leftover space.\n\nTotal value alone can mislead you if an item is very heavy. Instead, we compute each item's value-to-weight ratio, sort items from highest ratio to lowest, and pack greedily until the bag is full.\n\nBecause fractions are allowed, the greedy choice by value-per-unit-weight is always optimal. If items cannot be split, greedy fails and we need 0/1 Knapsack dynamic programming.\n\nIn practice, this is widely used for Resource allocation, bandwidth scheduling, and cargo loading of divisible goods.\n\nSorting n items by ratio takes O(n log n) time, and the single greedy pass takes O(n). Extra space is O(1) or O(n) depending on sorting.\n\nKeep its main limitation in mind: Does NOT work for indivisible 0/1 items (use Dynamic Programming for 0/1 Knapsack). Sorting by raw value or raw weight instead of value divided by weight misses the true density and picks suboptimal items.\n\nFractional knapsack sorts items by value-to-weight ratio and packs whole items or fractions greedily in O(n log n) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Fractional Knapsack step by step using the visualizer. Consider this concrete run: Capacity = 50; Items: (v=60,w=10), (v=100,w=20), (v=120,w=30).\n\nInitially, the visualizer starts in this state: Ratios: A=6.0, B=5.0, C=4.0 | Remaining Cap = 50.\n\nStep 1: Take all of A (w=10, v=60) → Cap left = 40.\n\nStep 2: Take all of B (w=20, v=100) → Cap left = 20.\n\nStep 3: Take 20/30 (2/3) of C (v=80) → Cap left = 0.\n\nAt completion, the final result is: Max Value = 60 + 100 + 80 = 240.\n\nSuppose capacity is 50, item A has value 60 and weight 10 (ratio 6), item B has value 100 and weight 20 (ratio 5), and item C has value 120 and weight 30 (ratio 4). We take all of A (weight 10, value 60), all of B (weight 20, value 100), leaving 20 capacity. We take 20/30 of C for 80 value, totaling 240."
      }
    }
  },
  "greedy-job-scheduling": {
    "slug": "greedy-job-scheduling",
    "title": "Job Scheduling with Deadlines",
    "category": "Greedy",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Job scheduling with deadlines selects a subset of unit-time tasks to maximize total profit when each job must finish before its deadline. We use it for priority task queues, freelance order selection, and CPU slot allocation.\n\nImagine you are a baker who can bake one cake per hour. If a high-paying cake is due by 3 PM, scheduling it right at 2 to 3 PM leaves the earlier 12 to 2 PM hours free for urgent noon orders.\n\nWe sort all jobs from highest profit to lowest. For each job, we look for the latest free time slot at or before its deadline so earlier slots stay open for tighter-deadline jobs.\n\nScheduling a job as late as possible before its deadline never hurts that job and maximizes flexibility for remaining jobs.\n\nIn practice, this is widely used for Task scheduling, CPU batch prioritization, and freelance/contract deadline planning.\n\nSorting takes O(n log n) time, and scanning backward for free slots across D deadlines takes up to O(n * D) time. Space complexity is O(D) for the slot array.\n\nKeep its main limitation in mind: Assumes every job takes exactly 1 unit of time. Placing a deadline-2 job into slot 1 right away can block a deadline-1 job from running at all, losing profit.\n\nSort jobs by descending profit and assign each to the latest available slot before its deadline."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Job Scheduling with Deadlines step by step using the visualizer. Consider this concrete run: Jobs: a(d=2,p=100), b(d=1,p=19), c(d=2,p=27).\n\nInitially, the visualizer starts in this state: Sorted: a(100, d=2), c(27, d=2), b(19, d=1) | Slots: [_, _].\n\nStep 1: a (d=2): slot 2 free → place a in slot 2 → [_, a].\n\nStep 2: c (d=2): slot 2 taken, slot 1 free → place c in slot 1 → [c, a].\n\nStep 3: b (d=1): slot 1 taken → skip b.\n\nAt completion, the final result is: Scheduled: c, a | Total Profit = 127.\n\nSuppose Job A has profit 100 and deadline 2, Job B has profit 50 and deadline 1, and Job C has profit 40 and deadline 2. We place Job A into its latest allowed slot, slot 2. Next, Job B (deadline 1) takes slot 1. Both slots are full, so Job C is skipped, giving total profit 150."
      }
    }
  },
  "greedy-huffman-coding": {
    "slug": "greedy-huffman-coding",
    "title": "Huffman Coding",
    "category": "Greedy",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Huffman coding compresses data by assigning shorter binary codes to frequent characters and longer codes to rare characters. It powers lossless compression in formats like ZIP, GZIP, and JPEG.\n\nIn Morse code, common letters like E use a single dot, while rare letters like Q use four signals. Huffman coding automatically designs the shortest prefix-free binary codes for any text.\n\nWe put every character and its frequency into a min-priority queue. Repeatedly, we pop the two lowest-frequency nodes, combine them into a new parent whose frequency is their sum, and push the parent back until one root remains.\n\nBecause every character sits at a leaf of the tree, no character's code is ever a prefix of another character's code. That prefix-free property lets us decode bitstreams unambiguously without separators.\n\nIn practice, this is widely used for ZIP/DEFLATE, JPEG/MP3 entropy coding, and text compression.\n\nFor k distinct characters, building the tree with a min-heap takes O(k log k) time. Space complexity is O(k) for the heap and tree nodes.\n\nKeep its main limitation in mind: Requires knowing symbol frequencies (or transmitting the frequency table/tree). Merging the largest frequencies first puts common characters deep in the tree, making the compressed output longer instead of shorter.\n\nHuffman coding greedily merges the two rarest nodes bottom-up to build optimal, prefix-free binary codes."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Huffman Coding step by step using the visualizer. Consider this concrete run: Frequencies: A:5, B:2, C:1, D:1.\n\nInitially, the visualizer starts in this state: Leaves: C(1), D(1), B(2), A(5).\n\nStep 1: Merge C(1)+D(1) → CD(2).\n\nStep 2: Merge B(2)+CD(2) → BCD(4).\n\nStep 3: Merge A(5)+BCD(4) → Root(9).\n\nAt completion, the final result is: Codes: A=0 (1 bit), B=10 (2 bits), C=110 (3 bits), D=111 (3 bits).\n\nSuppose frequencies are A: 5, B: 9, C: 12, D: 13. First merge the two smallest, A (5) and B (9), into a node of weight 14. Next merge C (12) and D (13) into 25. Finally merge 14 and 25 into root 39. Left edges get 0 and right edges get 1, giving every character a unique code."
      }
    }
  },
  "dynamic-programming-knapsack": {
    "slug": "dynamic-programming-knapsack",
    "title": "0/1 Knapsack (Dynamic Programming)",
    "category": "Dynamic Programming",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "The 0/1 Knapsack problem maximizes total value inside a weight limit when every item must either be taken completely or left behind. We need dynamic programming because greedy ratios fail when items cannot be split.\n\nImagine packing whole gadgets into a carry-on bag. You cannot saw a laptop in half, so you compare two options for each gadget: leave it out and keep your previous best value, or include it if its weight fits.\n\nWe build a DP table where cell dp[i][w] stores the best value using the first i items within capacity w. At each cell, if item i is heavier than w we skip it; otherwise we take the maximum of skipping it or taking it plus dp[i - 1][w - weight].\n\nWe look up dp[i - 1][w - weight] in the previous row so each item is used at most once—the 0 or 1 rule. Backtracking from the bottom-right cell recovers which items were chosen.\n\nIn practice, this is widely used for Budget allocation, subset selection, and resource-constrained optimization.\n\nFilling n rows across W + 1 capacities takes O(n * W) time. A 2D table uses O(n * W) space, which can be optimized to O(W) if only the final value is needed.\n\nKeep its main limitation in mind: Pseudo-polynomial O(n · W) time and space; impractical if capacity W is huge. Reading from the current row instead of row i - 1 allows the same item to be picked multiple times, turning 0/1 Knapsack into Unbounded Knapsack.\n\n0/1 Knapsack fills a DP table comparing include versus exclude decisions in O(n * W) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through 0/1 Knapsack (Dynamic Programming) step by step using the visualizer. Consider this concrete run: Cap = 5; Items: A(v=6,w=2), B(v=10,w=3), C(v=12,w=4).\n\nInitially, the visualizer starts in this state: Row 0 = [0, 0, 0, 0, 0, 0].\n\nStep 1: Row A(w=2,v=6): [0, 0, 6, 6, 6, 6].\n\nStep 2: Row B(w=3,v=10): at w=5, max(6, 10 + dp[1][2]=6) = 16.\n\nStep 3: Row C(w=4,v=12): at w=5, max(16, 12 + dp[2][1]=0) = 16.\n\nAt completion, the final result is: Max Value = 16 (Selected: A, B; Weight = 5/5).\n\nSuppose capacity is 4, item 1 has weight 1 and value 1, and item 2 has weight 3 and value 4. Row 1 gives value 1 for capacities 1 to 4. At item 2 and capacity 4, skipping gives 1, while taking item 2 adds value 4 to dp[1][4 - 3] = 1, giving 5."
      }
    }
  },
  "backtracking-n-queens": {
    "slug": "backtracking-n-queens",
    "title": "N-Queens Problem",
    "category": "Backtracking",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "The N-Queens problem places N chess queens on an N by N board so that no two queens attack each other along any row, column, or diagonal. It is the classic introduction to backtracking and constraint satisfaction.\n\nThink of seating N guests who cannot share the same table row, column, or diagonal line of sight. Whenever a choice leaves no valid seat for the next guest, you step back and move the previous guest.\n\nSince each row can hold at most one queen, we place queens row by row. In row r, we test each column: if no existing queen threatens that square, we place a queen and move to row r + 1; if no column is safe, we backtrack and remove the previous queen.\n\nWe only need to check rows above the current row because rows below are still empty. Diagonal conflicts can be checked in O(1) using row minus col and row plus col sets.\n\nIn practice, this is widely used for Constraint solvers, scheduling, register allocation, and combinatorial puzzles.\n\nPruning invalid branches early avoids checking all N^N placements, giving worst-case O(N factorial) time. Space complexity is O(N) for the board columns or recursion stack, or O(N squared) if storing the grid.\n\nKeep its main limitation in mind: Exponential worst-case search space as N grows. Forgetting to remove a queen from the board and tracking sets when backtracking corrupts later branches.\n\nN-Queens places one queen per row, prunes attacked squares immediately, and backtracks cleanly whenever a row hits a dead end."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through N-Queens Problem step by step using the visualizer. Consider this concrete run: 4-Queens (4×4 Board).\n\nInitially, the visualizer starts in this state: Empty 4×4 board, row = 0.\n\nStep 1: Row 0: try (0, 0). Row 1: (1, 0) & (1, 1) attacked → place at (1, 2).\n\nStep 2: Row 2: all columns attacked! Backtrack to Row 1 → try (1, 3) → Row 2: (2, 1) works → Row 3 dead end → backtrack to Row 0.\n\nStep 3: Row 0: try (0, 1) → (1, 3) → (2, 0) → (3, 2): all 4 queens placed safely!\n\nAt completion, the final result is: Valid solution: [(0,1), (1,3), (2,0), (3,2)].\n\nOn a 4 by 4 board, placing a queen at row 0, column 0 forces row 1 into column 2 or 3. Trying column 2 leaves zero safe spots in row 2, so we backtrack to row 0 and try column 1 instead—which leads to the valid solution at columns 1, 3, 0, 2."
      }
    }
  },
  "backtracking-knights-tour": {
    "slug": "backtracking-knights-tour",
    "title": "Knight's Tour",
    "category": "Backtracking",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Knight's Tour finds a sequence of L-shaped chess knight moves that visits every square on an N by N board exactly once. It demonstrates how backtracking combined with smart move ordering can solve huge search spaces.\n\nImagine a drone that must inspect every tile in a grid warehouse without flying over the same tile twice, preferring tight corners first so it does not get stranded at the end.\n\nFrom the current square, a knight has up to 8 L-shaped jumps. We try valid unvisited squares recursively and backtrack on dead ends. Using Warnsdorff's rule, we try squares with the fewest onward moves first so corners are visited before they become unreachable.\n\nWarnsdorff's heuristic does not change correctness—it just orders candidates so backtracking almost immediately finds a full tour instead of wasting millions of dead-end moves.\n\nIn practice, this is widely used for Hamiltonian path search, puzzle solvers, and heuristic search.\n\nPlain backtracking can take exponential O(8^(N squared)) time in the worst case, while Warnsdorff's heuristic typically solves standard boards in near-linear O(N squared) steps. Board and recursion space is O(N squared).\n\nKeep its main limitation in mind: Without Warnsdorff's heuristic, plain backtracking explodes exponentially on N >= 6. Forgetting to reset a square back to unvisited when backtracking blocks valid alternative paths.\n\nKnight's Tour visits every board square once using L-shaped moves, guided by Warnsdorff's heuristic and backtracking."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Knight's Tour step by step using the visualizer. Consider this concrete run: 5×5 Board starting at (0, 0).\n\nInitially, the visualizer starts in this state: Move 1 at (0, 0), 24 squares unvisited.\n\nStep 1: From (0, 0), valid moves are (2, 1) and (1, 2).\n\nStep 2: Step through unvisited squares stamping 2, 3, ..., 25.\n\nStep 3: Backtrack whenever a dead end leaves unvisited squares unreachable.\n\nAt completion, the final result is: 25/25 squares visited cleanly.\n\nOn a 5 by 5 board starting at (0, 0) as step 1, valid jumps are (2, 1) and (1, 2). We mark the chosen square with step 2 and repeat. If a square has no unvisited L-jumps before reaching step 25, we unmark it and try the next candidate."
      }
    }
  },
  "backtracking-tsp": {
    "slug": "backtracking-tsp",
    "title": "Travelling Salesperson Problem (TSP)",
    "category": "Backtracking",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "The Travelling Salesperson Problem asks for the shortest possible round-trip route that visits every city once and returns to the starting city. It models delivery route optimization, circuit drilling, and tour planning.\n\nThink of a courier van leaving the depot, delivering packages to every neighbourhood, and returning to the depot while burning the least fuel possible.\n\nBacktracking explores partial tours from the start city, adding one unvisited city at a time and tracking the running cost. Crucially, we prune any branch whose partial cost already equals or exceeds our best complete tour found so far.\n\nBranch-and-bound pruning keeps the exact optimal answer while skipping huge portions of the search tree. Remember to include the return edge back to city 0 when all cities are visited.\n\nIn practice, this is widely used for Delivery routing, circuit board drilling, and logistics optimization.\n\nBecause TSP is NP-hard, backtracking with pruning has worst-case O(n factorial) time, though pruning makes small graphs fast. Space complexity is O(n) for the visited array and current path.\n\nKeep its main limitation in mind: Exact search is O(N!) and practical only for small N. Forgetting to add the closing edge from the last city back to the start city produces an open path instead of a valid tour.\n\nBacktracking TSP searches city permutations and prunes expensive partial routes early using the best tour cost found so far."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Travelling Salesperson Problem (TSP) step by step using the visualizer. Consider this concrete run: 3 cities (0, 1, 2) starting at 0.\n\nInitially, the visualizer starts in this state: bestCost = ∞, path = [0].\n\nStep 1: Explore 0 → 1 → 2 → 0: suppose total cost = 12 → bestCost = 12.\n\nStep 2: Explore 0 → 2 → 1 → 0: if partial cost reaches 13 >= 12, prune!\n\nAt completion, the final result is: Optimal Tour with minimum cost 12.\n\nSuppose we have 4 cities and already found a complete tour of cost 20. On the next branch, after visiting only 3 cities, our partial cost is already 22. Since edge weights are positive, finishing that tour cannot beat 20, so we prune it immediately and backtrack."
      }
    }
  },
  "backtracking-15-puzzle": {
    "slug": "backtracking-15-puzzle",
    "title": "15-Puzzle (IDA* Search)",
    "category": "Backtracking",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "The 15-Puzzle slides numbered tiles 1 through 15 into order on a 4 by 4 grid using one blank space. We solve it with IDA*, or Iterative Deepening A-Star, to find the shortest move sequence without running out of memory.\n\nImagine exploring a giant branching cave with a distance budget: you explore as far as budget 5 allows; if the exit is not there, you raise the budget to the smallest cost that went over 5 and search again.\n\nFor each board state, we compute f = g + h, where g is moves taken so far and h is the Manhattan distance—the sum of horizontal and vertical steps each tile still needs to reach home. IDA* runs depth-first searches bounded by an f threshold.\n\nManhattan distance is admissible, meaning it never overestimates remaining moves, so IDA* is guaranteed to find a shortest solution. Skipping the immediate reverse move avoids useless back-and-forth loops.\n\nIn practice, this is widely used for Robot path planning, game AI, and heuristic state-space search.\n\nTime grows exponentially with solution depth, O(b^d), though Manhattan pruning keeps typical puzzles fast. Space complexity is only O(d) for the recursion path, far smaller than A*.\n\nKeep its main limitation in mind: Half of all 16! tile permutations are mathematically unsolvable (checked via inversion parity). Not checking puzzle solvability before searching can trap a solver on an impossible permutation, because half of all 4 by 4 tile arrangements are unsolvable.\n\nIDA* combines depth-first backtracking with Manhattan distance bounds to solve the 15-Puzzle optimally using minimal memory."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through 15-Puzzle (IDA* Search) step by step using the visualizer. Consider this concrete run: Board 2 moves away from goal.\n\nInitially, the visualizer starts in this state: g = 0, h = 2 → threshold = 2.\n\nStep 1: Slide tile toward goal: g = 1, h = 1 (f = 2 <= 2).\n\nStep 2: Slide final tile into place: g = 2, h = 0 → Goal reached!\n\nAt completion, the final result is: Solved in 2 moves.\n\nSuppose only tile 15 is one slot left of home, so h is 1 and g is 0, giving threshold 1. Sliding the blank into tile 15's spot gives g = 1 and h = 0, so f = 1 <= threshold, and we reach the solved board in 1 move."
      }
    }
  },
  "strings-brute-force": {
    "slug": "strings-brute-force",
    "title": "Brute-Force String Matching",
    "category": "Strings",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Brute-force string matching finds every position where a pattern appears inside a longer text by testing every alignment one character at a time. It is the baseline for Ctrl+F text search and helps explain why smarter algorithms like KMP exist.\n\nThink of sliding a transparent stencil over a sentence one letter at a time, checking from left to right whether every letter through the stencil matches.\n\nFor each starting index i from 0 to n minus m, we compare pattern[j] with text[i + j]. On any mismatch we stop that alignment and slide i forward by exactly 1.\n\nBrute-force resets the pattern pointer to 0 on every mismatch and moves text index i by just 1, even if characters already matched earlier.\n\nIn practice, this is widely used for Short texts, simple string utilities, and baseline correctness testing.\n\nWorst-case time is O(n * m) when text and pattern share long repeating prefixes, like searching AAAAB in AAAAAAAAB. Space complexity is O(1).\n\nKeep its main limitation in mind: Re-checks characters on mismatches, causing O(n · m) worst-case work. Running the outer loop up to n instead of n minus m reads past the end of the text when the pattern no longer fits.\n\nBrute-force string matching checks every alignment character by character in O(n * m) worst-case time and O(1) space."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Brute-Force String Matching step by step using the visualizer. Consider this concrete run: Text = 'ABABA', Pattern = 'ABA'.\n\nInitially, the visualizer starts in this state: n = 5, m = 3.\n\nStep 1: i = 0: A=A, B=B, A=A → Match at index 0!\n\nStep 2: i = 1: B!=A → Mismatch, shift to i = 2.\n\nStep 3: i = 2: A=A, B=B, A=A → Match at index 2!\n\nAt completion, the final result is: Matches at indices [0, 2].\n\nSearch for ABC in ABABABC. At i = 0, A and B match, then A vs C mismatches, so we shift to i = 1. At i = 1, B vs A mismatches right away. At i = 4, A, B, and C all match, reporting a match at index 4."
      }
    }
  },
  "strings-boyer-moore": {
    "slug": "strings-boyer-moore",
    "title": "Boyer-Moore String Matching",
    "category": "Strings",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Boyer-Moore searches for a pattern in text by comparing characters from right to left and jumping ahead by multiple positions on a mismatch. Because it skips large chunks of text, it is one of the fastest practical search algorithms.\n\nSuppose you look for the word PYTHON and check the 6th letter first. If that text letter is Z, and Z does not appear anywhere in PYTHON, you can jump the whole 6-letter window right past Z.\n\nBefore searching, we build a bad-character table recording the last index of each character in the pattern. When a mismatch happens at text character c while matching right-to-left, we shift the pattern so the last occurrence of c aligns, or jump past it completely.\n\nAlways ensure the shift amount is at least 1, because if the last occurrence of the mismatched character sits to the right of the current pattern index, aligning it directly would shift backward.\n\nIn practice, this is widely used for Text editors (Ctrl+F), grep-style search tools, and DNA/byte scanning.\n\nAverage and sublinear practical runtime is around O(n / m) on large alphabets. Worst-case time with only bad-character shifts is O(n * m). Space for the table is O(alphabet size).\n\nKeep its main limitation in mind: Worst-case O(n · m) with bad-character rule alone if many matches repeat. Forgetting max(1, j - lastIndex) can cause a negative or zero shift and trap the search in an infinite loop.\n\nBoyer-Moore compares right to left and uses mismatched characters to leap across the text."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Boyer-Moore String Matching step by step using the visualizer. Consider this concrete run: Text = 'HERE IS A SIMPLE', Pattern = 'SIMPLE'.\n\nInitially, the visualizer starts in this state: Compare from right end of 'SIMPLE' ('E').\n\nStep 1: s = 0: text[5] is 'I', last['I'] = 1 → jump forward by 5 - 1 = 4!\n\nStep 2: Continue skipping large chunks until 'SIMPLE' aligns and matches.\n\nAt completion, the final result is: Finds 'SIMPLE' with far fewer comparisons than Brute Force.\n\nSearch for CODE in HELLO_CODE. At alignment 0, we compare E (index 3 of CODE) with L (index 3 of HELLO_CODE). Since L is not in CODE at all, we skip straight to index 4 instead of checking indices 1, 2, and 3."
      }
    }
  },
  "strings-kmp": {
    "slug": "strings-kmp",
    "title": "KMP (Knuth-Morris-Pratt) Algorithm",
    "category": "Strings",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "The Knuth-Morris-Pratt algorithm, or KMP, finds all occurrences of a pattern in linear time without ever moving backward in the text. We use it when worst-case speed must stay fast even on repetitive strings like DNA sequences.\n\nIf you already matched ABAB and the next letter fails, you do not throw away everything you saw—you notice that the end AB is also the start AB of your pattern, so you keep that overlap and continue.\n\nKMP precomputes an LPS array—Longest Proper Prefix which is also a Suffix—for every position in the pattern. On a mismatch at pattern index j, instead of resetting j to 0 and backing up in the text, we jump j to lps[j minus 1].\n\nBecause the text pointer i never moves backward, every character of the text is processed in strict forward order. Precomputing LPS takes only O(m) time.\n\nIn practice, this is widely used for Streaming text search, DNA motif matching, and guaranteed linear-time substring search.\n\nBuilding LPS takes O(m) and scanning the text takes O(n), giving guaranteed O(n + m) linear time in every case. Space complexity is O(m) for the LPS array.\n\nKeep its main limitation in mind: Requires O(m) preprocessing space for the LPS (Longest Prefix Suffix) table. Resetting j to 0 after finding a full match instead of setting j = lps[j - 1] misses overlapping occurrences like finding AA twice inside AAA.\n\nKMP uses the LPS prefix-suffix table so the text pointer never backtracks, guaranteeing O(n + m) string matching."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through KMP (Knuth-Morris-Pratt) Algorithm step by step using the visualizer. Consider this concrete run: Text = 'ABABDABAB', Pattern = 'ABAB'.\n\nInitially, the visualizer starts in this state: lps = [0, 0, 1, 2].\n\nStep 1: i=0..3 matches 'ABAB' → Match at 0! j falls back to lps[3] = 2.\n\nStep 2: i=4 ('D') mismatches pattern[2] ('A') → j = lps[1] = 0 → i advances to 5.\n\nStep 3: i=5..8 matches 'ABAB' → Match at 5!\n\nAt completion, the final result is: Matches at indices [0, 5] in linear time.\n\nFor pattern ABABC, the LPS array is [0, 0, 1, 2, 0]. Suppose text has ABABD and matches A, B, A, B before failing at C vs D (j = 4). Instead of backing up in the text, we look up lps[3] = 2 and resume comparing pattern[2] (A) against D."
      }
    }
  }
};
