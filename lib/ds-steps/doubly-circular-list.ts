import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type DoublyCircularNode = {
  value: string;
  address: number;
  prevAddress: number;
  nextAddress: number;
};

export type DoublyCircularListState = {
  nodes: DoublyCircularNode[];
  headAddress: number | null;
  tailAddress: number | null;
  nextFreeAddress: number;
};

export type DoublyCircularOperationKey =
  | "insert-beginning"
  | "insert-end"
  | "insert-position"
  | "delete-beginning"
  | "delete-end"
  | "delete-position"
  | "search"
  | "traverse-forward"
  | "traverse-backward";

export type DoublyCircularStep = {
  state: DoublyCircularListState;
  currentAddress: number | null;
  highlightAddress: number | null;
  direction: "forward" | "backward" | null;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const DOUBLY_CIRCULAR_DEFAULT_STATE: DoublyCircularListState = {
  nodes: [
    { value: "10", address: 100, prevAddress: 102, nextAddress: 101 },
    { value: "20", address: 101, prevAddress: 100, nextAddress: 102 },
    { value: "30", address: 102, prevAddress: 101, nextAddress: 100 },
  ],
  headAddress: 100,
  tailAddress: 102,
  nextFreeAddress: 103,
};

export const DOUBLY_CIRCULAR_GUIDES: Record<DoublyCircularOperationKey, PredefinedOperationGuide> = {
  "insert-beginning": {
    title: "Insert at Beginning (O(1) Bidirectional Circle)",
    summary:
      "Inserts newNode before HEAD and updates both TAIL.next = newNode and newNode.prev = TAIL in O(1) time.",
    whySteps: [
      "If HEAD == NULL, set newNode.next = newNode, newNode.prev = newNode, HEAD = TAIL = newNode.",
      "Otherwise set newNode.next = HEAD and newNode.prev = TAIL.",
      "Update TAIL.next = newNode, HEAD.prev = newNode, and HEAD = newNode.",
    ],
    dryRun: "HEAD(10)<->(20)<->TAIL(30), insertBeg(5): 5.next=10, 5.prev=30, 30.next=5, 10.prev=5, HEAD=5",
    edgeCases: "Because TAIL = HEAD.prev is always known, both Insert Beginning and Insert End run in O(1).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL:",
      "    newNode.next = newNode.prev = newNode; HEAD = TAIL = newNode",
      "else:",
      "    newNode.next = HEAD; newNode.prev = TAIL",
      "    TAIL.next = newNode; HEAD.prev = newNode",
      "    HEAD = newNode",
    ],
  },
  "insert-end": {
    title: "Insert at End (O(1) Bidirectional Circle)",
    summary:
      "Appends newNode after TAIL and closes the bidirectional ring: newNode.next = HEAD and HEAD.prev = newNode.",
    whySteps: [
      "If HEAD == NULL, initialize single self-looping node as HEAD and TAIL.",
      "Otherwise set newNode.prev = TAIL and newNode.next = HEAD.",
      "Update TAIL.next = newNode, HEAD.prev = newNode, and TAIL = newNode.",
    ],
    dryRun: "HEAD(10)<->TAIL(20), insertEnd(30): 30.prev=20, 30.next=10, 20.next=30, 10.prev=30, TAIL=30",
    edgeCases: "TAIL.next always equals HEAD and HEAD.prev always equals TAIL.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL:",
      "    newNode.next = newNode.prev = newNode; HEAD = TAIL = newNode",
      "else:",
      "    newNode.prev = TAIL; newNode.next = HEAD",
      "    TAIL.next = newNode; HEAD.prev = newNode",
      "    TAIL = newNode",
    ],
  },
  "insert-position": {
    title: "Insert at Position (0-based)",
    summary:
      "Splices newNode at index pos by updating both PREV and NEXT pointers of neighboring nodes.",
    whySteps: [
      "Validate 0 <= pos <= length; delegate pos == 0 / pos == length to Insert Beginning/End.",
      "Walk curr to pos, set newNode.prev = curr.prev and newNode.next = curr.",
      "Update curr.prev.next = newNode and curr.prev = newNode.",
    ],
    dryRun: "HEAD(10)<->(30), insert(20, pos=1): 20.prev=10, 20.next=30, 10.next=20, 30.prev=20",
    edgeCases: "Maintains bidirectional symmetry around the entire ring.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if pos < 0 or pos > length: return Error",
      "if pos == 0: return insertBeginning(value)",
      "if pos == length: return insertEnd(value)",
      "curr = nodeAt(pos)",
      "newNode.prev = curr.prev; newNode.next = curr",
      "curr.prev.next = newNode; curr.prev = newNode",
    ],
  },
  "delete-beginning": {
    title: "Delete at Beginning (O(1))",
    summary:
      "Removes HEAD, advances HEAD = HEAD.next, and reconnects TAIL.next = HEAD and HEAD.prev = TAIL.",
    whySteps: [
      "If HEAD == NULL, report Underflow.",
      "If HEAD == TAIL, set HEAD = TAIL = NULL.",
      "Otherwise set HEAD = HEAD.next, HEAD.prev = TAIL, and TAIL.next = HEAD.",
    ],
    dryRun: "HEAD(10)<->(20)<->TAIL(30): HEAD=20, 20.prev=30, 30.next=20",
    edgeCases: "Single-node deletion clears both HEAD and TAIL to NULL.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL: return Underflow",
      "if HEAD == TAIL: HEAD = TAIL = NULL",
      "else:",
      "    HEAD = HEAD.next",
      "    HEAD.prev = TAIL",
      "    TAIL.next = HEAD",
    ],
  },
  "delete-end": {
    title: "Delete at End (O(1))",
    summary:
      "Removes TAIL, moves TAIL = TAIL.prev, and reconnects TAIL.next = HEAD and HEAD.prev = TAIL.",
    whySteps: [
      "If TAIL == NULL, report Underflow.",
      "If HEAD == TAIL, set HEAD = TAIL = NULL.",
      "Otherwise set TAIL = TAIL.prev, TAIL.next = HEAD, and HEAD.prev = TAIL.",
    ],
    dryRun: "HEAD(10)<->(20)<->TAIL(30): TAIL=20, 20.next=10, 10.prev=20",
    edgeCases: "Runs in O(1) without traversal.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TAIL == NULL: return Underflow",
      "if HEAD == TAIL: HEAD = TAIL = NULL",
      "else:",
      "    TAIL = TAIL.prev",
      "    TAIL.next = HEAD",
      "    HEAD.prev = TAIL",
    ],
  },
  "delete-position": {
    title: "Delete at Position (0-based)",
    summary: "Links curr.prev and curr.next directly in both directions.",
    whySteps: [
      "Validate 0 <= pos < length; delegate endpoints to Delete Beginning/End.",
      "Walk curr to pos, then set curr.prev.next = curr.next and curr.next.prev = curr.prev.",
    ],
    dryRun: "10<->20<->30, delete(pos=1): 10.next=30, 30.prev=10",
    edgeCases: "Out-of-range positions are rejected cleanly.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if pos < 0 or pos >= length: return Error",
      "if pos == 0: return deleteBeginning()",
      "if pos == length - 1: return deleteEnd()",
      "curr = nodeAt(pos)",
      "curr.prev.next = curr.next; curr.next.prev = curr.prev",
    ],
  },
  search: {
    title: "Search Value (One Lap)",
    summary: "Scans from HEAD following NEXT until found or temp wraps back to HEAD.",
    whySteps: [
      "If HEAD == NULL, return -1.",
      "Start temp = HEAD, compare temp.value == target, advance temp = temp.next until temp == HEAD.",
    ],
    dryRun: "10<->20<->30, search(30): checks 10, 20, 30 -> found at idx 2",
    edgeCases: "Terminates after 1 lap to prevent infinite loops.",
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
  "traverse-forward": {
    title: "Forward Traversal (Circular NEXT)",
    summary: "Follows NEXT pointers from HEAD around the ring back to HEAD.",
    whySteps: [
      "If HEAD == NULL return.",
      "Visit temp.value and move temp = temp.next until temp == HEAD again.",
    ],
    dryRun: "10 -> 20 -> 30 -> back to 10 (HEAD) -> stop",
    edgeCases: "Stops after 1 full lap.",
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
  "traverse-backward": {
    title: "Backward Traversal (Circular PREV)",
    summary: "Follows PREV pointers from TAIL around the ring back to TAIL.",
    whySteps: [
      "If TAIL == NULL return.",
      "Visit temp.value and move temp = temp.prev until temp == TAIL again.",
    ],
    dryRun: "30 -> 20 -> 10 -> back to 30 (TAIL) -> stop",
    edgeCases: "Stops after 1 full reverse lap.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TAIL == NULL: return",
      "temp = TAIL",
      "do:",
      "    visit(temp.value)",
      "    temp = temp.prev",
      "while temp != TAIL",
    ],
  },
};

const cloneDC = (s: DoublyCircularListState): DoublyCircularListState => ({
  nodes: s.nodes.map((n) => ({ ...n })),
  headAddress: s.headAddress,
  tailAddress: s.tailAddress,
  nextFreeAddress: s.nextFreeAddress,
});

export function generateDoublyCircularSteps(
  initial: DoublyCircularListState,
  op: DoublyCircularOperationKey,
  options: { value?: string; position?: number | null } = {}
): { steps: DoublyCircularStep[]; finalState: DoublyCircularListState } {
  const s = cloneDC(initial);
  const value = (options.value ?? "").trim();
  const pos = options.position ?? null;

  if (op === "insert-beginning") {
    if (!value) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }], finalState: s };
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    if (s.nodes.length === 0) {
      s.nodes = [{ value, address: addr, prevAddress: addr, nextAddress: addr }];
      s.headAddress = addr;
      s.tailAddress = addr;
      return { steps: [{ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 1, statusNote: `Empty list: created "${value}" (${addr}) with next = prev = ${addr}.` }], finalState: s };
    }
    const oldHead = s.nodes[0];
    const tail = s.nodes[s.nodes.length - 1];
    const newNode: DoublyCircularNode = { value, address: addr, prevAddress: tail.address, nextAddress: oldHead.address };
    s.nodes = [newNode, ...s.nodes];
    const steps: DoublyCircularStep[] = [
      { state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 3, statusNote: `Set newNode.next = ${oldHead.address} and newNode.prev = TAIL (${tail.address}).` },
    ];
    tail.nextAddress = addr;
    oldHead.prevAddress = addr;
    steps.push({ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 4, statusNote: `Update TAIL.next = ${addr} and old HEAD.prev = ${addr}.` });
    s.headAddress = addr;
    steps.push({ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 5, statusNote: `Update HEAD = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "insert-end") {
    if (!value) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }], finalState: s };
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    if (s.nodes.length === 0) {
      s.nodes = [{ value, address: addr, prevAddress: addr, nextAddress: addr }];
      s.headAddress = addr;
      s.tailAddress = addr;
      return { steps: [{ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 1, statusNote: `Empty list: created "${value}" (${addr}) with next = prev = ${addr}.` }], finalState: s };
    }
    const head = s.nodes[0];
    const oldTail = s.nodes[s.nodes.length - 1];
    const newNode: DoublyCircularNode = { value, address: addr, prevAddress: oldTail.address, nextAddress: head.address };
    s.nodes.push(newNode);
    const steps: DoublyCircularStep[] = [
      { state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 3, statusNote: `Set newNode.prev = ${oldTail.address} and newNode.next = HEAD (${head.address}).` },
    ];
    oldTail.nextAddress = addr;
    head.prevAddress = addr;
    steps.push({ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 4, statusNote: `Update old TAIL.next = ${addr} and HEAD.prev = ${addr}.` });
    s.tailAddress = addr;
    steps.push({ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 5, statusNote: `Update TAIL = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "insert-position") {
    if (!value || pos === null || !Number.isInteger(pos) || pos < 0 || pos > s.nodes.length) {
      return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, activeLine: 0, direction: null, statusNote: !value ? "Enter a value." : `Invalid position (0..${s.nodes.length}).`, isError: true }], finalState: s };
    }
    if (pos === 0) return generateDoublyCircularSteps(s, "insert-beginning", { value });
    if (pos === s.nodes.length) return generateDoublyCircularSteps(s, "insert-end", { value });
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const prevNode = s.nodes[pos - 1];
    const currNode = s.nodes[pos];
    const newNode: DoublyCircularNode = { value, address: addr, prevAddress: prevNode.address, nextAddress: currNode.address };
    const steps: DoublyCircularStep[] = [
      { state: cloneDC(s), currentAddress: currNode.address, highlightAddress: currNode.address, direction: "forward", activeLine: 3, statusNote: `Reached node ${currNode.address} at position ${pos}.` },
    ];
    s.nodes.splice(pos, 0, newNode);
    steps.push({ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 4, statusNote: `Set newNode.prev = ${prevNode.address} and newNode.next = ${currNode.address}.` });
    prevNode.nextAddress = addr;
    currNode.prevAddress = addr;
    steps.push({ state: cloneDC(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 5, statusNote: `Update ${prevNode.address}.next = ${addr} and ${currNode.address}.prev = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "delete-beginning") {
    if (s.nodes.length === 0) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Underflow: list is empty.", isError: true }], finalState: s };
    if (s.nodes.length === 1) {
      s.nodes = [];
      s.headAddress = null;
      s.tailAddress = null;
      return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 1, statusNote: "Deleted only node. HEAD = TAIL = NULL." }], finalState: s };
    }
    const tail = s.nodes[s.nodes.length - 1];
    s.nodes = s.nodes.slice(1);
    s.headAddress = s.nodes[0].address;
    s.nodes[0].prevAddress = tail.address;
    tail.nextAddress = s.headAddress;
    return {
      steps: [
        { state: cloneDC(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, direction: "forward", activeLine: 3, statusNote: `Advance HEAD = ${s.headAddress}.` },
        { state: cloneDC(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, direction: null, activeLine: 4, statusNote: `Set HEAD.prev = TAIL (${tail.address}).` },
        { state: cloneDC(s), currentAddress: tail.address, highlightAddress: s.headAddress, direction: null, activeLine: 5, statusNote: `Set TAIL.next = HEAD (${s.headAddress}).` },
      ],
      finalState: s,
    };
  }

  if (op === "delete-end") {
    if (s.nodes.length === 0) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Underflow: list is empty.", isError: true }], finalState: s };
    if (s.nodes.length === 1) {
      s.nodes = [];
      s.headAddress = null;
      s.tailAddress = null;
      return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 1, statusNote: "Deleted only node. HEAD = TAIL = NULL." }], finalState: s };
    }
    const head = s.nodes[0];
    s.nodes = s.nodes.slice(0, -1);
    s.tailAddress = s.nodes[s.nodes.length - 1].address;
    s.nodes[s.nodes.length - 1].nextAddress = head.address;
    head.prevAddress = s.tailAddress;
    return {
      steps: [
        { state: cloneDC(s), currentAddress: s.tailAddress, highlightAddress: s.tailAddress, direction: "backward", activeLine: 3, statusNote: `Move TAIL = ${s.tailAddress}.` },
        { state: cloneDC(s), currentAddress: s.tailAddress, highlightAddress: s.tailAddress, direction: null, activeLine: 4, statusNote: `Set TAIL.next = HEAD (${head.address}).` },
        { state: cloneDC(s), currentAddress: head.address, highlightAddress: s.tailAddress, direction: null, activeLine: 5, statusNote: `Set HEAD.prev = TAIL (${s.tailAddress}).` },
      ],
      finalState: s,
    };
  }

  if (op === "delete-position") {
    if (pos === null || !Number.isInteger(pos) || pos < 0 || pos >= s.nodes.length) {
      return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: s.nodes.length === 0 ? "Underflow: list is empty." : `Invalid position (0..${s.nodes.length - 1}).`, isError: true }], finalState: s };
    }
    if (pos === 0) return generateDoublyCircularSteps(s, "delete-beginning");
    if (s.nodes.length === 1) return generateDoublyCircularSteps(s, "delete-beginning");
    const curr = s.nodes[pos];
    const prevNode = s.nodes[pos - 1];
    const nextNode = s.nodes[(pos + 1) % s.nodes.length];
    const steps: DoublyCircularStep[] = [
      { state: cloneDC(s), currentAddress: curr.address, highlightAddress: curr.address, direction: "forward", activeLine: 3, statusNote: `Located "${curr.value}" (${curr.address}) at position ${pos}.` },
    ];
    prevNode.nextAddress = nextNode.address;
    nextNode.prevAddress = prevNode.address;
    if (pos === s.nodes.length - 1) {
      s.tailAddress = prevNode.address;
    }
    s.nodes.splice(pos, 1);
    steps.push({ state: cloneDC(s), currentAddress: prevNode.address, highlightAddress: nextNode.address, direction: null, activeLine: 4, statusNote: `Updated ${prevNode.address}.next = ${nextNode.address} and ${nextNode.address}.prev = ${prevNode.address}.` });
    return { steps, finalState: s };
  }

  if (op === "search") {
    if (!value) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Enter a value to search.", isError: true }], finalState: s };
    if (s.nodes.length === 0) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Empty list -> return -1." }], finalState: s };
    const steps: DoublyCircularStep[] = [
      { state: cloneDC(s), currentAddress: s.headAddress, highlightAddress: null, direction: "forward", activeLine: 1, statusNote: `Start at HEAD (${s.headAddress}).` },
    ];
    for (let i = 0; i < s.nodes.length; i += 1) {
      const n = s.nodes[i];
      steps.push({ state: cloneDC(s), currentAddress: n.address, highlightAddress: n.address, direction: "forward", activeLine: 3, statusNote: `Compare "${n.value}" == "${value}".` });
      if (n.value === value) return { steps, finalState: s };
      steps.push({ state: cloneDC(s), currentAddress: n.nextAddress, highlightAddress: null, direction: "forward", activeLine: 4, statusNote: `Advance temp -> ${n.nextAddress}.` });
    }
    steps.push({ state: cloneDC(s), currentAddress: s.headAddress, highlightAddress: null, direction: null, activeLine: 6, statusNote: `Returned to HEAD (${s.headAddress}). Not found (-1).` });
    return { steps, finalState: s };
  }

  if (op === "traverse-forward") {
    if (s.nodes.length === 0) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Empty list." }], finalState: s };
    const steps: DoublyCircularStep[] = [
      { state: cloneDC(s), currentAddress: s.headAddress, highlightAddress: null, direction: "forward", activeLine: 1, statusNote: `Start forward traversal at HEAD (${s.headAddress}).` },
    ];
    for (const n of s.nodes) {
      steps.push({ state: cloneDC(s), currentAddress: n.address, highlightAddress: n.address, direction: "forward", activeLine: 3, statusNote: `Visit "${n.value}" (${n.address}).` });
      steps.push({ state: cloneDC(s), currentAddress: n.nextAddress, highlightAddress: n.address, direction: "forward", activeLine: 4, statusNote: `Follow NEXT -> ${n.nextAddress}.` });
    }
    steps.push({ state: cloneDC(s), currentAddress: s.headAddress, highlightAddress: null, direction: null, activeLine: 5, statusNote: `Returned to HEAD (${s.headAddress}) -> stop.` });
    return { steps, finalState: s };
  }

  // traverse-backward
  if (s.nodes.length === 0) return { steps: [{ state: cloneDC(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Empty list." }], finalState: s };
  const steps: DoublyCircularStep[] = [
    { state: cloneDC(s), currentAddress: s.tailAddress, highlightAddress: null, direction: "backward", activeLine: 1, statusNote: `Start backward traversal at TAIL (${s.tailAddress}).` },
  ];
  for (let i = s.nodes.length - 1; i >= 0; i -= 1) {
    const n = s.nodes[i];
    steps.push({ state: cloneDC(s), currentAddress: n.address, highlightAddress: n.address, direction: "backward", activeLine: 3, statusNote: `Visit "${n.value}" (${n.address}).` });
    steps.push({ state: cloneDC(s), currentAddress: n.prevAddress, highlightAddress: n.address, direction: "backward", activeLine: 4, statusNote: `Follow PREV -> ${n.prevAddress}.` });
  }
  steps.push({ state: cloneDC(s), currentAddress: s.tailAddress, highlightAddress: null, direction: null, activeLine: 5, statusNote: `Returned to TAIL (${s.tailAddress}) -> stop.` });
  return { steps, finalState: s };
}
