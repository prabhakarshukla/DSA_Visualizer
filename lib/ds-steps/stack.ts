import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type StackOperationKey = "push" | "pop" | "peek" | "isempty" | "isfull";

export type StackStep = {
  stack: string[];
  topIndex: number;
  highlightTop: boolean;
  overflow: boolean;
  underflow: boolean;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const STACK_GUIDES: Record<StackOperationKey, PredefinedOperationGuide> = {
  push: {
    title: "Push (Insert at TOP)",
    summary:
      "Adds a new element to the top of the stack (LIFO: Last In, First Out) after checking that capacity is not full.",
    whySteps: [
      "Check if TOP == MAX - 1. If true, the stack is full (Overflow) and insertion must stop.",
      "Increment TOP by 1 so it points to the next empty slot above the old top.",
      "Store the new value at stack[TOP].",
    ],
    dryRun: "stack = [10, 20], TOP = 1, MAX = 6, push(30) -> TOP != 5 -> TOP = 2 -> stack[2] = 30 -> [10, 20, 30]",
    edgeCases: "If TOP == MAX - 1, Push triggers Stack Overflow and leaves the stack unchanged.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TOP == MAX - 1:",
      "    print \"Overflow\"",
      "else:",
      "    TOP = TOP + 1",
      "    stack[TOP] = value",
    ],
  },
  pop: {
    title: "Pop (Remove from TOP)",
    summary:
      "Removes and returns the most recently pushed element from stack[TOP] after checking that the stack is not empty.",
    whySteps: [
      "Check if TOP == -1. If true, the stack has no elements (Underflow).",
      "Read the top element value = stack[TOP].",
      "Decrement TOP by 1 so the previous element becomes the new TOP.",
    ],
    dryRun: "stack = [10, 20], TOP = 1 -> TOP != -1 -> value = 20 -> TOP = 0 -> [10]",
    edgeCases: "Popping from an empty stack (TOP == -1) triggers Stack Underflow.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TOP == -1:",
      "    print \"Underflow\"",
      "else:",
      "    value = stack[TOP]",
      "    TOP = TOP - 1",
    ],
  },
  peek: {
    title: "Peek (Read TOP)",
    summary:
      "Inspects the element currently at stack[TOP] without removing it or modifying TOP.",
    whySteps: [
      "Check if TOP == -1 (empty stack).",
      "If non-empty, read and display stack[TOP] while leaving the stack unchanged.",
    ],
    dryRun: "stack = [10, 20], TOP = 1 -> stack[1] = 20 (TOP stays 1)",
    edgeCases: "Peeking on an empty stack (TOP == -1) reports Empty without crashing.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TOP == -1:",
      "    print \"Empty\"",
      "else:",
      "    print stack[TOP]",
    ],
  },
  isempty: {
    title: "isEmpty Check",
    summary:
      "Tests whether the stack contains zero elements by checking if TOP == -1.",
    whySteps: [
      "Evaluate the condition TOP == -1.",
      "Return true if TOP == -1, otherwise return false.",
    ],
    dryRun: "stack = [] -> TOP = -1 -> returns true; stack = [10] -> TOP = 0 -> returns false",
    edgeCases: "Always O(1) regardless of stack capacity.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TOP == -1:",
      "    return true",
      "else:",
      "    return false",
    ],
  },
  isfull: {
    title: "isFull Check",
    summary:
      "Tests whether the array-based stack has reached its maximum capacity by checking if TOP == MAX - 1.",
    whySteps: [
      "Evaluate the condition TOP == MAX - 1.",
      "Return true if full, otherwise return false.",
    ],
    dryRun: "MAX = 6, size = 6 -> TOP = 5 == MAX - 1 -> returns true",
    edgeCases: "Prevents Stack Overflow before calling Push.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TOP == MAX - 1:",
      "    return true",
      "else:",
      "    return false",
    ],
  },
};

export function generateStackSteps(
  initial: string[],
  maxSize: number,
  op: StackOperationKey,
  value = ""
): { steps: StackStep[]; finalStack: string[] } {
  const stack = [...initial];
  const topIndex = stack.length - 1;

  if (op === "push") {
    const trimmed = value.trim();
    if (!trimmed) {
      return {
        steps: [{
          stack,
          topIndex,
          highlightTop: false,
          overflow: false,
          underflow: false,
          activeLine: 0,
          statusNote: "Enter a value before pushing onto the stack.",
          isError: true,
        }],
        finalStack: stack,
      };
    }
    if (stack.length >= maxSize) {
      return {
        steps: [
          { stack, topIndex, highlightTop: true, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: TOP (${topIndex}) == MAX - 1 (${maxSize - 1}).` },
          { stack, topIndex, highlightTop: true, overflow: true, underflow: false, activeLine: 1, statusNote: `Stack Overflow! Capacity ${maxSize} reached.`, isError: true },
        ],
        finalStack: stack,
      };
    }
    const nextStack = [...stack, trimmed];
    return {
      steps: [
        { stack, topIndex, highlightTop: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check overflow: TOP (${topIndex}) < MAX - 1 (${maxSize - 1}).` },
        { stack, topIndex: topIndex + 1, highlightTop: false, overflow: false, underflow: false, activeLine: 3, statusNote: `Increment TOP from ${topIndex} to ${topIndex + 1}.` },
        { stack: nextStack, topIndex: nextStack.length - 1, highlightTop: true, overflow: false, underflow: false, activeLine: 4, statusNote: `Pushed "${trimmed}" at stack[${nextStack.length - 1}].` },
      ],
      finalStack: nextStack,
    };
  }

  if (op === "pop") {
    if (stack.length === 0) {
      return {
        steps: [
          { stack, topIndex: -1, highlightTop: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check underflow: TOP == -1." },
          { stack, topIndex: -1, highlightTop: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Stack Underflow! Stack is empty.", isError: true },
        ],
        finalStack: stack,
      };
    }
    const popped = stack[stack.length - 1];
    const nextStack = stack.slice(0, -1);
    return {
      steps: [
        { stack, topIndex, highlightTop: true, overflow: false, underflow: false, activeLine: 0, statusNote: `Check underflow: TOP (${topIndex}) != -1.` },
        { stack, topIndex, highlightTop: true, overflow: false, underflow: false, activeLine: 3, statusNote: `Read value = stack[${topIndex}] ("${popped}").` },
        { stack: nextStack, topIndex: nextStack.length - 1, highlightTop: nextStack.length > 0, overflow: false, underflow: false, activeLine: 4, statusNote: `Popped "${popped}". TOP updated to ${nextStack.length - 1}.` },
      ],
      finalStack: nextStack,
    };
  }

  if (op === "peek") {
    if (stack.length === 0) {
      return {
        steps: [
          { stack, topIndex: -1, highlightTop: false, overflow: false, underflow: false, activeLine: 0, statusNote: "Check empty: TOP == -1." },
          { stack, topIndex: -1, highlightTop: false, overflow: false, underflow: true, activeLine: 1, statusNote: "Stack is empty; nothing to peek.", isError: true },
        ],
        finalStack: stack,
      };
    }
    return {
      steps: [
        { stack, topIndex, highlightTop: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Check empty: TOP (${topIndex}) != -1.` },
        { stack, topIndex, highlightTop: true, overflow: false, underflow: false, activeLine: 3, statusNote: `Peek: top element is stack[${topIndex}] = "${stack[topIndex]}".` },
      ],
      finalStack: stack,
    };
  }

  if (op === "isempty") {
    const empty = stack.length === 0;
    return {
      steps: [
        { stack, topIndex, highlightTop: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Evaluate TOP (${topIndex}) == -1.` },
        { stack, topIndex, highlightTop: false, overflow: false, underflow: false, activeLine: empty ? 1 : 3, statusNote: `isEmpty() returns ${empty}.` },
      ],
      finalStack: stack,
    };
  }

  // isfull
  const full = stack.length >= maxSize;
  return {
    steps: [
      { stack, topIndex, highlightTop: false, overflow: false, underflow: false, activeLine: 0, statusNote: `Evaluate TOP (${topIndex}) == MAX - 1 (${maxSize - 1}).` },
      { stack, topIndex, highlightTop: full, overflow: full, underflow: false, activeLine: full ? 1 : 3, statusNote: `isFull() returns ${full}.` },
    ],
    finalStack: stack,
  };
}
