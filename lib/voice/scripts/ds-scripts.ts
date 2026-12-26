import type { AlgorithmNarrationScript } from "../voice-types";

export const DS_NARRATION_SCRIPTS: Record<string, AlgorithmNarrationScript> = {
  "arrays": {
    "slug": "arrays",
    "title": "Arrays",
    "category": "Arrays",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "An array is a fixed-order collection of items stored side by side in memory. We need arrays whenever we want to keep a list of related values—like student marks or daily temperatures—and jump directly to any position in a single step.\n\nThink of a row of numbered lockers in a hallway. If you know a friend's locker number is 4, you do not open lockers 0, 1, 2, and 3 first. You walk straight to locker 4.\n\nBecause every slot in an array sits next to the previous one in memory, the computer calculates the exact address of any index using a simple multiplication. That is why reading an element by index is instant, while inserting or deleting in the middle requires shifting neighbours.\n\nContiguous memory means elements sit in adjacent memory addresses with zero gaps. Zero-based indexing means the first item is always at index 0, so the last item of an array of size n is at index n minus 1.\n\nAccessing any index takes O(1) constant time. Inserting or deleting in the middle or at the front takes O(n) linear time because elements must shift. Space complexity is O(n) for storing n elements.\n\nBeginners often try to access index n in an array of size n, causing an out-of-bounds error. Another common mistake is shifting elements from left to right during insertion, which overwrites values before they are moved.\n\nArrays give instant index lookups because items sit side by side in memory, while insertions and deletions in the middle cost linear shifting."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Arrays in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose our array holds 10, 20, 30, and 40 at indices 0 through 3. To read index 2, we jump straight to 30. To insert 25 at index 2, we first shift 40 right to index 4, shift 30 right to index 3, and then place 25 into index 2.\n\nContiguous memory means elements sit in adjacent memory addresses with zero gaps. Zero-based indexing means the first item is always at index 0, so the last item of an array of size n is at index n minus 1.\n\nEach step updates the structure cleanly and records the exact state transition. Arrays give instant index lookups because items sit side by side in memory, while insertions and deletions in the middle cost linear shifting."
      }
    }
  },
  "linked-list-singly": {
    "slug": "linked-list-singly",
    "title": "Singly Linked List",
    "category": "Linked Lists",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A singly linked list is a chain of nodes where each node stores a value and a pointer to the next node. We use it when our list grows and shrinks often and we want to insert or remove at the front without shifting everything in memory.\n\nImagine a treasure hunt where each clue only tells you the location of the next clue. To reach the fourth clue, you start at the first clue and follow each arrow one by one.\n\nUnlike arrays, nodes do not need to sit next to each other in memory. A head pointer marks the start of the chain, and the last node points to null to signal the end.\n\nAlways connect the new node's next pointer before changing the previous node's pointer. If you overwrite the old next pointer first, you lose access to the rest of the list.\n\nInserting or deleting at the head takes O(1) time. Searching for a value or inserting at the tail without a tail pointer takes O(n) time. Space complexity is O(n), with one extra pointer per node.\n\nForgetting to check whether head is null causes null-pointer crashes on an empty list. Another frequent bug is breaking the chain by updating pointers in the wrong order.\n\nA singly linked list links nodes forward one by one, making head updates instant while middle access requires walking from the start."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Singly Linked List in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose the list is 10 -> 20 -> 30. To insert 5 at the head, we create node 5, point its next reference to 10, and move head to 5. To insert 25 after 20, we walk from head to 20, point 25's next to 30, and point 20's next to 25.\n\nAlways connect the new node's next pointer before changing the previous node's pointer. If you overwrite the old next pointer first, you lose access to the rest of the list.\n\nEach step updates the structure cleanly and records the exact state transition. A singly linked list links nodes forward one by one, making head updates instant while middle access requires walking from the start."
      }
    }
  },
  "linked-list-doubly": {
    "slug": "linked-list-doubly",
    "title": "Doubly Linked List",
    "category": "Linked Lists",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A doubly linked list connects each node to both its next node and its previous node. We need it when we must move both forward and backward, such as browser history or undo and redo steps.\n\nThink of train coaches coupled together so you can walk from the front coach to the back, or turn around and walk back toward the engine.\n\nEvery node carries data, a next pointer, and a prev pointer. With both links available, once you are standing at a node, you can step backward or delete that node without scanning from the head again.\n\nBidirectional links mean every link has a mirror partner: if A.next points to B, then B.prev must point to A. Head's prev is null, and tail's next is null.\n\nInsertion and deletion at the head or tail with a tail pointer take O(1) time. Searching by value still takes O(n) time. Space complexity is O(n), using two pointers per node instead of one.\n\nUpdating next without updating prev leaves the list half-broken, which only shows up when traversing backward. Deleting the only node also requires setting both head and tail to null.\n\nA doubly linked list trades a little extra pointer memory for two-way navigation and cleaner deletion at known nodes."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Doubly Linked List in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose the list has 10 <-> 20 <-> 30. To delete 20, we reach 20, set 10's next pointer to 30, and set 30's prev pointer back to 10. Both directions stay consistent and 20 is cleanly unlinked.\n\nBidirectional links mean every link has a mirror partner: if A.next points to B, then B.prev must point to A. Head's prev is null, and tail's next is null.\n\nEach step updates the structure cleanly and records the exact state transition. A doubly linked list trades a little extra pointer memory for two-way navigation and cleaner deletion at known nodes."
      }
    }
  },
  "linked-list-circular": {
    "slug": "linked-list-circular",
    "title": "Circular Linked List",
    "category": "Linked Lists",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A circular linked list is a singly linked list whose last node points back to the head instead of null. We use it for round-robin tasks, multiplayer turn rotation, and repeating playlists.\n\nPicture players sitting around a circular table passing a ball. After the last player passes, the ball naturally returns to the first player with no dead end.\n\nBecause there is no null at the end, traversal stops only when the moving pointer returns to the head node. Maintaining that loop invariant keeps the circle unbroken after every insertion or deletion.\n\nIn a single-node circular list, the node's next pointer points to itself. Always use a do-while style check or stop when current.next equals head so you process the first node once and exit cleanly.\n\nRotating to the next item takes O(1) time. Finding the tail without a stored tail pointer takes O(n) time, while keeping a tail pointer makes both head and tail insertions O(1). Space is O(n).\n\nWriting while (current != null) causes an infinite loop because no node ever points to null. Deleting the head without updating the tail's next link also breaks the circle.\n\nA circular linked list connects the tail back to the head, turning linear chains into continuous loops."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Circular Linked List in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose the ring is 10 -> 20 -> 30 -> back to 10. To insert 40 at the end, we walk until a node's next equals head, which is 30. We point 30's next to 40, and point 40's next back to head 10.\n\nIn a single-node circular list, the node's next pointer points to itself. Always use a do-while style check or stop when current.next equals head so you process the first node once and exit cleanly.\n\nEach step updates the structure cleanly and records the exact state transition. A circular linked list connects the tail back to the head, turning linear chains into continuous loops."
      }
    }
  },
  "linked-list-doubly-circular": {
    "slug": "linked-list-doubly-circular",
    "title": "Doubly Circular Linked List",
    "category": "Linked Lists",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A doubly circular linked list combines two-way links with a closed ring: the tail's next points to the head, and the head's prev points to the tail. We use it when we need seamless next and previous wrap-around, like image carousels or task switchers.\n\nThink of a Ferris wheel with numbered cabins. You can rotate forward from the last cabin to the first, or step backward from the first cabin directly to the last.\n\nBecause head.prev already holds the tail, we never have to walk across the whole list just to find the end. Every node has valid non-null prev and next neighbours.\n\nIn a one-node ring, that single node has both next and prev pointing to itself. Every update must preserve all four local pointer connections around an insertion or deletion.\n\nInsertion and deletion at both the front and the back take O(1) time because head.prev gives instant tail access. Searching by value takes O(n) time, and space is O(n).\n\nForgetting to update head.prev when the tail changes breaks backward wrap-around. Deleting the last remaining node must reset head to null instead of leaving a self-loop.\n\nA doubly circular linked list gives O(1) front and back updates with smooth forward and backward wrap-around."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Doubly Circular Linked List in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose our ring has 10 <-> 20 <-> 30 with 30.next = 10 and 10.prev = 30. To insert 40 at the end, we read tail = head.prev (30), set 40.prev = 30, 40.next = 10, 30.next = 40, and 10.prev = 40.\n\nIn a one-node ring, that single node has both next and prev pointing to itself. Every update must preserve all four local pointer connections around an insertion or deletion.\n\nEach step updates the structure cleanly and records the exact state transition. A doubly circular linked list gives O(1) front and back updates with smooth forward and backward wrap-around."
      }
    }
  },
  "stack": {
    "slug": "stack",
    "title": "Stack",
    "category": "Stacks & Queues",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A stack is a linear structure that follows Last In, First Out, or LIFO. We need stacks for undo history, browser back buttons, matching parentheses, and tracking function calls.\n\nImagine a stack of dinner plates in a cafeteria. You always place a clean plate on top, and when someone takes a plate, they take the top one first.\n\nAll additions and removals happen at one open end called the top. Push places a new value on top, Pop removes the top value, and Peek lets us read the top value without removing it.\n\nTrying to Pop or Peek from an empty stack causes stack underflow. Trying to Push onto a full fixed-size stack causes stack overflow.\n\nPush, Pop, and Peek each take O(1) constant time because we only touch the top pointer. Space complexity is O(n) for n stored items.\n\nConfusing Peek with Pop—Peek only inspects the top item without changing the stack. Another mistake is forgetting to check if the stack is empty before popping.\n\nA stack enforces Last In, First Out access so every Push, Pop, and Peek runs in constant O(1) time."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Stack in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nStart with an empty stack. Push 10, so top is 10. Push 20, so top becomes 20. Push 30, so top becomes 30. When we call Pop, 30 leaves first and 20 becomes the new top.\n\nTrying to Pop or Peek from an empty stack causes stack underflow. Trying to Push onto a full fixed-size stack causes stack overflow.\n\nEach step updates the structure cleanly and records the exact state transition. A stack enforces Last In, First Out access so every Push, Pop, and Peek runs in constant O(1) time."
      }
    }
  },
  "queue-linear": {
    "slug": "queue-linear",
    "title": "Linear Queue",
    "category": "Stacks & Queues",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A linear queue is a structure that follows First In, First Out, or FIFO. We need queues to process tasks fairly in arrival order, such as print jobs, customer support tickets, and BFS graph traversal.\n\nThink of a line at a movie ticket counter. The first person who joins the line gets served first, and new arrivals join at the back.\n\nWe track two ends: front and rear. Enqueue adds a new element at the rear, while Dequeue removes the oldest element from the front.\n\nIn a fixed-array linear queue, front moves forward as items leave. That can leave empty slots at the start that cannot be reused until the queue resets—which motivates the circular queue.\n\nEnqueue, Dequeue, and Peek take O(1) time using front and rear indices. Space complexity is O(n) for storing up to n items.\n\nShifting every remaining item left on each Dequeue turns an O(1) operation into O(n). Also check for empty state before dequeuing to avoid underflow.\n\nA linear queue serves items strictly in arrival order, adding at the rear and removing from the front."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Linear Queue in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nStart empty. Enqueue 10, then 20, then 30. Front points to 10 and rear points to 30. When we Dequeue, 10 leaves first, and front moves forward to 20.\n\nIn a fixed-array linear queue, front moves forward as items leave. That can leave empty slots at the start that cannot be reused until the queue resets—which motivates the circular queue.\n\nEach step updates the structure cleanly and records the exact state transition. A linear queue serves items strictly in arrival order, adding at the rear and removing from the front."
      }
    }
  },
  "queue-circular": {
    "slug": "queue-circular",
    "title": "Circular Queue",
    "category": "Stacks & Queues",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A circular queue connects the end of a fixed-size array back to index 0 using modulo wrap-around. We need it so that spaces freed by dequeuing at the front can be reused immediately without shifting elements.\n\nImagine a clock face with numbers 0 to 11. Once the hand passes 11, it wraps smoothly back to 0 instead of running off the edge.\n\nWhenever rear or front advances by one, we compute (index + 1) modulo capacity. By tracking the current count or leaving one guard slot, we can always tell full apart from empty.\n\nModulo arithmetic turns a straight array into a ring buffer. Every enqueue and dequeue stays O(1) with zero wasted space.\n\nEnqueue, Dequeue, and Peek all run in O(1) time. Space complexity is O(n) for the fixed buffer capacity n.\n\nForgetting modulo wrap-around causes index-out-of-bounds errors at the end of the array. Failing to separate full from empty when front equals rear is another classic bug.\n\nA circular queue reuses freed front slots via modulo wrap-around, keeping fixed-buffer queues fast and space-efficient."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Circular Queue in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose capacity is 4 and slots 1, 2, 3 hold 20, 30, 40 while slot 0 is free because 10 was dequeued. Rear is at 3. When we enqueue 50, (3 + 1) mod 4 equals 0, so 50 wraps neatly into index 0.\n\nModulo arithmetic turns a straight array into a ring buffer. Every enqueue and dequeue stays O(1) with zero wasted space.\n\nEach step updates the structure cleanly and records the exact state transition. A circular queue reuses freed front slots via modulo wrap-around, keeping fixed-buffer queues fast and space-efficient."
      }
    }
  },
  "queue-deque": {
    "slug": "queue-deque",
    "title": "Double-Ended Queue (Deque)",
    "category": "Stacks & Queues",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A deque, pronounced deck, is a double-ended queue that lets us insert and remove elements at both the front and the rear. We need it for sliding-window algorithms, work-stealing schedulers, and palindrome checks.\n\nThink of a narrow hallway open at both ends. People can enter or exit from either the front door or the back door.\n\nA deque supports four core operations: Push Front, Push Back, Pop Front, and Pop Back. Using circular wrap-around or doubly linked nodes lets all four operations finish in one step.\n\nA deque can act like a stack if you only use one end, or like a queue if you add at one end and remove from the other. Moving front backward in a circular array uses (front - 1 + capacity) mod capacity.\n\nAll four insertion and removal operations take O(1) time. Space complexity is O(n) for n elements.\n\nComputing front - 1 without adding capacity before modulo produces a negative array index in many languages. Also make sure to check for empty state before popping from either end.\n\nA deque gives O(1) additions and removals at both ends, combining stack and queue flexibility in one structure."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Double-Ended Queue (Deque) in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nStart with [20, 30]. Push Front 10 gives [10, 20, 30]. Push Back 40 gives [10, 20, 30, 40]. Pop Front removes 10, leaving [20, 30, 40], and Pop Back removes 40, leaving [20, 30].\n\nA deque can act like a stack if you only use one end, or like a queue if you add at one end and remove from the other. Moving front backward in a circular array uses (front - 1 + capacity) mod capacity.\n\nEach step updates the structure cleanly and records the exact state transition. A deque gives O(1) additions and removals at both ends, combining stack and queue flexibility in one structure."
      }
    }
  },
  "queue-priority": {
    "slug": "queue-priority",
    "title": "Priority Queue",
    "category": "Stacks & Queues",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A priority queue serves elements based on priority rather than arrival order. We need it for hospital triage, CPU task scheduling, Dijkstra's shortest path, and Huffman coding.\n\nImagine an emergency room. A patient with a critical injury is treated before someone with a minor sprain, even if the minor case arrived earlier.\n\nEach item carries a priority value. Behind the scenes, priority queues usually use a binary heap so the highest-priority item always sits at the root and can be pulled out quickly.\n\nA min-priority queue serves the smallest priority key first, while a max-priority queue serves the largest key first. Only the top-priority item needs to be at the root; the rest stay partially ordered.\n\nWith a binary heap, inserting and removing the highest-priority item both take O(log n) time. Peeking at the top takes O(1) time, and space complexity is O(n).\n\nAssuming a priority queue keeps every single item fully sorted in array order is incorrect—only the heap parent-child rule is guaranteed. Mixing up min-heap and max-heap comparisons also reverses the order.\n\nA priority queue always delivers the highest-priority item next in O(log n) time, regardless of arrival order."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Priority Queue in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose lower numbers mean higher priority, and we enqueue tasks with priorities 30, 10, and 20. Even though 30 arrived first, 10 moves to the top. When we dequeue, 10 is served first, followed by 20, then 30.\n\nA min-priority queue serves the smallest priority key first, while a max-priority queue serves the largest key first. Only the top-priority item needs to be at the root; the rest stay partially ordered.\n\nEach step updates the structure cleanly and records the exact state transition. A priority queue always delivers the highest-priority item next in O(log n) time, regardless of arrival order."
      }
    }
  },
  "trees-binary": {
    "slug": "trees-binary",
    "title": "Binary Tree",
    "category": "Trees",
    "clips": {
      "explanation": {
        "id": "explanation",
        "label": "Understand the Algorithm",
        "text": "A binary tree is a hierarchical structure where each node has at most two children: left and right. We need binary trees to represent expressions, file hierarchies, and fast search structures.\n\nThink of a family tree or a company chart where each manager can directly oversee at most two team leads, one on the left and one on the right.\n\nThe topmost node is called the root, and nodes with no children are called leaves. We can visit every node in four classic orders: Inorder, Preorder, Postorder, or Level-order.\n\nLevel-order insertion fills the tree top to bottom, left to right, using a queue to find the first open child slot. Depth-first traversals use recursion or a stack, while level-order uses a queue.\n\nSearching, inserting by level-order, or traversing all nodes visits up to n nodes in O(n) time. Space complexity is O(n) for storing nodes, plus O(h) call-stack space where h is tree height.\n\nMixing up the three depth-first traversal orders is very common—just remember where Root is placed: Pre means first, In means middle, Post means last. Also remember to return immediately on a null node.\n\nA binary tree organizes data hierarchically with up to two children per node and supports four distinct traversal orders."
      },
      "walkthrough": {
        "id": "walkthrough",
        "label": "Visualization Walkthrough",
        "text": "Let us walk through Binary Tree in the visualizer. As you select an operation and step forward, watch both the visual nodes and the highlighted pseudocode line.\n\nSuppose root 10 has left child 20 and right child 30. Preorder visits Root, Left, Right to give 10, 20, 30. Inorder visits Left, Root, Right to give 20, 10, 30. Level-order visits row by row using a queue.\n\nLevel-order insertion fills the tree top to bottom, left to right, using a queue to find the first open child slot. Depth-first traversals use recursion or a stack, while level-order uses a queue.\n\nEach step updates the structure cleanly and records the exact state transition. A binary tree organizes data hierarchically with up to two children per node and supports four distinct traversal orders."
      }
    }
  }
};
