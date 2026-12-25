import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type DoublyNode = {
  value: string;
  address: number;
  prevAddress: number | null;
  nextAddress: number | null;
};

export type DoublyListState = {
  nodes: DoublyNode[];
  headAddress: number | null;
  tailAddress: number | null;
  nextFreeAddress: number;
};

export type DoublyOperationKey =
  | "insert-beginning"
  | "insert-end"
  | "insert-position"
  | "delete-beginning"
  | "delete-end"
  | "delete-position"
  | "search"
  | "traverse-forward"
  | "traverse-backward";

export type DoublyStep = {
  state: DoublyListState;
  currentAddress: number | null;
  highlightAddress: number | null;
  direction: "forward" | "backward" | null;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const DOUBLY_DEFAULT_STATE: DoublyListState = {
  nodes: [
    { value: "10", address: 100, prevAddress: null, nextAddress: 101 },
    { value: "20", address: 101, prevAddress: 100, nextAddress: 102 },
    { value: "30", address: 102, prevAddress: 101, nextAddress: null },
  ],
  headAddress: 100,
  tailAddress: 102,
  nextFreeAddress: 103,
};

export const DOUBLY_GUIDES: Record<DoublyOperationKey, PredefinedOperationGuide> = {
  "insert-beginning": {
    title: "Insert at Beginning",
    summary:
      "Links a new node before HEAD by updating newNode.next, HEAD.prev, and HEAD in O(1) time.",
    whySteps: [
      "Create newNode with prev = NULL.",
      "If HEAD == NULL (empty), set HEAD = newNode and TAIL = newNode.",
      "Otherwise set newNode.next = HEAD, set HEAD.prev = newNode, and update HEAD = newNode.",
    ],
    dryRun: "NULL <- [10] <-> [20] -> NULL, insertBeg(5): 5.next = 10, 10.prev = 5, HEAD = 5 -> NULL <- [5] <-> [10] <-> [20] -> NULL",
    edgeCases: "Empty list updates both HEAD and TAIL to newNode.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "newNode = createNode(value, prev=NULL)",
      "if HEAD == NULL:",
      "    HEAD = TAIL = newNode",
      "else:",
      "    newNode.next = HEAD",
      "    HEAD.prev = newNode",
      "    HEAD = newNode",
    ],
  },
  "insert-end": {
    title: "Insert at End (Using TAIL)",
    summary:
      "Appends a new node directly after TAIL in O(1) time by updating TAIL.next, newNode.prev, and TAIL.",
    whySteps: [
      "Create newNode with next = NULL.",
      "If TAIL == NULL (empty), set HEAD = TAIL = newNode.",
      "Otherwise set TAIL.next = newNode, newNode.prev = TAIL, and TAIL = newNode.",
    ],
    dryRun: "HEAD [10] <-> [20] TAIL, insertEnd(30): 20.next = 30, 30.prev = 20, TAIL = 30",
    edgeCases: "Because TAIL is tracked, Insert at End requires 0 traversal (O(1)).",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "newNode = createNode(value, next=NULL)",
      "if TAIL == NULL:",
      "    HEAD = TAIL = newNode",
      "else:",
      "    TAIL.next = newNode",
      "    newNode.prev = TAIL",
      "    TAIL = newNode",
    ],
  },
  "insert-position": {
    title: "Insert at Position (0-based)",
    summary:
      "Splices a new node at index pos by updating four pointers: newNode.prev, newNode.next, curr.prev, and prevNode.next.",
    whySteps: [
      "Validate 0 <= pos <= length. Delegate pos == 0 to Insert Beginning and pos == length to Insert End.",
      "Walk curr = HEAD to index pos.",
      "Set newNode.prev = curr.prev and newNode.next = curr.",
      "Update curr.prev.next = newNode and curr.prev = newNode.",
    ],
    dryRun: "[10] <-> [30], insert(20, pos=1): 20.prev=10, 20.next=30, 10.next=20, 30.prev=20",
    edgeCases: "Both neighbors must be updated so forward (NEXT) and backward (PREV) links stay symmetric.",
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
    title: "Delete at Beginning",
    summary:
      "Removes HEAD and sets the new HEAD's PREV pointer to NULL in O(1) time.",
    whySteps: [
      "If HEAD == NULL, report Underflow.",
      "If HEAD == TAIL (single node), set HEAD = TAIL = NULL.",
      "Otherwise set HEAD = HEAD.next and HEAD.prev = NULL.",
    ],
    dryRun: "NULL <- [10] <-> [20] -> NULL: HEAD = 20, 20.prev = NULL -> NULL <- [20] -> NULL",
    edgeCases: "Single-node deletion clears both HEAD and TAIL.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL: return Underflow",
      "if HEAD == TAIL:",
      "    HEAD = TAIL = NULL",
      "else:",
      "    HEAD = HEAD.next",
      "    HEAD.prev = NULL",
    ],
  },
  "delete-end": {
    title: "Delete at End (Using TAIL)",
    summary:
      "Removes TAIL in O(1) time using TAIL.prev and sets the new TAIL's NEXT pointer to NULL.",
    whySteps: [
      "If TAIL == NULL, report Underflow.",
      "If HEAD == TAIL, set HEAD = TAIL = NULL.",
      "Otherwise set TAIL = TAIL.prev and TAIL.next = NULL.",
    ],
    dryRun: "[10] <-> [20] TAIL: TAIL = 10, 10.next = NULL",
    edgeCases: "O(1) unlike Singly Linked List because TAIL.prev gives instant access to the predecessor.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if TAIL == NULL: return Underflow",
      "if HEAD == TAIL:",
      "    HEAD = TAIL = NULL",
      "else:",
      "    TAIL = TAIL.prev",
      "    TAIL.next = NULL",
    ],
  },
  "delete-position": {
    title: "Delete at Position (0-based)",
    summary:
      "Links target's predecessor and successor directly to each other (prev.next = next, next.prev = prev).",
    whySteps: [
      "Validate 0 <= pos < length. Delegate pos == 0 or pos == length - 1 to Delete Beginning/End.",
      "Walk curr = HEAD to index pos.",
      "Set curr.prev.next = curr.next and curr.next.prev = curr.prev.",
    ],
    dryRun: "[10] <-> [20] <-> [30], delete(pos=1): 10.next = 30, 30.prev = 10 -> [10] <-> [30]",
    edgeCases: "Updating both PREV and NEXT prevents dangling backward links.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if pos < 0 or pos >= length: return Error",
      "if pos == 0: return deleteBeginning()",
      "if pos == length - 1: return deleteEnd()",
      "curr = nodeAt(pos)",
      "curr.prev.next = curr.next",
      "curr.next.prev = curr.prev",
    ],
  },
  search: {
    title: "Search Value",
    summary:
      "Traverses from HEAD using NEXT pointers until target is found or NULL is reached.",
    whySteps: [
      "Start temp = HEAD, idx = 0.",
      "Compare temp.value == target at each node; return idx on match.",
      "Advance temp = temp.next until NULL; return -1 if absent.",
    ],
    dryRun: "[10] <-> [20] <-> [30], search(30): idx 0 -> idx 1 -> idx 2 (match)",
    edgeCases: "Empty list returns -1.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "temp = HEAD, idx = 0",
      "while temp != NULL:",
      "    if temp.value == target: return idx",
      "    temp = temp.next, idx += 1",
      "return -1",
    ],
  },
  "traverse-forward": {
    title: "Forward Traversal (HEAD → TAIL)",
    summary: "Follows NEXT pointers from HEAD until NULL.",
    whySteps: [
      "Start temp = HEAD.",
      "Visit temp.value and move temp = temp.next until temp == NULL.",
    ],
    dryRun: "HEAD (10) -> 20 -> 30 -> NULL",
    edgeCases: "Empty list stops immediately.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "temp = HEAD",
      "while temp != NULL:",
      "    visit(temp.value)",
      "    temp = temp.next",
    ],
  },
  "traverse-backward": {
    title: "Backward Traversal (TAIL → HEAD)",
    summary: "Follows PREV pointers from TAIL back to HEAD until NULL.",
    whySteps: [
      "Start temp = TAIL.",
      "Visit temp.value and move temp = temp.prev until temp == NULL.",
    ],
    dryRun: "TAIL (30) -> 20 -> 10 -> NULL",
    edgeCases: "Possible in O(n) without recursion/stack because every node stores PREV.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "temp = TAIL",
      "while temp != NULL:",
      "    visit(temp.value)",
      "    temp = temp.prev",
    ],
  },
};

const cloneDoubly = (s: DoublyListState): DoublyListState => ({
  nodes: s.nodes.map((n) => ({ ...n })),
  headAddress: s.headAddress,
  tailAddress: s.tailAddress,
  nextFreeAddress: s.nextFreeAddress,
});

export function generateDoublySteps(
  initial: DoublyListState,
  op: DoublyOperationKey,
  options: { value?: string; position?: number | null } = {}
): { steps: DoublyStep[]; finalState: DoublyListState } {
  const s = cloneDoubly(initial);
  const value = (options.value ?? "").trim();
  const pos = options.position ?? null;

  if (op === "insert-beginning") {
    if (!value) {
      return {
        steps: [{ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }],
        finalState: s,
      };
    }
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const newNode: DoublyNode = { value, address: addr, prevAddress: null, nextAddress: null };
    if (s.nodes.length === 0) {
      s.nodes = [newNode];
      s.headAddress = addr;
      s.tailAddress = addr;
      return {
        steps: [
          { state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 2, statusNote: `List was empty; HEAD = TAIL = ${addr} ("${value}").` },
        ],
        finalState: s,
      };
    }
    const oldHead = s.nodes[0];
    newNode.nextAddress = oldHead.address;
    const steps: DoublyStep[] = [
      { state: { ...cloneDoubly(s), nodes: [{ ...newNode, nextAddress: null }, ...s.nodes.map((n) => ({ ...n }))] }, currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 0, statusNote: `Create newNode "${value}" (${addr}) with prev = NULL.` },
      { state: { ...cloneDoubly(s), nodes: [{ ...newNode }, ...s.nodes.map((n) => ({ ...n }))] }, currentAddress: addr, highlightAddress: addr, direction: "forward", activeLine: 4, statusNote: `Set newNode.next = ${oldHead.address}.` },
    ];
    oldHead.prevAddress = addr;
    s.nodes = [newNode, ...s.nodes];
    steps.push({ state: cloneDoubly(s), currentAddress: oldHead.address, highlightAddress: addr, direction: "backward", activeLine: 5, statusNote: `Set old HEAD (${oldHead.address}).prev = ${addr}.` });
    s.headAddress = addr;
    steps.push({ state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 6, statusNote: `Update HEAD = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "insert-end") {
    if (!value) {
      return {
        steps: [{ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }],
        finalState: s,
      };
    }
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const newNode: DoublyNode = { value, address: addr, prevAddress: null, nextAddress: null };
    if (s.nodes.length === 0) {
      s.nodes = [newNode];
      s.headAddress = addr;
      s.tailAddress = addr;
      return {
        steps: [{ state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 2, statusNote: `List was empty; HEAD = TAIL = ${addr} ("${value}").` }],
        finalState: s,
      };
    }
    const oldTail = s.nodes[s.nodes.length - 1];
    const steps: DoublyStep[] = [
      { state: cloneDoubly(s), currentAddress: oldTail.address, highlightAddress: oldTail.address, direction: null, activeLine: 0, statusNote: `Create newNode "${value}" (${addr}) with next = NULL.` },
    ];
    oldTail.nextAddress = addr;
    s.nodes.push(newNode);
    steps.push({ state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: "forward", activeLine: 4, statusNote: `Set old TAIL (${oldTail.address}).next = ${addr}.` });
    newNode.prevAddress = oldTail.address;
    steps.push({ state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: "backward", activeLine: 5, statusNote: `Set newNode.prev = ${oldTail.address}.` });
    s.tailAddress = addr;
    steps.push({ state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 6, statusNote: `Update TAIL = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "insert-position") {
    if (!value || pos === null || !Number.isInteger(pos) || pos < 0 || pos > s.nodes.length) {
      return {
        steps: [{
          state: cloneDoubly(s),
          currentAddress: null,
          highlightAddress: null,
          direction: null,
          activeLine: 0,
          statusNote: !value ? "Enter a value to insert." : `Invalid position. Enter an integer between 0 and ${s.nodes.length}.`,
          isError: true,
        }],
        finalState: s,
      };
    }
    if (pos === 0) return generateDoublySteps(s, "insert-beginning", { value });
    if (pos === s.nodes.length) return generateDoublySteps(s, "insert-end", { value });
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const prevNode = s.nodes[pos - 1];
    const currNode = s.nodes[pos];
    const newNode: DoublyNode = { value, address: addr, prevAddress: prevNode.address, nextAddress: currNode.address };
    const steps: DoublyStep[] = [
      { state: cloneDoubly(s), currentAddress: currNode.address, highlightAddress: currNode.address, direction: "forward", activeLine: 3, statusNote: `Locate node at position ${pos} (addr ${currNode.address}).` },
    ];
    s.nodes.splice(pos, 0, newNode);
    steps.push({ state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 4, statusNote: `Set newNode.prev = ${prevNode.address} and newNode.next = ${currNode.address}.` });
    prevNode.nextAddress = addr;
    currNode.prevAddress = addr;
    steps.push({ state: cloneDoubly(s), currentAddress: addr, highlightAddress: addr, direction: null, activeLine: 5, statusNote: `Update ${prevNode.address}.next = ${addr} and ${currNode.address}.prev = ${addr}.` });
    return { steps, finalState: s };
  }

  if (op === "delete-beginning") {
    if (s.nodes.length === 0) {
      return { steps: [{ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Underflow: list is empty.", isError: true }], finalState: s };
    }
    if (s.nodes.length === 1) {
      s.nodes = [];
      s.headAddress = null;
      s.tailAddress = null;
      return { steps: [{ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 2, statusNote: "Deleted only node. HEAD = TAIL = NULL." }], finalState: s };
    }
    const removed = s.nodes[0];
    s.nodes = s.nodes.slice(1);
    s.headAddress = s.nodes[0].address;
    const steps: DoublyStep[] = [
      { state: cloneDoubly(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, direction: "forward", activeLine: 4, statusNote: `Removed "${removed.value}". Advance HEAD = ${s.headAddress}.` },
    ];
    s.nodes[0].prevAddress = null;
    steps.push({ state: cloneDoubly(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, direction: null, activeLine: 5, statusNote: `Set new HEAD (${s.headAddress}).prev = NULL.` });
    return { steps, finalState: s };
  }

  if (op === "delete-end") {
    if (s.nodes.length === 0) {
      return { steps: [{ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Underflow: list is empty.", isError: true }], finalState: s };
    }
    if (s.nodes.length === 1) {
      s.nodes = [];
      s.headAddress = null;
      s.tailAddress = null;
      return { steps: [{ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 2, statusNote: "Deleted only node. HEAD = TAIL = NULL." }], finalState: s };
    }
    const removed = s.nodes[s.nodes.length - 1];
    s.nodes = s.nodes.slice(0, -1);
    s.tailAddress = s.nodes[s.nodes.length - 1].address;
    const steps: DoublyStep[] = [
      { state: cloneDoubly(s), currentAddress: s.tailAddress, highlightAddress: s.tailAddress, direction: "backward", activeLine: 4, statusNote: `Removed "${removed.value}". Move TAIL = ${s.tailAddress}.` },
    ];
    s.nodes[s.nodes.length - 1].nextAddress = null;
    steps.push({ state: cloneDoubly(s), currentAddress: s.tailAddress, highlightAddress: s.tailAddress, direction: null, activeLine: 5, statusNote: `Set new TAIL (${s.tailAddress}).next = NULL.` });
    return { steps, finalState: s };
  }

  if (op === "delete-position") {
    if (pos === null || !Number.isInteger(pos) || pos < 0 || pos >= s.nodes.length) {
      return {
        steps: [{
          state: cloneDoubly(s),
          currentAddress: null,
          highlightAddress: null,
          direction: null,
          activeLine: 0,
          statusNote: s.nodes.length === 0 ? "Underflow: list is empty." : `Invalid position. Enter an integer between 0 and ${s.nodes.length - 1}.`,
          isError: true,
        }],
        finalState: s,
      };
    }
    if (pos === 0) return generateDoublySteps(s, "delete-beginning");
    if (pos === s.nodes.length - 1) return generateDoublySteps(s, "delete-end");
    const curr = s.nodes[pos];
    const prevNode = s.nodes[pos - 1];
    const nextNode = s.nodes[pos + 1];
    const steps: DoublyStep[] = [
      { state: cloneDoubly(s), currentAddress: curr.address, highlightAddress: curr.address, direction: "forward", activeLine: 3, statusNote: `Locate node "${curr.value}" (${curr.address}) at position ${pos}.` },
    ];
    prevNode.nextAddress = nextNode.address;
    s.nodes.splice(pos, 1);
    steps.push({ state: cloneDoubly(s), currentAddress: prevNode.address, highlightAddress: nextNode.address, direction: "forward", activeLine: 4, statusNote: `Set ${prevNode.address}.next = ${nextNode.address}.` });
    nextNode.prevAddress = prevNode.address;
    steps.push({ state: cloneDoubly(s), currentAddress: nextNode.address, highlightAddress: prevNode.address, direction: "backward", activeLine: 5, statusNote: `Set ${nextNode.address}.prev = ${prevNode.address}.` });
    return { steps, finalState: s };
  }

  if (op === "search") {
    if (!value) {
      return { steps: [{ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 0, statusNote: "Enter a value to search.", isError: true }], finalState: s };
    }
    const steps: DoublyStep[] = [
      { state: cloneDoubly(s), currentAddress: s.headAddress, highlightAddress: null, direction: "forward", activeLine: 0, statusNote: `Start at HEAD (${s.headAddress ?? "NULL"}).` },
    ];
    for (let i = 0; i < s.nodes.length; i += 1) {
      const n = s.nodes[i];
      steps.push({ state: cloneDoubly(s), currentAddress: n.address, highlightAddress: n.address, direction: "forward", activeLine: 2, statusNote: `Compare "${n.value}" == "${value}".` });
      if (n.value === value) return { steps, finalState: s };
      steps.push({ state: cloneDoubly(s), currentAddress: n.nextAddress, highlightAddress: null, direction: "forward", activeLine: 3, statusNote: `Move forward to ${n.nextAddress ?? "NULL"}.` });
    }
    steps.push({ state: cloneDoubly(s), currentAddress: null, highlightAddress: null, direction: null, activeLine: 4, statusNote: `"${value}" not found. Return -1.` });
    return { steps, finalState: s };
  }

  if (op === "traverse-forward") {
    const steps: DoublyStep[] = [
      { state: cloneDoubly(s), currentAddress: s.headAddress, highlightAddress: null, direction: "forward", activeLine: 0, statusNote: `Start forward traversal from HEAD (${s.headAddress ?? "NULL"}).` },
    ];
    for (const n of s.nodes) {
      steps.push({ state: cloneDoubly(s), currentAddress: n.address, highlightAddress: n.address, direction: "forward", activeLine: 2, statusNote: `Visit "${n.value}" (${n.address}).` });
      steps.push({ state: cloneDoubly(s), currentAddress: n.nextAddress, highlightAddress: n.address, direction: "forward", activeLine: 3, statusNote: `Follow NEXT -> ${n.nextAddress ?? "NULL"}.` });
    }
    return { steps, finalState: s };
  }

  // traverse-backward
  const steps: DoublyStep[] = [
    { state: cloneDoubly(s), currentAddress: s.tailAddress, highlightAddress: null, direction: "backward", activeLine: 0, statusNote: `Start backward traversal from TAIL (${s.tailAddress ?? "NULL"}).` },
  ];
  for (let i = s.nodes.length - 1; i >= 0; i -= 1) {
    const n = s.nodes[i];
    steps.push({ state: cloneDoubly(s), currentAddress: n.address, highlightAddress: n.address, direction: "backward", activeLine: 2, statusNote: `Visit "${n.value}" (${n.address}).` });
    steps.push({ state: cloneDoubly(s), currentAddress: n.prevAddress, highlightAddress: n.address, direction: "backward", activeLine: 3, statusNote: `Follow PREV -> ${n.prevAddress ?? "NULL"}.` });
  }
  return { steps, finalState: s };
}
