"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { cn } from "@/lib/utils";
import type { CellState } from "@/components/array-visualizer/types";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { BACKTRACKING_STRINGS_BEGINNER_GUIDES } from "@/lib/learning/backtracking-strings";

const defaultN = 5;
const MAX_N = 6;

const KNIGHT_MOVES: [number, number][] = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];

type AlgorithmState = "idle" | "running" | "paused" | "completed" | "failed";

type KnightPos = { row: number; col: number };

type KnightsTourStep = {
  board: (number | null)[][];
  knightPos: KnightPos | null;
  visitedCount: number;
  currentMove: number;
  candidates: KnightPos[];
  candidateScores: number[]; // Warnsdorff scores (onward move counts)
  selectedCandidate: KnightPos | null;
  isValidMove: boolean | null;
  solutionFound: boolean;
  comparisons: number;
  placements: number;
  backtracks: number;
  phase: "selecting" | "moving" | "backtracking" | "complete" | "failed";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | "failed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: n (board size), startRow, startCol",
  "Mark start square as visited (move 1)",
  "while squares remain unvisited:",
  "    for each of 8 knight moves:",
  "        if move is valid and square unvisited:",
  "            move knight to that square",
  "            mark square with next move number",
  "            recurse",
  "    if no valid move remains:",
  "        unmark current square (backtrack)",
  "    if all n² squares visited:",
  "        tour complete",
  "return tour or failure",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "Input: n (board size), startRow, startCol",
  1: "Mark start square as visited (move 1)",
  2: "while squares remain unvisited:",
  3: "    for each of 8 knight moves:",
  4: "        if move is valid and square unvisited:",
  5: "            move knight to that square",
  6: "            mark square with next move number",
  7: "            recurse",
  8: "    if no valid move remains:",
  9: "        unmark current square (backtrack)",
  10: "    if all n² squares visited:",
  11: "        tour complete",
  12: "return tour or failure",
};

function countOnwardMoves(
  board: (number | null)[][],
  row: number,
  col: number,
  n: number
): number {
  let count = 0;
  for (const [dr, dc] of KNIGHT_MOVES) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < n && nc >= 0 && nc < n && board[nr][nc] === null) {
      count += 1;
    }
  }
  return count;
}

function generateSteps(
  n: number,
  startRow: number,
  startCol: number,
  useWarnsdorff: boolean
): KnightsTourStep[] {
  const steps: KnightsTourStep[] = [];
  let stepIndex = 0;
  let totalComparisons = 0;
  let totalPlacements = 0;
  let totalBacktracks = 0;
  const board: (number | null)[][] = Array.from({ length: n }, () => Array(n).fill(null));
  let knightPos: KnightPos = { row: startRow, col: startCol };

  const addStep = ({
    board: stepBoard,
    knightPos: stepKnightPos,
    visitedCount,
    currentMove,
    candidates,
    candidateScores,
    selectedCandidate,
    isValidMove,
    solutionFound,
    comparisons,
    placements,
    backtracks,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    board: (number | null)[][];
    knightPos: KnightPos | null;
    visitedCount: number;
    currentMove: number;
    candidates: KnightPos[];
    candidateScores: number[];
    selectedCandidate: KnightPos | null;
    isValidMove: boolean | null;
    solutionFound: boolean;
    comparisons: number;
    placements: number;
    backtracks: number;
    phase: "selecting" | "moving" | "backtracking" | "complete" | "failed";
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | "failed" | null;
  }) => {
    steps.push({
      board: stepBoard.map((row) => [...row]),
      knightPos: stepKnightPos ? { ...stepKnightPos } : null,
      visitedCount,
      currentMove,
      candidates: [...candidates.map((c) => ({ ...c }))],
      candidateScores: [...candidateScores],
      selectedCandidate: selectedCandidate ? { ...selectedCandidate } : null,
      isValidMove,
      solutionFound,
      comparisons,
      placements,
      backtracks,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Handle invalid input
  if (!Number.isFinite(n) || n < 1 || n > MAX_N) {
    addStep({
      board: [],
      knightPos: null,
      visitedCount: 0,
      currentMove: 0,
      candidates: [],
      candidateScores: [],
      selectedCandidate: null,
      isValidMove: null,
      solutionFound: false,
      comparisons: 0,
      placements: 0,
      backtracks: 0,
      phase: "failed",
      explanation: `Invalid board size ${n}. Must be an integer between 1 and ${MAX_N}.`,
      pseudocodeLine: pseudocodeLineByStep[12],
      result: "failed",
    });
    return steps;
  }

  if (
    !Number.isInteger(startRow) ||
    !Number.isInteger(startCol) ||
    startRow < 0 ||
    startRow >= n ||
    startCol < 0 ||
    startCol >= n
  ) {
    addStep({
      board: [],
      knightPos: null,
      visitedCount: 0,
      currentMove: 0,
      candidates: [],
      candidateScores: [],
      selectedCandidate: null,
      isValidMove: null,
      solutionFound: false,
      comparisons: 0,
      placements: 0,
      backtracks: 0,
      phase: "failed",
      explanation: `Invalid starting position (${startRow}, ${startCol}). Must be within 0..${n - 1}.`,
      pseudocodeLine: pseudocodeLineByStep[12],
      result: "failed",
    });
    return steps;
  }

  // Initial state
  addStep({
    board: board.map((row) => [...row]),
    knightPos: { ...knightPos },
    visitedCount: 0,
    currentMove: 0,
    candidates: [],
    candidateScores: [],
    selectedCandidate: null,
    isValidMove: null,
    solutionFound: false,
    comparisons: 0,
    placements: 0,
    backtracks: 0,
    phase: "selecting",
    explanation: `Starting Knight's Tour at (${startRow}, ${startCol}) on ${n}×${n} board.`,
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  // Mark start square visited
  board[startRow][startCol] = 1;
  totalPlacements += 1;
  knightPos = { row: startRow, col: startCol };

  addStep({
    board: board.map((row) => [...row]),
    knightPos: { ...knightPos },
    visitedCount: 1,
    currentMove: 1,
    candidates: [],
    candidateScores: [],
    selectedCandidate: null,
    isValidMove: null,
    solutionFound: false,
    comparisons: totalComparisons,
    placements: totalPlacements,
    backtracks: 0,
    phase: "moving",
    explanation: `Marked (${startRow}, ${startCol}) as visited (move 1).`,
    pseudocodeLine: pseudocodeLineByStep[1],
    result: "running",
  });

  const totalSquares = n * n;
  let solved = false;

  function solve(moveNumber: number, pos: KnightPos): boolean {
    if (moveNumber === totalSquares) {
      solved = true;
      addStep({
        board: board.map((row) => [...row]),
        knightPos: { ...pos },
        visitedCount: totalSquares,
        currentMove: moveNumber,
        candidates: [],
        candidateScores: [],
        selectedCandidate: null,
        isValidMove: null,
        solutionFound: true,
        comparisons: totalComparisons,
        placements: totalPlacements,
        backtracks: totalBacktracks,
        phase: "complete",
        explanation: `Tour complete! All ${totalSquares} squares visited.`,
        pseudocodeLine: pseudocodeLineByStep[10],
        result: "completed",
      });
      return true;
    }

    // Gather valid candidates
    const candidates: KnightPos[] = [];
    const candidateScores: number[] = [];

    for (const [dr, dc] of KNIGHT_MOVES) {
      const nr = pos.row + dr;
      const nc = pos.col + dc;
      totalComparisons += 1;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && board[nr][nc] === null) {
        candidates.push({ row: nr, col: nc });
        candidateScores.push(
          useWarnsdorff ? countOnwardMoves(board, nr, nc, n) : 0
        );
      }
    }

    // Show candidate evaluation step
    if (candidates.length > 0) {
      // Sort by Warnsdorff score if enabled (fewest onward moves first)
      const order = candidates
        .map((_, i) => i)
        .sort((a, b) => candidateScores[a] - candidateScores[b] || a - b);

      addStep({
        board: board.map((row) => [...row]),
        knightPos: { ...pos },
        visitedCount: moveNumber,
        currentMove: moveNumber,
        candidates: [...candidates],
        candidateScores: [...candidateScores],
        selectedCandidate: null,
        isValidMove: null,
        solutionFound: false,
        comparisons: totalComparisons,
        placements: totalPlacements,
        backtracks: totalBacktracks,
        phase: "selecting",
        explanation: `Evaluating ${candidates.length} valid knight move(s) from (${pos.row}, ${pos.col}).`,
        pseudocodeLine: pseudocodeLineByStep[3],
        result: "running",
      });

      for (const idx of order) {
        const cand = candidates[idx];
        addStep({
          board: board.map((row) => [...row]),
          knightPos: { ...pos },
          visitedCount: moveNumber,
          currentMove: moveNumber,
          candidates: [...candidates],
          candidateScores: [...candidateScores],
          selectedCandidate: { ...cand },
          isValidMove: true,
          solutionFound: false,
          comparisons: totalComparisons,
          placements: totalPlacements,
          backtracks: totalBacktracks,
          phase: "moving",
          explanation: `Considering move to (${cand.row}, ${cand.col})${useWarnsdorff ? ` (onward moves: ${candidateScores[idx]})` : ""}.`,
          pseudocodeLine: pseudocodeLineByStep[4],
          result: "running",
        });

        // Move knight
        board[cand.row][cand.col] = moveNumber + 1;
        totalPlacements += 1;
        const nextPos: KnightPos = { row: cand.row, col: cand.col };

        addStep({
          board: board.map((row) => [...row]),
          knightPos: { ...nextPos },
          visitedCount: moveNumber + 1,
          currentMove: moveNumber + 1,
          candidates: [...candidates],
          candidateScores: [...candidateScores],
          selectedCandidate: { ...cand },
          isValidMove: true,
          solutionFound: false,
          comparisons: totalComparisons,
          placements: totalPlacements,
          backtracks: totalBacktracks,
          phase: "moving",
          explanation: `Moved knight to (${cand.row}, ${cand.col}) — move ${moveNumber + 1}.`,
          pseudocodeLine: pseudocodeLineByStep[5],
          result: "running",
        });

        // Recurse
        if (solve(moveNumber + 1, nextPos)) {
          return true;
        }

        // Backtrack
        board[cand.row][cand.col] = null;
        totalBacktracks += 1;

        addStep({
          board: board.map((row) => [...row]),
          knightPos: { ...pos },
          visitedCount: moveNumber,
          currentMove: moveNumber,
          candidates: [...candidates],
          candidateScores: [...candidateScores],
          selectedCandidate: { ...cand },
          isValidMove: true,
          solutionFound: false,
          comparisons: totalComparisons,
          placements: totalPlacements,
          backtracks: totalBacktracks,
          phase: "backtracking",
          explanation: `Backtracked from (${cand.row}, ${cand.col}) — no continuation found.`,
          pseudocodeLine: pseudocodeLineByStep[8],
          result: "running",
        });
      }
    }

    // No valid candidates from this position
    addStep({
      board: board.map((row) => [...row]),
      knightPos: { ...pos },
      visitedCount: moveNumber,
      currentMove: moveNumber,
      candidates: [],
      candidateScores: [],
      selectedCandidate: null,
      isValidMove: false,
      solutionFound: false,
      comparisons: totalComparisons,
      placements: totalPlacements,
      backtracks: totalBacktracks,
      phase: "backtracking",
      explanation: `No valid moves from (${pos.row}, ${pos.col}) — backtracking.`,
      pseudocodeLine: pseudocodeLineByStep[8],
      result: "running",
    });

    return false;
  }

  solve(1, knightPos);

  if (!solved) {
    addStep({
      board: board.map((row) => [...row]),
      knightPos: { ...knightPos },
      visitedCount: board.flat().filter((cell) => cell !== null).length,
      currentMove: Math.max(...board.flat().map((cell) => cell ?? 0), 0),
      candidates: [],
      candidateScores: [],
      selectedCandidate: null,
      isValidMove: null,
      solutionFound: false,
      comparisons: totalComparisons,
      placements: totalPlacements,
      backtracks: totalBacktracks,
      phase: "failed",
      explanation: `Tour failed. Visited ${board.flat().filter((cell) => cell !== null).length} of ${totalSquares} squares. No complete tour exists from this starting position.`,
      pseudocodeLine: pseudocodeLineByStep[12],
      result: "failed",
    });
  }

  return steps;
}

// SVG Knight illustration — Staunton-style horse head profile
function KnightSvg({
  color,
  outline,
  size = 28,
}: {
  color: string;
  outline: string;
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Base / pedestal */}
      <path
        d="M 24,88 L 76,88 L 80,74 L 72,64 L 86,54 L 88,44 L 84,34 L 78,24 L 70,20 L 62,24 L 58,30 L 52,40 L 46,50 L 40,60 L 36,70 L 30,80 L 26,86 Z"
        fill={color}
        stroke={outline}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Neck and head outline */}
      <path
        d="M 52,40 Q 55,34 62,36 Q 66,30 70,28 L 78,24 L 82,30 Q 86,26 90,28 L 88,38 Q 84,44 78,48 L 72,52 L 64,56 L 58,52 Q 54,48 52,44 Z"
        fill={color}
        stroke={outline}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Mane */}
      <path
        d="M 58,52 Q 56,46 60,44 Q 64,40 68,42 Q 70,38 74,40 L 70,44 Q 66,46 62,50 Q 60,54 58,58 Q 56,62 54,66 Q 52,70 50,74"
        fill="none"
        stroke={outline}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Eye */}
      <circle cx="84" cy="30" r="2.5" fill={outline} />
      {/* Nostril */}
      <ellipse cx="88" cy="36" rx="2" ry="1.2" fill={outline} />
      {/* Ear */}
      <path
        d="M 72,24 L 74,16 L 68,20 Z"
        fill={color}
        stroke={outline}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function KnightsTourPage() {
  const [n, setN] = useState<number>(defaultN);
  const [startRow, setStartRow] = useState<number>(0);
  const [startCol, setStartCol] = useState<number>(0);
  const [useWarnsdorff, setUseWarnsdorff] = useState<boolean>(true);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<KnightsTourStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [placements, setPlacements] = useState(0);
  const [backtracks, setBacktracks] = useState(0);
  const [squaresVisited, setSquaresVisited] = useState(0);
  const [currentMove, setCurrentMove] = useState(0);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const runIdRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();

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
    runIdRef.current += 1;
    cancelRef.current = true;
    pauseRef.current = false;
    setAlgorithmState("idle");
    setSteps([]);
    setCurrentStepIndex(0);
    setComparisons(0);
    setPlacements(0);
    setBacktracks(0);
    setSquaresVisited(0);
    setCurrentMove(0);
    setResultMessage(null);
  }, []);

  const handleStartPosChange = (r: number, c: number) => {
    if (isLocked) return;
    setStartRow(r);
    setStartCol(c);
  };

  const validateInputs = useCallback((): boolean => {
    if (!Number.isFinite(n) || n < 1 || n > MAX_N) {
      setResultMessage(`Invalid board size ${n}. Must be an integer between 1 and ${MAX_N}.`);
      return false;
    }
    if (!Number.isInteger(startRow) || !Number.isInteger(startCol) || startRow < 0 || startRow >= n || startCol < 0 || startCol >= n) {
      setResultMessage(`Invalid starting position (${startRow}, ${startCol}). Must be within 0..${n - 1}.`);
      return false;
    }
    return true;
  }, [n, startRow, startCol]);

  const handleRun = useCallback(async () => {
    if (!validateInputs()) return;

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(n, startRow, startCol, useWarnsdorff);
    setSteps(generatedSteps);
    setCurrentStepIndex(0);

    for (let i = 0; i < generatedSteps.length; i += 1) {
      if (cancelRef.current || runIdRef.current !== runId) return;

      while (pauseRef.current) {
        await speedSleep(100);
        if (cancelRef.current || runIdRef.current !== runId) return;
      }

      setCurrentStepIndex(i);
      const step = generatedSteps[i];
      setComparisons(step.comparisons);
      setPlacements(step.placements);
      setBacktracks(step.backtracks);
      setSquaresVisited(step.visitedCount);
      setCurrentMove(step.currentMove);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          `Knight's Tour complete! All ${step.visitedCount} squares visited in ${step.placements} moves.`
        );
        return;
      }

      if (step.result === "failed") {
        setAlgorithmState("failed");
        setResultMessage(
          `Tour failed. Visited ${step.visitedCount} of ${n * n} squares. No complete tour exists from this starting position.`
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
    }

    setAlgorithmState("idle");
  }, [n, startRow, startCol, useWarnsdorff, isLocked, speed, validateInputs]);

  const handlePause = useCallback(() => {
    if (algorithmState === "running") {
      setAlgorithmState("paused");
      pauseRef.current = true;
    }
  }, [algorithmState]);

  const handleResume = useCallback(() => {
    if (algorithmState === "paused") {
      setAlgorithmState("running");
      pauseRef.current = false;
    }
  }, [algorithmState]);

  const handleStepForward = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.min(currentStepIndex + 1, steps.length - 1);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setPlacements(step.placements);
    setBacktracks(step.backtracks);
    setSquaresVisited(step.visitedCount);
    setCurrentMove(step.currentMove);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        `Knight's Tour complete! All ${step.visitedCount} squares visited.`
      );
    } else if (step.result === "failed") {
      setAlgorithmState("failed");
      setResultMessage(
        `Tour failed. Visited ${step.visitedCount} of ${n * n} squares.`
      );
    } else {
      setAlgorithmState("idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState, n]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setPlacements(step.placements);
    setBacktracks(step.backtracks);
    setSquaresVisited(step.visitedCount);
    setCurrentMove(step.currentMove);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleNChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(event.target.value);
    if (!Number.isNaN(val) && Number.isInteger(val) && val >= 1 && val <= MAX_N) {
      setN(val);
      // Clamp start position
      setStartRow(Math.min(startRow, val - 1));
      setStartCol(Math.min(startCol, val - 1));
    }
  };

  const handleStartRowChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(event.target.value);
    if (!Number.isNaN(val) && Number.isInteger(val) && val >= 0 && val < n) {
      setStartRow(val);
    }
  };

  const handleStartColChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(event.target.value);
    if (!Number.isNaN(val) && Number.isInteger(val) && val >= 0 && val < n) {
      setStartCol(val);
    }
  };

  const currentBoard = currentStep?.board ?? [];
  const knightPos = currentStep?.knightPos ?? null;
  const candidates = currentStep?.candidates ?? [];
  const selectedCandidate = currentStep?.selectedCandidate ?? null;
  const candidateScores = currentStep?.candidateScores ?? [];
  const phase = currentStep?.phase ?? "selecting";

  // Build cell states for the board visualization
  const cellStates: Record<number, string> = {};
  if (currentStep) {
    // Mark visited squares as "found" with move number
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        const cell = currentBoard[r]?.[c];
        if (cell !== null) {
          cellStates[r * n + c] = "found";
        }
      }
    }
    // Mark current knight position as "active"
    if (knightPos) {
      cellStates[knightPos.row * n + knightPos.col] = "active";
    }
    // Mark candidates as "comparing"
    for (const cand of candidates) {
      cellStates[cand.row * n + cand.col] = "comparing";
    }
    // Mark selected candidate as "swapping" (about to move)
    if (selectedCandidate) {
      cellStates[selectedCandidate.row * n + selectedCandidate.col] = "swapping";
    }
    // Mark invalid candidate as "eliminated"
    if (currentStep.isValidMove === false && knightPos) {
      cellStates[knightPos.row * n + knightPos.col] = "eliminated";
    }
  }

  const isWhiteTheme = true; // project uses light theme

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Knight&apos;s Tour Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Move a knight across an N×N chessboard so it visits every square exactly once.
            Uses backtracking with optional Warnsdorff&apos;s heuristic.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="number"
              value={n}
              onChange={handleNChange}
              min="1"
              max={MAX_N}
              placeholder="Board size N"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <input
              type="number"
              value={startRow}
              onChange={handleStartRowChange}
              min="0"
              max={n - 1}
              placeholder="Start row"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <input
              type="number"
              value={startCol}
              onChange={handleStartColChange}
              min="0"
              max={n - 1}
              placeholder="Start col"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useWarnsdorff}
                onChange={(e) => setUseWarnsdorff(e.target.checked)}
                className="rounded border-[#D8CCA3] text-[#7D8F3B] bg-[#F1E8C7] focus:ring-[#AAB76A]"
              />
              <strong className="text-sm text-[#556B2F]">Warnsdorff&apos;s heuristic</strong>
            </label>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">N×N Chessboard</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Size: {n}×{n}
              </div>
            </div>

            {(() => {
              const displayBoard =
                currentBoard.length === n
                  ? currentBoard
                  : Array.from({ length: n }, () => Array<number | null>(n).fill(null));
              const activeKnight = knightPos ?? { row: startRow, col: startCol };
              const visitedPoints: { move: number; x: number; y: number }[] = [];
              for (let r = 0; r < n; r += 1) {
                for (let c = 0; c < n; c += 1) {
                  const val = displayBoard[r]?.[c];
                  if (typeof val === "number") {
                    visitedPoints.push({
                      move: val,
                      x: ((c + 0.5) / n) * 100,
                      y: ((r + 0.5) / n) * 100,
                    });
                  }
                }
              }
              visitedPoints.sort((a, b) => a.move - b.move);
              const pathPointsAttr = visitedPoints
                .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
                .join(" ");

              return (
                <div className="mt-4 flex flex-col items-center justify-center">
                  <div className="relative w-full max-w-[380px] aspect-square overflow-hidden rounded-xl border-2 border-[#4B5320]/40 shadow-sm">
                    <div
                      className="grid h-full w-full"
                      style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
                      role="grid"
                      aria-label={`${n} by ${n} Knight's Tour chessboard`}
                    >
                      {displayBoard.map((row, r) =>
                        row.map((cell, c) => {
                          const isLight = (r + c) % 2 === 0;
                          const state = (cellStates[r * n + c] as CellState) ?? "default";
                          const isKnightHere =
                            activeKnight.row === r && activeKnight.col === c;
                          const moveNumber = cell !== null ? cell : "";

                          let squareBg = isLight ? "#FBF7E9" : "#CBBF92";
                          let ringClass = "";

                          if (state === "eliminated") {
                            squareBg = "#FCA5A5";
                            ringClass = "ring-2 ring-inset ring-[#DC2626]";
                          } else if (state === "active") {
                            squareBg = isLight ? "#D7E4A8" : "#B9CC7E";
                            ringClass = "ring-2 ring-inset ring-[#4B5320]";
                          } else if (state === "swapping") {
                            squareBg = "#AAB76A";
                            ringClass = "ring-2 ring-inset ring-[#4B5320]";
                          } else if (state === "comparing") {
                            squareBg = "#FED66A";
                            ringClass = "ring-2 ring-inset ring-[#9A6B00]";
                          } else if (state === "found") {
                            squareBg = isLight ? "#EEF2DA" : "#D4DCB0";
                          }

                          return (
                            <div
                              key={`${r}-${c}`}
                              role="gridcell"
                              aria-label={`Row ${r + 1}, Column ${c + 1}${
                                moveNumber !== "" ? `, Move ${moveNumber}` : ""
                              }`}
                              className={cn(
                                "relative flex aspect-square items-center justify-center transition-colors duration-150",
                                ringClass
                              )}
                              style={{ backgroundColor: squareBg }}
                            >
                              {!isKnightHere && moveNumber !== "" && (
                                <span className="z-10 rounded bg-[#F7F1DD]/85 px-1 font-mono text-[11px] font-bold text-[#4B5320]">
                                  {moveNumber}
                                </span>
                              )}
                              {!isKnightHere && moveNumber === "" && state === "comparing" && (
                                <span
                                  className="z-10 size-2 rounded-full bg-[#9A6B00]/70"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {visitedPoints.length > 1 && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                        aria-hidden="true"
                      >
                        <polyline
                          points={pathPointsAttr}
                          fill="none"
                          stroke="#4B5320"
                          strokeOpacity={0.55}
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}

                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute z-20 flex items-center justify-center p-1"
                      style={{
                        width: `${100 / n}%`,
                        height: `${100 / n}%`,
                      }}
                      initial={false}
                      animate={{
                        left: `${(activeKnight.col / n) * 100}%`,
                        top: `${(activeKnight.row / n) * 100}%`,
                      }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 320, damping: 28 }
                      }
                    >
                      <KnightSvg
                        color={isWhiteTheme ? "#4B5320" : "#2F4F4F"}
                        outline="#FBF7E9"
                        size={n >= 6 ? 26 : 32}
                      />
                    </motion.div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-[#556B2F]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-3 rounded border border-[#4B5320] bg-[#D7E4A8]" />
                      Current Knight
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-3 rounded border border-[#AAB76A] bg-[#EEF2DA]" />
                      Visited (move #)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-3 rounded border border-[#9A6B00] bg-[#FED66A]" />
                      Candidate
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-3 rounded border border-[#DC2626] bg-[#FCA5A5]" />
                      Backtrack
                    </span>
                  </div>
                </div>
              );
            })()}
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
            <div className="mt-4 pt-4 border-t border-[#D8CCA3]">
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => handleStartPosChange(Math.max(0, startRow - 1), startCol)}
                  disabled={isLocked || startRow === 0}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                    isLocked || startRow === 0
                      ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                      : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                  )}
                >
                  Start row ▲
                </button>
                <button
                  onClick={() => handleStartPosChange(Math.min(n - 1, startRow + 1), startCol)}
                  disabled={isLocked || startRow >= n - 1}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                    isLocked || startRow >= n - 1
                      ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                      : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                  )}
                >
                  Start row ▼
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 mt-2">
                <button
                  onClick={() => handleStartPosChange(startRow, Math.max(0, startCol - 1))}
                  disabled={isLocked || startCol === 0}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                    isLocked || startCol === 0
                      ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                      : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                  )}
                >
                  Start col ◀
                </button>
                <button
                  onClick={() => handleStartPosChange(startRow, Math.min(n - 1, startCol + 1))}
                  disabled={isLocked || startCol >= n - 1}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                    isLocked || startCol >= n - 1
                      ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                      : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                  )}
                >
                  Start col ▶
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Statistics</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Comparisons
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{comparisons}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Moves
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{placements}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Backtracks
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{backtracks}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Squares Visited
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{squaresVisited}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Current Move
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{currentMove}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Candidates
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{candidates.length}</p>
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(8^(N²))</p>
                <p className="mt-1 text-xs text-[#7A8650]">Worst case: exponential backtracking</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(N²)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Board + recursion stack</p>
              </div>
            </div>
          </div>
        </section>

        {currentStep && (
          <StepExplanationCard
            operation={
              currentStep.result === "completed"
                ? "Knight's Tour Complete"
                : "Evaluate Knight Jump / Backtrack"
            }
            why="The knight must visit every square once via L-shaped jumps, backtracking whenever a dead end leaves unvisited squares."
            details={[
              currentStep.explanation,
              `Move #${currentStep.currentMove} of ${n * n}, backtracks = ${currentStep.backtracks}.`,
            ]}
            nextStep={
              currentStep.result === "completed"
                ? "Tour search finished."
                : "Take the next valid unvisited L-shaped jump or backtrack."
            }
            timeComplexity="O(8^(N²)) worst / O(N²) heuristic"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        <div className="mt-6 rounded-xl border border-[#4B5320] bg-[#F7F1DD]/30 p-4">
          <h3 className="text-lg font-semibold text-[#4B5320]">Knight Move Reference</h3>
          <div className="mt-3 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#556B2F]">8 possible moves:</span>
              <span className="text-xs font-mono text-[#4B5320]">(±2, ±1) and (±1, ±2)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#556B2F]">Default start:</span>
              <span className="text-xs font-mono text-[#4B5320]">(0, 0)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#556B2F]">Max board:</span>
              <span className="text-xs font-mono text-[#4B5320]">{MAX_N}×{MAX_N}</span>
            </div>
          </div>
        </div>

        <BeginnerGuidePanel guide={BACKTRACKING_STRINGS_BEGINNER_GUIDES["knights-tour"]} />
      </div>
    </main>
  );
}
