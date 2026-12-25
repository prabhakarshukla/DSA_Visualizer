import type { PredefinedOperationGuide } from "@/components/ds-visualizer/ds-learning-panels";

export type BinaryTreeOperationKey =
  | "insert"
  | "delete"
  | "search"
  | "inorder"
  | "preorder"
  | "postorder"
  | "levelorder";

export type BinaryTreeStep = {
  tree: Array<string | null>;
  highlightIndex: number | null;
  secondaryIndex: number | null;
  visitedOrder: string[];
  callStack?: string[];
  queue?: string[];
  notFound: boolean;
  activeLine: number;
  statusNote: string;
  isError?: boolean;
};

export const DEFAULT_BINARY_TREE: Array<string | null> = ["10", "5", "20", "2", "8"];

export function trimTrailingNulls(arr: Array<string | null>): Array<string | null> {
  const next = [...arr];
  while (next.length > 0 && next[next.length - 1] === null) {
    next.pop();
  }
  return next;
}

export const BINARY_TREE_GUIDES: Record<BinaryTreeOperationKey, PredefinedOperationGuide> = {
  insert: {
    title: "Insert Node (Level-Order)",
    summary:
      "Inserts a new node at the first available empty position in level-by-level (top-to-bottom, left-to-right) order.",
    whySteps: [
      "1. Unlike a Binary Search Tree, a general Binary Tree does not require values to be sorted.",
      "2. If the tree is empty (no root yet), the new node immediately becomes the root at index 0.",
      "3. Otherwise, we scan the tree level by level from left to right using a queue (or array indices 0, 1, 2, ...) to find the first missing child slot.",
      "4. Placing the new node in the first available slot keeps the tree as compact and balanced in shape as possible.",
    ],
    dryRun:
      "Default tree [10, 5, 20, 2, 8]: Root 10 has left=5, right=20. Node 5 has left=2, right=8. Node 20 (index 2) has no left child (index 5 is empty). Inserting 15 places 15 as the left child of 20.",
    edgeCases:
      "Empty tree (new node becomes root at index 0); blank input (rejected before modifying the tree).",
    timeComplexity: "O(n) — in the worst case we scan all existing nodes level by level to find the first open slot.",
    spaceComplexity: "O(n) — level-order traversal or array storage holds up to n nodes.",
    pseudocode: [
      "if tree is empty:",
      "  root = newNode",
      "  return",
      "for index = 0 to tree.length:",
      "  if slot[index] is empty:",
      "    slot[index] = newNode",
      "    return",
    ],
  },
  delete: {
    title: "Delete Node (Deepest Replacement)",
    summary:
      "Removes a target node and fills its spot with the deepest, rightmost node so the tree remains connected without leaving an awkward hole.",
    whySteps: [
      "1. First, verify that the tree is not empty and search level by level to locate the target node.",
      "2. Simply erasing an internal node would orphan its left and right subtrees.",
      "3. Instead, we find the deepest, rightmost non-null node (the last node in level order).",
      "4. We copy that deepest node's value into the target slot, then remove the deepest node's original position.",
    ],
    dryRun:
      "Delete 5 from [10, 5, 20, 2, 8]: Target 5 is at index 1. Deepest rightmost node is 8 at index 4. Replace index 1 with 8, then remove index 4 -> [10, 8, 20, 2].",
    edgeCases:
      "Empty tree (error); target value not present (Not Found); deleting the deepest node itself or the only node in the tree (removes it directly without copying).",
    timeComplexity: "O(n) — finding the target node and the deepest rightmost node each scan at most n nodes.",
    spaceComplexity: "O(n) — stores the tree nodes during level-order lookup.",
    pseudocode: [
      "if tree is empty: return error",
      "targetIdx = findFirstMatch(value)",
      "if targetIdx not found: return Not Found",
      "deepestIdx = lastNonNullIndex(tree)",
      "if targetIdx != deepestIdx:",
      "  tree[targetIdx] = tree[deepestIdx]",
      "tree[deepestIdx] = null (trim trailing nulls)",
    ],
  },
  search: {
    title: "Search Node (Level-Order)",
    summary:
      "Checks each node level by level from root to bottom until the target value is found or every node has been inspected.",
    whySteps: [
      "1. Because a general Binary Tree has no sorting rule, the target value could be in either the left or right subtree.",
      "2. We inspect the root first, then level 1 left-to-right, then level 2 left-to-right, and so on.",
      "3. As soon as a node matches the target, we highlight it and stop early.",
      "4. If all nodes are checked without a match, we report Not Found.",
    ],
    dryRun:
      "Search 8 in [10, 5, 20, 2, 8]: Check 10 (no), check 5 (no), check 20 (no), check 2 (no), check 8 (match at index 4 -> stop!).",
    edgeCases:
      "Empty input (rejected); empty tree (cannot search); duplicate values (stops at the first match in level order); missing value (checks every node).",
    timeComplexity: "O(n) — worst case visits every node when the value is at the end or absent; O(1) if found at the root.",
    spaceComplexity: "O(w) / O(n) — proportional to the widest level of the tree.",
    pseudocode: [
      "if tree is empty: return Not Found",
      "for each node in level-order:",
      "  if node.value == target:",
      "    return found at node.index",
      "return Not Found",
    ],
  },
  inorder: {
    title: "Inorder Traversal (Left -> Root -> Right)",
    summary:
      "Visits the entire left subtree first, then records the current node, then visits the entire right subtree.",
    whySteps: [
      "1. At each node, recursion pauses the current node on the Call Stack and goes left (2*i + 1) until reaching a null child.",
      "2. Once the left subtree finishes, the node itself is visited and appended to the output.",
      "3. Next, recursion explores the right subtree (2*i + 2).",
      "4. Inorder is famous because on a Binary Search Tree it outputs values in sorted ascending order.",
    ],
    dryRun:
      "Tree [10, 5, 20, 2, 8]: Go left from 10 -> 5 -> 2. 2 has no left, visit 2. Return to 5, visit 5, go right to 8, visit 8. Return to 10, visit 10, go right to 20, visit 20. Output: 2 -> 5 -> 8 -> 10 -> 20.",
    edgeCases:
      "Empty tree (nothing to traverse); single-node tree (visits root only); left-skewed or right-skewed trees increase call stack depth up to n.",
    timeComplexity: "O(n) — every node is entered and visited exactly once.",
    spaceComplexity: "O(h) — recursion call stack grows up to the height h of the tree (O(log n) balanced, O(n) skewed).",
    pseudocode: [
      "function inorder(node):",
      "  if node == null: return",
      "  inorder(node.left)",
      "  visit(node)",
      "  inorder(node.right)",
    ],
  },
  preorder: {
    title: "Preorder Traversal (Root -> Left -> Right)",
    summary:
      "Visits the current node immediately upon arrival, then explores its left subtree, and finally its right subtree.",
    whySteps: [
      "1. Before descending into children, the current node is visited and added to the output.",
      "2. Next, recursion explores the entire left subtree (2*i + 1).",
      "3. After the left subtree returns, recursion explores the right subtree (2*i + 2).",
      "4. Preorder is ideal for copying or serializing a tree because the root always appears before its children.",
    ],
    dryRun:
      "Tree [10, 5, 20, 2, 8]: Visit 10 -> go left, visit 5 -> go left, visit 2 -> go right from 5, visit 8 -> go right from 10, visit 20. Output: 10 -> 5 -> 2 -> 8 -> 20.",
    edgeCases:
      "Empty tree (nothing to traverse); single-node tree (visits root only); skewed tree uses O(n) call stack space.",
    timeComplexity: "O(n) — visits each of the n nodes once.",
    spaceComplexity: "O(h) — recursion call stack depth equals tree height h.",
    pseudocode: [
      "function preorder(node):",
      "  if node == null: return",
      "  visit(node)",
      "  preorder(node.left)",
      "  preorder(node.right)",
    ],
  },
  postorder: {
    title: "Postorder Traversal (Left -> Right -> Root)",
    summary:
      "Visits both the left and right subtrees completely before visiting the current node itself.",
    whySteps: [
      "1. From the current node, recursion goes left (2*i + 1) first.",
      "2. Once the left subtree finishes, recursion goes right (2*i + 2).",
      "3. Only after both children have been processed is the current node visited.",
      "4. Postorder is used when deleting/freeing a tree or evaluating expression trees bottom-up.",
    ],
    dryRun:
      "Tree [10, 5, 20, 2, 8]: Go left to 5 -> 2, visit 2. Go right from 5 to 8, visit 8. Now both children of 5 are done, visit 5. Go right from 10 to 20, visit 20. Finally visit 10. Output: 2 -> 8 -> 5 -> 20 -> 10.",
    edgeCases:
      "Empty tree (nothing to traverse); root is always the very last node visited.",
    timeComplexity: "O(n) — visits every node once.",
    spaceComplexity: "O(h) — recursion call stack depth equals tree height h.",
    pseudocode: [
      "function postorder(node):",
      "  if node == null: return",
      "  postorder(node.left)",
      "  postorder(node.right)",
      "  visit(node)",
    ],
  },
  levelorder: {
    title: "Level-Order Traversal (Breadth-First)",
    summary:
      "Visits nodes level by level from top to bottom and left to right using a FIFO queue.",
    whySteps: [
      "1. Start by placing the root node into a queue.",
      "2. Repeatedly dequeue (pop) the front node and mark it visited.",
      "3. Enqueue its non-null left child, then its non-null right child at the back of the queue.",
      "4. Because a queue is First-In-First-Out, all nodes at depth d are visited before any node at depth d + 1.",
    ],
    dryRun:
      "Tree [10, 5, 20, 2, 8]: Queue=[10] -> pop 10, push 5,20 -> pop 5, push 2,8 -> pop 20 -> pop 2 -> pop 8. Output: 10 -> 5 -> 20 -> 2 -> 8.",
    edgeCases:
      "Empty tree (queue never starts); sparse tree skips null child slots cleanly.",
    timeComplexity: "O(n) — every node is enqueued and dequeued exactly once.",
    spaceComplexity: "O(w) — queue holds at most the maximum width w of any level (up to ~n/2 in a complete tree).",
    pseudocode: [
      "queue = [root]",
      "while queue is not empty:",
      "  node = queue.dequeue()",
      "  visit(node)",
      "  if node.left: queue.enqueue(node.left)",
      "  if node.right: queue.enqueue(node.right)",
    ],
  },
};

function labelAt(tree: Array<string | null>, index: number): string {
  const val = tree[index];
  return val === null || val === undefined ? "null" : val;
}

export function generateBinaryTreeSteps(
  initialTree: Array<string | null>,
  op: BinaryTreeOperationKey,
  rawValue = ""
): { steps: BinaryTreeStep[]; finalTree: Array<string | null> } {
  const baseTree = trimTrailingNulls(initialTree);
  const value = rawValue.trim();

  if (op === "insert") {
    if (!value) {
      return {
        finalTree: baseTree,
        steps: [
          {
            tree: baseTree,
            highlightIndex: null,
            secondaryIndex: null,
            visitedOrder: [],
            notFound: false,
            activeLine: 0,
            statusNote: "Validation error: enter a non-empty node value before inserting.",
            isError: true,
          },
        ],
      };
    }

    const steps: BinaryTreeStep[] = [];
    if (baseTree.length === 0 || baseTree.every((item) => item === null)) {
      const next = [value];
      steps.push({
        tree: [],
        highlightIndex: null,
        secondaryIndex: null,
        visitedOrder: [],
        notFound: false,
        activeLine: 0,
        statusNote: `Tree is empty. Ready to create root node "${value}" at index 0.`,
      });
      steps.push({
        tree: next,
        highlightIndex: 0,
        secondaryIndex: null,
        visitedOrder: [],
        notFound: false,
        activeLine: 1,
        statusNote: `Inserted "${value}" as the root node (index 0).`,
      });
      return { steps, finalTree: next };
    }

    let insertIndex = baseTree.indexOf(null);
    if (insertIndex === -1) {
      insertIndex = baseTree.length;
    }

    steps.push({
      tree: baseTree,
      highlightIndex: 0,
      secondaryIndex: null,
      visitedOrder: [],
      notFound: false,
      activeLine: 3,
      statusNote: `Tree is non-empty. Scanning level by level to find the first open slot for "${value}".`,
    });

    for (let i = 0; i < insertIndex; i += 1) {
      if (baseTree[i] !== null) {
        steps.push({
          tree: baseTree,
          highlightIndex: i,
          secondaryIndex: null,
          visitedOrder: [],
          notFound: false,
          activeLine: 4,
          statusNote: `Slot ${i} is occupied by "${baseTree[i]}". Continue level-order scan.`,
        });
      }
    }

    const next = [...baseTree];
    next[insertIndex] = value;
    const cleaned = trimTrailingNulls(next);
    const parentIdx = Math.floor((insertIndex - 1) / 2);
    const side = insertIndex % 2 === 1 ? "left" : "right";

    steps.push({
      tree: cleaned,
      highlightIndex: insertIndex,
      secondaryIndex: parentIdx >= 0 ? parentIdx : null,
      visitedOrder: [],
      notFound: false,
      activeLine: 5,
      statusNote: `Found first empty slot at index ${insertIndex}. Inserted "${value}" as the ${side} child of "${cleaned[parentIdx]}".`,
    });

    return { steps, finalTree: cleaned };
  }

  if (op === "delete") {
    if (!value) {
      return {
        finalTree: baseTree,
        steps: [
          {
            tree: baseTree,
            highlightIndex: null,
            secondaryIndex: null,
            visitedOrder: [],
            notFound: false,
            activeLine: 0,
            statusNote: "Validation error: enter a node value to delete.",
            isError: true,
          },
        ],
      };
    }

    if (baseTree.length === 0 || baseTree.every((item) => item === null)) {
      return {
        finalTree: baseTree,
        steps: [
          {
            tree: baseTree,
            highlightIndex: null,
            secondaryIndex: null,
            visitedOrder: [],
            notFound: true,
            activeLine: 0,
            statusNote: "Tree is empty — cannot delete any node.",
            isError: true,
          },
        ],
      };
    }

    const steps: BinaryTreeStep[] = [];
    let targetIndex = -1;
    let lastValidIndex = -1;

    for (let i = 0; i < baseTree.length; i += 1) {
      if (baseTree[i] !== null) {
        lastValidIndex = i;
        if (targetIndex === -1 && baseTree[i] === value) {
          targetIndex = i;
        }
      }
    }

    steps.push({
      tree: baseTree,
      highlightIndex: 0,
      secondaryIndex: null,
      visitedOrder: [],
      notFound: false,
      activeLine: 1,
      statusNote: `Searching level by level for target "${value}".`,
    });

    if (targetIndex === -1) {
      steps.push({
        tree: baseTree,
        highlightIndex: null,
        secondaryIndex: null,
        visitedOrder: [],
        notFound: true,
        activeLine: 2,
        statusNote: `Value "${value}" was not found in the tree. Tree remains unchanged.`,
        isError: true,
      });
      return { steps, finalTree: baseTree };
    }

    steps.push({
      tree: baseTree,
      highlightIndex: targetIndex,
      secondaryIndex: null,
      visitedOrder: [],
      notFound: false,
      activeLine: 3,
      statusNote: `Located target "${value}" at index ${targetIndex}. Now locating the deepest rightmost node.`,
    });

    if (targetIndex === lastValidIndex) {
      const next = [...baseTree];
      next[lastValidIndex] = null;
      const cleaned = trimTrailingNulls(next);
      steps.push({
        tree: cleaned,
        highlightIndex: null,
        secondaryIndex: null,
        visitedOrder: [],
        notFound: false,
        activeLine: 6,
        statusNote: `Target "${value}" at index ${targetIndex} is already the deepest rightmost node. Removed it directly.`,
      });
      return { steps, finalTree: cleaned };
    }

    const deepestValue = baseTree[lastValidIndex] as string;
    steps.push({
      tree: baseTree,
      highlightIndex: targetIndex,
      secondaryIndex: lastValidIndex,
      visitedOrder: [],
      notFound: false,
      activeLine: 4,
      statusNote: `Deepest rightmost node is "${deepestValue}" at index ${lastValidIndex}.`,
    });

    const replaced = [...baseTree];
    replaced[targetIndex] = deepestValue;
    steps.push({
      tree: replaced,
      highlightIndex: targetIndex,
      secondaryIndex: lastValidIndex,
      visitedOrder: [],
      notFound: false,
      activeLine: 5,
      statusNote: `Copied deepest value "${deepestValue}" into index ${targetIndex} (replacing "${value}").`,
    });

    replaced[lastValidIndex] = null;
    const cleaned = trimTrailingNulls(replaced);
    steps.push({
      tree: cleaned,
      highlightIndex: targetIndex,
      secondaryIndex: null,
      visitedOrder: [],
      notFound: false,
      activeLine: 6,
      statusNote: `Removed old deepest slot (index ${lastValidIndex}). Deletion complete.`,
    });

    return { steps, finalTree: cleaned };
  }

  if (op === "search") {
    if (!value) {
      return {
        finalTree: baseTree,
        steps: [
          {
            tree: baseTree,
            highlightIndex: null,
            secondaryIndex: null,
            visitedOrder: [],
            notFound: false,
            activeLine: 0,
            statusNote: "Validation error: enter a node value to search.",
            isError: true,
          },
        ],
      };
    }

    if (baseTree.length === 0 || baseTree.every((item) => item === null)) {
      return {
        finalTree: baseTree,
        steps: [
          {
            tree: baseTree,
            highlightIndex: null,
            secondaryIndex: null,
            visitedOrder: [],
            notFound: true,
            activeLine: 0,
            statusNote: `Tree is empty — "${value}" cannot be found.`,
            isError: true,
          },
        ],
      };
    }

    const steps: BinaryTreeStep[] = [];
    const visited: string[] = [];

    for (let i = 0; i < baseTree.length; i += 1) {
      const current = baseTree[i];
      if (current === null) continue;
      visited.push(current);

      if (current === value) {
        steps.push({
          tree: baseTree,
          highlightIndex: i,
          secondaryIndex: null,
          visitedOrder: [...visited],
          notFound: false,
          activeLine: 3,
          statusNote: `Checked index ${i} ("${current}") == "${value}". Match found!`,
        });
        return { steps, finalTree: baseTree };
      }

      steps.push({
        tree: baseTree,
        highlightIndex: i,
        secondaryIndex: null,
        visitedOrder: [...visited],
        notFound: false,
        activeLine: 2,
        statusNote: `Checked index ${i} ("${current}") != "${value}". Continuing level-order search.`,
      });
    }

    steps.push({
      tree: baseTree,
      highlightIndex: null,
      secondaryIndex: null,
      visitedOrder: [...visited],
      notFound: true,
      activeLine: 4,
      statusNote: `Inspected all ${visited.length} nodes. "${value}" is not in the tree.`,
      isError: true,
    });

    return { steps, finalTree: baseTree };
  }

  // Traversals
  if (baseTree.length === 0 || baseTree[0] === null) {
    return {
      finalTree: baseTree,
      steps: [
        {
          tree: baseTree,
          highlightIndex: null,
          secondaryIndex: null,
          visitedOrder: [],
          callStack: op === "levelorder" ? undefined : [],
          queue: op === "levelorder" ? [] : undefined,
          notFound: false,
          activeLine: 1,
          statusNote: "Tree is empty — nothing to traverse.",
          isError: true,
        },
      ],
    };
  }

  if (op === "levelorder") {
    const steps: BinaryTreeStep[] = [];
    const visited: string[] = [];
    const q: number[] = [0];

    steps.push({
      tree: baseTree,
      highlightIndex: 0,
      secondaryIndex: null,
      visitedOrder: [],
      queue: q.map((idx) => labelAt(baseTree, idx)),
      notFound: false,
      activeLine: 0,
      statusNote: `Initialized queue with root "${baseTree[0]}".`,
    });

    while (q.length > 0) {
      const idx = q.shift()!;
      const val = baseTree[idx];
      if (val === null || val === undefined) continue;

      steps.push({
        tree: baseTree,
        highlightIndex: idx,
        secondaryIndex: null,
        visitedOrder: [...visited],
        queue: q.map((i) => labelAt(baseTree, i)),
        notFound: false,
        activeLine: 2,
        statusNote: `Dequeued front node "${val}" (index ${idx}) from queue.`,
      });

      visited.push(val);
      steps.push({
        tree: baseTree,
        highlightIndex: idx,
        secondaryIndex: null,
        visitedOrder: [...visited],
        queue: q.map((i) => labelAt(baseTree, i)),
        notFound: false,
        activeLine: 3,
        statusNote: `Visited "${val}". Output so far: ${visited.join(" -> ")}.`,
      });

      const leftIdx = 2 * idx + 1;
      if (leftIdx < baseTree.length && baseTree[leftIdx] !== null) {
        q.push(leftIdx);
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: leftIdx,
          visitedOrder: [...visited],
          queue: q.map((i) => labelAt(baseTree, i)),
          notFound: false,
          activeLine: 4,
          statusNote: `Enqueued left child "${baseTree[leftIdx]}" of "${val}".`,
        });
      }

      const rightIdx = 2 * idx + 2;
      if (rightIdx < baseTree.length && baseTree[rightIdx] !== null) {
        q.push(rightIdx);
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: rightIdx,
          visitedOrder: [...visited],
          queue: q.map((i) => labelAt(baseTree, i)),
          notFound: false,
          activeLine: 5,
          statusNote: `Enqueued right child "${baseTree[rightIdx]}" of "${val}".`,
        });
      }
    }

    return { steps, finalTree: baseTree };
  }

  // Recursive traversals: inorder, preorder, postorder
  const steps: BinaryTreeStep[] = [];
  const visited: string[] = [];
  const stack: string[] = [];

  const fnName = op;

  function recurse(idx: number) {
    if (idx >= baseTree.length || baseTree[idx] === null) {
      return;
    }

    const val = baseTree[idx] as string;
    stack.push(`${fnName}(${val})`);

    if (op === "preorder") {
      visited.push(val);
      steps.push({
        tree: baseTree,
        highlightIndex: idx,
        secondaryIndex: null,
        visitedOrder: [...visited],
        callStack: [...stack],
        notFound: false,
        activeLine: 2,
        statusNote: `Preorder: visited root "${val}" first. Output: ${visited.join(" -> ")}.`,
      });

      const leftIdx = 2 * idx + 1;
      if (leftIdx < baseTree.length && baseTree[leftIdx] !== null) {
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: leftIdx,
          visitedOrder: [...visited],
          callStack: [...stack],
          notFound: false,
          activeLine: 3,
          statusNote: `Descending left from "${val}" to "${baseTree[leftIdx]}".`,
        });
        recurse(leftIdx);
      }

      const rightIdx = 2 * idx + 2;
      if (rightIdx < baseTree.length && baseTree[rightIdx] !== null) {
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: rightIdx,
          visitedOrder: [...visited],
          callStack: [...stack],
          notFound: false,
          activeLine: 4,
          statusNote: `Descending right from "${val}" to "${baseTree[rightIdx]}".`,
        });
        recurse(rightIdx);
      }
    } else if (op === "inorder") {
      const leftIdx = 2 * idx + 1;
      if (leftIdx < baseTree.length && baseTree[leftIdx] !== null) {
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: leftIdx,
          visitedOrder: [...visited],
          callStack: [...stack],
          notFound: false,
          activeLine: 2,
          statusNote: `At "${val}": exploring left child "${baseTree[leftIdx]}" before visiting "${val}".`,
        });
        recurse(leftIdx);
      }

      visited.push(val);
      steps.push({
        tree: baseTree,
        highlightIndex: idx,
        secondaryIndex: null,
        visitedOrder: [...visited],
        callStack: [...stack],
        notFound: false,
        activeLine: 3,
        statusNote: `Inorder: left subtree of "${val}" done — visited "${val}". Output: ${visited.join(" -> ")}.`,
      });

      const rightIdx = 2 * idx + 2;
      if (rightIdx < baseTree.length && baseTree[rightIdx] !== null) {
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: rightIdx,
          visitedOrder: [...visited],
          callStack: [...stack],
          notFound: false,
          activeLine: 4,
          statusNote: `At "${val}": now exploring right child "${baseTree[rightIdx]}".`,
        });
        recurse(rightIdx);
      }
    } else {
      // postorder
      const leftIdx = 2 * idx + 1;
      if (leftIdx < baseTree.length && baseTree[leftIdx] !== null) {
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: leftIdx,
          visitedOrder: [...visited],
          callStack: [...stack],
          notFound: false,
          activeLine: 2,
          statusNote: `At "${val}": exploring left child "${baseTree[leftIdx]}" first.`,
        });
        recurse(leftIdx);
      }

      const rightIdx = 2 * idx + 2;
      if (rightIdx < baseTree.length && baseTree[rightIdx] !== null) {
        steps.push({
          tree: baseTree,
          highlightIndex: idx,
          secondaryIndex: rightIdx,
          visitedOrder: [...visited],
          callStack: [...stack],
          notFound: false,
          activeLine: 3,
          statusNote: `At "${val}": left subtree done — exploring right child "${baseTree[rightIdx]}".`,
        });
        recurse(rightIdx);
      }

      visited.push(val);
      steps.push({
        tree: baseTree,
        highlightIndex: idx,
        secondaryIndex: null,
        visitedOrder: [...visited],
        callStack: [...stack],
        notFound: false,
        activeLine: 4,
        statusNote: `Postorder: both subtrees of "${val}" done — visited "${val}". Output: ${visited.join(" -> ")}.`,
      });
    }

    stack.pop();
  }

  recurse(0);
  return { steps, finalTree: baseTree };
}
