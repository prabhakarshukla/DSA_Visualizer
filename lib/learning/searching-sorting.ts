import type { BeginnerGuideData } from "@/components/learning/beginner-guide-panel";

export const SEARCHING_SORTING_BEGINNER_GUIDES: Record<string, BeginnerGuideData> = {
  "linear-search": {
    id: "linear-search",
    title: "Linear Search",
    overview: {
      problem: "Find whether a target value exists in an array (and its index) by checking elements one by one.",
      whyNeeded: "Works on any list — even completely unsorted data where faster algorithms like Binary Search cannot be used.",
      whereUseful: "Small arrays, unsorted lists, linked lists, and one-off lookups.",
      limitations: "Slow on large datasets because in the worst case it checks every single element.",
    },
    prerequisites: [
      { term: "Array Index", definition: "Position of an element in the list, starting from 0." },
      { term: "Target", definition: "The value we are searching for." },
    ],
    intuition: {
      analogy: "Looking for a specific book on an unorganized shelf: you scan from left to right one book at a time until you find it or reach the end.",
      steps: [
        "Start at index 0.",
        "Compare array[i] with target.",
        "If equal, return index i immediately.",
        "Otherwise move to i + 1; if you reach the end without a match, return 'not found'.",
      ],
    },
    dryRun: {
      title: "Array [12, 5, 8, 20], Target = 8",
      initialState: "i = 0, Comparisons = 0",
      steps: [
        "i = 0: 12 != 8 → move next.",
        "i = 1: 5 != 8 → move next.",
        "i = 2: 8 == 8 → Found at index 2!",
      ],
      finalResult: "Found target 8 at index 2 (3 comparisons)",
    },
    glossary: [
      { label: "Comparisons", meaning: "How many array elements have been checked against the target." },
      { label: "Active Index", meaning: "The current element being compared." },
    ],
    complexity: {
      best: "O(1)",
      average: "O(n)",
      worst: "O(n)",
      space: "O(1)",
      reasoning: "Best case finds the target at index 0 (1 comparison). Average and worst cases check up to n elements, using only a constant index variable.",
    },
    edgeCases: [
      "Empty array: 0 comparisons, immediately reports not found.",
      "Duplicate targets: returns the first matching index from the left.",
    ],
    knowledgeCheck: [
      {
        question: "When is Linear Search preferred over Binary Search?",
        options: [
          "When the array is unsorted or very small",
          "When the array has 10 million sorted items",
          "Only when all values are negative",
          "Never",
        ],
        correctIndex: 0,
        explanation: "Binary Search requires sorted input; Linear Search works directly on unsorted arrays.",
      },
      {
        question: "What is the worst-case number of comparisons for an array of 50 elements?",
        options: ["1", "6", "50", "2500"],
        correctIndex: 2,
        explanation: "If the target is missing or at the last index, all 50 elements are checked.",
      },
    ],
  },
  "binary-search": {
    id: "binary-search",
    title: "Binary Search",
    overview: {
      problem: "Find a target value in a sorted array by repeatedly halving the search interval.",
      whyNeeded: "Checking 1 billion sorted items takes ~30 steps instead of 1 billion steps.",
      whereUseful: "Databases, dictionaries, version bisection (`git bisect`), and lower/upper bound queries.",
      limitations: "Requires the input array to be sorted in ascending order.",
    },
    prerequisites: [
      { term: "Sorted Array", definition: "Elements arranged in non-decreasing order so left <= mid <= right." },
      { term: "low, mid, high", definition: "Pointers marking the active search window and its middle index." },
    ],
    intuition: {
      analogy: "Guessing a number between 1 and 100 when told 'too high' or 'too low': always guess the middle (50) to eliminate half the remaining numbers every turn.",
      steps: [
        "Set low = 0 and high = n - 1.",
        "Compute mid = floor((low + high) / 2).",
        "If array[mid] == target, return mid.",
        "If array[mid] < target, discard left half (low = mid + 1); else discard right half (high = mid - 1).",
      ],
    },
    dryRun: {
      title: "Sorted [2, 5, 8, 12, 16], Target = 12",
      initialState: "low = 0, high = 4",
      steps: [
        "mid = 2 (value 8): 8 < 12 → low = 3, high = 4.",
        "mid = 3 (value 12): 12 == 12 → Found at index 3!",
      ],
      finalResult: "Found target 12 at index 3 (2 comparisons)",
    },
    glossary: [
      { label: "low / high", meaning: "Inclusive boundaries of the remaining candidate window." },
      { label: "mid", meaning: "Middle element tested to decide which half to discard." },
    ],
    complexity: {
      best: "O(1)",
      average: "O(log n)",
      worst: "O(log n)",
      space: "O(1)",
      reasoning: "Each comparison cuts the remaining search space in half: n → n/2 → n/4 → ... → 1 takes log₂(n) steps.",
    },
    edgeCases: [
      "Unsorted array: Binary Search fails/is blocked because discarding halves relies on sorted order.",
      "Target smaller than min or larger than max: search window shrinks until low > high.",
    ],
    knowledgeCheck: [
      {
        question: "Why does Binary Search fail on an unsorted array?",
        options: [
          "Eliminating half of the array assumes all smaller values lie to the left and larger values to the right",
          "mid cannot be computed on unsorted arrays",
          "It requires extra O(n) memory",
          "It only works on even-length arrays",
        ],
        correctIndex: 0,
        explanation: "Without sorted order, the target could still be inside the discarded half.",
      },
      {
        question: "Roughly how many comparisons does Binary Search need in the worst case for 1,024 elements?",
        options: ["10–11", "512", "1024", "100"],
        correctIndex: 0,
        explanation: "2¹⁰ = 1024, so halving 1024 takes ~10–11 comparisons.",
      },
    ],
  },
  "bubble-sort": {
    id: "bubble-sort",
    title: "Bubble Sort",
    overview: {
      problem: "Sort an array in ascending order by repeatedly swapping adjacent out-of-order elements.",
      whyNeeded: "A foundational teaching algorithm that introduces pass-based sorting, swaps, and early-exit optimization.",
      whereUseful: "Educational demos and nearly-sorted tiny arrays.",
      limitations: "O(n²) time makes it too slow for large datasets.",
    },
    prerequisites: [
      { term: "Adjacent Swap", definition: "Exchanging array[j] and array[j+1] when array[j] > array[j+1]." },
      { term: "Pass", definition: "One sweep through the unsorted portion, bubbling the largest element to the end." },
    ],
    intuition: {
      analogy: "Air bubbles rising in water: in each pass, the largest unsorted value 'bubbles up' step-by-step to its final position at the right end.",
      steps: [
        "Compare adjacent pairs (j, j+1) from left to right.",
        "Swap them if array[j] > array[j+1].",
        "After pass i, the last i elements are guaranteed sorted.",
        "If an entire pass makes 0 swaps, the array is already sorted — stop early.",
      ],
    },
    dryRun: {
      title: "Array [5, 1, 4, 2]",
      initialState: "Unsorted: [5, 1, 4, 2]",
      steps: [
        "Pass 1: (5,1)→[1,5,4,2], (5,4)→[1,4,5,2], (5,2)→[1,4,2,5]. (5 settled)",
        "Pass 2: (1,4) ok, (4,2)→[1,2,4,5]. (4 settled)",
        "Pass 3: (1,2) ok → 0 swaps → early exit!",
      ],
      finalResult: "[1, 2, 4, 5]",
    },
    glossary: [
      { label: "Comparisons", meaning: "Number of adjacent element comparisons made." },
      { label: "Swaps", meaning: "Number of times two adjacent elements were exchanged." },
      { label: "Pass", meaning: "Current outer-loop sweep." },
    ],
    complexity: {
      best: "O(n) (already sorted with early exit)",
      average: "O(n²)",
      worst: "O(n²)",
      space: "O(1)",
      reasoning: "Up to n-1 passes of n-i comparisons produce n(n-1)/2 = O(n²) work, sorting in-place.",
    },
    edgeCases: [
      "Already sorted array: finishes in 1 pass (n - 1 comparisons, 0 swaps).",
      "Reverse sorted array: worst case with maximum swaps.",
    ],
    knowledgeCheck: [
      {
        question: "Is Bubble Sort stable?",
        options: [
          "Yes, because it only swaps when array[j] > array[j+1] (strictly greater)",
          "No, equal elements always swap",
          "Only on arrays of even length",
          "Only when reverse sorted",
        ],
        correctIndex: 0,
        explanation: "Using strict `>` preserves the original relative order of equal elements.",
      },
    ],
  },
  "selection-sort": {
    id: "selection-sort",
    title: "Selection Sort",
    overview: {
      problem: "Sort an array by repeatedly selecting the smallest remaining element and placing it at the front.",
      whyNeeded: "Minimizes the number of swaps (at most n - 1 swaps total), useful when writes are expensive.",
      whereUseful: "Small arrays or scenarios where memory writes are costly.",
      limitations: "Always performs O(n²) comparisons even if the array is already sorted.",
    },
    prerequisites: [
      { term: "Minimum Index", definition: "Tracks the position of the smallest value seen in the unsorted suffix." },
      { term: "Sorted Prefix", definition: "Elements at indices 0..i-1 already in their final positions." },
    ],
    intuition: {
      analogy: "Sorting playing cards by scanning the whole hand for the smallest card, placing it first, then finding the next smallest.",
      steps: [
        "Assume index i holds the minimum.",
        "Scan j = i + 1 .. n - 1 to find the true minimum index.",
        "Swap array[i] with array[minIndex] once per pass.",
      ],
    },
    dryRun: {
      title: "Array [6, 3, 8, 2]",
      initialState: "[6, 3, 8, 2]",
      steps: [
        "i = 0: min is 2 (index 3) → swap(6, 2) → [2, 3, 8, 6].",
        "i = 1: min is 3 (index 1) → no swap → [2, 3, 8, 6].",
        "i = 2: min is 6 (index 3) → swap(8, 6) → [2, 3, 6, 8].",
      ],
      finalResult: "[2, 3, 6, 8]",
    },
    glossary: [
      { label: "Comparisons", meaning: "Checks made to locate the minimum element in the unsorted region." },
      { label: "Swaps", meaning: "At most 1 swap per pass." },
    ],
    complexity: {
      best: "O(n²)",
      average: "O(n²)",
      worst: "O(n²)",
      space: "O(1)",
      reasoning: "Every pass scans the remaining unsorted elements regardless of order, totaling n(n-1)/2 comparisons.",
    },
    edgeCases: [
      "Already sorted input still takes O(n²) comparisons (no early exit).",
      "Standard Selection Sort is NOT stable because long-distance swaps can reorder equal elements.",
    ],
    knowledgeCheck: [
      {
        question: "Why does Selection Sort still take O(n²) time on an already sorted array?",
        options: [
          "It must still scan the entire unsorted suffix each pass to verify which element is smallest",
          "It reverses the array first",
          "It uses recursion",
          "It swaps every adjacent pair",
        ],
        correctIndex: 0,
        explanation: "There is no early-stop signal during a minimum scan.",
      },
    ],
  },
  "insertion-sort": {
    id: "insertion-sort",
    title: "Insertion Sort",
    overview: {
      problem: "Build a sorted array one element at a time by inserting each new element into its proper place among the already-sorted left side.",
      whyNeeded: "Very fast on small or nearly-sorted arrays and serves as the base case inside hybrid sorts like Timsort.",
      whereUseful: "Nearly sorted streams, small arrays, and online sorting.",
      limitations: "O(n²) shifts when input is reverse sorted.",
    },
    prerequisites: [
      { term: "Key Element", definition: "The current element being inserted into the sorted left prefix." },
      { term: "Shifting", definition: "Moving elements larger than key one slot right to open a gap." },
    ],
    intuition: {
      analogy: "Sorting cards in your hand: pick up one new card and slide it left past any larger cards until it sits in order.",
      steps: [
        "Start at index 1 (a 1-element prefix is trivially sorted).",
        "Save key = array[i].",
        "Shift elements > key one position right.",
        "Insert key into the opened position.",
      ],
    },
    dryRun: {
      title: "Array [5, 2, 4, 1]",
      initialState: "[5, 2, 4, 1]",
      steps: [
        "i = 1 (key=2): shift 5 right → [2, 5, 4, 1].",
        "i = 2 (key=4): shift 5 right → [2, 4, 5, 1].",
        "i = 3 (key=1): shift 5, 4, 2 right → [1, 2, 4, 5].",
      ],
      finalResult: "[1, 2, 4, 5]",
    },
    glossary: [
      { label: "Shifts", meaning: "Number of times a larger element moves right to make room for the key." },
      { label: "Comparisons", meaning: "Element comparisons while scanning leftward." },
    ],
    complexity: {
      best: "O(n) (already sorted)",
      average: "O(n²)",
      worst: "O(n²) (reverse sorted)",
      space: "O(1)",
      reasoning: "Already sorted input makes 1 comparison and 0 shifts per element; reverse sorted input shifts all i previous elements.",
    },
    edgeCases: [
      "Stable sort: equal elements are never shifted past each other.",
      "Single-element or empty array: 0 shifts.",
    ],
    knowledgeCheck: [
      {
        question: "What is the best-case time complexity of Insertion Sort and when does it occur?",
        options: ["O(n) when the array is already sorted", "O(1)", "O(n log n)", "O(n²)"],
        correctIndex: 0,
        explanation: "Each element only compares once with its immediate left neighbor and stops.",
      },
    ],
  },
  "merge-sort": {
    id: "merge-sort",
    title: "Merge Sort",
    overview: {
      problem: "Sort an array in guaranteed O(n log n) time using divide and conquer.",
      whyNeeded: "Unlike Quick Sort, Merge Sort guarantees O(n log n) even on worst-case inputs and is naturally stable.",
      whereUseful: "Sorting linked lists, external (disk) sorting, and stable library sorts.",
      limitations: "Requires O(n) auxiliary space for merging subarrays.",
    },
    prerequisites: [
      { term: "Divide and Conquer", definition: "Split problem into halves, solve recursively, then combine results." },
      { term: "Two-Pointer Merge", definition: "Combining two already-sorted halves into one sorted array in linear time." },
    ],
    intuition: {
      analogy: "Splitting a messy deck of cards into single-card piles (each already sorted!), then repeatedly zipping pairs of sorted piles together in order.",
      steps: [
        "Split the array at mid into left and right halves.",
        "Recursively sort left half and right half.",
        "Merge the two sorted halves by always taking the smaller front element.",
      ],
    },
    dryRun: {
      title: "Array [4, 1, 3, 2]",
      initialState: "[4, 1, 3, 2]",
      steps: [
        "Split → [4, 1] and [3, 2] → [4], [1], [3], [2].",
        "Merge [4] & [1] → [1, 4]; Merge [3] & [2] → [2, 3].",
        "Merge [1, 4] & [2, 3] → [1, 2, 3, 4].",
      ],
      finalResult: "[1, 2, 3, 4]",
    },
    glossary: [
      { label: "Writes", meaning: "Array writes performed while copying merged values back." },
      { label: "Merges", meaning: "Number of merge phases completed." },
    ],
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(n)",
      reasoning: "The recursion tree has log₂(n) levels, and each level merges all n elements in O(n) time using temporary arrays.",
    },
    edgeCases: [
      "Stable: picking from the left subarray on ties (`<=`) preserves order.",
      "Works identically on already-sorted and reverse-sorted arrays.",
    ],
    knowledgeCheck: [
      {
        question: "Why is Merge Sort's worst-case time O(n log n) while Quick Sort's is O(n²)?",
        options: [
          "Merge Sort always splits the array into two equal halves regardless of element values",
          "Merge Sort never compares elements",
          "Merge Sort uses O(1) space",
          "Quick Sort cannot sort duplicates",
        ],
        correctIndex: 0,
        explanation: "Splitting at mid guarantees recursion depth log₂(n), whereas bad pivots in Quick Sort can create depth n.",
      },
    ],
  },
  "quick-sort": {
    id: "quick-sort",
    title: "Quick Sort",
    overview: {
      problem: "Sort an array in-place using pivot partitioning.",
      whyNeeded: "Often the fastest general-purpose in-memory sort in practice due to cache locality and O(log n) average stack space.",
      whereUseful: "Systems programming, in-memory sorting, and Quickselect (k-th smallest).",
      limitations: "Worst-case O(n²) if pivots repeatedly split off only 1 element; not stable.",
    },
    prerequisites: [
      { term: "Pivot", definition: "Chosen element used as the dividing threshold during partition." },
      { term: "Partition", definition: "Rearranging elements so values <= pivot sit left of it and > pivot sit right." },
    ],
    intuition: {
      analogy: "Organizing students by height around one volunteer (the pivot): shorter students stand left, taller stand right — now the volunteer is in their exact final spot, and each side sorts independently.",
      steps: [
        "Pick a pivot element (here the last element in the subarray).",
        "Partition: move elements <= pivot to the left side.",
        "Place pivot in its final sorted index.",
        "Recursively sort the left and right subarrays.",
      ],
    },
    dryRun: {
      title: "Array [4, 2, 5, 1, 3] (pivot = 3)",
      initialState: "[4, 2, 5, 1, 3]",
      steps: [
        "Partition around 3 → [2, 1, 3, 5, 4] (3 is now settled at index 2).",
        "Sort left [2, 1] → [1, 2]; sort right [5, 4] → [4, 5].",
      ],
      finalResult: "[1, 2, 3, 4, 5]",
    },
    glossary: [
      { label: "Partitions", meaning: "Number of pivot-partition operations completed." },
      { label: "Swaps", meaning: "Element exchanges performed during partitioning." },
    ],
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n²) (unbalanced pivots)",
      space: "O(log n) avg / O(n) worst (recursion stack)",
      reasoning: "Balanced pivots halve the array each level (log n levels × n work), while completely lopsided pivots degrade to n levels.",
    },
    edgeCases: [
      "Already sorted array with last-element pivot triggers worst-case O(n²) partitions.",
      "Duplicates: handled cleanly by `<= pivot`.",
    ],
    knowledgeCheck: [
      {
        question: "After partitioning around a pivot, what is guaranteed about the pivot's position?",
        options: [
          "The pivot is in its final sorted position and never needs to move again",
          "The pivot is always at index 0",
          "All elements are sorted",
          "The pivot is deleted",
        ],
        correctIndex: 0,
        explanation: "Since all smaller elements are to its left and larger to its right, its index is final.",
      },
    ],
  },
  "bucket-sort": {
    id: "bucket-sort",
    title: "Bucket Sort",
    overview: {
      problem: "Distribute elements into value-range buckets, sort each small bucket, and concatenate them.",
      whyNeeded: "Achieves near-linear O(n + k) time when input values are uniformly distributed over a known range.",
      whereUseful: "Floating-point numbers in [0, 1), histogram binning, and uniformly spread scores.",
      limitations: "Degrades to O(n²) if all elements fall into a single bucket.",
    },
    prerequisites: [
      { term: "Bucket", definition: "A sub-list holding elements that fall within a specific value range." },
      { term: "Distribution", definition: "Mapping each element's value into a bucket index." },
    ],
    intuition: {
      analogy: "Sorting exam papers by tens (0–9, 10–19, ..., 90–100) into separate trays, sorting each small tray, then stacking the trays in order.",
      steps: [
        "Find min and max values to determine the range.",
        "Place each element into its corresponding bucket.",
        "Sort each non-empty bucket.",
        "Concatenate all buckets from lowest range to highest.",
      ],
    },
    dryRun: {
      title: "Array [29, 25, 3, 49, 9] with 5 buckets",
      initialState: "Range 3..49",
      steps: [
        "Distribute → B0:[3,9], B1:[], B2:[29,25], B3:[], B4:[49].",
        "Sort each bucket → B0:[3,9], B2:[25,29], B4:[49].",
        "Concatenate → [3, 9, 25, 29, 49].",
      ],
      finalResult: "[3, 9, 25, 29, 49]",
    },
    glossary: [
      { label: "Buckets Used", meaning: "Number of non-empty buckets created for the value range." },
      { label: "Writes", meaning: "Elements placed into buckets and written back." },
    ],
    complexity: {
      best: "O(n + k)",
      average: "O(n + k) (uniform distribution)",
      worst: "O(n²) (all elements in 1 bucket)",
      space: "O(n + k)",
      reasoning: "Distributing n items and concatenating k buckets takes O(n + k); sorting small constant-size buckets takes O(1) each on average.",
    },
    edgeCases: [
      "All equal values (min == max): handled safely without division by zero.",
      "Negative numbers: supported via `(val - min) / (max - min)` normalization.",
    ],
    knowledgeCheck: [
      {
        question: "When does Bucket Sort degrade to O(n²)?",
        options: [
          "When almost all elements cluster into a single bucket",
          "When all elements are distinct",
          "When negative numbers are present",
          "When the array is already sorted",
        ],
        correctIndex: 0,
        explanation: "If one bucket gets all n items, sorting that bucket with insertion sort takes O(n²).",
      },
    ],
  },
  "max-subarray": {
    id: "max-subarray",
    title: "Maximum Subarray (Divide & Conquer)",
    overview: {
      problem: "Find the contiguous subarray with the largest possible sum (can include negative numbers).",
      whyNeeded: "Models maximum profit windows, signal bursts, and classic divide-and-conquer recurrence design.",
      whereUseful: "Financial time-series analysis, image/signal processing, and algorithm design.",
      limitations: "Divide & Conquer takes O(n log n); Kadane's DP algorithm solves the same problem in O(n).",
    },
    prerequisites: [
      { term: "Contiguous Subarray", definition: "A slice of consecutive elements array[i..j]." },
      { term: "Crossing Sum", definition: "Best subarray that starts in the left half and crosses mid into the right half." },
    ],
    intuition: {
      analogy: "Splitting a timeline in half: the best streak either stays completely in the first half, stays completely in the second half, or spans across the midpoint.",
      steps: [
        "Split array at mid.",
        "Recursively find best subarray in left half and right half.",
        "Scan outward from mid (leftward and rightward) to find the best crossing subarray.",
        "Return whichever of the 3 candidates has the highest sum.",
      ],
    },
    dryRun: {
      title: "Array [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
      initialState: "Split at mid",
      steps: [
        "Left best: [1] (sum 1); Right best: [4, -1, 2, 1] (sum 6).",
        "Crossing sum is smaller than 6.",
        "Winner: [4, -1, 2, 1] with sum 6.",
      ],
      finalResult: "Max Sum = 6 ([4, -1, 2, 1])",
    },
    glossary: [
      { label: "Recursion Depth", meaning: "Current depth of divide-and-conquer splits." },
      { label: "Max Sum", meaning: "Best contiguous subarray sum discovered so far." },
    ],
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(log n) (recursion stack)",
      reasoning: "Recurrence T(n) = 2T(n/2) + O(n) solves to O(n log n) because each level does O(n) crossing scans.",
    },
    edgeCases: [
      "All negative numbers: returns the single largest (least negative) element.",
      "Single element: returns that element.",
    ],
    knowledgeCheck: [
      {
        question: "What are the 3 candidate regions checked at each divide-and-conquer step?",
        options: [
          "Left half, right half, and crossing the midpoint",
          "First element, middle element, last element",
          "Even indices, odd indices, zero",
          "Only positive numbers",
        ],
        correctIndex: 0,
        explanation: "Every contiguous subarray lies wholly left, wholly right, or crosses mid.",
      },
    ],
  },
  "heap-sort": {
    id: "heap-sort",
    title: "Heap Sort",
    overview: {
      problem: "Sort an array in-place in guaranteed O(n log n) time using a Max-Heap.",
      whyNeeded: "Combines Merge Sort's guaranteed O(n log n) worst-case time with O(1) extra space.",
      whereUseful: "Embedded/memory-constrained systems needing guaranteed O(n log n) worst-case bounds.",
      limitations: "Not stable and has poorer cache locality than Quick Sort.",
    },
    prerequisites: [
      { term: "Max-Heap", definition: "Complete binary tree stored in an array where parent >= children (max is at index 0)." },
      { term: "Heapify (Sift-Down)", definition: "Restoring the max-heap property by pushing a smaller root down toward larger children." },
    ],
    intuition: {
      analogy: "A tournament bracket: build a max-heap so the champion (largest item) sits at index 0, swap the champion to the sorted end, shrink the heap by 1, and re-crown the next champion.",
      steps: [
        "Build a Max-Heap bottom-up in O(n) time.",
        "Swap root (index 0, largest element) with the last element of the heap.",
        "Reduce heap size by 1 and call heapify(0) to restore the Max-Heap.",
        "Repeat until heap size is 1.",
      ],
    },
    dryRun: {
      title: "Array [4, 10, 3, 5, 1]",
      initialState: "[4, 10, 3, 5, 1]",
      steps: [
        "Build Max-Heap → [10, 5, 3, 4, 1].",
        "Swap 10 & 1 → [1, 5, 3, 4 | 10], heapify → [5, 4, 3, 1 | 10].",
        "Continue extracting max → [1, 3, 4, 5, 10].",
      ],
      finalResult: "[1, 3, 4, 5, 10]",
    },
    glossary: [
      { label: "Heapify Count", meaning: "Number of sift-down operations performed." },
      { label: "Extracted Count", meaning: "Largest elements moved from root to the sorted suffix." },
    ],
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(1)",
      reasoning: "Building the heap takes O(n) and extracting n elements with O(log n) heapify takes O(n log n) in-place.",
    },
    edgeCases: [
      "Not stable: swapping root to the end can reorder equal elements.",
      "Single-element or already-sorted arrays still run in guaranteed O(n log n).",
    ],
    knowledgeCheck: [
      {
        question: "Why does Heap Sort use a Max-Heap (rather than a Min-Heap) to sort in ascending order in-place?",
        options: [
          "Swapping the max at index 0 to the end of the array builds the sorted suffix from right to left without extra space",
          "Min-Heaps cannot store numbers",
          "Max-Heaps run in O(n) total time",
          "Min-Heaps are only for strings",
        ],
        correctIndex: 0,
        explanation: "Putting the largest element at the end shrinks the active heap prefix cleanly in-place.",
      },
    ],
  },
};
