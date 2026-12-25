import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type PriorityItem = {
  value: string;
  priority: number;
};

export type PriorityQueueOperationKey = "insert" | "delete" | "peek" | "isempty" | "isfull";

export type PriorityQueueStep = {
  queue: PriorityItem[];
  compareIndex: number | null;
  insertedIndex: number | null;
  highlightFront: boolean;
  overflow: boolean;
  underflow: boolean;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const PRIORITY_QUEUE_GUIDES: Record<PriorityQueueOperationKey, PredefinedOperationGuide> = {
  insert: {
    title: "Priority Insert (Sorted Order + FIFO Tie-Breaking)",
    summary:
      "Inserts a (value, priority) item into sorted priority order where a smaller priority number means higher priority.",
    whySteps: [
      "Check if size == MAX. If full, report Overflow.",
      "Scan from FRONT (index 0) comparing newItem.priority < queue[i].priority.",
      "Tie-breaking rule: if priorities are equal (newItem.priority >= queue[i].priority), continue scanning past equal-priority items so earlier arrivals stay ahead (stable FIFO tie-breaking).",
      "Insert the new item at the first index where newItem.priority < queue[i].priority (or at the end if none).",
    ],
    dryRun: "queue = [20(P:1), 30(P:2), 10(P:3)], insert(40, P:2) -> 2 >= 1 (skip), 2 >= 2 (skip FIFO), 2 < 3 (stop at idx 2) -> [20(P:1), 30(P:2), 40(P:2), 10(P:3)]",
    edgeCases: "Equal priorities preserve insertion order (FIFO). Non-numeric priorities are rejected with a clear validation message.",
    timeComplexity: "O(n) (sorted array)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if size == MAX:",
      "    print \"Overflow\"",
      "else:",
      "    i = 0",
      "    while i < size and item.priority >= queue[i].priority:",
      "        i = i + 1   // equal priorities stay FIFO",
      "    insert item at queue[i]",
    ],
  },
  delete: {
    title: "Delete Highest Priority (Dequeue FRONT)",
    summary:
      "Removes the element at FRONT (index 0), which always holds the highest priority (smallest priority number).",
    whySteps: [
      "Check if size == 0. If empty, report Underflow.",
      "Remove queue[0] (FRONT) so the next highest-priority item becomes FRONT.",
    ],
    dryRun: "queue = [20(P:1), 30(P:2), 10(P:3)] -> delete() removes 20(P:1) -> [30(P:2), 10(P:3)]",
    edgeCases: "Empty queue triggers Underflow.",
    timeComplexity: "O(n) (array shift) / O(1) at logical head",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if size == 0:",
      "    print \"Underflow\"",
      "else:",
      "    remove queue[0]   // highest priority at FRONT",
    ],
  },
  peek: {
    title: "Peek Highest Priority",
    summary: "Inspects the highest-priority item at queue[0] without removing it.",
    whySteps: ["If size == 0 report Empty, otherwise display queue[0]."],
    dryRun: "queue = [20(P:1), 30(P:2)] -> returns 20(P:1)",
    edgeCases: "Empty queue reports Empty.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if size == 0:",
      "    print \"Empty\"",
      "else:",
      "    print queue[0]",
    ],
  },
  isempty: {
    title: "isEmpty Check",
    summary: "Checks whether the priority queue contains zero elements.",
    whySteps: ["Evaluate size == 0 and return true or false."],
    dryRun: "size = 0 -> true; size = 3 -> false",
    edgeCases: "Always O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if size == 0:", "    return true", "else:", "    return false"],
  },
  isfull: {
    title: "isFull Check",
    summary: "Checks whether the priority queue has reached capacity MAX.",
    whySteps: ["Evaluate size == MAX and return true or false."],
    dryRun: "size = 6, MAX = 6 -> true",
    edgeCases: "Always O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if size == MAX:", "    return true", "else:", "    return false"],
  },
};

export const sortByPriority = (queue: PriorityItem[]) =>
  [...queue].sort((a, b) => a.priority - b.priority);

export function generatePriorityQueueSteps(
  initial: PriorityItem[],
  maxCapacity: number,
  op: PriorityQueueOperationKey,
  options: { value?: string; priority?: number | null } = {}
): { steps: PriorityQueueStep[]; finalQueue: PriorityItem[] } {
  const queue = [...initial];

  if (op === "insert") {
    const trimmed = (options.value ?? "").trim();
    const priority = options.priority ?? null;
    if (!trimmed || priority === null || !Number.isFinite(priority)) {
      return {
        steps: [{
          queue,
          compareIndex: null,
          insertedIndex: null,
          highlightFront: false,
          overflow: false,
          underflow: false,
          activeLine: 0,
          statusNote: !trimmed ? "Enter a value to insert." : "Enter a valid numeric priority (smaller number = higher priority).",
          isError: true,
        }],
        finalQueue: queue,
      };
    }
    if (queue.length >= maxCapacity) {
      return {
        steps: [
          { queue, compareIndex: null, insertedIndex: null, highlightFront: true, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: size (${queue.length}) == MAX (${maxCapacity}).` },
          { queue, compareIndex: null, insertedIndex: null, highlightFront: true, overflow: true, underflow: false, activeLine: 1, statusNote: "Priority Queue Overflow! Capacity reached.", isError: true },
        ],
        finalQueue: queue,
      };
    }

    const newItem: PriorityItem = { value: trimmed, priority };
    const steps: PriorityQueueStep[] = [
      { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: false, activeLine: 3, statusNote: `Initialize scan index i = 0 for "${trimmed}" (P:${priority}).` },
    ];

    let insertIdx = 0;
    while (insertIdx < queue.length) {
      steps.push({
        queue,
        compareIndex: insertIdx,
        insertedIndex: null,
        highlightFront: false,
        overflow: false,
        underflow: false,
        activeLine: 4,
        statusNote: `Compare P:${priority} vs queue[${insertIdx}] "${queue[insertIdx].value}" (P:${queue[insertIdx].priority}).`,
      });
      if (priority < queue[insertIdx].priority) {
        break;
      }
      const tieMsg = priority === queue[insertIdx].priority ? " (equal priority: keep FIFO order)" : "";
      insertIdx += 1;
      steps.push({
        queue,
        compareIndex: insertIdx < queue.length ? insertIdx : null,
        insertedIndex: null,
        highlightFront: false,
        overflow: false,
        underflow: false,
        activeLine: 5,
        statusNote: `Advance i to ${insertIdx}${tieMsg}.`,
      });
    }

    const nextQueue = [
      ...queue.slice(0, insertIdx),
      newItem,
      ...queue.slice(insertIdx),
    ];
    steps.push({
      queue: nextQueue,
      compareIndex: null,
      insertedIndex: insertIdx,
      highlightFront: insertIdx === 0,
      overflow: false,
      underflow: false,
      activeLine: 6,
      statusNote: `Inserted "${trimmed}" (P:${priority}) at index ${insertIdx}.`,
    });
    return { steps, finalQueue: nextQueue };
  }

  if (op === "delete") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check underflow: size == 0." },
          { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Priority Queue Underflow! Queue is empty.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    const removed = queue[0];
    const nextQueue = queue.slice(1);
    return {
      steps: [
        { queue, compareIndex: null, insertedIndex: null, highlightFront: true, overflow: false, underflow: false, activeLine: 0, statusNote: `FRONT has highest priority: "${removed.value}" (P:${removed.priority}).` },
        { queue: nextQueue, compareIndex: null, insertedIndex: null, highlightFront: nextQueue.length > 0, overflow: false, underflow: false, activeLine: 3, statusNote: `Removed "${removed.value}" (P:${removed.priority}).` },
      ],
      finalQueue: nextQueue,
    };
  }

  if (op === "peek") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check empty: size == 0." },
          { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Priority Queue is empty.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    return {
      steps: [
        { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: false, activeLine: 0, statusNote: `size (${queue.length}) > 0.` },
        { queue, compareIndex: null, insertedIndex: null, highlightFront: true, overflow: false, underflow: false, activeLine: 3, statusNote: `Peek FRONT: "${queue[0].value}" (P:${queue[0].priority}).` },
      ],
      finalQueue: queue,
    };
  }

  if (op === "isempty") {
    const empty = queue.length === 0;
    return {
      steps: [
        { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Evaluate size (${queue.length}) == 0.` },
        { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: false, activeLine: empty ? 1 : 3, statusNote: `isEmpty() returns ${empty}.` },
      ],
      finalQueue: queue,
    };
  }

  const full = queue.length >= maxCapacity;
  return {
    steps: [
      { queue, compareIndex: null, insertedIndex: null, highlightFront: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Evaluate size (${queue.length}) == MAX (${maxCapacity}).` },
      { queue, compareIndex: null, insertedIndex: null, highlightFront: full, overflow: full, underflow: false, activeLine: full ? 1 : 3, statusNote: `isFull() returns ${full}.` },
    ],
    finalQueue: queue,
  };
}
