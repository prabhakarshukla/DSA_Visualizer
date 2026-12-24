import type { BeginnerGuideData } from "@/components/learning/beginner-guide-panel";

export const GREEDY_DP_BEGINNER_GUIDES: Record<string, BeginnerGuideData> = {
  "fractional-knapsack": {
    id: "fractional-knapsack",
    title: "Fractional Knapsack (Greedy)",
    overview: {
      problem: "Maximize total value inside a weight-limited knapsack when items can be broken into fractions.",
      whyNeeded: "Models divisible resources (gold dust, fuel, bandwidth) where picking highest value-per-kg first is provably optimal.",
      whereUseful: "Resource allocation, bandwidth scheduling, and cargo loading of divisible goods.",
      limitations: "Does NOT work for indivisible 0/1 items (use Dynamic Programming for 0/1 Knapsack).",
    },
    prerequisites: [
      { term: "Value-to-Weight Ratio", definition: "value / weight — how much value each single unit of weight gives." },
      { term: "Greedy Choice", definition: "Always picking the locally best ratio item next." },
    ],
    intuition: {
      analogy: "Filling a bag with spices or gold dust: always scoop as much of the most expensive spice per gram as fits before moving to the next.",
      steps: [
        "Compute ratio = value / weight for each item.",
        "Sort items in descending order of ratio.",
        "Take each whole item while it fits; if the next item exceeds remaining capacity, take the exact fraction that fills the bag.",
      ],
    },
    dryRun: {
      title: "Capacity = 50; Items: (v=60,w=10), (v=100,w=20), (v=120,w=30)",
      initialState: "Ratios: A=6.0, B=5.0, C=4.0 | Remaining Cap = 50",
      steps: [
        "Take all of A (w=10, v=60) → Cap left = 40.",
        "Take all of B (w=20, v=100) → Cap left = 20.",
        "Take 20/30 (2/3) of C (v=80) → Cap left = 0.",
      ],
      finalResult: "Max Value = 60 + 100 + 80 = 240",
    },
    glossary: [
      { label: "Knapsack Weight / Value", meaning: "Total weight packed and total value earned so far." },
      { label: "Fraction Taken", meaning: "100% for whole items, or remainingCapacity / itemWeight for the last partial item." },
    ],
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(n)",
      reasoning: "Sorting n items by ratio takes O(n log n), followed by a single O(n) pass.",
    },
    edgeCases: [
      "Zero or negative weights rejected during validation.",
      "Total weight of all items <= capacity: all items taken at 100%.",
    ],
    knowledgeCheck: [
      {
        question: "Why does Greedy by value/weight ratio guarantee optimality for Fractional Knapsack but NOT 0/1 Knapsack?",
        options: [
          "Fractional Knapsack lets us fill 100% of remaining capacity with the highest-ratio item without leaving wasted space",
          "0/1 Knapsack has negative weights",
          "Fractional Knapsack does not sort items",
          "0/1 Knapsack runs in O(n) time",
        ],
        correctIndex: 0,
        explanation: "Because fractions are allowed, no capacity is ever wasted by an indivisible item failing to fit.",
      },
    ],
  },
  "job-scheduling": {
    id: "job-scheduling",
    title: "Job Sequencing with Deadlines (Greedy)",
    overview: {
      problem: "Schedule unit-time jobs with deadlines and profits to maximize total profit (at most 1 job per time slot).",
      whyNeeded: "Helps prioritize high-paying tasks before their due dates without missing profitable slots.",
      whereUseful: "Task scheduling, CPU batch prioritization, and freelance/contract deadline planning.",
      limitations: "Assumes every job takes exactly 1 unit of time.",
    },
    prerequisites: [
      { term: "Deadline", definition: "Latest time slot (1-indexed) by which a job must finish." },
      { term: "Profit", definition: "Reward earned if the job is scheduled on or before its deadline." },
    ],
    intuition: {
      analogy: "Booking highest-paying gigs first, and placing each gig on the latest free day before its deadline so earlier days stay open for tighter-deadline jobs.",
      steps: [
        "Sort all jobs by profit descending.",
        "For each job, scan backward from slot = min(deadline, maxDeadline) down to 1.",
        "Place the job in the first free slot found; if none is free, skip it.",
      ],
    },
    dryRun: {
      title: "Jobs: a(d=2,p=100), b(d=1,p=19), c(d=2,p=27)",
      initialState: "Sorted: a(100, d=2), c(27, d=2), b(19, d=1) | Slots: [_, _]",
      steps: [
        "a (d=2): slot 2 free → place a in slot 2 → [_, a].",
        "c (d=2): slot 2 taken, slot 1 free → place c in slot 1 → [c, a].",
        "b (d=1): slot 1 taken → skip b.",
      ],
      finalResult: "Scheduled: c, a | Total Profit = 127",
    },
    glossary: [
      { label: "Total Profit", meaning: "Sum of profits of all scheduled jobs." },
      { label: "Slots Used", meaning: "Number of time slots filled out of max deadline." },
    ],
    complexity: {
      best: "O(n log n)",
      average: "O(n²)",
      worst: "O(n²)",
      space: "O(n)",
      reasoning: "Sorting takes O(n log n), and scanning backward up to d slots for n jobs takes O(n · maxDeadline) = O(n²).",
    },
    edgeCases: [
      "Multiple jobs sharing deadline 1: only the highest-profit job can take slot 1.",
    ],
    knowledgeCheck: [
      {
        question: "Why do we place a job in the LATEST available slot <= its deadline instead of slot 1?",
        options: [
          "To keep earlier slots free for other jobs that have stricter (smaller) deadlines",
          "Because later slots pay more",
          "To avoid sorting by profit",
          "It reduces memory usage",
        ],
        correctIndex: 0,
        explanation: "Scheduling as late as possible maximizes flexibility for remaining jobs with tighter deadlines.",
      },
    ],
  },
  "huffman-coding": {
    id: "huffman-coding",
    title: "Huffman Coding (Greedy Compression)",
    overview: {
      problem: "Assign variable-length binary prefix codes to characters so frequent characters get short codes and total encoded bits are minimized.",
      whyNeeded: "Fixed-length 8-bit ASCII wastes space; Huffman coding achieves optimal lossless prefix-free compression.",
      whereUseful: "ZIP/DEFLATE, JPEG/MP3 entropy coding, and text compression.",
      limitations: "Requires knowing symbol frequencies (or transmitting the frequency table/tree).",
    },
    prerequisites: [
      { term: "Frequency", definition: "How many times each character appears in the input." },
      { term: "Prefix-Free Code", definition: "No character's binary code is a prefix of another's, making decoding unambiguous." },
    ],
    intuition: {
      analogy: "Morse code: common letters like E get short codes (.), rare letters like Q get longer codes (--.-). Merging the two rarest symbols repeatedly pushes them deepest in the tree.",
      steps: [
        "Create a leaf node for each unique character with its frequency.",
        "Repeatedly extract the two nodes with smallest frequencies.",
        "Merge them under a new parent node whose frequency is their sum, and reinsert.",
        "Label left edges '0' and right edges '1'; root-to-leaf paths give each character's code.",
      ],
    },
    dryRun: {
      title: "Frequencies: A:5, B:2, C:1, D:1",
      initialState: "Leaves: C(1), D(1), B(2), A(5)",
      steps: [
        "Merge C(1)+D(1) → CD(2).",
        "Merge B(2)+CD(2) → BCD(4).",
        "Merge A(5)+BCD(4) → Root(9).",
      ],
      finalResult: "Codes: A=0 (1 bit), B=10 (2 bits), C=110 (3 bits), D=111 (3 bits)",
    },
    glossary: [
      { label: "Merges", meaning: "Number of internal tree nodes created by combining the two lowest-frequency nodes." },
      { label: "Unique Chars", meaning: "Number of distinct symbols in the frequency table." },
    ],
    complexity: {
      best: "O(n + k log k)",
      average: "O(n + k log k)",
      worst: "O(n + k log k)",
      space: "O(k)",
      reasoning: "Counting n characters takes O(n), and merging k unique symbols using a min-heap takes O(k log k).",
    },
    edgeCases: [
      "Single unique character (e.g., 'AAAA'): assigned single-bit code '0' instead of an empty string.",
      "Empty input: handled gracefully with validation message.",
    ],
    knowledgeCheck: [
      {
        question: "Why can Huffman codes be decoded without separators between characters?",
        options: [
          "Every character is at a leaf of the binary tree, so no code is a prefix of any other code",
          "All codes have the same length",
          "Spaces are inserted automatically",
          "It uses alphabetical order",
        ],
        correctIndex: 0,
        explanation: "Because only leaves represent characters, a prefix-free code ends uniquely as soon as a leaf is reached.",
      },
    ],
  },
  knapsack: {
    id: "knapsack",
    title: "0/1 Knapsack (Dynamic Programming)",
    overview: {
      problem: "Maximize total value inside a weight-limited knapsack when each item must be either taken completely (1) or left behind (0).",
      whyNeeded: "Greedy by ratio fails when items cannot be split; DP checks subproblems systematically without exponential 2^n brute force.",
      whereUseful: "Budget allocation, subset selection, and resource-constrained optimization.",
      limitations: "Pseudo-polynomial O(n · W) time and space; impractical if capacity W is huge.",
    },
    prerequisites: [
      { term: "DP Table dp[i][w]", definition: "Maximum value achievable using the first i items with capacity limit w." },
      { term: "Include vs Exclude", definition: "At each cell, compare excluding item i (dp[i-1][w]) vs including it (val[i] + dp[i-1][w - wt[i]])." },
    ],
    intuition: {
      analogy: "Filling a small suitcase by building a cheat-sheet table from 0 kg up to capacity W: for each new item, either copy the best value from the row above (skip it) or combine its value with the best leftover space from the row above.",
      steps: [
        "Initialize row 0 and column 0 to 0 (0 items or 0 capacity yields 0 value).",
        "For each item i and capacity w from 1..W:",
        "If weight[i] > w, you cannot include it: dp[i][w] = dp[i-1][w].",
        "Else take max(dp[i-1][w], value[i] + dp[i-1][w - weight[i]]).",
        "Backtrack from dp[n][W] to reconstruct which items were selected.",
      ],
    },
    dryRun: {
      title: "Cap = 5; Items: A(v=6,w=2), B(v=10,w=3), C(v=12,w=4)",
      initialState: "Row 0 = [0, 0, 0, 0, 0, 0]",
      steps: [
        "Row A(w=2,v=6): [0, 0, 6, 6, 6, 6].",
        "Row B(w=3,v=10): at w=5, max(6, 10 + dp[1][2]=6) = 16.",
        "Row C(w=4,v=12): at w=5, max(16, 12 + dp[2][1]=0) = 16.",
      ],
      finalResult: "Max Value = 16 (Selected: A, B; Weight = 5/5)",
    },
    glossary: [
      { label: "Table Cells Filled", meaning: "Number of DP subproblems dp[i][w] computed so far." },
      { label: "Max Value", meaning: "Best total value found at dp[n][W]." },
      { label: "Selected Items", meaning: "Items reconstructed by backtracking from dp[n][W]." },
    ],
    complexity: {
      best: "O(n · W)",
      average: "O(n · W)",
      worst: "O(n · W)",
      space: "O(n · W)",
      reasoning: "The DP table has (n + 1) × (W + 1) cells, and each cell takes O(1) time to compute.",
    },
    edgeCases: [
      "Zero capacity (W = 0): max value is 0, no items selected.",
      "Non-integer weights: validated as positive integers since capacity indexes table columns.",
    ],
    knowledgeCheck: [
      {
        question: "If item i has weight > current column capacity w, what is `dp[i][w]`?",
        options: [
          "dp[i-1][w] (the item cannot fit, so we carry over the best value without it)",
          "0",
          "dp[i][w-1] + value[i]",
          "Infinity",
        ],
        correctIndex: 0,
        explanation: "When an item exceeds capacity w, excluding it is the only valid option.",
      },
    ],
  },
};
