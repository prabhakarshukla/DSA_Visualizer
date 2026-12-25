"use client";

import Link from "next/link";
import { RefreshCcw, Shuffle, Trash2 } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { BACKTRACKING_STRINGS_BEGINNER_GUIDES } from "@/lib/learning/backtracking-strings";
import { useCallback, useEffect, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { cn } from "@/lib/utils";
import { pseudoRandom } from "@/lib/utils";

const BOARD_SIZE = 4;
const TILE_COUNT = BOARD_SIZE * BOARD_SIZE - 1; // 15 tiles
const BATCH_SIZE = 100; // node expansions per batch before yielding to browser
const MAX_SEARCH_BUDGET = 200000; // safeguard against long-running searches

const GOAL_STATE: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];

// Default solvable puzzle: one move away from goal
const DEFAULT_PUZZLE: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15];

type AlgorithmState = "idle" | "running" | "paused" | "completed" | "failed" | "budget-exhausted";

type PuzzleStep = {
  board: number[];
  blankPos: number | null;
  blankRow: number | null;
  blankCol: number | null;
  selectedTile: number | null;
  moveDir: "up" | "down" | "left" | "right" | null;
  g: number;
  h: number;
  f: number;
  threshold: number;
  depth: number;
  expandedNodes: number;
  generatedSuccessors: number;
  backtracks: number;
  prunedStates: number;
  iterations: number;
  phase: "exploring" | "pruning" | "backtracking" | "threshold-increase" | "solved" | "budget-exhausted" | "failed";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | "failed" | "budget-exhausted" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: initialBoard",
  "threshold = manhattanDistance(initialBoard)",
  "while true:",
  "    result = dfs(initialBoard, g=0, threshold)",
  "    if result == FOUND: return solution",
  "    if result == INFINITY: return failure",
  "    threshold = result",
  "function dfs(board, g, threshold):",
  "    f = g + manhattanDistance(board)",
  "    if f > threshold: return f",
  "    if isGoal(board): return FOUND",
  "    minExceeded = INFINITY",
  "    for each legal move (not reversing previous):",
  "        apply move",
  "        result = dfs(board, g+1, threshold)",
  "        if result == FOUND: return FOUND",
  "        minExceeded = min(minExceeded, result)",
  "        undo move (backtrack)",
  "    return minExceeded",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "Input: initialBoard",
  1: "threshold = manhattanDistance(initialBoard)",
  2: "while true:",
  3: "    result = dfs(initialBoard, g=0, threshold)",
  4: "    if result == FOUND: return solution",
  5: "    if result == INFINITY: return failure",
  6: "    threshold = result",
  7: "function dfs(board, g, threshold):",
  8: "    f = g + manhattanDistance(board)",
  9: "    if f > threshold: return f",
  10: "    if isGoal(board): return FOUND",
  11: "    minExceeded = INFINITY",
  12: "    for each legal move (not reversing previous):",
  13: "        apply move",
  14: "        result = dfs(board, g+1, threshold)",
  15: "        if result == FOUND: return FOUND",
  16: "        minExceeded = min(minExceeded, result)",
  17: "        undo move (backtrack)",
  18: "    return minExceeded",
};

function indexToRC(idx: number): { row: number; col: number } {
  return { row: Math.floor(idx / BOARD_SIZE), col: idx % BOARD_SIZE };
}

function rcToIndex(row: number, col: number): number {
  return row * BOARD_SIZE + col;
}

function manhattanDistance(board: number[]): number {
  let dist = 0;
  for (let i = 0; i < TILE_COUNT + 1; i += 1) {
    const val = board[i];
    if (val === 0) continue; // ignore blank
    const { row: curR, col: curC } = indexToRC(i);
    const goalIdx = val - 1;
    const { row: goalR, col: goalC } = indexToRC(goalIdx);
    dist += Math.abs(curR - goalR) + Math.abs(curC - goalC);
  }
  return dist;
}

function isSolvable(board: number[]): boolean {
  // For even-width board: inversions + blankRowFromBottom must be odd
  let inversions = 0;
  for (let i = 0; i < TILE_COUNT + 1; i += 1) {
    if (board[i] === 0) continue;
    for (let j = i + 1; j < TILE_COUNT + 1; j += 1) {
      if (board[j] === 0) continue;
      if (board[i] > board[j]) inversions += 1;
    }
  }
  const blankIdx = board.indexOf(0);
  const { row: blankR } = indexToRC(blankIdx);
  const blankRowFromBottom = BOARD_SIZE - blankR; // 1-indexed from bottom
  // For even width: solvable if (inversions + blankRowFromBottom) is odd
  return (inversions + blankRowFromBottom) % 2 === 1;
}

function getLegalMoves(board: number[], blankIdx: number, prevMove: "up" | "down" | "left" | "right" | null): { tile: number; newIdx: number; dir: "up" | "down" | "left" | "right" }[] {
  const { row: r, col: c } = indexToRC(blankIdx);
  const moves: { tile: number; newIdx: number; dir: "up" | "down" | "left" | "right" }[] = [];

  // Tile above blank can move down into blank
  if (r > 0) {
    const tileIdx = rcToIndex(r - 1, c);
    const dir = "down";
    if (prevMove !== "up") {
      moves.push({ tile: board[tileIdx], newIdx: tileIdx, dir });
    }
  }
  // Tile below blank can move up into blank
  if (r < BOARD_SIZE - 1) {
    const tileIdx = rcToIndex(r + 1, c);
    const dir = "up";
    if (prevMove !== "down") {
      moves.push({ tile: board[tileIdx], newIdx: tileIdx, dir });
    }
  }
  // Tile left of blank can move right into blank
  if (c > 0) {
    const tileIdx = rcToIndex(r, c - 1);
    const dir = "right";
    if (prevMove !== "left") {
      moves.push({ tile: board[tileIdx], newIdx: tileIdx, dir });
    }
  }
  // Tile right of blank can move left into blank
  if (c < BOARD_SIZE - 1) {
    const tileIdx = rcToIndex(r, c + 1);
    const dir = "left";
    if (prevMove !== "right") {
      moves.push({ tile: board[tileIdx], newIdx: tileIdx, dir });
    }
  }

  // Deterministic ordering: up, down, left, right (by tile value)
  moves.sort((a, b) => a.tile - b.tile);
  return moves;
}

function generateRandomSolvablePuzzle(seed: number): number[] {
  const board = [...GOAL_STATE];
  let blankIdx = 15;
  let prevBlankIdx = -1;

  // Apply non-backtracking random legal moves from goal state to guarantee solvability
  for (let i = 0; i < 24; i += 1) {
    const { row: r, col: c } = indexToRC(blankIdx);
    const candidateIndices: number[] = [];
    if (r > 0) candidateIndices.push(rcToIndex(r - 1, c));
    if (r < BOARD_SIZE - 1) candidateIndices.push(rcToIndex(r + 1, c));
    if (c > 0) candidateIndices.push(rcToIndex(r, c - 1));
    if (c < BOARD_SIZE - 1) candidateIndices.push(rcToIndex(r, c + 1));

    const filtered = candidateIndices.filter((idx) => idx !== prevBlankIdx);
    const pool = filtered.length > 0 ? filtered : candidateIndices;
    const newBlankIdx = pool[Math.floor(pseudoRandom(seed + i) * pool.length)];

    board[blankIdx] = board[newBlankIdx];
    board[newBlankIdx] = 0;
    prevBlankIdx = blankIdx;
    blankIdx = newBlankIdx;
  }

  return board;
}

type SearchFrame = {
  board: number[];
  g: number;
  prevMove: "up" | "down" | "left" | "right" | null;
  path: number[][];
  moves: { tile: number; newIdx: number; dir: "up" | "down" | "left" | "right" }[];
  moveIndex: number;
};

type SearchControl = {
  id: number;
  cancelled: boolean;
  paused: boolean;
};

type SearchState = {
  threshold: number;
  expandedNodes: number;
  generatedSuccessors: number;
  backtracks: number;
  prunedStates: number;
  iterations: number;
  solved: boolean;
  budgetExceeded: boolean;
  solutionPath: number[][] | null;
  minExceeded: number;
  stack: SearchFrame[];
};

async function generateStepsAsync(
  initialBoard: number[],
  control: SearchControl,
  onStep: (step: PuzzleStep) => void
): Promise<void> {
  let stepIndex = 0;
  const initialH = manhattanDistance(initialBoard);

  const state: SearchState = {
    threshold: initialH,
    expandedNodes: 0,
    generatedSuccessors: 0,
    backtracks: 0,
    prunedStates: 0,
    iterations: 0,
    solved: false,
    budgetExceeded: false,
    solutionPath: null,
    minExceeded: Infinity,
    stack: [],
  };

  const addStep = ({
    board,
    blankPos,
    selectedTile,
    moveDir,
    g,
    h,
    f,
    threshold,
    depth,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    board: number[];
    blankPos: number;
    selectedTile: number | null;
    moveDir: "up" | "down" | "left" | "right" | null;
    g: number;
    h: number;
    f: number;
    threshold: number;
    depth: number;
    phase: PuzzleStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: PuzzleStep["result"];
  }) => {
    const step: PuzzleStep = {
      board: [...board],
      blankPos,
      blankRow: Math.floor(blankPos / BOARD_SIZE),
      blankCol: blankPos % BOARD_SIZE,
      selectedTile,
      moveDir,
      g,
      h,
      f,
      threshold,
      depth,
      expandedNodes: state.expandedNodes,
      generatedSuccessors: state.generatedSuccessors,
      backtracks: state.backtracks,
      prunedStates: state.prunedStates,
      iterations: state.iterations,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    };
    if (control.cancelled) return;
    onStep(step);
    stepIndex += 1;
  };

  // Validate input
  if (!isSolvable(initialBoard)) {
    addStep({
      board: [...initialBoard],
      blankPos: initialBoard.indexOf(0),
      selectedTile: null,
      moveDir: null,
      g: 0,
      h: manhattanDistance(initialBoard),
      f: manhattanDistance(initialBoard),
      threshold: manhattanDistance(initialBoard),
      depth: 0,
      phase: "failed",
      explanation: `Unsolvable puzzle configuration. Cannot reach goal state.`,
      pseudocodeLine: pseudocodeLineByStep[5],
      result: "failed",
    });
    return;
  }

  // Initial state
  addStep({
    board: [...initialBoard],
    blankPos: initialBoard.indexOf(0),
    selectedTile: null,
    moveDir: null,
    g: 0,
    h: initialH,
    f: initialH,
    threshold: initialH,
    depth: 0,
    phase: "exploring",
    explanation: `Starting IDA* search. Initial threshold h=${initialH}.`,
    pseudocodeLine: pseudocodeLineByStep[1],
    result: "running",
  });

  // IDA* main loop - processes threshold iterations
  while (!state.solved && !state.budgetExceeded && !control.cancelled) {
    state.iterations += 1;
    state.minExceeded = Infinity;

    // Explicit stack for iterative DFS
    state.stack = [
      {
        board: [...initialBoard],
        g: 0,
        prevMove: null,
        path: [[...initialBoard]],
        moves: [],
        moveIndex: 0,
      },
    ];

    // Process DFS in batches
    while (state.stack.length > 0 && !state.budgetExceeded && !state.solved && !control.cancelled) {
      let batchCount = 0;

      while (
        state.stack.length > 0 &&
        batchCount < BATCH_SIZE &&
        !state.budgetExceeded &&
        !state.solved &&
        !control.cancelled
      ) {
        const frame = state.stack[state.stack.length - 1];

        // First visit to this node: enter node, check prune/goal
        if (frame.moveIndex === 0 && frame.moves.length === 0) {
          if (state.expandedNodes >= MAX_SEARCH_BUDGET) {
            state.budgetExceeded = true;
            state.stack.pop();
            continue;
          }
          state.expandedNodes += 1;
          const h = manhattanDistance(frame.board);
          const f = frame.g + h;

          // Prune if f > threshold
          if (f > state.threshold) {
            state.prunedStates += 1;
            state.minExceeded = Math.min(state.minExceeded, f);
            addStep({
              board: [...frame.board],
              blankPos: frame.board.indexOf(0),
              selectedTile: null,
              moveDir: null,
              g: frame.g,
              h,
              f,
              threshold: state.threshold,
              depth: frame.g,
              phase: "pruning",
              explanation: `Pruned: f=${f} (g=${frame.g} + h=${h}) > threshold=${state.threshold}.`,
              pseudocodeLine: pseudocodeLineByStep[9],
              result: "running",
            });
            state.stack.pop();
            continue;
          }

          // Goal check
          if (h === 0) {
            state.solutionPath = [...frame.path];
            state.solved = true;
            addStep({
              board: [...frame.board],
              blankPos: frame.board.indexOf(0),
              selectedTile: null,
              moveDir: null,
              g: frame.g,
              h,
              f,
              threshold: state.threshold,
              depth: frame.g,
              phase: "solved",
              explanation: `Goal found! Solution in ${frame.g} moves.`,
              pseudocodeLine: pseudocodeLineByStep[10],
              result: "completed",
            });
            return;
          }

          const blankIdx = frame.board.indexOf(0);
          frame.moves = getLegalMoves(frame.board, blankIdx, frame.prevMove);
          state.generatedSuccessors += frame.moves.length;

          // Show candidate evaluation
          if (frame.moves.length > 0) {
            addStep({
              board: [...frame.board],
              blankPos: blankIdx,
              selectedTile: null,
              moveDir: null,
              g: frame.g,
              h,
              f,
              threshold: state.threshold,
              depth: frame.g,
              phase: "exploring",
              explanation: `Evaluating ${frame.moves.length} legal move(s) at depth ${frame.g}, f=${f}.`,
              pseudocodeLine: pseudocodeLineByStep[12],
              result: "running",
            });
          }
        }

        // Process next move from current frame
        const currentFrame = state.stack[state.stack.length - 1];
        if (currentFrame.moveIndex < currentFrame.moves.length) {
          const move = currentFrame.moves[currentFrame.moveIndex];
          currentFrame.moveIndex += 1;

          // Show candidate being considered
          addStep({
            board: [...currentFrame.board],
            blankPos: currentFrame.board.indexOf(0),
            selectedTile: move.tile,
            moveDir: move.dir,
            g: currentFrame.g,
            h: manhattanDistance(currentFrame.board),
            f: currentFrame.g + manhattanDistance(currentFrame.board),
            threshold: state.threshold,
            depth: currentFrame.g,
            phase: "exploring",
            explanation: `Considering moving tile ${move.tile} ${move.dir}.`,
            pseudocodeLine: pseudocodeLineByStep[13],
            result: "running",
          });

          // Apply move: swap blank with tile
          const blankIdx = currentFrame.board.indexOf(0);
          const newBoard = [...currentFrame.board];
          newBoard[blankIdx] = move.tile;
          newBoard[move.newIdx] = 0;

          // Yield move step
          addStep({
            board: [...newBoard],
            blankPos: move.newIdx,
            selectedTile: move.tile,
            moveDir: move.dir,
            g: currentFrame.g + 1,
            h: manhattanDistance(newBoard),
            f: currentFrame.g + 1 + manhattanDistance(newBoard),
            threshold: state.threshold,
            depth: currentFrame.g + 1,
            phase: "exploring",
            explanation: `Moved tile ${move.tile} ${move.dir}. g=${currentFrame.g + 1}, h=${manhattanDistance(newBoard)}, f=${currentFrame.g + 1 + manhattanDistance(newBoard)}.`,
            pseudocodeLine: pseudocodeLineByStep[14],
            result: "running",
          });

          // Push child frame for recursion
          state.stack.push({
            board: newBoard,
            g: currentFrame.g + 1,
            prevMove: move.dir,
            path: [...currentFrame.path, newBoard],
            moves: [],
            moveIndex: 0,
          });
        } else {
          // All moves processed, backtrack
          state.stack.pop();
          state.backtracks += 1;
          addStep({
            board: [...currentFrame.board],
            blankPos: currentFrame.board.indexOf(0),
            selectedTile:
              currentFrame.moves[currentFrame.moves.length - 1]?.tile ?? null,
            moveDir:
              currentFrame.moves[currentFrame.moves.length - 1]?.dir ?? null,
            g: currentFrame.g,
            h: manhattanDistance(currentFrame.board),
            f: currentFrame.g + manhattanDistance(currentFrame.board),
            threshold: state.threshold,
            depth: currentFrame.g,
            phase: "backtracking",
            explanation: `Backtracked from moving tile ${currentFrame.moves[currentFrame.moves.length - 1]?.tile ?? "??"} ${currentFrame.moves[currentFrame.moves.length - 1]?.dir ?? "?"}.`,
            pseudocodeLine: pseudocodeLineByStep[17],
            result: "running",
          });
        }

        batchCount += 1;
      }

      // Yield control to browser between batches
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Check pause and cancellation (cancellation-aware wait)
      while (
        control.paused &&
        !control.cancelled &&
        !state.budgetExceeded &&
        !state.solved
      ) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // Check cancel
      if (control.cancelled) {
        return;
      }
    }

    if (state.solved) break;
    if (state.budgetExceeded) break;

    if (state.minExceeded === Infinity) {
      // No solution within threshold (shouldn't happen for solvable puzzle)
      addStep({
        board: [...initialBoard],
        blankPos: initialBoard.indexOf(0),
        selectedTile: null,
        moveDir: null,
        g: 0,
        h: initialH,
        f: initialH,
        threshold: state.threshold,
        depth: 0,
        phase: "failed",
        explanation: `Search exhausted without finding solution at threshold ${state.threshold}.`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "failed",
      });
      return;
    }

    // Threshold increase
    state.threshold = state.minExceeded;
    addStep({
      board: [...initialBoard],
      blankPos: initialBoard.indexOf(0),
      selectedTile: null,
      moveDir: null,
      g: 0,
      h: initialH,
      f: initialH,
      threshold: state.threshold,
      depth: 0,
      phase: "threshold-increase",
      explanation: `Threshold increased to ${state.threshold}.`,
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "running",
    });
  }

  if (!state.solved && !state.budgetExceeded && !control.cancelled) {
    // Should not reach here for solvable puzzles
    addStep({
      board: [...initialBoard],
      blankPos: initialBoard.indexOf(0),
      selectedTile: null,
      moveDir: null,
      g: 0,
      h: initialH,
      f: initialH,
      threshold: state.threshold,
      depth: 0,
      phase: "failed",
      explanation: `Search failed.`,
      pseudocodeLine: pseudocodeLineByStep[5],
      result: "failed",
    });
  }

  if (state.budgetExceeded) {
    addStep({
      board: [...initialBoard],
      blankPos: initialBoard.indexOf(0),
      selectedTile: null,
      moveDir: null,
      g: 0,
      h: initialH,
      f: initialH,
      threshold: state.threshold,
      depth: 0,
      phase: "budget-exhausted",
      explanation: `Search budget exhausted (${MAX_SEARCH_BUDGET} nodes). Try a simpler puzzle.`,
      pseudocodeLine: pseudocodeLineByStep[5],
      result: "budget-exhausted",
    });
  }
}

export default function FifteenPuzzlePage() {
  const [board, setBoard] = useState<number[]>([...DEFAULT_PUZZLE]);
  const [useDefault, setUseDefault] = useState<boolean>(true);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<PuzzleStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [expandedNodes, setExpandedNodes] = useState(0);
  const [generatedSuccessors, setGeneratedSuccessors] = useState(0);
  const [backtracks, setBacktracks] = useState(0);
  const [prunedStates, setPrunedStates] = useState(0);
  const [iterations, setIterations] = useState(0);
  const [threshold, setThreshold] = useState<number>(0);
  const [solutionLength, setSolutionLength] = useState<number>(0);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const speedRef = useRef(speed);
  const searchRef = useRef<Promise<void> | null>(null);
  const searchIdRef = useRef(0);
  const currentControlRef = useRef<SearchControl | null>(null);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    return () => {
      if (currentControlRef.current) {
        currentControlRef.current.cancelled = true;
      }
      cancelRef.current = true;
    };
  }, []);

  const currentStep = steps[currentStepIndex] ?? null;
  const isRunning = algorithmState === "running";
  const isPaused = algorithmState === "paused";
  const isLocked = isRunning || isPaused;

  const speedSleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const getSpeedMultiplier = (speedLevel: "slow" | "medium" | "fast") => {
    switch (speedLevel) {
      case "slow":
        return 1.8;
      case "medium":
        return 1;
      case "fast":
        return 0.5;
    }
  };

  const resetVisualizer = useCallback(() => {
    // Cancel the current search by invalidating its control token
    if (currentControlRef.current) {
      currentControlRef.current.cancelled = true;
    }
    cancelRef.current = true;
    pauseRef.current = false;
    if (searchRef.current) {
      searchRef.current = null;
    }
    currentControlRef.current = null;
    setAlgorithmState("idle");
    setSteps([]);
    setCurrentStepIndex(0);
    setExpandedNodes(0);
    setGeneratedSuccessors(0);
    setBacktracks(0);
    setPrunedStates(0);
    setIterations(0);
    setThreshold(0);
    setSolutionLength(0);
    setResultMessage(null);
  }, []);

  const handleLoadDefault = useCallback(() => {
    if (isLocked) return;
    setBoard([...DEFAULT_PUZZLE]);
    setUseDefault(true);
    resetVisualizer();
  }, [isLocked, resetVisualizer]);

  const handleGenerateRandom = useCallback(() => {
    if (isLocked) return;
    const seed = Date.now();
    const randomBoard = generateRandomSolvablePuzzle(seed);
    setBoard(randomBoard);
    setUseDefault(false);
    resetVisualizer();
  }, [isLocked, resetVisualizer]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const validateAndRun = useCallback(() => {
    if (!isSolvable(board)) {
      setResultMessage("Unsolvable puzzle configuration. Cannot reach goal state.");
      setAlgorithmState("failed");
      return false;
    }
    return true;
  }, [board]);

  const handleRun = useCallback(async () => {
    if (!validateAndRun()) return;

    // Cancel any previous search by invalidating its control token
    if (currentControlRef.current) {
      currentControlRef.current.cancelled = true;
    }
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setSteps([]);
    setCurrentStepIndex(0);
    setResultMessage(null);

    // Drop reference to old search promise
    if (searchRef.current) {
      searchRef.current = null;
    }

    // Create a fresh control token for this search
    const searchId = ++searchIdRef.current;
    const control: SearchControl = { id: searchId, cancelled: false, paused: false };
    currentControlRef.current = control;

    const generatedSteps: PuzzleStep[] = [];
    const searchPromise = generateStepsAsync(board, control, (step) => {
      if (searchIdRef.current !== searchId || control.cancelled) return;
      generatedSteps.push(step);
    });

    searchRef.current = searchPromise;
    await searchPromise;

    if (searchIdRef.current !== searchId || control.cancelled) return;

    setSteps(generatedSteps);

    for (let i = 0; i < generatedSteps.length; i += 1) {
      if (searchIdRef.current !== searchId || control.cancelled) return;

      while (control.paused) {
        await speedSleep(100);
        if (searchIdRef.current !== searchId || control.cancelled) return;
      }

      const step = generatedSteps[i];
      setCurrentStepIndex(i);
      setExpandedNodes(step.expandedNodes);
      setGeneratedSuccessors(step.generatedSuccessors);
      setBacktracks(step.backtracks);
      setPrunedStates(step.prunedStates);
      setIterations(step.iterations);
      setThreshold(step.threshold);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setSolutionLength(step.depth);
        setResultMessage(step.explanation);
        return;
      }
      if (step.result === "failed") {
        setAlgorithmState("failed");
        setResultMessage(step.explanation);
        return;
      }
      if (step.result === "budget-exhausted") {
        setAlgorithmState("budget-exhausted");
        setResultMessage(step.explanation);
        return;
      }

      const baseDelayMs =
        step.selectedTile !== null ||
        step.phase === "backtracking" ||
        step.phase === "threshold-increase" ||
        step.phase === "pruning"
          ? 320
          : 160;
      await speedSleep(baseDelayMs * getSpeedMultiplier(speedRef.current));
      if (searchIdRef.current !== searchId || control.cancelled) return;
    }

    setAlgorithmState("idle");
  }, [board, isLocked, speed, validateAndRun]);

  const handlePause = useCallback(() => {
    if (algorithmState === "running") {
      setAlgorithmState("paused");
      pauseRef.current = true;
      if (currentControlRef.current) {
        currentControlRef.current.paused = true;
      }
    }
  }, [algorithmState]);

  const handleResume = useCallback(() => {
    if (algorithmState === "paused") {
      setAlgorithmState("running");
      pauseRef.current = false;
      if (currentControlRef.current) {
        currentControlRef.current.paused = false;
      }
    }
  }, [algorithmState]);

  const handleStepForward = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.min(currentStepIndex + 1, steps.length - 1);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setExpandedNodes(step.expandedNodes);
    setGeneratedSuccessors(step.generatedSuccessors);
    setBacktracks(step.backtracks);
    setPrunedStates(step.prunedStates);
    setIterations(step.iterations);
    setThreshold(step.threshold);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setSolutionLength(step.depth);
      setResultMessage(step.explanation);
    } else if (step.result === "failed") {
      setAlgorithmState("failed");
      setResultMessage(step.explanation);
    } else if (step.result === "budget-exhausted") {
      setAlgorithmState("budget-exhausted");
      setResultMessage(step.explanation);
    } else {
      setAlgorithmState("idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setExpandedNodes(step.expandedNodes);
    setGeneratedSuccessors(step.generatedSuccessors);
    setBacktracks(step.backtracks);
    setPrunedStates(step.prunedStates);
    setIterations(step.iterations);
    setThreshold(step.threshold);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, algorithmState]);

  const handleBoardEdit = (newBoard: number[]) => {
    if (isLocked) return;
    setBoard(newBoard);
    setUseDefault(false);
    resetVisualizer();
    setResultMessage(null);
    setAlgorithmState("idle");
  };

  // Render board
  const currentBoard = currentStep?.board ?? board;
  const currentBlankPos = currentStep?.blankPos ?? currentBoard.indexOf(0);
  const selectedTile = currentStep?.selectedTile ?? null;
  const moveDir = currentStep?.moveDir ?? null;
  const phase = currentStep?.phase ?? "exploring";

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            15-Puzzle Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Slide tiles 1–15 into order using IDA* (Iterative Deepening A*) with Manhattan Distance heuristic.
            Slide tiles into the empty cell to reach the goal state.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
            <button
              onClick={handleLoadDefault}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <RefreshCcw className="mr-1 inline h-4 w-4" /> Default Puzzle
            </button>
            <button
              onClick={handleGenerateRandom}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Shuffle className="mr-1 inline h-4 w-4" /> Random Solvable
            </button>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useDefault}
                onChange={() => setUseDefault(!useDefault)}
                disabled={isLocked}
                className="rounded border-[#D8CCA3] text-[#7D8F3B] bg-[#F1E8C7] focus:ring-[#AAB76A]"
              />
              <span className="text-sm text-[#556B2F]">Use default puzzle</span>
            </label>
            <button
              onClick={handleReset}
              disabled={isLocked || algorithmState === "idle"}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked || algorithmState === "idle"
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Trash2 className="mr-1 inline h-4 w-4" /> Reset
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Puzzle Board</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                4×4 Board
              </div>
            </div>

            <div className="mt-4 flex justify-center">
              <div
                className="grid grid-cols-4 gap-1"
                style={{ width: 320, height: 320 }}
              >
                {currentBoard.map((val, idx) => {
                  const isBlank = val === 0;
                  const isSelected = selectedTile === val;
                  const isCurrent = currentStep?.blankPos === idx;

                  let bg = "#F7F1DD";
                  let border = "#D8CCA3";
                  let textColor = "#4B5320";

                  if (isBlank) {
                    bg = "#4B5320";
                    border = "#4B5320";
                  } else if (isSelected) {
                    bg = "#FED66A";
                    border = "#AAB76A";
                  } else if (isCurrent) {
                    bg = "#AAB76A";
                    border = "#556B2F";
                    textColor = "#ffffff";
                  }

                  return (
                    <div
                      key={idx}
                      className={cn(
                        "flex items-center justify-center rounded-xl border-2 font-bold text-xl",
                        isBlank ? "bg-[#4B5320] border-[#4B5320]" : ""
                      )}
                    >
                      {!isBlank && <span className={`text-[${textColor}]`}>{val}</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-4 text-xs text-[#556B2F]">
              <div className="flex items-center gap-1">
                <div className="w-6 h-6 rounded-xl border-2 border-[#AAB76A] bg-[#FED66A]" />
                <span>Candidate tile</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-6 h-6 rounded-xl border-2 border-[#556B2F] bg-[#AAB76A]" />
                <span>Current blank pos</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-6 h-6 rounded-xl bg-[#4B5320]" />
                <span>Empty cell</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-[#4B5320]">Controls</h3>
            </div>
            <div className="mt-4">
              <AlgorithmControls
                startDisabled={isLocked || algorithmState === "completed"}
                pauseDisabled={!isRunning}
                resumeDisabled={!isPaused}
                resetDisabled={algorithmState === "idle" && steps.length === 0}
                stepBackDisabled={steps.length === 0 || currentStepIndex === 0 || isRunning}
                stepForwardDisabled={
                  steps.length === 0 || currentStepIndex >= steps.length - 1 || isRunning
                }
                speedDisabled={isLocked}
                speed={speed}
                onStart={handleRun}
                onPause={handlePause}
                onResume={handleResume}
                onReset={handleReset}
                onStepBack={handleStepBack}
                onStepForward={handleStepForward}
                onSpeedChange={setSpeed}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Statistics</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Expanded nodes
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{expandedNodes}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Generated successors
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{generatedSuccessors}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Backtracks
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{backtracks}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Pruned states
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{prunedStates}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  IDA* iterations
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{iterations}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Current threshold
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{threshold}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Current depth
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{currentStep?.depth ?? 0}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  g / h / f
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">
                  {currentStep?.g ?? 0} / {currentStep?.h ?? 0} / {currentStep?.f ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Solution moves
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{solutionLength}</p>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#4B5320] p-6 text-[#F7F1DD] shadow-[0_10px_30px_rgba(75,83,32,0.2)]">
            <h3 className="text-lg font-semibold text-[#AAB76A]">Pseudocode</h3>
            <div className="mt-3 space-y-1 overflow-x-auto font-mono text-sm leading-6 text-[#F7F1DD]/95">
              {pseudocode.map((line, index) => {
                const isActive = currentStep?.pseudocodeLine === line;
                return (
                  <p
                    key={`pseudocode-${index}`}
                    className={cn(
                      "px-2 py-1 rounded",
                      isActive ? "bg-[#AAB76A] text-[#4B5320] font-bold" : "bg-transparent text-[#F7F1DD]/90"
                    )}
                  >
                    {line}
                  </p>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Complexity</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Time complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(b^d)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Exponential in solution depth</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(d)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Linear in solution depth</p>
              </div>
            </div>
          </div>
        </section>

        {currentStep && (
          <StepExplanationCard
            operation={
              currentStep.phase === "solved"
                ? "15-Puzzle Solved"
                : currentStep.phase === "pruning"
                  ? "Prune Branch (f > threshold)"
                  : currentStep.phase === "backtracking"
                    ? "Backtrack to Previous State"
                    : currentStep.phase === "threshold-increase"
                      ? "Increase IDA* Threshold"
                      : currentStep.phase === "budget-exhausted"
                        ? "Search Budget Reached"
                        : currentStep.phase === "failed"
                          ? "Unsolvable Puzzle State"
                          : "Explore Tile Slide (IDA*)"
            }
            why={
              currentStep.phase === "pruning"
                ? `This branch has f = g + h = ${currentStep.f} > threshold (${currentStep.threshold}), so IDA* prunes it now and saves the smallest exceeded f-value for the next iteration.`
                : currentStep.phase === "backtracking"
                  ? "All valid slides from this branch were checked without solving within the current threshold, so IDA* undoes the last slide and tries the next sibling."
                  : currentStep.phase === "threshold-increase"
                    ? "No solution existed within the previous f-limit, so IDA* raises the threshold to the minimum f-value that exceeded it."
                    : "IDA* slides tiles bounded by f = g + ManhattanDistance <= threshold so it finds an optimal solution in linear memory."
            }
            details={[
              currentStep.explanation,
              `Depth g = ${currentStep.depth}, heuristic h = ${currentStep.h}, f = ${currentStep.f}, threshold = ${currentStep.threshold}.`,
              `Explored states = ${currentStep.expandedNodes}, pruned = ${currentStep.prunedStates}, backtracks = ${currentStep.backtracks}.`,
            ]}
            stateLabel="Current board state"
            stateValue={currentStep.board.map((v) => (v === 0 ? "_" : String(v))).join(" ")}
            nextStep={
              currentStep.phase === "solved"
                ? "Goal board reached!"
                : currentStep.phase === "pruning" || currentStep.phase === "backtracking"
                  ? "Backtrack up one move and try the next unvisited tile slide."
                  : currentStep.phase === "threshold-increase"
                    ? `Restart depth-first search from the initial board with threshold = ${currentStep.threshold}.`
                    : "Expand the next valid tile slide within the current threshold."
            }
            timeComplexity="Exponential in depth d"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        {currentStep?.result === "completed" && (
          <div className="mt-6 rounded-xl border border-[#4B5320] bg-[#F7F1DD]/30 p-4">
            <h3 className="text-lg font-semibold text-[#4B5320]">Solution Found</h3>
            <p className="mt-2 text-sm text-[#4B5320]">
              Solved in {solutionLength} moves using IDA* with Manhattan Distance heuristic.
            </p>
          </div>
        )}

        <BeginnerGuidePanel guide={BACKTRACKING_STRINGS_BEGINNER_GUIDES["15-puzzle"]} />
      </div>
    </main>
  );
}