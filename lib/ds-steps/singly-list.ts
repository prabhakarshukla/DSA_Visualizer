import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type SinglyNode = {
  value: string;
  address: number;
  nextAddress: number | null;
};

export type SinglyListState = {
  nodes: SinglyNode[];
  headAddress: number | null;
  nextFreeAddress: number;
};

export type SinglyOperationKey =
  | "insert-beginning"
  | "insert-end"
  | "insert-position"
  | "delete-beginning"
  | "delete-end"
  | "delete-position"
  | "search"
  | "traverse";

export type SinglyStep = {
  state: SinglyListState;
  currentAddress: number | null;
  highlightAddress: number | null;
  newNodeAddress: number | null;
  removingAddress: number | null;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const SINGLY_DEFAULT_STATE: SinglyListState = {
  nodes: [
    { value: "10", address: 100, nextAddress: 101 },
    { value: "20", address: 101, nextAddress: 102 },
    { value: "30", address: 102, nextAddress: null },
  ],
  headAddress: 100,
  nextFreeAddress: 103,
};

export const SINGLY_GUIDES: Record<SinglyOperationKey, PredefinedOperationGuide> = {
  "insert-beginning": {
    title: "Insert at Beginning",
    summary:
      "Creates a new node, points its NEXT pointer to the current HEAD, and updates HEAD to the new node in O(1) time.",
    whySteps: [
      "Allocate a new node with the given value.",
      "Set newNode.next = HEAD so the new node links to the existing first node (or NULL if empty).",
      "Update HEAD = newNode so the list starts at the newly inserted node.",
    ],
    dryRun: "HEAD -> [10|101] -> [20|NULL], insert(5): create [5|?], set 5.next = 100 (10), set HEAD = 5 -> HEAD -> [5] -> [10] -> [20] -> NULL",
    edgeCases: "Empty list (HEAD == NULL): newNode.next becomes NULL and HEAD points to newNode.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "newNode = createNode(value)",
      "newNode.next = HEAD",
      "HEAD = newNode",
      "return HEAD",
    ],
  },
  "insert-end": {
    title: "Insert at End",
    summary:
      "Traverses from HEAD to the last node (whose NEXT is NULL) and links its NEXT pointer to the new node.",
    whySteps: [
      "Allocate a new node with newNode.next = NULL.",
      "If HEAD == NULL (empty list), set HEAD = newNode and return.",
      "Otherwise start temp = HEAD and advance temp = temp.next until temp.next == NULL.",
      "Set temp.next = newNode to attach it at the tail.",
    ],
    dryRun: "HEAD -> [10] -> [20|NULL], insertEnd(40): temp visits 10 then 20 (next == NULL), set 20.next = addr(40)",
    edgeCases: "Empty list sets HEAD directly in O(1). Non-empty list traverses all n nodes in O(n).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "newNode = createNode(value, next=NULL)",
      "if HEAD == NULL:",
      "    HEAD = newNode",
      "else:",
      "    temp = HEAD",
      "    while temp.next != NULL:",
      "        temp = temp.next",
      "    temp.next = newNode",
    ],
  },
  "insert-position": {
    title: "Insert at Position (0-based)",
    summary:
      "Walks to the predecessor node at index (position - 1) and splices the new node between predecessor and its successor.",
    whySteps: [
      "Validate that 0 <= position <= length. Reject out-of-range positions.",
      "If position == 0, insert at beginning (newNode.next = HEAD; HEAD = newNode).",
      "Otherwise walk temp = HEAD for (position - 1) steps to reach the predecessor.",
      "Set newNode.next = temp.next first (preserving the tail chain), then set temp.next = newNode.",
    ],
    dryRun: "HEAD -> [10] -> [20] -> [30], insert(15, pos=1): temp stops at 10 (pos 0), 15.next = 20, 10.next = 15",
    edgeCases: "Setting temp.next before newNode.next would lose the rest of the list! Position < 0 or > length returns an error.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if pos < 0 or pos > length: return Error",
      "if pos == 0: return insertBeginning(value)",
      "temp = HEAD",
      "for i = 0 to pos - 2:",
      "    temp = temp.next",
      "newNode = createNode(value)",
      "newNode.next = temp.next",
      "temp.next = newNode",
    ],
  },
  "delete-beginning": {
    title: "Delete at Beginning",
    summary:
      "Advances HEAD to HEAD.next, removing the first node in O(1) time.",
    whySteps: [
      "Check if HEAD == NULL (empty list -> Underflow).",
      "Save temp = HEAD (the node to remove).",
      "Update HEAD = HEAD.next so the second node becomes the new HEAD (or NULL if single-node).",
    ],
    dryRun: "HEAD -> [10] -> [20] -> NULL: temp = 10, HEAD = 20 -> HEAD -> [20] -> NULL",
    edgeCases: "Empty list triggers Underflow. Single-node list leaves HEAD = NULL.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL:",
      "    return Underflow",
      "temp = HEAD",
      "HEAD = HEAD.next",
      "free(temp)",
    ],
  },
  "delete-end": {
    title: "Delete at End",
    summary:
      "Finds the second-to-last node and sets its NEXT pointer to NULL to unlink the final node.",
    whySteps: [
      "If HEAD == NULL, report Underflow.",
      "If HEAD.next == NULL (single node), set HEAD = NULL.",
      "Otherwise traverse temp = HEAD until temp.next.next == NULL (second-to-last node).",
      "Set temp.next = NULL to unlink the last node.",
    ],
    dryRun: "HEAD -> [10] -> [20] -> [30] -> NULL: temp stops at 20 (20.next.next == NULL), 20.next = NULL",
    edgeCases: "Single-node list has no second-to-last node, so it must be handled as HEAD = NULL.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if HEAD == NULL: return Underflow",
      "if HEAD.next == NULL:",
      "    HEAD = NULL",
      "else:",
      "    temp = HEAD",
      "    while temp.next.next != NULL:",
      "        temp = temp.next",
      "    temp.next = NULL",
    ],
  },
  "delete-position": {
    title: "Delete at Position (0-based)",
    summary:
      "Walks to the predecessor at (position - 1) and bypasses the target node by setting temp.next = temp.next.next.",
    whySteps: [
      "Validate 0 <= position < length. Reject empty list or out-of-range position.",
      "If position == 0, update HEAD = HEAD.next.",
      "Otherwise walk temp = HEAD for (position - 1) steps.",
      "Relink temp.next = temp.next.next to bypass and remove the target node.",
    ],
    dryRun: "HEAD -> [10] -> [20] -> [30], delete(pos=1): temp stops at 10, 10.next = 30 -> [10] -> [30]",
    edgeCases: "Invalid position or empty list returns an error without modifying the list.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "if pos < 0 or pos >= length: return Error",
      "if pos == 0:",
      "    HEAD = HEAD.next",
      "else:",
      "    temp = HEAD",
      "    for i = 0 to pos - 2:",
      "        temp = temp.next",
      "    temp.next = temp.next.next",
    ],
  },
  search: {
    title: "Search Value",
    summary:
      "Walks from HEAD following NEXT pointers until a node's value matches or NULL is reached.",
    whySteps: [
      "Initialize temp = HEAD and index = 0.",
      "While temp != NULL, compare temp.value with target.",
      "If equal, return index. Otherwise advance temp = temp.next and index += 1.",
      "If temp reaches NULL without a match, return -1.",
    ],
    dryRun: "HEAD -> [10] -> [20] -> [30], search(20): idx 0 (10 != 20), idx 1 (20 == 20) -> found at 1",
    edgeCases: "Duplicate values return the first matching index. Empty list returns -1.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "temp = HEAD, idx = 0",
      "while temp != NULL:",
      "    if temp.value == target:",
      "        return idx",
      "    temp = temp.next, idx += 1",
      "return -1",
    ],
  },
  traverse: {
    title: "Traverse List",
    summary:
      "Visits every node starting from HEAD until temp reaches NULL.",
    whySteps: [
      "Start at temp = HEAD.",
      "While temp != NULL, process temp.value and move temp = temp.next.",
      "Stop when temp == NULL (end of list).",
    ],
    dryRun: "HEAD -> [10] -> [20] -> [30] -> NULL: visit 10 -> 20 -> 30 -> stop at NULL",
    edgeCases: "Empty list (HEAD == NULL) stops immediately.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pseudocode: [
      "temp = HEAD",
      "while temp != NULL:",
      "    visit(temp.value)",
      "    temp = temp.next",
      "return",
    ],
  },
};

const cloneSingly = (s: SinglyListState): SinglyListState => ({
  nodes: s.nodes.map((n) => ({ ...n })),
  headAddress: s.headAddress,
  nextFreeAddress: s.nextFreeAddress,
});

export function generateSinglySteps(
  initial: SinglyListState,
  op: SinglyOperationKey,
  options: { value?: string; position?: number | null } = {}
): { steps: SinglyStep[]; finalState: SinglyListState } {
  const s = cloneSingly(initial);
  const value = (options.value ?? "").trim();
  const pos = options.position ?? null;

  if (op === "insert-beginning") {
    if (!value) {
      return {
        steps: [{ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }],
        finalState: s,
      };
    }
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const newNode: SinglyNode = { value, address: addr, nextAddress: null };
    const steps: SinglyStep[] = [];
    // Step 1: allocate node
    steps.push({
      state: { ...cloneSingly(s), nodes: [newNode, ...s.nodes.map((n) => ({ ...n }))] },
      currentAddress: addr,
      highlightAddress: addr,
      newNodeAddress: addr,
      removingAddress: null,
      activeLine: 0,
      statusNote: `Create new node "${value}" at address ${addr}.`,
    });
    // Step 2: newNode.next = HEAD
    newNode.nextAddress = s.headAddress;
    steps.push({
      state: { ...cloneSingly(s), nodes: [{ ...newNode }, ...s.nodes.map((n) => ({ ...n }))] },
      currentAddress: addr,
      highlightAddress: addr,
      newNodeAddress: addr,
      removingAddress: null,
      activeLine: 1,
      statusNote: `Set newNode.next = ${s.headAddress ?? "NULL"}.`,
    });
    // Step 3: HEAD = newNode
    s.nodes = [newNode, ...s.nodes];
    s.headAddress = addr;
    steps.push({
      state: cloneSingly(s),
      currentAddress: addr,
      highlightAddress: addr,
      newNodeAddress: null,
      removingAddress: null,
      activeLine: 2,
      statusNote: `Update HEAD = ${addr}.`,
    });
    steps.push({
      state: cloneSingly(s),
      currentAddress: null,
      highlightAddress: addr,
      newNodeAddress: null,
      removingAddress: null,
      activeLine: 3,
      statusNote: `Completed Insert at Beginning ("${value}").`,
    });
    return { steps, finalState: s };
  }

  if (op === "insert-end") {
    if (!value) {
      return {
        steps: [{ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 0, statusNote: "Enter a value to insert.", isError: true }],
        finalState: s,
      };
    }
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const newNode: SinglyNode = { value, address: addr, nextAddress: null };
    const steps: SinglyStep[] = [];
    if (s.nodes.length === 0) {
      steps.push({ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 1, statusNote: "List is empty (HEAD == NULL)." });
      s.nodes = [newNode];
      s.headAddress = addr;
      steps.push({ state: cloneSingly(s), currentAddress: addr, highlightAddress: addr, newNodeAddress: addr, removingAddress: null, activeLine: 2, statusNote: `Set HEAD = ${addr} ("${value}").` });
      return { steps, finalState: s };
    }
    steps.push({ state: cloneSingly(s), currentAddress: s.headAddress, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 4, statusNote: `Start temp = HEAD (${s.headAddress}).` });
    for (let i = 0; i < s.nodes.length - 1; i += 1) {
      steps.push({ state: cloneSingly(s), currentAddress: s.nodes[i].address, highlightAddress: s.nodes[i].address, newNodeAddress: null, removingAddress: null, activeLine: 5, statusNote: `Node ${s.nodes[i].address} has next != NULL.` });
      steps.push({ state: cloneSingly(s), currentAddress: s.nodes[i + 1].address, highlightAddress: s.nodes[i + 1].address, newNodeAddress: null, removingAddress: null, activeLine: 6, statusNote: `Advance temp to ${s.nodes[i + 1].address}.` });
    }
    s.nodes[s.nodes.length - 1].nextAddress = addr;
    s.nodes.push(newNode);
    steps.push({ state: cloneSingly(s), currentAddress: addr, highlightAddress: addr, newNodeAddress: addr, removingAddress: null, activeLine: 7, statusNote: `Linked tail.next = ${addr} ("${value}").` });
    return { steps, finalState: s };
  }

  if (op === "insert-position") {
    if (!value || pos === null || !Number.isInteger(pos) || pos < 0 || pos > s.nodes.length) {
      return {
        steps: [{
          state: cloneSingly(s),
          currentAddress: null,
          highlightAddress: null,
          newNodeAddress: null,
          removingAddress: null,
          activeLine: 0,
          statusNote: !value ? "Enter a value to insert." : `Invalid position. Enter an integer between 0 and ${s.nodes.length}.`,
          isError: true,
        }],
        finalState: s,
      };
    }
    if (pos === 0) {
      return generateSinglySteps(s, "insert-beginning", { value });
    }
    const addr = s.nextFreeAddress;
    s.nextFreeAddress += 1;
    const steps: SinglyStep[] = [
      { state: cloneSingly(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, newNodeAddress: null, removingAddress: null, activeLine: 2, statusNote: `Start temp = HEAD (${s.headAddress}).` },
    ];
    for (let i = 0; i < pos - 1; i += 1) {
      steps.push({ state: cloneSingly(s), currentAddress: s.nodes[i + 1].address, highlightAddress: s.nodes[i + 1].address, newNodeAddress: null, removingAddress: null, activeLine: 4, statusNote: `Advance temp to index ${i + 1} (${s.nodes[i + 1].address}).` });
    }
    const prev = s.nodes[pos - 1];
    const nextAddr = prev.nextAddress;
    const newNode: SinglyNode = { value, address: addr, nextAddress: nextAddr };
    s.nodes.splice(pos, 0, newNode);
    steps.push({ state: cloneSingly(s), currentAddress: addr, highlightAddress: addr, newNodeAddress: addr, removingAddress: null, activeLine: 6, statusNote: `Set newNode.next = ${nextAddr ?? "NULL"}.` });
    prev.nextAddress = addr;
    steps.push({ state: cloneSingly(s), currentAddress: addr, highlightAddress: addr, newNodeAddress: null, removingAddress: null, activeLine: 7, statusNote: `Set node ${prev.address}.next = ${addr}. Inserted "${value}" at position ${pos}.` });
    return { steps, finalState: s };
  }

  if (op === "delete-beginning") {
    if (s.nodes.length === 0) {
      return {
        steps: [
          { state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 0, statusNote: "Check HEAD == NULL." },
          { state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 1, statusNote: "Underflow: list is empty.", isError: true },
        ],
        finalState: s,
      };
    }
    const removed = s.nodes[0];
    const steps: SinglyStep[] = [
      { state: cloneSingly(s), currentAddress: removed.address, highlightAddress: removed.address, newNodeAddress: null, removingAddress: removed.address, activeLine: 2, statusNote: `Mark HEAD node "${removed.value}" (${removed.address}) for removal.` },
    ];
    s.nodes = s.nodes.slice(1);
    s.headAddress = s.nodes[0]?.address ?? null;
    steps.push({ state: cloneSingly(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, newNodeAddress: null, removingAddress: null, activeLine: 3, statusNote: `Update HEAD = ${s.headAddress ?? "NULL"}.` });
    steps.push({ state: cloneSingly(s), currentAddress: null, highlightAddress: s.headAddress, newNodeAddress: null, removingAddress: null, activeLine: 4, statusNote: `Freed node "${removed.value}".` });
    return { steps, finalState: s };
  }

  if (op === "delete-end") {
    if (s.nodes.length === 0) {
      return {
        steps: [{ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 0, statusNote: "Underflow: list is empty.", isError: true }],
        finalState: s,
      };
    }
    if (s.nodes.length === 1) {
      const removed = s.nodes[0];
      const steps: SinglyStep[] = [
        { state: cloneSingly(s), currentAddress: removed.address, highlightAddress: removed.address, newNodeAddress: null, removingAddress: removed.address, activeLine: 1, statusNote: `Single node "${removed.value}" (HEAD.next == NULL).` },
      ];
      s.nodes = [];
      s.headAddress = null;
      steps.push({ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 2, statusNote: "Set HEAD = NULL. List is now empty." });
      return { steps, finalState: s };
    }
    const steps: SinglyStep[] = [
      { state: cloneSingly(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, newNodeAddress: null, removingAddress: null, activeLine: 4, statusNote: `Start temp = HEAD (${s.headAddress}).` },
    ];
    for (let i = 0; i < s.nodes.length - 2; i += 1) {
      steps.push({ state: cloneSingly(s), currentAddress: s.nodes[i + 1].address, highlightAddress: s.nodes[i + 1].address, newNodeAddress: null, removingAddress: null, activeLine: 6, statusNote: `Advance temp to ${s.nodes[i + 1].address}.` });
    }
    const removed = s.nodes[s.nodes.length - 1];
    s.nodes = s.nodes.slice(0, -1);
    s.nodes[s.nodes.length - 1].nextAddress = null;
    steps.push({ state: cloneSingly(s), currentAddress: s.nodes[s.nodes.length - 1].address, highlightAddress: s.nodes[s.nodes.length - 1].address, newNodeAddress: null, removingAddress: null, activeLine: 7, statusNote: `Set ${s.nodes[s.nodes.length - 1].address}.next = NULL. Removed "${removed.value}".` });
    return { steps, finalState: s };
  }

  if (op === "delete-position") {
    if (pos === null || !Number.isInteger(pos) || pos < 0 || pos >= s.nodes.length) {
      return {
        steps: [{
          state: cloneSingly(s),
          currentAddress: null,
          highlightAddress: null,
          newNodeAddress: null,
          removingAddress: null,
          activeLine: 0,
          statusNote: s.nodes.length === 0 ? "Underflow: list is empty." : `Invalid position. Enter an integer between 0 and ${s.nodes.length - 1}.`,
          isError: true,
        }],
        finalState: s,
      };
    }
    if (pos === 0) {
      return generateSinglySteps(s, "delete-beginning");
    }
    const steps: SinglyStep[] = [
      { state: cloneSingly(s), currentAddress: s.headAddress, highlightAddress: s.headAddress, newNodeAddress: null, removingAddress: null, activeLine: 4, statusNote: `Start temp = HEAD (${s.headAddress}).` },
    ];
    for (let i = 0; i < pos - 1; i += 1) {
      steps.push({ state: cloneSingly(s), currentAddress: s.nodes[i + 1].address, highlightAddress: s.nodes[i + 1].address, newNodeAddress: null, removingAddress: null, activeLine: 6, statusNote: `Advance temp to ${s.nodes[i + 1].address}.` });
    }
    const prev = s.nodes[pos - 1];
    const removed = s.nodes[pos];
    prev.nextAddress = removed.nextAddress;
    s.nodes.splice(pos, 1);
    steps.push({ state: cloneSingly(s), currentAddress: prev.address, highlightAddress: prev.address, newNodeAddress: null, removingAddress: null, activeLine: 7, statusNote: `Set ${prev.address}.next = ${prev.nextAddress ?? "NULL"}. Removed "${removed.value}".` });
    return { steps, finalState: s };
  }

  if (op === "search") {
    if (!value) {
      return {
        steps: [{ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 0, statusNote: "Enter a value to search.", isError: true }],
        finalState: s,
      };
    }
    const steps: SinglyStep[] = [
      { state: cloneSingly(s), currentAddress: s.headAddress, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 0, statusNote: `Initialize temp = HEAD (${s.headAddress ?? "NULL"}), idx = 0.` },
    ];
    for (let i = 0; i < s.nodes.length; i += 1) {
      const n = s.nodes[i];
      steps.push({ state: cloneSingly(s), currentAddress: n.address, highlightAddress: n.address, newNodeAddress: null, removingAddress: null, activeLine: 2, statusNote: `Compare node ${n.address} ("${n.value}") == "${value}".` });
      if (n.value === value) {
        steps.push({ state: cloneSingly(s), currentAddress: n.address, highlightAddress: n.address, newNodeAddress: null, removingAddress: null, activeLine: 3, statusNote: `Found "${value}" at position ${i} (address ${n.address}).` });
        return { steps, finalState: s };
      }
      steps.push({ state: cloneSingly(s), currentAddress: n.nextAddress, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 4, statusNote: `Advance temp = ${n.nextAddress ?? "NULL"}.` });
    }
    steps.push({ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 5, statusNote: `"${value}" not found. Return -1.` });
    return { steps, finalState: s };
  }

  // traverse
  const steps: SinglyStep[] = [
    { state: cloneSingly(s), currentAddress: s.headAddress, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 0, statusNote: `Start at HEAD (${s.headAddress ?? "NULL"}).` },
  ];
  for (let i = 0; i < s.nodes.length; i += 1) {
    const n = s.nodes[i];
    steps.push({ state: cloneSingly(s), currentAddress: n.address, highlightAddress: n.address, newNodeAddress: null, removingAddress: null, activeLine: 2, statusNote: `Visit node ${i}: "${n.value}" (addr ${n.address}).` });
    steps.push({ state: cloneSingly(s), currentAddress: n.nextAddress, highlightAddress: n.address, newNodeAddress: null, removingAddress: null, activeLine: 3, statusNote: `Move temp to ${n.nextAddress ?? "NULL"}.` });
  }
  steps.push({ state: cloneSingly(s), currentAddress: null, highlightAddress: null, newNodeAddress: null, removingAddress: null, activeLine: 4, statusNote: `Reached NULL. Traversed ${s.nodes.length} node(s).` });
  return { steps, finalState: s };
}
