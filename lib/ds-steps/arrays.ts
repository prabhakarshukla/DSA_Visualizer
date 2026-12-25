import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type ArrayOperationKey =
  | "insert-beginning"
  | "insert-end"
  | "insert-index"
  | "update-index"
  | "delete-beginning"
  | "delete-end"
  | "delete-index"
  | "search"
  | "traverse";

export type ArrayStep = {
  array: string[];
  highlightedIndices: number[];
  compareIndex: number | null;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const ARRAY_GUIDES: Record<ArrayOperationKey, PredefinedOperationGuide> = {
  "insert-beginning": {
    title: "Insert at Beginning (Index 0)",
    summary:
      "Inserts a new element at index 0 by shifting every existing element one position to the right so no existing data is overwritten.",
    whySteps: [
      "Start from the last valid index (n - 1) and move backward toward index 0.",
      "Copy each element arr[i] into arr[i + 1] (shifting from right to left prevents overwriting values we have not moved yet).",
      "Once index 0 is vacated, write the new value at arr[0].",
      "Increase the array length n by 1.",
    ],
    dryRun: "arr = [10, 20, 30], value = 5 -> shift 30 to idx 3, 20 to idx 2, 10 to idx 1 -> arr[0] = 5 -> [5, 10, 20, 30]",
    edgeCases: "Empty array: no shifts are needed; value goes directly into index 0. Requires shifting all n elements when non-empty.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n, value",
      "for i = n - 1 down to 0:",
      "    arr[i + 1] = arr[i]   // shift right",
      "arr[0] = value",
      "n = n + 1",
      "return arr",
    ],
  },
  "insert-end": {
    title: "Insert at End (Index n)",
    summary:
      "Appends a new element directly at index n (right after the last element) without moving any existing elements.",
    whySteps: [
      "Check the next free slot at index n (the current array length).",
      "Place the new value directly at arr[n] — no shifting is required because nothing sits after index n - 1.",
      "Increase the array length n by 1.",
    ],
    dryRun: "arr = [10, 20, 30], n = 3, value = 40 -> arr[3] = 40 -> [10, 20, 30, 40]",
    edgeCases: "Empty array (n = 0): inserts at arr[0]. Dynamic arrays resize only when capacity is exceeded.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n, value",
      "arr[n] = value",
      "n = n + 1",
      "return arr",
    ],
  },
  "insert-index": {
    title: "Insert at Given Index",
    summary:
      "Inserts a new element at a chosen index (0 <= index <= n) by shifting elements from index..(n - 1) one step right.",
    whySteps: [
      "Validate that index is an integer between 0 and n (inclusive). Reject out-of-range indices.",
      "Starting from i = n - 1 down to index, copy arr[i] to arr[i + 1] to open a gap at index.",
      "Write the new value into arr[index].",
      "Increase the array length n by 1.",
    ],
    dryRun: "arr = [10, 20, 30], index = 1, value = 15 -> shift 30->idx 3, 20->idx 2 -> arr[1] = 15 -> [10, 15, 20, 30]",
    edgeCases: "index < 0 or index > n is invalid. index == n behaves like Insert at End (0 shifts).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n, value, index",
      "if index < 0 or index > n: return Error",
      "for i = n - 1 down to index:",
      "    arr[i + 1] = arr[i]   // shift right",
      "arr[index] = value",
      "n = n + 1",
      "return arr",
    ],
  },
  "update-index": {
    title: "Update at Index",
    summary:
      "Replaces the value stored at a specific index in constant time using direct random access.",
    whySteps: [
      "Validate that 0 <= index < n so we only access an existing element.",
      "Jump directly to memory slot arr[index] using base_address + index * element_size.",
      "Overwrite arr[index] with the new value without touching any other element.",
    ],
    dryRun: "arr = [10, 20, 30], index = 1, value = 99 -> arr[1] = 99 -> [10, 99, 30]",
    edgeCases: "Empty array (n = 0) or index >= n or index < 0 cannot be updated and returns an invalid-index error.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n, index, value",
      "if index < 0 or index >= n: return Error",
      "arr[index] = value",
      "return arr",
    ],
  },
  "delete-beginning": {
    title: "Delete at Beginning (Index 0)",
    summary:
      "Removes the element at index 0 and shifts every remaining element one slot to the left to keep the array contiguous.",
    whySteps: [
      "Check if the array is empty (n == 0). If empty, report underflow and stop.",
      "Starting from i = 1 up to n - 1, copy arr[i] into arr[i - 1] (left shift overwrites the deleted arr[0]).",
      "Decrease the array length n by 1.",
    ],
    dryRun: "arr = [10, 20, 30] -> shift 20->idx 0, 30->idx 1 -> n = 2 -> [20, 30]",
    edgeCases: "Empty array triggers Underflow. Single-element array requires 0 shifts and becomes empty.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n",
      "if n == 0: return Underflow",
      "for i = 1 to n - 1:",
      "    arr[i - 1] = arr[i]   // shift left",
      "n = n - 1",
      "return arr",
    ],
  },
  "delete-end": {
    title: "Delete at End (Index n - 1)",
    summary:
      "Removes the last element in constant time by shrinking the active length n by 1.",
    whySteps: [
      "Check if the array is empty (n == 0). If empty, report underflow.",
      "Identify the last element at index n - 1 and remove it.",
      "Decrease the array length n by 1 — no shifting is needed.",
    ],
    dryRun: "arr = [10, 20, 30], n = 3 -> remove arr[2] (30) -> n = 2 -> [10, 20]",
    edgeCases: "Empty array triggers Underflow. Single-element array becomes empty.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n",
      "if n == 0: return Underflow",
      "n = n - 1",
      "return arr",
    ],
  },
  "delete-index": {
    title: "Delete at Given Index",
    summary:
      "Removes the element at a chosen index (0 <= index < n) and shifts subsequent elements one slot left to close the gap.",
    whySteps: [
      "Validate that 0 <= index < n. Reject out-of-range indices.",
      "From i = index + 1 to n - 1, copy arr[i] into arr[i - 1] to close the gap.",
      "Decrease the array length n by 1.",
    ],
    dryRun: "arr = [10, 20, 30], index = 1 -> shift 30->idx 1 -> n = 2 -> [10, 30]",
    edgeCases: "Empty array or index < 0 or index >= n returns an invalid-index error.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n, index",
      "if index < 0 or index >= n: return Error",
      "for i = index + 1 to n - 1:",
      "    arr[i - 1] = arr[i]   // shift left",
      "n = n - 1",
      "return arr",
    ],
  },
  search: {
    title: "Linear Search",
    summary:
      "Scans the array sequentially from index 0 to n - 1 until a matching value is found or all elements are checked.",
    whySteps: [
      "Start at index i = 0.",
      "Compare arr[i] with the target value.",
      "If they match, return index i immediately.",
      "Otherwise advance i by 1. If the loop ends with no match, return -1.",
    ],
    dryRun: "arr = [10, 20, 30], target = 20 -> check idx 0 (10 != 20), check idx 1 (20 == 20) -> return 1",
    edgeCases: "Duplicate values return the first matching index. Empty array immediately returns -1.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n, value",
      "for i = 0 to n - 1:",
      "    if arr[i] == value:",
      "        return i",
      "return -1",
    ],
  },
  traverse: {
    title: "Array Traversal",
    summary:
      "Visits every element in order from index 0 to n - 1 to read or inspect its value.",
    whySteps: [
      "Check if the array is empty (n == 0).",
      "Initialize loop index i = 0.",
      "Visit arr[i] and move to i + 1 until i reaches n.",
    ],
    dryRun: "arr = [10, 20, 30] -> visit idx 0 (10) -> visit idx 1 (20) -> visit idx 2 (30)",
    edgeCases: "Empty array finishes in 0 visits.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "Input: arr, n",
      "if n == 0: return",
      "for i = 0 to n - 1:",
      "    visit arr[i]",
      "return",
    ],
  },
};

export function generateArraySteps(
  initial: string[],
  op: ArrayOperationKey,
  options: { value?: string; index?: number | null } = {}
): { steps: ArrayStep[]; finalArray: string[] } {
  const arr = [...initial];
  const steps: ArrayStep[] = [];
  const value = (options.value ?? "").trim();
  const index = options.index ?? null;

  if (op === "insert-beginning") {
    if (!value) {
      return {
        steps: [{ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }],
        finalArray: arr,
      };
    }
    const working = [...arr, ""];
    steps.push({ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: `Start Insert at Beginning with value "${value}".` });
    for (let i = arr.length - 1; i >= 0; i -= 1) {
      steps.push({ array: [...working], highlightedIndices: [i], compareIndex: null, activeLine: 1, statusNote: `Select index i = ${i} ("${working[i]}") to shift right.` });
      working[i + 1] = working[i];
      steps.push({ array: [...working], highlightedIndices: [i + 1], compareIndex: null, activeLine: 2, statusNote: `Shifted "${working[i + 1]}" from index ${i} to index ${i + 1}.` });
    }
    working[0] = value;
    steps.push({ array: [...working], highlightedIndices: [0], compareIndex: null, activeLine: 3, statusNote: `Placed "${value}" at index 0.` });
    steps.push({ array: [...working], highlightedIndices: [0], compareIndex: null, activeLine: 4, statusNote: `Length updated to ${working.length}.` });
    steps.push({ array: [...working], highlightedIndices: [0], compareIndex: null, activeLine: 5, statusNote: `Completed Insert at Beginning.` });
    return { steps, finalArray: working };
  }

  if (op === "insert-end") {
    if (!value) {
      return {
        steps: [{ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }],
        finalArray: arr,
      };
    }
    steps.push({ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: `Start Insert at End with value "${value}".` });
    const next = [...arr, value];
    steps.push({ array: [...next], highlightedIndices: [next.length - 1], compareIndex: null, activeLine: 1, statusNote: `Placed "${value}" at index ${next.length - 1}.` });
    steps.push({ array: [...next], highlightedIndices: [next.length - 1], compareIndex: null, activeLine: 2, statusNote: `Length updated to ${next.length}.` });
    steps.push({ array: [...next], highlightedIndices: [next.length - 1], compareIndex: null, activeLine: 3, statusNote: `Completed Insert at End.` });
    return { steps, finalArray: next };
  }

  if (op === "insert-index") {
    if (!value || index === null || !Number.isInteger(index) || index < 0 || index > arr.length) {
      return {
        steps: [{
          array: [...arr],
          highlightedIndices: [],
          compareIndex: null,
          activeLine: 1,
          statusNote: !value ? "Enter a value to insert." : `Invalid index. Enter an integer between 0 and ${arr.length}.`,
          isError: true,
        }],
        finalArray: arr,
      };
    }
    const working = [...arr, ""];
    steps.push({ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: `Start Insert "${value}" at index ${index}.` });
    for (let i = arr.length - 1; i >= index; i -= 1) {
      steps.push({ array: [...working], highlightedIndices: [i], compareIndex: null, activeLine: 2, statusNote: `Select index i = ${i} to shift right.` });
      working[i + 1] = working[i];
      steps.push({ array: [...working], highlightedIndices: [i + 1], compareIndex: null, activeLine: 3, statusNote: `Shifted "${working[i + 1]}" from index ${i} to ${i + 1}.` });
    }
    working[index] = value;
    steps.push({ array: [...working], highlightedIndices: [index], compareIndex: null, activeLine: 4, statusNote: `Placed "${value}" at index ${index}.` });
    steps.push({ array: [...working], highlightedIndices: [index], compareIndex: null, activeLine: 5, statusNote: `Length updated to ${working.length}.` });
    steps.push({ array: [...working], highlightedIndices: [index], compareIndex: null, activeLine: 6, statusNote: `Completed Insert at index ${index}.` });
    return { steps, finalArray: working };
  }

  if (op === "update-index") {
    if (!value || index === null || !Number.isInteger(index) || index < 0 || index >= arr.length) {
      return {
        steps: [{
          array: [...arr],
          highlightedIndices: [],
          compareIndex: null,
          activeLine: 1,
          statusNote: !value
            ? "Enter a new value to update."
            : arr.length === 0
              ? "Array is empty; nothing to update."
              : `Invalid index. Enter an integer between 0 and ${arr.length - 1}.`,
          isError: true,
        }],
        finalArray: arr,
      };
    }
    steps.push({ array: [...arr], highlightedIndices: [index], compareIndex: null, activeLine: 0, statusNote: `Locate index ${index} (current value "${arr[index]}").` });
    const next = [...arr];
    next[index] = value;
    steps.push({ array: [...next], highlightedIndices: [index], compareIndex: null, activeLine: 2, statusNote: `Updated arr[${index}] from "${arr[index]}" to "${value}".` });
    steps.push({ array: [...next], highlightedIndices: [index], compareIndex: null, activeLine: 3, statusNote: `Completed Update at index ${index}.` });
    return { steps, finalArray: next };
  }

  if (op === "delete-beginning") {
    if (arr.length === 0) {
      return {
        steps: [{ array: [], highlightedIndices: [], compareIndex: null, activeLine: 1, statusNote: "Underflow: array is empty.", isError: true }],
        finalArray: arr,
      };
    }
    const working = [...arr];
    steps.push({ array: [...working], highlightedIndices: [0], compareIndex: null, activeLine: 0, statusNote: `Target index 0 ("${working[0]}") for deletion.` });
    for (let i = 1; i < arr.length; i += 1) {
      steps.push({ array: [...working], highlightedIndices: [i], compareIndex: null, activeLine: 2, statusNote: `Select index i = ${i} ("${working[i]}") to shift left.` });
      working[i - 1] = working[i];
      steps.push({ array: [...working], highlightedIndices: [i - 1], compareIndex: null, activeLine: 3, statusNote: `Shifted "${working[i]}" to index ${i - 1}.` });
    }
    const next = working.slice(0, arr.length - 1);
    steps.push({ array: [...next], highlightedIndices: [], compareIndex: null, activeLine: 4, statusNote: `Length decreased to ${next.length}.` });
    steps.push({ array: [...next], highlightedIndices: [], compareIndex: null, activeLine: 5, statusNote: `Completed Delete at Beginning.` });
    return { steps, finalArray: next };
  }

  if (op === "delete-end") {
    if (arr.length === 0) {
      return {
        steps: [{ array: [], highlightedIndices: [], compareIndex: null, activeLine: 1, statusNote: "Underflow: array is empty.", isError: true }],
        finalArray: arr,
      };
    }
    const removed = arr[arr.length - 1];
    steps.push({ array: [...arr], highlightedIndices: [arr.length - 1], compareIndex: null, activeLine: 0, statusNote: `Target last element "${removed}" at index ${arr.length - 1}.` });
    const next = arr.slice(0, -1);
    steps.push({ array: [...next], highlightedIndices: [], compareIndex: null, activeLine: 2, statusNote: `Removed "${removed}"; length is now ${next.length}.` });
    steps.push({ array: [...next], highlightedIndices: [], compareIndex: null, activeLine: 3, statusNote: `Completed Delete at End.` });
    return { steps, finalArray: next };
  }

  if (op === "delete-index") {
    if (index === null || !Number.isInteger(index) || index < 0 || index >= arr.length) {
      return {
        steps: [{
          array: [...arr],
          highlightedIndices: [],
          compareIndex: null,
          activeLine: 1,
          statusNote: arr.length === 0 ? "Underflow: array is empty." : `Invalid index. Enter an integer between 0 and ${arr.length - 1}.`,
          isError: true,
        }],
        finalArray: arr,
      };
    }
    const working = [...arr];
    steps.push({ array: [...working], highlightedIndices: [index], compareIndex: null, activeLine: 0, statusNote: `Target index ${index} ("${working[index]}") for deletion.` });
    for (let i = index + 1; i < arr.length; i += 1) {
      steps.push({ array: [...working], highlightedIndices: [i], compareIndex: null, activeLine: 2, statusNote: `Select index i = ${i} to shift left.` });
      working[i - 1] = working[i];
      steps.push({ array: [...working], highlightedIndices: [i - 1], compareIndex: null, activeLine: 3, statusNote: `Shifted "${working[i]}" to index ${i - 1}.` });
    }
    const next = working.slice(0, arr.length - 1);
    steps.push({ array: [...next], highlightedIndices: [], compareIndex: null, activeLine: 4, statusNote: `Length decreased to ${next.length}.` });
    steps.push({ array: [...next], highlightedIndices: [], compareIndex: null, activeLine: 5, statusNote: `Completed Delete at index ${index}.` });
    return { steps, finalArray: next };
  }

  if (op === "search") {
    if (!value) {
      return {
        steps: [{ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: "Enter a value to search.", isError: true }],
        finalArray: arr,
      };
    }
    steps.push({ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: `Start Linear Search for "${value}".` });
    for (let i = 0; i < arr.length; i += 1) {
      steps.push({ array: [...arr], highlightedIndices: [], compareIndex: i, activeLine: 1, statusNote: `Check index i = ${i}.` });
      steps.push({ array: [...arr], highlightedIndices: [], compareIndex: i, activeLine: 2, statusNote: `Compare arr[${i}] ("${arr[i]}") == "${value}".` });
      if (arr[i] === value) {
        steps.push({ array: [...arr], highlightedIndices: [i], compareIndex: null, activeLine: 3, statusNote: `Match found! Return index ${i}.` });
        return { steps, finalArray: arr };
      }
    }
    steps.push({ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 4, statusNote: `"${value}" not found. Return -1.` });
    return { steps, finalArray: arr };
  }

  // traverse
  steps.push({ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 0, statusNote: `Start Array Traversal (n = ${arr.length}).` });
  if (arr.length === 0) {
    steps.push({ array: [], highlightedIndices: [], compareIndex: null, activeLine: 1, statusNote: "Array is empty; nothing to traverse." });
    return { steps, finalArray: arr };
  }
  for (let i = 0; i < arr.length; i += 1) {
    steps.push({ array: [...arr], highlightedIndices: [i], compareIndex: null, activeLine: 2, statusNote: `Loop index i = ${i}.` });
    steps.push({ array: [...arr], highlightedIndices: [i], compareIndex: null, activeLine: 3, statusNote: `Visit arr[${i}] = "${arr[i]}".` });
  }
  steps.push({ array: [...arr], highlightedIndices: [], compareIndex: null, activeLine: 4, statusNote: `Completed traversing all ${arr.length} elements.` });
  return { steps, finalArray: arr };
}
