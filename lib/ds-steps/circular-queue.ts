import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type CircularQueueOperationKey = "enqueue" | "dequeue" | "peek-front" | "isempty" | "isfull";

export type CircularQueueState = {
  arr: (string | null)[];
  front: number;
  rear: number;
  size: number;
};

export type CircularQueueStep = {
  state: CircularQueueState;
  highlightSlot: number | null;
  overflow: boolean;
  underflow: boolean;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const CIRCULAR_QUEUE_GUIDES: Record<CircularQueueOperationKey, PredefinedOperationGuide> = {
  enqueue: {
    title: "Circular Enqueue (Wrap-Around with Modulo)",
    summary:
      "Inserts at (REAR + 1) % MAX so freed slots at the beginning of the array are reused instead of wasting space.",
    whySteps: [
      "Check if (REAR + 1) % MAX == FRONT. If true, the next slot is occupied by FRONT (Overflow).",
      "Why modulo (%)? When REAR reaches MAX - 1, (REAR + 1) % MAX wraps cleanly back to 0 so earlier dequeued slots can be reused.",
      "If the queue was empty (FRONT == -1), set both FRONT = 0 and REAR = 0.",
      "Otherwise advance REAR = (REAR + 1) % MAX, then store value at queue[REAR].",
    ],
    dryRun: "MAX = 6, FRONT = 2, REAR = 5, enqueue(70) -> (5 + 1) % 6 = 0 != FRONT -> REAR = 0 -> queue[0] = 70",
    edgeCases: "Empty queue initializes both FRONT and REAR to 0. Full queue leaves 1 sentinel or checks size == MAX so full vs empty stay distinguishable.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if (REAR + 1) % MAX == FRONT:",
      "    print \"Overflow\"",
      "else if FRONT == -1:",
      "    FRONT = 0",
      "    REAR = 0",
      "else:",
      "    REAR = (REAR + 1) % MAX",
      "queue[REAR] = value",
    ],
  },
  dequeue: {
    title: "Circular Dequeue (Wrap-Around FRONT)",
    summary:
      "Removes the element at FRONT and advances FRONT circularly using (FRONT + 1) % MAX.",
    whySteps: [
      "Check if FRONT == -1 (empty queue). If true, report Underflow.",
      "Clear slot queue[FRONT].",
      "If FRONT == REAR (only 1 element existed), reset FRONT = -1 and REAR = -1.",
      "Otherwise advance FRONT = (FRONT + 1) % MAX so FRONT wraps around to index 0 after MAX - 1.",
    ],
    dryRun: "MAX = 6, FRONT = 5, REAR = 1 -> clear queue[5] -> FRONT = (5 + 1) % 6 = 0",
    edgeCases: "Removing the sole remaining element (FRONT == REAR) resets both pointers to -1.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if FRONT == -1:",
      "    print \"Underflow\"",
      "else if FRONT == REAR:",
      "    FRONT = -1",
      "    REAR = -1",
      "else:",
      "    FRONT = (FRONT + 1) % MAX",
    ],
  },
  "peek-front": {
    title: "Front / Peek",
    summary: "Reads queue[FRONT] in O(1) time without removing the element.",
    whySteps: [
      "Check if FRONT == -1 (empty).",
      "Otherwise read and display queue[FRONT].",
    ],
    dryRun: "FRONT = 2, queue[2] = 30 -> returns 30",
    edgeCases: "Reports Empty when FRONT == -1.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if FRONT == -1:",
      "    print \"Empty\"",
      "else:",
      "    print queue[FRONT]",
    ],
  },
  isempty: {
    title: "isEmpty Check",
    summary: "Checks whether FRONT == -1 (zero elements in the circular buffer).",
    whySteps: ["Evaluate FRONT == -1 and return true or false."],
    dryRun: "FRONT = -1 -> true; FRONT = 0 -> false",
    edgeCases: "Always O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if FRONT == -1:", "    return true", "else:", "    return false"],
  },
  isfull: {
    title: "isFull Check",
    summary: "Checks whether advancing REAR circularly would collide with FRONT: (REAR + 1) % MAX == FRONT.",
    whySteps: [
      "Compute nextRear = (REAR + 1) % MAX.",
      "If FRONT != -1 and nextRear == FRONT, the circular queue is full.",
    ],
    dryRun: "MAX = 6, FRONT = 1, REAR = 0 -> (0 + 1) % 6 = 1 == FRONT -> true",
    edgeCases: "Uses modulo arithmetic so wrap-around fullness is detected accurately.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: ["if (REAR + 1) % MAX == FRONT:", "    return true", "else:", "    return false"],
  },
};

const cloneState = (s: CircularQueueState): CircularQueueState => ({
  arr: [...s.arr],
  front: s.front,
  rear: s.rear,
  size: s.size,
});

export function generateCircularQueueSteps(
  initial: CircularQueueState,
  op: CircularQueueOperationKey,
  value = ""
): { steps: CircularQueueStep[]; finalState: CircularQueueState } {
  const s = cloneState(initial);
  const cap = s.arr.length;

  if (op === "enqueue") {
    const trimmed = value.trim();
    if (!trimmed) {
      return {
        steps: [{ state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 0, statusNote: "Enter a value before enqueuing.", isError: true }],
        finalState: s,
      };
    }
    const nextRear = s.front === -1 ? 0 : (s.rear + 1) % cap;
    const isFull = s.front !== -1 && (nextRear === s.front || s.size >= cap);
    if (isFull) {
      return {
        steps: [
          { state: cloneState(s), highlightSlot: s.front, overflow: false, underflow: false, activeLine: 0, statusNote: `Check (${s.rear} + 1) % ${cap} == FRONT (${s.front}).` },
          { state: cloneState(s), highlightSlot: s.front, overflow: true, underflow: false, activeLine: 1, statusNote: "Circular Queue Overflow! No free slot available.", isError: true },
        ],
        finalState: s,
      };
    }
    if (s.front === -1) {
      const steps: CircularQueueStep[] = [
        { state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 2, statusNote: "Queue is empty (FRONT == -1). Initialize FRONT and REAR." },
      ];
      s.front = 0;
      steps.push({ state: cloneState(s), highlightSlot: 0, overflow: false, underflow: false, activeLine: 3, statusNote: "Set FRONT = 0." });
      s.rear = 0;
      steps.push({ state: cloneState(s), highlightSlot: 0, overflow: false, underflow: false, activeLine: 4, statusNote: "Set REAR = 0." });
      s.arr[0] = trimmed;
      s.size = 1;
      steps.push({ state: cloneState(s), highlightSlot: 0, overflow: false, underflow: false, activeLine: 7, statusNote: `Stored "${trimmed}" at queue[0].` });
      return { steps, finalState: s };
    }
    const steps: CircularQueueStep[] = [
      { state: cloneState(s), highlightSlot: s.rear, overflow: false, underflow: false, activeLine: 0, statusNote: `Check (${s.rear} + 1) % ${cap} = ${nextRear} != FRONT (${s.front}).` },
    ];
    const wrapped = s.rear === cap - 1 && nextRear === 0;
    s.rear = nextRear;
    steps.push({
      state: cloneState(s),
      highlightSlot: nextRear,
      overflow: false,
      underflow: false,
      activeLine: 6,
      statusNote: wrapped
        ? `Wrap-around! REAR = (${initial.rear} + 1) % ${cap} = 0.`
        : `Advance REAR = (${initial.rear} + 1) % ${cap} = ${nextRear}.`,
    });
    s.arr[nextRear] = trimmed;
    s.size += 1;
    steps.push({ state: cloneState(s), highlightSlot: nextRear, overflow: false, underflow: false, activeLine: 7, statusNote: `Stored "${trimmed}" at queue[${nextRear}].` });
    return { steps, finalState: s };
  }

  if (op === "dequeue") {
    if (s.front === -1) {
      return {
        steps: [
          { state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 0, statusNote: "Check empty: FRONT == -1." },
          { state: cloneState(s), highlightSlot: null, overflow: false, underflow: true, activeLine: 1, statusNote: "Circular Queue Underflow! Queue is empty.", isError: true },
        ],
        finalState: s,
      };
    }
    const removed = s.arr[s.front];
    const oldFront = s.front;
    if (s.front === s.rear) {
      const steps: CircularQueueStep[] = [
        { state: cloneState(s), highlightSlot: oldFront, overflow: false, underflow: false, activeLine: 2, statusNote: `FRONT == REAR (${oldFront}): removing last element "${removed}".` },
      ];
      s.arr[oldFront] = null;
      s.front = -1;
      s.size = 0;
      steps.push({ state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 3, statusNote: "Reset FRONT = -1." });
      s.rear = -1;
      steps.push({ state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 4, statusNote: "Reset REAR = -1. Queue is now empty." });
      return { steps, finalState: s };
    }
    const nextFront = (s.front + 1) % cap;
    const wrapped = s.front === cap - 1 && nextFront === 0;
    const steps: CircularQueueStep[] = [
      { state: cloneState(s), highlightSlot: oldFront, overflow: false, underflow: false, activeLine: 0, statusNote: `FRONT is at index ${oldFront} ("${removed}").` },
    ];
    s.arr[oldFront] = null;
    s.front = nextFront;
    s.size = Math.max(0, s.size - 1);
    steps.push({
      state: cloneState(s),
      highlightSlot: nextFront,
      overflow: false,
      underflow: false,
      activeLine: 6,
      statusNote: wrapped
        ? `Removed "${removed}". Wrap-around! FRONT = (${oldFront} + 1) % ${cap} = 0.`
        : `Removed "${removed}". FRONT = (${oldFront} + 1) % ${cap} = ${nextFront}.`,
    });
    return { steps, finalState: s };
  }

  if (op === "peek-front") {
    if (s.front === -1) {
      return {
        steps: [
          { state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 0, statusNote: "Check FRONT == -1." },
          { state: cloneState(s), highlightSlot: null, overflow: false, underflow: true, activeLine: 1, statusNote: "Queue is empty; nothing at FRONT.", isError: true },
        ],
        finalState: s,
      };
    }
    return {
      steps: [
        { state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 0, statusNote: `FRONT = ${s.front} (non-empty).` },
        { state: cloneState(s), highlightSlot: s.front, overflow: false, underflow: false, activeLine: 3, statusNote: `Peek FRONT: queue[${s.front}] = "${s.arr[s.front]}".` },
      ],
      finalState: s,
    };
  }

  if (op === "isempty") {
    const empty = s.front === -1;
    return {
      steps: [
        { state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: 0, statusNote: `Check FRONT (${s.front}) == -1.` },
        { state: cloneState(s), highlightSlot: null, overflow: false, underflow: false, activeLine: empty ? 1 : 3, statusNote: `isEmpty() returns ${empty}.` },
      ],
      finalState: s,
    };
  }

  const full = s.front !== -1 && (((s.rear + 1) % cap) === s.front || s.size >= cap);
  return {
    steps: [
      { state: cloneState(s), highlightSlot: s.front >= 0 ? s.front : null, overflow: false, underflow: false, activeLine: 0, statusNote: `Check (${s.rear} + 1) % ${cap} == FRONT (${s.front}).` },
      { state: cloneState(s), highlightSlot: s.front >= 0 ? s.front : null, overflow: full, underflow: false, activeLine: full ? 1 : 3, statusNote: `isFull() returns ${full}.` },
    ],
    finalState: s,
  };
}
