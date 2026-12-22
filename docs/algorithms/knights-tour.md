# Knight's Tour

## Problem Statement

The Knight's Tour is a classic combinatorial puzzle. Given an N×N chessboard, a knight must visit every square exactly once. A knight moves in an L-shape: two squares in one direction (horizontal or vertical) and then one square perpendicular to that direction. There are exactly 8 possible move offsets from any position:

- (±2, ±1): two squares horizontally, one vertically
- (±1, ±2): one square horizontally, two vertically

A **closed tour** ends on a square from which the knight can move back to the starting square. An **open tour** does not have this constraint. This visualization finds an open tour.

## Core Intuition

The backtracking strategy builds a tour incrementally, one move at a time:

1. Place the knight on the starting square and mark it as visited (move 1).
2. From the current position, evaluate all 8 possible knight moves.
3. For each valid move (within bounds, square unvisited), move the knight there and mark the square with the next move number.
4. Recurse from the new position.
5. If no valid move remains from the current position, backtrack: unmark the last square and try a different move from the previous position.
6. When all N² squares have been visited, the tour is complete.

## Algorithm Steps

```
Input: n (board size), startRow, startCol
Mark start square as visited (move 1)
while squares remain unvisited:
    for each of 8 knight moves:
        if move is valid and square unvisited:
            move knight to that square
            mark square with next move number
            recurse
    if no valid move remains:
        unmark current square (backtrack)
    if all n² squares visited:
        tour complete
return tour or failure
```

## Pseudocode

```
Input: n (board size), startRow, startCol
Mark start square as visited (move 1)
while squares remain unvisited:
    for each of 8 knight moves:
        if move is valid and square unvisited:
            move knight to that square
            mark square with next move number
            recurse
    if no valid move remains:
        unmark current square (backtrack)
    if all n² squares visited:
        tour complete
return tour or failure
```

## Warnsdorff's Heuristic

The default backtracking algorithm explores knight moves in a fixed order. For larger boards, this can be extremely slow because the search space grows exponentially. **Warnsdorff's heuristic** orders candidate moves by the number of onward moves available from each candidate square — the square with the fewest onward moves is tried first. This dramatically reduces backtracking and often finds a tour quickly without exploring most of the search tree.

The algorithm remains genuinely backtracking: it still recursively tries moves and undoes them on failure. Warnsdorff only changes the **order** in which candidates are evaluated.

## Small Dry Run: N = 3, Start = (0, 0)

A 3×3 board has no complete knight's tour from any starting position (the center square (1,1) is unreachable by knight moves). The algorithm will:

1. Mark (0,0) as move 1.
2. Try valid moves from (0,0): (2,1) and (1,2).
3. Move to (2,1) as move 2.
4. From (2,1), valid unvisited moves: (0,2), (1,3 invalid), (0,0 visited). Only (0,2).
5. Move to (0,2) as move 3.
6. From (0,2), valid unvisited moves: (1,0), (2,1 visited). Only (1,0).
7. Move to (1,0) as move 4.
8. From (1,0), valid unvisited moves: (2,2), (0,2 visited), (3,* invalid). Only (2,2).
9. Move to (2,2) as move 5.
10. From (2,2), valid unvisited moves: (0,1), (1,0 visited). Only (0,1).
11. Move to (0,1) as move 6.
12. From (0,1), no valid unvisited moves remain (all knight targets are visited or off-board).
13. Backtrack to (2,2), try other options — none remain.
14. Continue backtracking until all paths exhausted.
15. Tour failed: visited 6 of 9 squares.

## N = 5, Start = (0, 0)

A 5×5 board has many complete knight's tours. With Warnsdorff's heuristic, the algorithm typically finds one quickly:

1. Mark (0,0) as move 1.
2. Evaluate candidates from (0,0): (2,1) and (1,2).
3. Warnsdorff scores: count onward moves from each candidate.
4. Move to the candidate with fewest onward moves.
5. Continue until all 25 squares are visited.

## Time and Space Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(8^(N²)) | Worst case: exponential backtracking |
| Time (with Warnsdorff) | Much faster in practice | Heuristic prunes most of the search tree |
| Space (algorithm) | O(N²) | Board + recursion stack |
| Space (snapshots) | O(N² × number of steps) | Precomputed deep-copied snapshots |

## Edge Cases

| Case | Behavior |
|------|----------|
| N = 1 | One square, trivially solved (move 1 at start) |
| N = 2 | No valid knight moves; tour fails immediately |
| N = 3 | No complete tour exists from any starting position |
| N = 4 | No closed tour; open tours exist from some positions |
| N = 5 | Open tours exist; Warnsdorff finds one quickly |
| N = 6 | Open tours exist; may require more backtracking |
| Large N | Exponential growth; board size capped at 6 for visualization performance |

## Why Some Configurations Have No Solution

Not every board size and starting position admits a complete knight's tour:

- **N = 2**: No knight move stays on the board, so no move is possible.
- **N = 3**: The center square (1,1) cannot be reached by any knight move, and the corner squares have limited exits, making a complete tour impossible.
- **Parity**: A knight always alternates between light and dark squares. On an N×N board with odd N², the tour must start and end on the same color. On even N², it must start and end on opposite colors. Some starting positions violate this constraint.
- **Connectivity**: Some squares (especially near corners and center on small boards) have very few knight moves, creating bottlenecks.

## Implementation Decisions

1. **Genuine backtracking**: The algorithm recursively places the knight and backtracks when no continuation exists. It is not a precomputed list of moves.
2. **Deterministic move ordering**: Knight moves are evaluated in a fixed order: (-2,-1), (-2,1), (-1,-2), (-1,2), (1,-2), (1,2), (2,-1), (2,1). With Warnsdorff, candidates are re-sorted by onward move count.
3. **Warnsdorff's heuristic**: Optional toggle (default on). Orders candidates by fewest onward moves first, drastically reducing backtracking.
4. **Precomputed snapshots**: Every move, candidate evaluation, and backtrack is captured as an independent snapshot for correct forward/backward playback.
5. **Board size limit**: Capped at N=6 because pure backtracking is exponential. N=6 with Warnsdorff completes quickly; larger boards risk browser freezing.
6. **Original input**: Never mutated during algorithm execution.

## Visualization Implementation

- **Route:** `/backtracking/knights-tour`
- **Source:** `app/backtracking/knights-tour/page.tsx`
- **Visualization:** N×N chessboard with alternating light/dark squares, custom SVG knight illustration (Staunton-style horse head), visited squares show move numbers, current position highlighted, candidates highlighted, backtracking shown.
- **Snapshot phases:** `selecting`, `moving`, `backtracking`, `complete`, `failed`
- **Statistics:** comparisons, moves, backtracks, squares visited, current move, candidates
- **Controls:** Start/Pause/Resume/Reset/Step Forward/Step Backward/speed/board size/start position/Warnsdorff toggle
- **Input:** Editable board size N (1 to 6), starting row/column
- **Original input:** Never mutated during algorithm execution

## Source File Reference

- `app/backtracking/knights-tour/page.tsx` — Complete visualizer implementation
