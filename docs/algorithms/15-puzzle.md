# 15-Puzzle

## Problem Statement

The 15-Puzzle is a classic sliding-block puzzle consisting of a 4×4 board with 15 numbered tiles (1–15) and one empty cell. The objective is to slide tiles—one at a time, only into the empty adjacent cell (horizontally or vertically)—until the board reaches the goal state:

```
1  2  3  4
5  6  7  8
9 10 11 12
13 14 15  0
```

Here `0` represents the empty cell. A legal move slides any tile directly adjacent (up, down, left, or right) to the empty cell into that cell. Diagonal moves are not allowed.

## Board Representation

The board is stored as a flat array of 16 integers:
- Values 1–15 represent numbered tiles.
- Value 0 represents the empty cell.
- Index `i` maps to row `Math.floor(i / 4)`, column `i % 4`.

## Legal Movement Rules

From any board state, the empty cell can accept a tile from:
- The cell above (tile slides down).
- The cell below (tile slides up).
- The cell to the left (tile slides right).
- The cell to the right (tile slides left).

Only one tile moves per step, and only into the empty cell.

## Solvability and Parity

Not every random arrangement of the 15-Puzzle is solvable. For an even-width board (4×4), the standard solvability test uses:

1. **Inversion count**: Count pairs of tiles (i, j) where i appears before j in row-major order but i > j, ignoring the blank.
2. **Blank row from bottom**: Count rows from the bottom, starting at 1.

The puzzle is solvable if and only if:

`(inversions + blankRowFromBottom)` is **odd**.

Unsolvable configurations are rejected before search begins to avoid wasting time on an impossible search.

## Why Naive Brute-Force Search Is Impractical

The 15-Puzzle has 16! / 2 ≈ 10 trillion reachable states. A naive exhaustive DFS would explore an astronomical number of states and could run indefinitely without finding a solution. IDA* is essential because it uses a heuristic to prune branches that cannot lead to an optimal solution.

## IDA* Explanation

**IDA*** (Iterative Deepening A*) combines three ideas:

1. **Depth-first search**: Explores one branch at a time, using memory linear in solution depth.
2. **Iterative deepening**: Starts with a small cost threshold and increases it after each failed iteration.
3. **Heuristic-based pruning**: Uses Manhattan Distance to estimate remaining cost, pruning branches where `f(n) = g(n) + h(n)` exceeds the current threshold.

## Manhattan Distance

For each numbered tile, compute:

`abs(currentRow - goalRow) + abs(currentCol - goalCol)`

Sum these distances across all 15 tiles (ignoring the blank). This is `h(n)`, the heuristic estimate of remaining moves. Manhattan Distance is **admissible**—it never overestimates the true cost—so IDA* with this heuristic is guaranteed to find an optimal solution.

## g, h, f and Threshold

| Symbol | Meaning |
|--------|---------|
| `g(n)` | Number of moves made from the initial state to reach node `n`. |
| `h(n)` | Manhattan Distance heuristic estimate of remaining moves. |
| `f(n)` | `g(n) + h(n)` — estimated total solution cost through `n`. |
| `threshold` | Maximum `f` value allowed in the current IDA* iteration. |

IDA* begins with `threshold = h(initialState)`. During DFS:
- If `f > threshold`, the branch is pruned and the exceeded `f` value is returned.
- If the goal is reached (`h = 0`), the solution is returned.
- Otherwise, the minimum exceeded `f` value becomes the new threshold for the next iteration.

## Search and Backtracking Process

IDA* performs a depth-first search within each threshold:
1. Enter a node, compute `f = g + h`.
2. If `f > threshold`, prune and return the exceeded value.
3. If `h = 0`, record the solution.
4. Otherwise, generate all legal moves (not reversing the previous move, not revisiting a tile already in the current path).
5. For each move: apply it, recurse, then undo it (backtrack).
6. Return the minimum exceeded `f` value from all explored children.
7. After the iteration completes, set `threshold` to that minimum and repeat.

## Pseudocode

```
Input: initialBoard
threshold = manhattanDistance(initialBoard)
while true:
    result = dfs(initialBoard, g=0, threshold)
    if result == FOUND: return solution
    if result == INFINITY: return failure
    threshold = result
function dfs(board, g, threshold):
    f = g + manhattanDistance(board)
    if f > threshold: return f
    if isGoal(board): return FOUND
    minExceeded = INFINITY
    for each legal move (not reversing previous):
        apply move
        result = dfs(board, g+1, threshold)
        if result == FOUND: return FOUND
        minExceeded = min(minExceeded, result)
        undo move (backtrack)
    return minExceeded
```

## Small Dry Run

Consider a nearly-solved board:

```
1  2  3  4
5  6  7  8
9 10 11 12
13 15 14  0
```

Only tiles 14 and 15 are swapped. `h = 2` (each is one step from its goal).

1. `threshold = 2`. DFS from initial state.
2. `g = 0`, `f = 2`. Not at threshold limit.
3. Legal moves from blank at (3, 3): tile 12 (up), tile 15 (left).
4. Try moving 15 left: blank moves to (3, 2), `g = 1`, `h = 1` (only 14 misplaced), `f = 2`.
5. From there, move 14 left: blank at (3, 1), `g = 2`, `h = 0`. Goal!
6. Solution: 15 left, 14 left. Total cost: 2.

## Complexity and Memory

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(b^d) | Exponential in solution depth `d`, branching factor `b` |
| Space | O(d) | Linear in solution depth (DFS stack only) |

IDA* uses far less memory than A* because it does not store a closed list of visited states. However, it may re-explore nodes across iterations.

## Search-Budget Limitations

IDA* can still take a very long time on difficult 15-Puzzle states (some require 50+ moves). To prevent UI freezing:

- **Search budget**: Capped at 200,000 expanded nodes.
- **Budget exhaustion**: Reported as a distinct state ("budget-exhausted"), not as proof that no solution exists.
- **Cancellation**: Reset clears all timers and search state.

Simpler puzzles (fewer moves from goal) solve quickly; difficult ones may exceed the budget.

## Edge Cases

| Case | Behavior |
|------|----------|
| Goal state | Recognized immediately (h = 0, solved in 0 moves). |
| One move away | Solved in exactly one move. |
| Unsolvable parity | Rejected before search with clear message. |
| Random generation | Always solvable (generated by applying legal moves from goal). |
| Reset during search | Timers cancelled, search state cleared. |

## Visualization-to-Algorithm Mapping

| Visual Element | Algorithm State |
|---------------|-----------------|
| Tile with number | A numbered puzzle tile (1–15) |
| Empty dark cell | The blank cell (0) |
| Yellow-highlighted tile | Candidate tile being considered |
| Green-highlighted cell | Current blank cell position |
| Phase "exploring" | DFS entering a node, evaluating moves |
| Phase "pruning" | `f > threshold`, branch abandoned |
| Phase "backtracking" | Move undone, returning to parent |
| Phase "threshold-increase" | New IDA* iteration with higher threshold |
| Phase "solved" | Goal state reached |
| Statistics panel | expandedNodes, generatedSuccessors, backtracks, prunedStates, iterations, threshold, g/h/f |

## Source File Reference

- `app/backtracking/15-puzzle/page.tsx` — Complete visualizer implementation
