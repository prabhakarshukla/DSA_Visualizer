import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type LinearQueueOperationKey = "enqueue" | "dequeue" | "peek-front" | "isempty" | "isfull";

export type LinearQueueStep = {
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

export const LINEAR_QUEUE_GUIDES: Record<LinearQueueOperationKey, PredefinedOperationGuide> = {
  enqueue: {
    title: "Enqueue (Insert at REAR)",
    summary:
      "Adds a new element to the back (REAR) of the queue following FIFO (First In, First Out) order.",
    whySteps: [
      "Check if REAR == MAX - 1 (or size == MAX). If full, report Queue Overflow.",
      "Increment REAR by 1 to advance to the next free slot.",
      "Store the new value at queue[REAR].",
    ],
    dryRun: "queue = [10, 20], FRONT = 0, REAR = 1, MAX = 6, enqueue(30) -> REAR = 2 -> queue[2] = 30 -> [10, 20, 30]",
    edgeCases: "In a fixed-array linear queue without shifting, once REAR reaches MAX - 1, Overflow occurs even if earlier slots were dequeued (which motivates Circular Queue).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if REAR == MAX - 1:",
      "    print \"Overflow\"",
      "else:",
      "    REAR = REAR + 1",
      "    queue[REAR] = value",
    ],
  },
  dequeue: {
    title: "Dequeue (Remove from FRONT)",
    summary:
      "Removes the oldest element at FRONT so the next waiting element becomes the new FRONT.",
    whySteps: [
      "Check if the queue is empty (FRONT == -1 or FRONT > REAR). If empty, report Underflow.",
      "Read the element at queue[FRONT].",
      "Advance FRONT by 1 (and reset FRONT = REAR = -1 when the last element is removed).",
    ],
    dryRun: "queue = [10, 20], FRONT = 0, REAR = 1 -> remove 10 -> [20] (FRONT advances to next item)",
    edgeCases: "Dequeuing an empty queue triggers Queue Underflow.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if FRONT == -1 or FRONT > REAR:",
      "    print \"Underflow\"",
      "else:",
      "    value = queue[FRONT]",
      "    FRONT = FRONT + 1",
    ],
  },
  "peek-front": {
    title: "Front / Peek",
    summary:
      "Reads the element at queue[FRONT] without removing it or changing FRONT/REAR.",
    whySteps: [
      "Check if the queue is empty (FRONT == -1).",
      "If non-empty, return queue[FRONT] without modifying the queue.",
    ],
    dryRun: "queue = [10, 20] -> queue[FRONT] = 10",
    edgeCases: "Peeking an empty queue reports Empty without crashing.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if FRONT == -1 or FRONT > REAR:",
      "    print \"Empty\"",
      "else:",
      "    print queue[FRONT]",
    ],
  },
  isempty: {
    title: "isEmpty Check",
    summary: "Checks whether the queue currently holds zero elements.",
    whySteps: [
      "Check if FRONT == -1 (or size == 0).",
      "Return true if empty, false otherwise.",
    ],
    dryRun: "queue = [] -> returns true; queue = [10, 20] -> returns false",
    edgeCases: "Always O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if FRONT == -1 or FRONT > REAR:",
      "    return true",
      "else:",
      "    return false",
    ],
  },
  isfull: {
    title: "isFull Check",
    summary: "Checks whether the queue has reached its maximum capacity MAX.",
    whySteps: [
      "Check if REAR == MAX - 1 (size == MAX).",
      "Return true if full, false otherwise.",
    ],
    dryRun: "size = 6, MAX = 6 -> returns true",
    edgeCases: "Always O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if REAR == MAX - 1:",
      "    return true",
      "else:",
      "    return false",
    ],
  },
};

export function generateLinearQueueSteps(
  initial: string[],
  maxCapacity: number,
  op: LinearQueueOperationKey,
  value = ""
): { steps: LinearQueueStep[]; finalQueue: string[] } {
  const queue = [...initial];
  const frontIndex = queue.length === 0 ? -1 : 0;
  const rearIndex = queue.length === 0 ? -1 : queue.length - 1;

  if (op === "enqueue") {
    const trimmed = value.trim();
    if (!trimmed) {
      return {
        steps: [{
          queue,
          frontIndex,
          rearIndex,
          highlightFront: false,
          highlightRear: false,
          overflow: false,
          underflow: false,
          activeLine: 0,
          statusNote: "Enter a value before enqueuing.",
          isError: true,
        }],
        finalQueue: queue,
      };
    }
    if (queue.length >= maxCapacity) {
      return {
        steps: [
          { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: REAR (${rearIndex}) == MAX - 1 (${maxCapacity - 1}).` },
          { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: true, overflow: true, underflow: false, activeLine: 1, statusNote: `Queue Overflow! Capacity ${maxCapacity} reached.`, isError: true },
        ],
        finalQueue: queue,
      };
    }
    const nextQueue = [...queue, trimmed];
    const nextRear = nextQueue.length - 1;
    const nextFront = 0;
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: REAR (${rearIndex}) < MAX - 1 (${maxCapacity - 1}).` },
        { queue, frontIndex: nextFront, rearIndex: nextRear, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 3, statusNote: `Advance REAR from ${rearIndex} to ${nextRear}.` },
        { queue: nextQueue, frontIndex: nextFront, rearIndex: nextRear, highlightFront: false, highlightRear: true, overflow: false, underflow: false, activeLine: 4, statusNote: `Enqueued "${trimmed}" at REAR (index ${nextRear}).` },
      ],
      finalQueue: nextQueue,
    };
  }

  if (op === "dequeue") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check underflow: queue is empty." },
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Queue Underflow! Queue is empty.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    const removed = queue[0];
    const nextQueue = queue.slice(1);
    const nextFront = nextQueue.length === 0 ? -1 : 0;
    const nextRear = nextQueue.length === 0 ? -1 : nextQueue.length - 1;
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check underflow: FRONT (${frontIndex}) <= REAR (${rearIndex}).` },
        { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: false, underflow: false, activeLine: 3, statusNote: `Read FRONT element "${removed}".` },
        { queue: nextQueue, frontIndex: nextFront, rearIndex: nextRear, highlightFront: nextQueue.length > 0, highlightRear: false, overflow: false, underflow: false, activeLine: 4, statusNote: `Dequeued "${removed}". ${nextQueue.length === 0 ? "Queue is now empty." : `New FRONT is "${nextQueue[0]}".`}` },
      ],
      finalQueue: nextQueue,
    };
  }

  if (op === "peek-front") {
    if (queue.length === 0) {
      return {
        steps: [
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check empty: queue has no elements." },
          { queue, frontIndex: -1, rearIndex: -1, highlightFront: false, highlightRear: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Queue is empty; nothing at FRONT.", isError: true },
        ],
        finalQueue: queue,
      };
    }
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Queue is non-empty." },
        { queue, frontIndex, rearIndex, highlightFront: true, highlightRear: false, overflow: false, underflow: false, activeLine: 3, statusNote: `Peek FRONT: "${queue[0]}".` },
      ],
      finalQueue: queue,
    };
  }

  if (op === "isempty") {
    const empty = queue.length === 0;
    return {
      steps: [
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check if FRONT (${frontIndex}) == -1.` },
        { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: empty ? 1 : 3, statusNote: `isEmpty() returns ${empty}.` },
      ],
      finalQueue: queue,
    };
  }

  const full = queue.length >= maxCapacity;
  return {
    steps: [
      { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check if REAR (${rearIndex}) == MAX - 1 (${maxCapacity - 1}).` },
      { queue, frontIndex, rearIndex, highlightFront: false, highlightRear: full, overflow: full, underflow: false, activeLine: full ? 1 : 3, statusNote: `isFull() returns ${full}.` },
    ],
    finalQueue: queue,
  };
}
