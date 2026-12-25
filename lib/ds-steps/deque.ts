import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type DequeOperationKey =
  | "insert-front"
  | "insert-rear"
  | "delete-front"
  | "delete-rear"
  | "peek-front"
  | "peek-rear"
  | "isempty"
  | "isfull";

export type DequeStep = {
  queue: string[];
  frontIndex: number;
  rearIndex: number;
  highlightFront: boolean;
  highlightRear: boolean;
  overflow: boolean;
  underflow: boolean;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const DEQUE_GUIDES: Record<DequeOperationKey, PredefinedOperationGuide> = {
  "insert-front": {
    title: "Insert Front (Shift Right & Place at FRONT)",
    summary:
      "Inserts a new element at index 0 (FRONT) by shifting existing elements right in this linear-array Deque model.",
    whySteps: [
      "Check if size == MAX. If full, report Overflow.",
      "Shift each existing element one slot right (from REAR down to FRONT) to vacate index 0.",
      "Write the new value at queue[0] (FRONT = 0, REAR = size - 1).",
    ],
    dryRun: "deque = [10, 20], FRONT = 0, REAR = 1, insertFront(5) -> shift 20->idx 2, 10->idx 1 -> queue[0] = 5 -> [5, 10, 20] (REAR = 2)",
    edgeCases: "In a linear array representation, Insert Front takes O(n) due to shifting; a circular array or doubly linked list achieves O(1).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if size == MAX:",
      "    print \"Overflow\"",
      "else:",
      "    shift elements right by 1",
      "    queue[0] = value   // FRONT = 0, REAR = size - 1",
    ],
  },
  "insert-rear": {
    title: "Insert Rear (Append at REAR)",
    summary:
      "Appends a new element directly after REAR in O(1) time without shifting existing items.",
    whySteps: [
      "Check if size == MAX (Overflow).",
      "Place value at queue[size] and increment REAR by 1.",
    ],
    dryRun: "deque = [10, 20], REAR = 1, insertRear(30) -> queue[2] = 30, REAR = 2 -> [10, 20, 30]",
    edgeCases: "When empty (FRONT = -1, REAR = -1), both FRONT and REAR become 0.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if size == MAX:",
      "    print \"Overflow\"",
      "else:",
      "    queue[size] = value",
      "    REAR = size - 1",
    ],
  },
  "delete-front": {
    title: "Delete Front (Remove FRONT & Shift Left)",
    summary:
      "Removes the element at FRONT (index 0) and shifts remaining elements left so index 0 stays FRONT.",
    whySteps: [
      "Check if size == 0 (Underflow).",
      "Remove queue[0] (FRONT).",
      "Shift remaining elements one slot left; REAR decreases by 1.",
    ],
    dryRun: "deque = [10, 20, 30], REAR = 2, deleteFront() -> remove 10 -> shift 20->0, 30->1 -> [20, 30] (REAR = 1)",
    edgeCases: "Deleting the last element sets FRONT = -1 and REAR = -1.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if size == 0:",
      "    print \"Underflow\"",
      "else:",
      "    remove queue[0]",
      "    shift elements left by 1   // update REAR",
    ],
  },
  "delete-rear": {
    title: "Delete Rear (Remove REAR)",
    summary:
      "Removes the element at REAR in O(1) time without shifting any remaining elements.",
    whySteps: [
      "Check if size == 0 (Underflow).",
      "Remove queue[size - 1] and decrement REAR by 1.",
    ],
    dryRun: "deque = [10, 20, 30], REAR = 2, deleteRear() -> remove 30 -> [10, 20] (REAR = 1)",
    edgeCases: "Deleting the last element resets FRONT = -1 and REAR = -1.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if size == 0:",
      "    print \"Underflow\"",
      "else:",
      "    remove queue[size - 1]",
      "    REAR = size - 1",
    ],
  },
  "peek-front": {
    title: "Peek Front",
    summary: "Reads the element at FRONT without modifying the deque.",
    whySteps: ["If size == 0 report Empty, otherwise display queue[0]."],
    dryRun: "deque = [10, 20] -> queue[0] = 10",
    edgeCases: "Empty deque reports Empty.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if size == 0:", "    print \"Empty\"", "else:", "    print queue[0]"],
  },
  "peek-rear": {
    title: "Peek Rear",
    summary: "Reads the element at REAR without modifying the deque.",
    whySteps: ["If size == 0 report Empty, otherwise display queue[size - 1]."],
    dryRun: "deque = [10, 20] -> queue[1] = 20",
    edgeCases: "Empty deque reports Empty.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if size == 0:", "    print \"Empty\"", "else:", "    print queue[size - 1]"],
  },
  isempty: {
    title: "isEmpty Check",
    summary: "Checks whether the deque has zero elements.",
    whySteps: ["Evaluate size == 0 and return true or false."],
    dryRun: "size = 0 -> true; size = 2 -> false",
    edgeCases: "Always O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if size == 0:", "    return true", "else:", "    return false"],
  },
  isfull: {
    title: "isFull Check",
    summary: "Checks whether the deque has reached capacity MAX.",
    whySteps: ["Evaluate size == MAX and return true or false."],
    dryRun: "size = 6, MAX = 6 -> true",
    edgeCases: "Always O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if size == MAX:", "    return true", "else:", "    return false"],
  },
};

const bounds = (q: string[]) => ({
  frontIndex: q.length === 0 ? -1 : 0,
  rearIndex: q.length === 0 ? -1 : q.length - 1,
});

export function generateDequeSteps(
  initial: string[],
  maxCapacity: number,
  op: DequeOperationKey,
  value = ""
): { steps: DequeStep[]; finalQueue: string[] } {
  const queue = [...initial];
  const { frontIndex, rearIndex } = bounds(queue);

  if (op === "insert-front") {
    const trimmed = value.trim();
    if (!trimmed) {
      return {
        steps: [{ queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Enter a value before inserting at front.", isError: true }],
        finalQueue: queue,
      };
    }
    if (queue.length >= maxCapacity) {
      return {
        steps: [
          { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: size (${queue.length}) == MAX (${maxCapacity}).` },
          { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: true, underflow: false, activeLine: 1, statusNote: "Deque Overflow! Capacity reached.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    const nextQueue = [trimmed, ...queue];
    const nextBounds = bounds(nextQueue);
    const steps: DequeStep[] = [
      { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: size (${queue.length}) < MAX (${maxCapacity}).` },
    ];
    if (queue.length > 0) {
      steps.push({
        queue: ["", ...queue],
        frontIndex: 0,
        rearIndex: nextBounds.rearIndex,
        highlightFront: false,
        highlightRear: true,
        overflow: false,
        underflow: false,
        activeLine: 3,
        statusNote: `Shift existing ${queue.length} element(s) right by 1 slot (REAR moves ${rearIndex} -> ${nextBounds.rearIndex}).`,
      });
    }
    steps.push({
      queue: nextQueue,
      ...nextBounds,
      highlightFront: true,
      highlightRear: false,
      overflow: false,
      underflow: false,
      activeLine: 4,
      statusNote: `Inserted "${trimmed}" at FRONT (index 0). FRONT = 0, REAR = ${nextBounds.rearIndex}.`,
    });
    return { steps, finalQueue: nextQueue };
  }

  if (op === "insert-rear") {
    const trimmed = value.trim();
    if (!trimmed) {
      return {
        steps: [{ queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Enter a value before inserting at rear.", isError: true }],
        finalQueue: queue,
      };
    }
    if (queue.length >= maxCapacity) {
      return {
        steps: [
          { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: size (${queue.length}) == MAX (${maxCapacity}).` },
          { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: true, overflow: true, underflow: false, activeLine: 1, statusNote: "Deque Overflow! Capacity reached.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    const nextQueue = [...queue, trimmed];
    const nextBounds = bounds(nextQueue);
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: size (${queue.length}) < MAX (${maxCapacity}).` },
        { queue: nextQueue, ...nextBounds, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 3, statusNote: `Placed "${trimmed}" at index ${nextBounds.rearIndex}.` },
        { queue: nextQueue, ...nextBounds, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 4, statusNote: `Updated REAR = ${nextBounds.rearIndex} (FRONT = ${nextBounds.frontIndex}).` },
      ],
      finalQueue: nextQueue,
    };
  }

  if (op === "delete-front") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check underflow: size == 0." },
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Deque Underflow! Deque is empty.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    const removed = queue[0];
    const nextQueue = queue.slice(1);
    const nextBounds = bounds(nextQueue);
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check underflow: size (${queue.length}) > 0.` },
        { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: false, underflow: false, activeLine: 3, statusNote: `Remove FRONT element "${removed}" at index 0.` },
        { queue: nextQueue, ...nextBounds, highlightFront: nextQueue.length > 0, highlightRear: false, overflow: false, underflow: false, activeLine: 4, statusNote: `Shifted remaining elements left. FRONT = ${nextBounds.frontIndex}, REAR = ${nextBounds.rearIndex}.` },
      ],
      finalQueue: nextQueue,
    };
  }

  if (op === "delete-rear") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check underflow: size == 0." },
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Deque Underflow! Deque is empty.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    const removed = queue[queue.length - 1];
    const nextQueue = queue.slice(0, -1);
    const nextBounds = bounds(nextQueue);
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 0, statusNote: `Check underflow: size (${queue.length}) > 0.` },
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 3, statusNote: `Remove REAR element "${removed}" at index ${rearIndex}.` },
        { queue: nextQueue, ...nextBounds, highlightFront: false, highlightRear: nextQueue.length > 0, overflow: false, underflow: false, activeLine: 4, statusNote: `Updated REAR = ${nextBounds.rearIndex} (FRONT = ${nextBounds.frontIndex}).` },
      ],
      finalQueue: nextQueue,
    };
  }

  if (op === "peek-front") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check empty: size == 0." },
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Deque is empty; nothing at FRONT.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `size (${queue.length}) > 0.` },
        { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: false, underflow: false, activeLine: 3, statusNote: `Peek FRONT: "${queue[0]}".` },
      ],
      finalQueue: queue,
    };
  }

  if (op === "peek-rear") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check empty: size == 0." },
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Deque is empty; nothing at REAR.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `size (${queue.length}) > 0.` },
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 3, statusNote: `Peek REAR: "${queue[queue.length - 1]}".` },
      ],
      finalQueue: queue,
    };
  }

  if (op === "isempty") {
    const empty = queue.length === 0;
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Evaluate size (${queue.length}) == 0.` },
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: empty ? 1 : 3, statusNote: `isEmpty() returns ${empty}.` },
      ],
      finalQueue: queue,
    };
  }

  const full = queue.length >= maxCapacity;
  return {
    steps: [
      { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Evaluate size (${queue.length}) == MAX (${maxCapacity}).` },
      { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: full, overflow: full, underflow: false, activeLine: full ? 1 : 3, statusNote: `isFull() returns ${full}.` },
    ],
    finalQueue: queue,
  };
}
