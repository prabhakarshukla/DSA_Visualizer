import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type CircularNode = {
  value: string;
  address: number;
  nextAddress: number;
};

export type CircularListState = {
  nodes: CircularNode[];
  headAddress: number | null;
  nextFreeAddress: number;
};

export type CircularOperationKey =
  | "insert-beginning"
  | "insert-end"
  | "insert-position"
  | "delete-beginning"
  | "delete-end"
  | "delete-position"
  | "search"
  | "traverse";

export type CircularStep = {
  state: CircularListState;
  currentAddress: number | null;
  highlightAddress: number | null;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const CIRCULAR_DEFAULT_STATE: CircularListState = {
  nodes: [
    { value: "10", address: 100, nextAddress: 101 },
    { value: "20", address: 101, nextAddress: 102 },
    { value: "30", address: 102, nextAddress: 100 },
  ],
  headAddress: 100,
  nextFreeAddress: 103,
};

export const CIRCULAR_GUIDES: Record<CircularOperationKey, PredefinedOperationGuide> = {
  "insert-beginning": {
    title: "Insert at Beginning (Circular)",
    summary:
      "Inserts a new node before HEAD and updates the tail node's NEXT pointer so the circle closes back onto the new HEAD.",
    whySteps: [
      "If HEAD == NULL (empty), set newNode.next = newNode and HEAD = newNode (self-loop).",
      "Otherwise find tail (the node where tail.next == HEAD).",
      "Set newNode.next = HEAD, update tail.next = newNode, and set HEAD = newNode.",
    ],
    dryRun: "[10]->[20]->[30]->(back to 10), insertBeg(5): tail(30).next = 5, 5.next = 10, HEAD = 5",
    edgeCases: "In a circular list there is NO NULL termination; tail.next must always point to HEAD.",
    timeComplexity: "O(n) (or O(1) if tail pointer is stored)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "newNode = createNode(value)",
      "if HEAD == NULL:",
      "    newNode.next = newNode; HEAD = newNode",
      "else:",
      "    tail = HEAD; while tail.next != HEAD: tail = tail.next",
      "    newNode.next = HEAD",
      "    tail.next = newNode",
      "    HEAD = newNode",
    ],
  },
  "insert-end": {
    title: "Insert at End (Circular)",
    summary:
      "Finds the tail (where tail.next == HEAD), points tail.next to newNode, and sets newNode.next = HEAD.",
    whySteps: [
      "If HEAD == NULL, set newNode.next = newNode and HEAD = newNode.",
      "Otherwise walk tail from HEAD until tail.next == HEAD.",
      "Set tail.next = newNode and newNode.next = HEAD to preserve the cycle.",
    ],
    dryRun: "[10]->[20]->(10), insertEnd(30): tail=20 -> 20.next=30, 30.next=10",
    edgeCases: "Every circular node always has a non-null NEXT pointer.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "newNode = createNode(value)",
      "if HEAD == NULL:",
      "    newNode.next = newNode; HEAD = newNode",
      "else:",
      "    tail = HEAD; while tail.next != HEAD: tail = tail.next",
      "    tail.next = newNode",
      "    newNode.next = HEAD",
    ],
  },
  "insert-position": {
    title: "Insert at Position (0-based)",
    summary:
      "Walks to predecessor (pos - 1) and splices newNode into the cycle without breaking circularity.",
    whySteps: [
      "Validate 0 <= pos <= length.",
      "If pos == 0, delegate to Insert Beginning; if pos == length, delegate to Insert End.",
      "Otherwise walk temp = HEAD for (pos - 1) steps, set newNode.next = temp.next, and temp.next = newNode.",
    ],
    dryRun: "[10]->[20]->[30]->(10), insert(15, pos=1): temp=10 -> 15.next=20, 10.next=15",
    edgeCases: "Out-of-range positions are rejected before modifying any pointers.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if pos < 0 or pos > length: return Error",
      "if pos == 0: return insertBeginning(value)",
      "if pos == length: return insertEnd(value)",
      "temp = HEAD; walk (pos - 1) steps",
      "newNode.next = temp.next",
      "temp.next = newNode",
    ],
  },
  "delete-beginning": {
    title: "Delete at Beginning (Circular)",
    summary:
      "Advances HEAD to HEAD.next and updates tail.next to the new HEAD.",
    whySteps: [
      "If HEAD == NULL, report Underflow.",
      "If HEAD.next == HEAD (single node), set HEAD = NULL.",
      "Otherwise find tail (tail.next == HEAD), set HEAD = HEAD.next, and update tail.next = HEAD.",
    ],
    dryRun: "[10]->[20]->[30]->(10), deleteBeg(): HEAD=20, 30.next=20",
    edgeCases: "Single-node deletion sets HEAD = NULL (empty list).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL: return Underflow",
      "if HEAD.next == HEAD:",
      "    HEAD = NULL",
      "else:",
      "    tail = HEAD; while tail.next != HEAD: tail = tail.next",
      "    HEAD = HEAD.next",
      "    tail.next = HEAD",
    ],
  },
  "delete-end": {
    title: "Delete at End (Circular)",
    summary:
      "Finds the second-to-last node and sets its NEXT pointer back to HEAD, unlinking the tail.",
    whySteps: [
      "If HEAD == NULL, report Underflow.",
      "If HEAD.next == HEAD (single node), set HEAD = NULL.",
      "Otherwise walk temp = HEAD until temp.next.next == HEAD, then set temp.next = HEAD.",
    ],
    dryRun: "[10]->[20]->[30]->(10), deleteEnd(): temp=20 -> 20.next = 10",
    edgeCases: "Single-node list clears HEAD to NULL.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL: return Underflow",
      "if HEAD.next == HEAD:",
      "    HEAD = NULL",
      "else:",
      "    temp = HEAD",
      "    while temp.next.next != HEAD: temp = temp.next",
      "    temp.next = HEAD",
    ],
  },
  "delete-position": {
    title: "Delete at Position (0-based)",
    summary:
      "Bypasses the node at pos by updating predecessor.next = target.next while keeping the cycle closed.",
    whySteps: [
      "Validate 0 <= pos < length. Delegate pos == 0 to Delete Beginning.",
      "Walk temp = HEAD for (pos - 1) steps.",
      "Set temp.next = temp.next.next.",
    ],
    dryRun: "[10]->[20]->[30]->(10), delete(pos=1): temp=10 -> 10.next = 30",
    edgeCases: "Invalid positions are rejected cleanly.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if pos < 0 or pos >= length: return Error",
      "if pos == 0: return deleteBeginning()",
      "temp = HEAD; walk (pos - 1) steps",
      "temp.next = temp.next.next",
    ],
  },
  search: {
    title: "Search Value (Circular Termination)",
    summary:
      "Walks around the circle starting at HEAD and stops as soon as target is found OR temp returns to HEAD (preventing infinite loops).",
    whySteps: [
      "If HEAD == NULL, return -1.",
      "Use a do-while loop starting at temp = HEAD: compare temp.value == target.",
      "Advance temp = temp.next; stop when temp == HEAD again (one full lap completed).",
    ],
    dryRun: "[10]->[20]->[30]->(10), search(99): checks 10, 20, 30, returns to 10 (HEAD) -> stop, return -1",
    edgeCases: "Stopping when temp == HEAD prevents infinite traversal since there is no NULL.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL: return -1",
      "temp = HEAD, idx = 0",
      "do:",
      "    if temp.value == target: return idx",
      "    temp = temp.next, idx += 1",
      "while temp != HEAD",
      "return -1",
    ],
  },
  traverse: {
    title: "Traverse Circle (One Full Lap)",
    summary:
      "Visits every node once starting from HEAD and stops when temp wraps back to HEAD.",
    whySteps: [
      "If HEAD == NULL, stop immediately.",
      "Start temp = HEAD, visit temp.value, advance temp = temp.next.",
      "Stop as soon as temp == HEAD again so the loop never runs infinitely.",
    ],
    dryRun: "HEAD (10) -> 20 -> 30 -> back to 10 (HEAD) -> stop!",
    edgeCases: "do-while ensures HEAD itself is visited once before checking temp != HEAD.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL: return",
      "temp = HEAD",
      "do:",
      "    visit(temp.value)",
      "    temp = temp.next",
      "while temp != HEAD",
    ],
  },
};

const cloneCircular = (s: CircularListState): CircularListState => ({
  nodes: s.nodes.map((n) => ({ ...n })),
  headAddress: s.headAddress,
  nextFreeAddress: s.nextFreeAddress,
});

export function generateCircularSteps(
  initial: CircularListState,
  op: CircularOperationKey,
  options: { value?: string; position?: number | null } = {}
): { steps: CircularStep[]; finalState: CircularListState } {
  const s = cloneCircular(initial);
  const value = (options.value ?? "").trim();
  const pos = options.position ?? null;

  if (op === "insert-beginning") {
    if (!value) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }], finalState: s };
    }
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    if (s.nodes.length === 0) {
      const n: CircularNode = { value, address: addr, nextAddress: addr };
      s.nodes = [n];
      s.headAddress = addr;
      return { steps: [{ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 2, statusNote: `Empty list: created "${value}" (${addr}) with self-loop next = ${addr}.` }], finalState: s };
    }
    const oldHead = s.nodes[0];
    const tail = s.nodes[s.nodes.length - 1];
    const newNode: CircularNode = { value, address: addr, nextAddress: oldHead.address };
    const steps: CircularStep[] = [
      { state: cloneCircular(s), currentAddress: tail.address, highlightAddress: tail.address, activeLine: 4, statusNote: `Found tail node ${tail.address} (tail.next == HEAD ${oldHead.address}).` },
    ];
    s.nodes = [newNode, ...s.nodes];
    steps.push({ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 5, statusNote: `Set newNode.next = ${oldHead.address}.` });
    tail.nextAddress = addr;
    steps.push({ state: cloneCircular(s), currentAddress: tail.address, highlightAddress: addr, activeLine: 6, statusNote: `Set tail (${tail.address}).next = ${addr}.` });
    s.headAddress = addr;
    steps.push({ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 7, statusNote: `Update HEAD = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "insert-end") {
    if (!value) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }], finalState: s };
    }
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    if (s.nodes.length === 0) {
      const n: CircularNode = { value, address: addr, nextAddress: addr };
      s.nodes = [n];
      s.headAddress = addr;
      return { steps: [{ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 2, statusNote: `Empty list: created "${value}" (${addr}) with next = ${addr}.` }], finalState: s };
    }
    const head = s.nodes[0];
    const tail = s.nodes[s.nodes.length - 1];
    const newNode: CircularNode = { value, address: addr, nextAddress: head.address };
    const steps: CircularStep[] = [
      { state: cloneCircular(s), currentAddress: tail.address, highlightAddress: tail.address, activeLine: 4, statusNote: `Reached tail node ${tail.address} (tail.next == HEAD ${head.address}).` },
    ];
    tail.nextAddress = addr;
    s.nodes.push(newNode);
    steps.push({ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 5, statusNote: `Set tail (${tail.address}).next = ${addr}.` });
    steps.push({ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 6, statusNote: `Set newNode.next = HEAD (${head.address}) to close the circle.` });
    return { steps, finalState: s };
  }

  if (op === "insert-position") {
    if (!value || pos === null || !Number.isInteger(pos) || pos < 0 || pos > s.nodes.length) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: !value ? "Enter a value." : `Invalid position (0..${s.nodes.length}).`, isError: true }], finalState: s };
    }
    if (pos === 0) return generateCircularSteps(s, "insert-beginning", { value });
    if (pos === s.nodes.length) return generateCircularSteps(s, "insert-end", { value });
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const prev = s.nodes[pos - 1];
    const newNode: CircularNode = { value, address: addr, nextAddress: prev.nextAddress };
    const steps: CircularStep[] = [
      { state: cloneCircular(s), currentAddress: prev.address, highlightAddress: prev.address, activeLine: 3, statusNote: `Reached predecessor ${prev.address} at position ${pos - 1}.` },
    ];
    s.nodes.splice(pos, 0, newNode);
    steps.push({ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 4, statusNote: `Set newNode.next = ${newNode.nextAddress}.` });
    prev.nextAddress = addr;
    steps.push({ state: cloneCircular(s), currentAddress: addr, highlightAddress: addr, activeLine: 5, statusNote: `Set ${prev.address}.next = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "delete-beginning") {
    if (s.nodes.length === 0) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: "Underflow: circular list is empty.", isError: true }], finalState: s };
    }
    if (s.nodes.length === 1) {
      s.nodes = [];
      s.headAddress = null;
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 2, statusNote: "Deleted only node. HEAD = NULL." }], finalState: s };
    }
    const tail = s.nodes[s.nodes.length - 1];
    const steps: CircularStep[] = [
      { state: cloneCircular(s), currentAddress: tail.address, highlightAddress: tail.address, activeLine: 4, statusNote: `Found tail ${tail.address}.` },
    ];
    s.nodes = s.nodes.slice(1);
    s.headAddress = s.nodes[0].address;
    steps.push({ state: cloneCircular(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, activeLine: 5, statusNote: `Advance HEAD = ${s.headAddress}.` });
    tail.nextAddress = s.headAddress;
    steps.push({ state: cloneCircular(s), currentAddress: tail.address, highlightAddress: s.headAddress, activeLine: 6, statusNote: `Update tail (${tail.address}).next = new HEAD (${s.headAddress}).` });
    return { steps, finalState: s };
  }

  if (op === "delete-end") {
    if (s.nodes.length === 0) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: "Underflow: circular list is empty.", isError: true }], finalState: s };
    }
    if (s.nodes.length === 1) {
      s.nodes = [];
      s.headAddress = null;
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 2, statusNote: "Deleted only node. HEAD = NULL." }], finalState: s };
    }
    const head = s.nodes[0];
    const prevTail = s.nodes[s.nodes.length - 2];
    const steps: CircularStep[] = [
      { state: cloneCircular(s), currentAddress: prevTail.address, highlightAddress: prevTail.address, activeLine: 5, statusNote: `Found second-to-last node ${prevTail.address}.` },
    ];
    s.nodes = s.nodes.slice(0, -1);
    prevTail.nextAddress = head.address;
    steps.push({ state: cloneCircular(s), currentAddress: prevTail.address, highlightAddress: prevTail.address, activeLine: 6, statusNote: `Set ${prevTail.address}.next = HEAD (${head.address}).` });
    return { steps, finalState: s };
  }

  if (op === "delete-position") {
    if (pos === null || !Number.isInteger(pos) || pos < 0 || pos >= s.nodes.length) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: s.nodes.length === 0 ? "Underflow: list is empty." : `Invalid position (0..${s.nodes.length - 1}).`, isError: true }], finalState: s };
    }
    if (pos === 0) return generateCircularSteps(s, "delete-beginning");
    const prev = s.nodes[pos - 1];
    const removed = s.nodes[pos];
    const steps: CircularStep[] = [
      { state: cloneCircular(s), currentAddress: prev.address, highlightAddress: removed.address, activeLine: 2, statusNote: `Located predecessor ${prev.address} before "${removed.value}".` },
    ];
    prev.nextAddress = removed.nextAddress;
    s.nodes.splice(pos, 1);
    steps.push({ state: cloneCircular(s), currentAddress: prev.address, highlightAddress: prev.address, activeLine: 3, statusNote: `Set ${prev.address}.next = ${prev.nextAddress}.` });
    return { steps, finalState: s };
  }

  if (op === "search") {
    if (!value) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: "Enter a value to search.", isError: true }], finalState: s };
    }
    if (s.nodes.length === 0) {
      return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: "Empty circular list -> return -1." }], finalState: s };
    }
    const steps: CircularStep[] = [
      { state: cloneCircular(s), currentAddress: s.headAddress, highlightAddress: null, activeLine: 1, statusNote: `Start at HEAD (${s.headAddress}).` },
    ];
    for (let i = 0; i < s.nodes.length; i += 1) {
      const n = s.nodes[i];
      steps.push({ state: cloneCircular(s), currentAddress: n.address, highlightAddress: n.address, activeLine: 3, statusNote: `Compare "${n.value}" == "${value}".` });
      if (n.value === value) return { steps, finalState: s };
      steps.push({ state: cloneCircular(s), currentAddress: n.nextAddress, highlightAddress: null, activeLine: 4, statusNote: `Move temp -> ${n.nextAddress}.` });
    }
    steps.push({ state: cloneCircular(s), currentAddress: s.headAddress, highlightAddress: null, activeLine: 6, statusNote: `Returned to HEAD (${s.headAddress}) after 1 full lap. Not found (-1).` });
    return { steps, finalState: s };
  }

  // traverse
  if (s.nodes.length === 0) {
    return { steps: [{ state: cloneCircular(s), currentAddress: null, highlightAddress: null, activeLine: 0, statusNote: "Empty circular list." }], finalState: s };
  }
  const steps: CircularStep[] = [
    { state: cloneCircular(s), currentAddress: s.headAddress, highlightAddress: null, activeLine: 1, statusNote: `Start at HEAD (${s.headAddress}).` },
  ];
  for (const n of s.nodes) {
    steps.push({ state: cloneCircular(s), currentAddress: n.address, highlightAddress: n.address, activeLine: 3, statusNote: `Visit "${n.value}" (${n.address}).` });
    steps.push({ state: cloneCircular(s), currentAddress: n.nextAddress, highlightAddress: n.address, activeLine: 4, statusNote: `Move temp -> ${n.nextAddress}.` });
  }
  steps.push({ state: cloneCircular(s), currentAddress: s.headAddress, highlightAddress: null, activeLine: 5, statusNote: `temp == HEAD (${s.headAddress}) again -> stop safely after 1 full lap!` });
  return { steps, finalState: s };
}
