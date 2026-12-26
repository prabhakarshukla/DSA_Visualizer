import type { AlgorithmNarrationScript } from "../voice-types";

export const SEARCHING_SORTING_NARRATION_SCRIPTS: Record<string, AlgorithmNarrationScript> = {
  "searching-sorting-linear-search": {
    "slug": "searching-sorting-linear-search",
    "title": "Linear Search",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Linear search checks elements in a list one by one from start to end until it finds the target value or reaches the end. We need it when our data is unsorted or stored in a structure without random access, like a linked list.\n\nSuppose you dropped your keys somewhere along a single hallway. You start at one end and scan every spot in order until you see them.\n\nBecause an unsorted list gives no hint about where a value might sit, we cannot safely skip any element. We compare the target against index 0, then index 1, and stop immediately as soon as we see a match.\n\nLinear search makes zero assumptions about order, so it works on any list. If the loop finishes without a match, we return -1 to indicate not found.\n\nIn practice, this is widely used for Small arrays, unsorted lists, linked lists, and one-off lookups.\n\nBest case is O(1) when the target is at index 0. Worst and average cases are O(n) when the target is at the end or missing. Space complexity is O(1).\n\nKeep its main limitation in mind: Slow on large datasets because in the worst case it checks every single element. Forgetting to break or return immediately after finding a match wastes extra comparisons, or returns the last duplicate index instead of the first.\n\nLinear search scans elements sequentially in O(n) time and works on both sorted and unsorted data."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Linear Search step by step using the visualizer. Consider this concrete run: Array [12, 5, 8, 20], Target = 8.\n\nInitially, the visualizer starts in this state: i = 0, Comparisons = 0.\n\nStep 1: i = 0: 12 != 8 → move next.\n\nStep 2: i = 1: 5 != 8 → move next.\n\nStep 3: i = 2: 8 == 8 → Found at index 2!\n\nAt completion, the final result is: Found target 8 at index 2 (3 comparisons).\n\nSuppose the array is [14, 7, 23, 9] and the target is 23. At index 0, 14 does not match. At index 1, 7 does not match. At index 2, 23 matches, so we return index 2 right away."
      }
    }
  },
  "searching-sorting-binary-search": {
    "slug": "searching-sorting-binary-search",
    "title": "Binary Search",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Imagine you are searching for a name in a phone book. You would not check every name one by one, right? You would open the middle and decide which half to search next. That is exactly how binary search works on sorted arrays.\n\nImagine looking up a word in a paper dictionary. You open to the middle page: if your word comes alphabetically after that page, you ignore the entire first half and search only the second half.\n\nWe maintain two boundaries: low and high. We inspect the middle element, mid. If arr[mid] matches the target, we are done; if target is larger, we move low to mid + 1; if smaller, we move high to mid - 1.\n\nSorted order is mandatory—without it, discarding half the array could throw away the answer. Using low + Math.floor((high - low) / 2) prevents integer overflow in typed languages.\n\nIn practice, this is widely used for Databases, dictionaries, version bisection (`git bisect`), and lower/upper bound queries.\n\nHalving the search space on every step gives O(log n) worst-case time and O(1) best-case time. Iterative binary search uses O(1) extra space.\n\nKeep its main limitation in mind: Requires the input array to be sorted in ascending order. Using while (low < high) instead of while (low <= high) can skip the final single-element check, and setting low = mid instead of mid + 1 can cause an infinite loop.\n\nBinary search halves a sorted array on every comparison to locate targets in O(log n) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Binary Search step by step using the visualizer. Consider this concrete run: Sorted [2, 5, 8, 12, 16], Target = 12.\n\nInitially, the visualizer starts in this state: low = 0, high = 4.\n\nStep 1: mid = 2 (value 8): 8 < 12 → low = 3, high = 4.\n\nStep 2: mid = 3 (value 12): 12 == 12 → Found at index 3!\n\nAt completion, the final result is: Found target 12 at index 3 (2 comparisons).\n\nSuppose the sorted array is [2, 5, 8, 12, 16] and target is 12. Initially low is 0 and high is 4, so mid is 2, where value is 8. Since 12 is greater than 8, we discard indices 0 to 2 and set low to 3. Now mid is 3, value is 12, and we found it."
      }
    }
  },
  "sorting-bubble-sort": {
    "slug": "sorting-bubble-sort",
    "title": "Bubble Sort",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Bubble sort sorts an array by repeatedly comparing adjacent pairs and swapping them if they are in the wrong order. We teach it first because its pass-by-pass logic builds intuition for comparisons, swaps, and loop invariants.\n\nThink of air bubbles rising in water. In each pass, the largest unsorted number drifts steadily rightward to its final spot at the end.\n\nDuring pass i, we scan adjacent elements from left to right up to the unsorted boundary. Whenever left is greater than right, we swap them. After pass 1, the largest element is guaranteed to be at the last index.\n\nAdding an early-exit swapped flag lets Bubble Sort stop immediately after any pass with zero swaps, because the array is already sorted.\n\nIn practice, this is widely used for Educational demos and nearly-sorted tiny arrays.\n\nWorst and average cases take O(n squared) time. With the swapped flag, best case on an already-sorted array is O(n). Space complexity is O(1) in-place.\n\nKeep its main limitation in mind: O(n²) time makes it too slow for large datasets. Forgetting to shrink the inner loop boundary by i repeats unnecessary comparisons on elements that are already sorted at the end.\n\nBubble sort swaps out-of-order neighbours pass by pass, placing one maximum element in its final position each round."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Bubble Sort step by step using the visualizer. Consider this concrete run: Array [5, 1, 4, 2].\n\nInitially, the visualizer starts in this state: Unsorted: [5, 1, 4, 2].\n\nStep 1: Pass 1: (5,1)→[1,5,4,2], (5,4)→[1,4,5,2], (5,2)→[1,4,2,5]. (5 settled)\n\nStep 2: Pass 2: (1,4) ok, (4,2)→[1,2,4,5]. (4 settled)\n\nStep 3: Pass 3: (1,2) ok → 0 swaps → early exit!\n\nAt completion, the final result is: [1, 2, 4, 5].\n\nTake [5, 1, 4, 2]. Compare 5 and 1, swap to get [1, 5, 4, 2]. Compare 5 and 4, swap to get [1, 4, 5, 2]. Compare 5 and 2, swap to get [1, 4, 2, 5]. Now 5 is locked at the end, and the next pass stops one slot earlier."
      }
    }
  },
  "sorting-selection-sort": {
    "slug": "sorting-selection-sort",
    "title": "Selection Sort",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Selection sort divides the array into a sorted left side and an unsorted right side, repeatedly finding the smallest unsorted item and swapping it into the next sorted slot. It is useful when writes or swaps are expensive because it performs at most one swap per pass.\n\nImagine sorting playing cards laid out on a table: you scan all remaining cards to find the lowest card, then place it neatly at the front.\n\nFor position i, we assume i holds the minimum index, scan every element from i + 1 to the end to find the true minimum, and swap it once with position i.\n\nUnlike Bubble Sort, Selection Sort never swaps during the inner scan; it only tracks minIndex and performs one swap at the end of the pass.\n\nIn practice, this is widely used for Small arrays or scenarios where memory writes are costly.\n\nEvery case—best, average, and worst—takes O(n squared) comparisons because the inner loop always scans the remaining suffix. Total swaps are at most n minus 1, and space is O(1).\n\nKeep its main limitation in mind: Always performs O(n²) comparisons even if the array is already sorted. Swapping inside the inner loop every time a smaller value appears turns Selection Sort into a slower variant with unnecessary writes.\n\nSelection sort picks the minimum from the unsorted suffix and swaps it into place once per pass."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Selection Sort step by step using the visualizer. Consider this concrete run: Array [6, 3, 8, 2].\n\nInitially, the visualizer starts in this state: [6, 3, 8, 2].\n\nStep 1: i = 0: min is 2 (index 3) → swap(6, 2) → [2, 3, 8, 6].\n\nStep 2: i = 1: min is 3 (index 1) → no swap → [2, 3, 8, 6].\n\nStep 3: i = 2: min is 6 (index 3) → swap(8, 6) → [2, 3, 6, 8].\n\nAt completion, the final result is: [2, 3, 6, 8].\n\nTake [29, 10, 14, 37]. For index 0, we scan 10, 14, 37 and find minimum 10 at index 1. We swap 29 and 10 to get [10, 29, 14, 37]. Next, for index 1, minimum among [29, 14, 37] is 14, so we swap 29 and 14."
      }
    }
  },
  "sorting-insertion-sort": {
    "slug": "sorting-insertion-sort",
    "title": "Insertion Sort",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Insertion sort builds a sorted prefix one element at a time by taking the next item and sliding it leftward into its proper spot. We use it often on small arrays or nearly sorted data—even inside hybrid algorithms like Timsort.\n\nIt works just like sorting a hand of playing cards: you pick up one new card and slide it left past any taller cards until it sits in order.\n\nWe treat index 0 as already sorted. For each index i from 1 onward, we save key = arr[i], shift any elements in the sorted prefix larger than key one step right, and drop key into the opened gap.\n\nInsertion sort is adaptive: if the array is already sorted, the inner while loop stops immediately on every element. It is also stable, preserving the relative order of equal keys.\n\nIn practice, this is widely used for Nearly sorted streams, small arrays, and online sorting.\n\nBest case on sorted input is O(n) time. Average and worst cases on reverse-sorted input take O(n squared) time. Space complexity is O(1) in-place.\n\nKeep its main limitation in mind: O(n²) shifts when input is reverse sorted. Forgetting to store key in a temporary variable before shifting elements right overwrites arr[i]. Using >= instead of > when comparing also breaks stability.\n\nInsertion sort slides each new element into a growing sorted prefix, excelling on small and nearly sorted arrays."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Insertion Sort step by step using the visualizer. Consider this concrete run: Array [5, 2, 4, 1].\n\nInitially, the visualizer starts in this state: [5, 2, 4, 1].\n\nStep 1: i = 1 (key=2): shift 5 right → [2, 5, 4, 1].\n\nStep 2: i = 2 (key=4): shift 5 right → [2, 4, 5, 1].\n\nStep 3: i = 3 (key=1): shift 5, 4, 2 right → [1, 2, 4, 5].\n\nAt completion, the final result is: [1, 2, 4, 5].\n\nTake [12, 11, 13, 5]. At i = 1, key is 11. Since 12 > 11, we shift 12 right and place 11 at index 0, giving [11, 12, 13, 5]. At i = 2, 13 stays put. At i = 3, 5 shifts past 13, 12, and 11 to land at index 0."
      }
    }
  },
  "sorting-merge-sort": {
    "slug": "sorting-merge-sort",
    "title": "Merge Sort",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Have you ever tried sorting a huge pile of exam papers? Instead of sorting the whole stack at once, it is much easier to split it in half, sort each smaller pile, and then zip them back together. That is the core idea behind merge sort.\n\nImagine two people each holding a sorted stack of exam papers. To combine them into one sorted stack, you simply compare the two top papers and take the smaller one repeatedly.\n\nA single-element array is already sorted by definition. Merge sort keeps splitting until size 1, and then the merge step uses two pointers to zip two sorted subarrays into one larger sorted array.\n\nDuring the merge step, when one half runs out of elements, all remaining elements in the other half are already sorted and copied straight across.\n\nIn practice, this is widely used for Sorting linked lists, external (disk) sorting, and stable library sorts.\n\nSplitting halves creates log n levels, and each level merges n elements, giving O(n log n) time in best, average, and worst cases. Space complexity is O(n) for the temporary merge arrays.\n\nKeep its main limitation in mind: Requires O(n) auxiliary space for merging subarrays. Forgetting to copy leftover elements after one pointer reaches the end drops items from the result. Missing the base case left >= right causes infinite recursion.\n\nMerge sort divides arrays in half and merges sorted subarrays with two pointers for guaranteed O(n log n) performance."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Merge Sort step by step using the visualizer. Consider this concrete run: Array [4, 1, 3, 2].\n\nInitially, the visualizer starts in this state: [4, 1, 3, 2].\n\nStep 1: Split → [4, 1] and [3, 2] → [4], [1], [3], [2].\n\nStep 2: Merge [4] & [1] → [1, 4]; Merge [3] & [2] → [2, 3].\n\nStep 3: Merge [1, 4] & [2, 3] → [1, 2, 3, 4].\n\nAt completion, the final result is: [1, 2, 3, 4].\n\nSplit [38, 27, 43, 3] into [38, 27] and [43, 3]. Split further to single items, then merge [38] and [27] into [27, 38], and [43] and [3] into [3, 43]. Finally merge [27, 38] and [3, 43]: compare 27 vs 3 -> take 3, then 27, then 38, then 43."
      }
    }
  },
  "sorting-quick-sort": {
    "slug": "sorting-quick-sort",
    "title": "Quick Sort",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Quick sort chooses a pivot element, partitions the array so smaller values sit left of the pivot and larger values sit right, and recursively sorts both sides. It is widely used in standard libraries because it is fast in practice and sorts in-place.\n\nThink of organizing books by height: pick one reference book, put all shorter books to its left and all taller books to its right. That reference book is now in its exact final spot.\n\nThe partition function does the heavy lifting. After partitioning around the pivot, the pivot lands at its permanent sorted index, and we never need to move it again.\n\nBalanced partitions keep recursion depth near log n. Picking a bad pivot—such as always picking the smallest element on an already-sorted array—creates lopsided partitions.\n\nIn practice, this is widely used for Systems programming, in-memory sorting, and Quickselect (k-th smallest).\n\nBest and average time complexity is O(n log n). Worst case with consistently unbalanced pivots is O(n squared). Average recursion stack space is O(log n).\n\nKeep its main limitation in mind: Worst-case O(n²) if pivots repeatedly split off only 1 element; not stable. Including the already-placed pivot index in the recursive subcalls can cause infinite recursion. Off-by-one errors on the partition boundary also misplace elements.\n\nQuick sort partitions elements around a pivot in-place and recursively sorts the left and right sides."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Quick Sort step by step using the visualizer. Consider this concrete run: Array [4, 2, 5, 1, 3] (pivot = 3).\n\nInitially, the visualizer starts in this state: [4, 2, 5, 1, 3].\n\nStep 1: Partition around 3 → [2, 1, 3, 5, 4] (3 is now settled at index 2).\n\nStep 2: Sort left [2, 1] → [1, 2]; sort right [5, 4] → [4, 5].\n\nAt completion, the final result is: [1, 2, 3, 4, 5].\n\nTake [10, 80, 30, 90, 40] with pivot 40. Scanning from left, 10 and 30 are <= 40 so they stay on the left; 80 and 90 are > 40 so they stay right. Swapping 40 into index 2 yields [10, 30, 40, 90, 80], locking 40 in place."
      }
    }
  },
  "sorting-bucket-sort": {
    "slug": "sorting-bucket-sort",
    "title": "Bucket Sort",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Bucket sort distributes elements into several value-range buckets, sorts each small bucket individually, and concatenates them in order. We use it when numbers are spread fairly evenly over a known range, where it can beat comparison-based O(n log n) limits.\n\nImagine sorting mail by postal code: first drop letters into regional bins—bin 0 to 9, bin 10 to 19, and so on—then sort the few letters inside each bin and stack the bins together.\n\nBy mapping each value to a bucket index based on min and max range, every element in bucket 0 is guaranteed to be smaller than every element in bucket 1. Sorting tiny buckets with Insertion Sort is very fast.\n\nBucket sort relies on uniform distribution. If almost every value falls into a single bucket, speed drops to whatever algorithm sorts that bucket.\n\nIn practice, this is widely used for Floating-point numbers in [0, 1), histogram binning, and uniformly spread scores.\n\nAverage time with uniform spread is O(n + k), where k is the number of buckets. Worst case when all items hit one bucket is O(n squared). Space complexity is O(n + k).\n\nKeep its main limitation in mind: Degrades to O(n²) if all elements fall into a single bucket. Clamping the maximum value incorrectly can push it past the last bucket index. Also remember to handle the case where all elements in the array are equal, making max minus min zero.\n\nBucket sort scatters items into ordered range bins, sorts each small bin, and merges them for near-linear average performance."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Bucket Sort step by step using the visualizer. Consider this concrete run: Array [29, 25, 3, 49, 9] with 5 buckets.\n\nInitially, the visualizer starts in this state: Range 3..49.\n\nStep 1: Distribute → B0:[3,9], B1:[], B2:[29,25], B3:[], B4:[49].\n\nStep 2: Sort each bucket → B0:[3,9], B2:[25,29], B4:[49].\n\nStep 3: Concatenate → [3, 9, 25, 29, 49].\n\nAt completion, the final result is: [3, 9, 25, 29, 49].\n\nTake [29, 25, 3, 49, 9, 37] using 5 buckets of width 10. Bucket 0 gets [3, 9], bucket 2 gets [29, 25], bucket 3 gets [37], and bucket 4 gets [49]. Sorting bucket 2 gives [25, 29], and joining all buckets gives [3, 9, 25, 29, 37, 49]."
      }
    }
  },
  "sorting-max-subarray": {
    "slug": "sorting-max-subarray",
    "title": "Maximum Subarray (Kadane's Algorithm)",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Maximum Subarray finds the contiguous slice of an array with the largest possible sum. Kadane's algorithm solves it in a single pass, which is useful for stock profit windows, signal bursts, and financial gain streaks.\n\nThink of tracking your running score in a game day by day. If your past streak drops into negative points, carrying that debt into today only hurts you—so it is smarter to reset and start a fresh streak today.\n\nAt each element x, Kadane's makes one simple choice: extend the previous running sum (currentSum + x), or start fresh at x alone. Then we update bestSum whenever currentSum beats it.\n\nA subarray must be contiguous—no skipping elements. Initializing bestSum to the first element rather than 0 ensures the algorithm still works when every number is negative.\n\nIn practice, this is widely used for Financial time-series analysis, image/signal processing, and algorithm design.\n\nKadane's scans the array once in O(n) linear time, beating the O(n squared) brute-force approach. Space complexity is O(1).\n\nKeep its main limitation in mind: Divide & Conquer takes O(n log n); Kadane's DP algorithm solves the same problem in O(n). Initializing bestSum to 0 returns 0 instead of the largest negative element on all-negative arrays like [-5, -2, -8].\n\nKadane's algorithm decides at every element whether to extend or restart the subarray, finding the maximum sum in O(n) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Maximum Subarray (Kadane's Algorithm) step by step using the visualizer. Consider this concrete run: Array [-2, 1, -3, 4, -1, 2, 1, -5, 4].\n\nInitially, the visualizer starts in this state: Split at mid.\n\nStep 1: Left best: [1] (sum 1); Right best: [4, -1, 2, 1] (sum 6).\n\nStep 2: Crossing sum is smaller than 6.\n\nStep 3: Winner: [4, -1, 2, 1] with sum 6.\n\nAt completion, the final result is: Max Sum = 6 ([4, -1, 2, 1]).\n\nTake [-2, 1, -3, 4, -1, 2]. Start at -2 (best -2). At 1, starting fresh at 1 beats -2 + 1 = -1, so currentSum becomes 1. At -3, currentSum drops to -2. At 4, starting fresh at 4 beats -2 + 4 = 2, so currentSum becomes 4. Extending through -1 and 2 reaches bestSum = 5."
      }
    }
  },
  "sorting-heap-sort": {
    "slug": "sorting-heap-sort",
    "title": "Heap Sort",
    "category": "Searching & Sorting",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "Heap sort builds a max-heap from the array, then repeatedly moves the largest element from the root to the end and restores the heap. We use it when we want guaranteed O(n log n) worst-case time with O(1) extra memory.\n\nImagine a knockout tournament where the strongest player always rises to the top podium. You record the champion in the final ranking, promote the next contender, and re-run only the affected matches.\n\nAn array can represent a complete binary tree where parent i has children at 2i + 1 and 2i + 2. First we heapify bottom-up to put the largest element at index 0. Then we swap index 0 with the last unsorted index, shrink the heap size by 1, and sift index 0 down.\n\nBuilding the initial heap bottom-up takes only O(n) time, not O(n log n), because most nodes sit near the leaves and barely sift down.\n\nIn practice, this is widely used for Embedded/memory-constrained systems needing guaranteed O(n log n) worst-case bounds.\n\nBest, average, and worst cases all run in O(n log n) time. Space complexity is O(1) in-place when heapify is iterative.\n\nKeep its main limitation in mind: Not stable and has poorer cache locality than Quick Sort. Using the full array length instead of the shrinking heap size during extraction pulls already-sorted elements back into the heap.\n\nHeap sort repeatedly extracts the max-heap root to the back of the array, giving guaranteed O(n log n) time and O(1) extra space."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Heap Sort step by step using the visualizer. Consider this concrete run: Array [4, 10, 3, 5, 1].\n\nInitially, the visualizer starts in this state: [4, 10, 3, 5, 1].\n\nStep 1: Build Max-Heap → [10, 5, 3, 4, 1].\n\nStep 2: Swap 10 & 1 → [1, 5, 3, 4 | 10], heapify → [5, 4, 3, 1 | 10].\n\nStep 3: Continue extracting max → [1, 3, 4, 5, 10].\n\nAt completion, the final result is: [1, 3, 4, 5, 10].\n\nTake [4, 10, 3, 5, 1]. Heapifying puts 10 at index 0: [10, 5, 3, 4, 1]. Next we swap 10 with the last item 1, locking 10 at index 4. We heapify the first 4 items so 5 rises to index 0, swap 5 to index 3, and repeat until sorted."
      }
    }
  }
};
