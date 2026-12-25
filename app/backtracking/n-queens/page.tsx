"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { BACKTRACKING_STRINGS_BEGINNER_GUIDES } from "@/lib/learning/backtracking-strings";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { cn } from "@/lib/utils";
import { pseudoRandom } from "@/lib/utils";
import type { CellState } from "@/components/array-visualizer/types";
import { CELL_STATE_COLORS } from "@/components/array-visualizer/types";

const defaultN = 4;
const MAX_N = 10;

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type QueenPos = { row: number; col: number };

type NQueensStep = {
  board: (string | null)[][];
  queens: QueenPos[];
  currentRow: number | null;
  currentCol: number | null;
  isSafe: boolean | null;
  candidateCol: number | null;
  solutions: number[][];
  solutionsFound: number;
  comparisons: number;
  placements: number;
  backtracks: number;
  phase: "placing" | "backtracking" | "complete";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: n (board size)",
  "for each row from 0 to n-1:",
  "    for each column from 0 to n-1:",
  "        if position is safe:",
  "            place queen at (row, col)",
  "            recurse to next row",
  "            remove queen (backtrack)",
  "    if row == n:",
  "        record solution",
  "return all solutions",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "for each row from 0 to n-1:",
  1: "    for each column from 0 to n-1:",
  2: "        if position is safe:",
  3: "            place queen at (row, col)",
  4: "            recurse to next row",
  5: "            remove queen (backtrack)",
  6: "    if row == n:",
  7: "        record solution",
  8: "return all solutions",
};

function generateSteps(n: number): NQueensStep[] {
  const steps: NQueensStep[] = [];
  let stepIndex = 0;
  let totalComparisons = 0;
  let totalPlacements = 0;
  let totalBacktracks = 0;
  const solutions: number[][] = [];
  const board: (string | null)[][] = Array.from({ length: n }, () => Array(n).fill(null));
  const queens: QueenPos[] = [];

  const addStep = ({
    board: stepBoard,
    queens: stepQueens,
    currentRow,
    currentCol,
    isSafe,
    candidateCol,
    solutions: stepSolutions,
    solutionsFound,
    comparisons,
    placements,
    backtracks,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    board: (string | null)[][];
    queens: QueenPos[];
    currentRow: number | null;
    currentCol: number | null;
    isSafe: boolean | null;
    candidateCol: number | null;
    solutions: number[][];
    solutionsFound: number;
    comparisons: number;
    placements: number;
    backtracks: number;
    phase: "placing" | "backtracking" | "complete";
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      board: stepBoard.map((row) => [...row]),
      queens: [...stepQueens],
      currentRow,
      currentCol,
      isSafe,
      candidateCol,
      solutions: [...stepSolutions.map((s) => [...s])],
      solutionsFound,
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

  // Handle empty/invalid input
  if (!Number.isFinite(n) || n < 1 || n > MAX_N) {
    addStep({
      board: [],
      queens: [],
      currentRow: null,
      currentCol: null,
      isSafe: null,
      candidateCol: null,
      solutions: [],
      solutionsFound: 0,
      comparisons: 0,
      placements: 0,
      backtracks: 0,
      phase: "complete",
      explanation: `Invalid board size ${n}. Must be an integer between 1 and ${MAX_N}.`,
      pseudocodeLine: pseudocodeLineByStep[8],
      result: "completed",
    });
    return steps;
  }

  // Initial state
  addStep({
    board: board.map((row) => [...row]),
    queens: [],
    currentRow: null,
    currentCol: null,
    isSafe: null,
    candidateCol: null,
    solutions: [],
    solutionsFound: 0,
    comparisons: 0,
    placements: 0,
    backtracks: 0,
    phase: "placing",
    explanation: `Starting N-Queens backtracking for n=${n}.`,
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  // Check if position (row, col) is safe given currently placed queens
  function isPositionSafe(row: number, col: number): boolean {
    for (let r = 0; r < row; r += 1) {
      const c = queens[r].col;
      totalComparisons += 1;
      if (c === col) return false; // Same column
      if (Math.abs(r - row) === Math.abs(c - col)) return false; // Same diagonal
    }
    return true;
  }

  function solve(row: number): void {
    if (row === n) {
      // Found a solution
      const solution = queens.map((q) => q.col);
      solutions.push([...solution]);

      addStep({
        board: board.map((row) => [...row]),
        queens: [...queens],
        currentRow: null,
        currentCol: null,
        isSafe: null,
        candidateCol: null,
        solutions: [...solutions.map((s) => [...s])],
        solutionsFound: solutions.length,
        comparisons: totalComparisons,
        placements: queens.length,
        backtracks: 0,
        phase: "complete",
        explanation: `Found solution #${solutions.length}: queens at columns [${solutions[solutions.length - 1].join(", ")}].`,
        pseudocodeLine: pseudocodeLineByStep[7],
        result: "running",
      });
      return;
    }

    for (let col = 0; col < n; col += 1) {
      const safe = isPositionSafe(row, col);

      // Show candidate being evaluated
      addStep({
        board: board.map((row) => [...row]),
        queens: [...queens],
        currentRow: row,
        currentCol: col,
        isSafe: safe,
        candidateCol: col,
        solutions: [...solutions.map((s) => [...s])],
        solutionsFound: solutions.length,
        comparisons: totalComparisons,
        placements: queens.length,
        backtracks: 0,
        phase: "placing",
        explanation: `Testing position (${row}, ${col}) - ${safe ? "safe" : "conflicts"}.`,
        pseudocodeLine: pseudocodeLineByStep[2],
        result: "running",
      });

      if (safe) {
        // Place queen
        board[row][col] = "Q";
        queens.push({ row, col });
        totalPlacements += 1;

        addStep({
          board: board.map((row) => [...row]),
          queens: [...queens],
          currentRow: row,
          currentCol: col,
          isSafe: true,
          candidateCol: col,
          solutions: [...solutions.map((s) => [...s])],
          solutionsFound: solutions.length,
          comparisons: totalComparisons,
          placements: queens.length,
          backtracks: 0,
          phase: "placing",
          explanation: `Placed queen at (${row}, ${col}).`,
          pseudocodeLine: pseudocodeLineByStep[3],
          result: "running",
        });

        // Recurse
        solve(row + 1);

        // Backtrack
        board[row][col] = null;
        queens.pop();
        totalBacktracks += 1;

        addStep({
          board: board.map((row) => [...row]),
          queens: [...queens],
          currentRow: row,
          currentCol: col,
          isSafe: true,
          candidateCol: col,
          solutions: [...solutions.map((s) => [...s])],
          solutionsFound: solutions.length,
          comparisons: totalComparisons,
          placements: queens.length,
          backtracks: totalBacktracks,
          phase: "backtracking",
          explanation: `Removed queen from (${row}, ${col}) - backtracking.`,
          pseudocodeLine: pseudocodeLineByStep[5],
          result: "running",
        });
      }
    }
  }

  solve(0);

  // Final state
  addStep({
    board: board.map((row) => [...row]),
    queens: [],
    currentRow: null,
    currentCol: null,
    isSafe: null,
    candidateCol: null,
    solutions: [...solutions.map((s) => [...s])],
    solutionsFound: solutions.length,
    comparisons: totalComparisons,
    placements: 0,
    backtracks: totalBacktracks,
    phase: "complete",
    explanation: `N-Queens complete. Found ${solutions.length} solution(s) for n=${n}.`,
    pseudocodeLine: pseudocodeLineByStep[8],
    result: "completed",
  });

  return steps;
}

export default function NQueensPage() {
  const [n, setN] = useState<number>(defaultN);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<NQueensStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [placements, setPlacements] = useState(0);
  const [backtracks, setBacktracks] = useState(0);
  const [solutionsFound, setSolutionsFound] = useState(0);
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
    setSolutionsFound(0);
    setResultMessage(null);
  }, []);

  const handleGenerateRandomN = useCallback(() => {
    if (isLocked) return;
    const randomN = 1 + Math.floor(pseudoRandom(Date.now()) * MAX_N); // 1 to MAX_N
    setN(randomN);
    resetVisualizer();
  }, [isLocked, MAX_N, resetVisualizer]);

  const handleRun = useCallback(async () => {
    if (!Number.isFinite(n) || n < 1 || n > MAX_N) {
      setResultMessage(`Invalid board size ${n}. Must be an integer between 1 and ${MAX_N}.`);
      return;
    }

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(n);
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
      setSolutionsFound(step.solutionsFound);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          `N-Queens complete. Found ${step.solutionsFound} solution(s) for n=${n}.`
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
    }

    setAlgorithmState("idle");
  }, [n, isLocked, speed, resetVisualizer]);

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
    setSolutionsFound(step.solutionsFound);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        `N-Queens complete. Found ${step.solutionsFound} solution(s) for n=${n}.`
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
    setSolutionsFound(step.solutionsFound);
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
    }
  };

  const currentBoard = currentStep?.board ?? [];
  const currentQueens = currentStep?.queens ?? [];

  // Build cell states for the board visualization
  const cellStates: Record<number, string> = {};
  if (currentStep) {
    // Mark placed queens as "found"
    for (const q of currentQueens) {
      cellStates[q.row * n + q.col] = "found";
    }
    // Mark current candidate as "active"
    if (currentStep.currentRow !== null && currentStep.currentCol !== null) {
      cellStates[currentStep.currentRow * n + currentStep.currentCol] = "active";
      // Mark conflicting cells as "comparing"
      for (let r = 0; r < n; r += 1) {
        for (let c = 0; c < n; c += 1) {
          if (r === currentStep.currentRow && c === currentStep.currentCol) continue;
          // Same column
          if (c === currentStep.currentCol) {
            cellStates[r * n + c] = "comparing";
          }
          // Same diagonal
          if (Math.abs(r - currentStep.currentRow) === Math.abs(c - currentStep.currentCol)) {
            cellStates[r * n + c] = "comparing";
          }
        }
      }
      // If the candidate is not safe, mark it as "eliminated"
      if (currentStep.isSafe === false) {
        cellStates[currentStep.currentRow * n + currentStep.currentCol] = "eliminated";
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            N-Queens Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Place N queens on an N×N chessboard so that no two queens attack each other.
            Uses backtracking to explore all valid solutions.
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
            <button
              onClick={handleGenerateRandomN}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Shuffle className="mr-1 inline h-4 w-4" /> Random N
            </button>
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

            <div className="mt-4 flex flex-col items-center justify-center">
              <div
                className="grid w-full max-w-[380px] aspect-square overflow-hidden rounded-xl border-2 border-[#4B5320]/40 shadow-sm"
                style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
                role="grid"
                aria-label={`${n} by ${n} N-Queens chessboard`}
              >
                {(currentBoard.length === n
                  ? currentBoard
                  : Array.from({ length: n }, () => Array<string | null>(n).fill(null))
                ).map((row, r) =>
                  row.map((cell, c) => {
                    const isLight = (r + c) % 2 === 0;
                    const state = (cellStates[r * n + c] as CellState) ?? "default";
                    const hasQueen = cell === "Q";
                    const isCurrentRow = currentStep?.currentRow === r;
                    const isCandidateSquare =
                      currentStep?.currentRow === r && currentStep?.candidateCol === c;
                    const isCurrentQueen =
                      hasQueen &&
                      currentStep?.currentRow === r &&
                      currentStep?.currentCol === c;
                    const isAttacked =
                      !hasQueen &&
                      (currentStep?.queens ?? []).some(
                        (q) =>
                          q.col === c ||
                          Math.abs(q.row - r) === Math.abs(q.col - c)
                      );

                    let squareBg = isLight ? "#FBF7E9" : "#CBBF92";
                    let ringClass = "";

                    if (state === "eliminated") {
                      squareBg = "#FCA5A5";
                      ringClass = "ring-2 ring-inset ring-[#DC2626]";
                    } else if (isCandidateSquare) {
                      squareBg = "#FED66A";
                      ringClass = "ring-2 ring-inset ring-[#9A6B00]";
                    } else if (hasQueen && state === "found") {
                      squareBg = isLight ? "#DCE5B8" : "#B8C78A";
                      ringClass = "ring-2 ring-inset ring-[#4B5320]";
                    } else if (hasQueen) {
                      squareBg = isLight ? "#E6ECCB" : "#C5D29B";
                    } else if (isCurrentRow && isAttacked) {
                      squareBg = isLight ? "#FDE2E2" : "#E8BABA";
                    } else if (isCurrentRow) {
                      squareBg = isLight ? "#F3F5DC" : "#D6DCA8";
                    }

                    return (
                      <div
                        key={`${r}-${c}`}
                        role="gridcell"
                        aria-label={`Row ${r + 1}, Column ${c + 1}${hasQueen ? ", Queen" : ""}`}
                        className={cn(
                          "relative flex aspect-square items-center justify-center transition-colors duration-200",
                          ringClass
                        )}
                        style={{ backgroundColor: squareBg }}
                      >
                        {!hasQueen && isCurrentRow && isAttacked && (
                          <span
                            className="size-2 rounded-full bg-[#DC2626]/55"
                            aria-hidden="true"
                          />
                        )}
                        <AnimatePresence mode="popLayout">
                          {hasQueen && (
                            <motion.div
                              key={`queen-${r}-${c}`}
                              initial={
                                shouldReduceMotion
                                  ? false
                                  : { scale: 0.45, opacity: 0, y: -6 }
                              }
                              animate={{ scale: 1, opacity: 1, y: 0 }}
                              exit={
                                shouldReduceMotion
                                  ? { opacity: 0 }
                                  : { scale: 0.35, opacity: 0, y: 6 }
                              }
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.2,
                                ease: "easeOut",
                              }}
                              className="flex h-[74%] w-[74%] items-center justify-center"
                            >
                              <QueenSvg
                                fill={isCurrentQueen ? "#4B5320" : "#556B2F"}
                                stroke="#FBF7E9"
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-[#556B2F]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-3 rounded border border-[#4B5320] bg-[#DCE5B8]" />
                  Placed Queen
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-3 rounded border border-[#9A6B00] bg-[#FED66A]" />
                  Checking Square
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-3 rounded border border-[#DC2626]/50 bg-[#FDE2E2]" />
                  Attacked
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-3 rounded border border-[#DC2626] bg-[#FCA5A5]" />
                  Backtrack
                </span>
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
                  Comparisons
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{comparisons}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Placements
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
                  Solutions
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{solutionsFound}</p>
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(N!)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Worst case: N! permutations</p>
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
                ? "N-Queens Search Complete"
                : currentStep.isSafe === false
                  ? "Conflict Detected — Prune or Backtrack"
                  : "Test Queen Placement"
            }
            why="Each row needs exactly 1 queen with no shared column or diagonal conflict; dead ends trigger backtracking."
            details={[
              currentStep.explanation,
              `Queens placed = ${currentStep.queens.length}/${n}, backtracks = ${currentStep.backtracks}, solutions = ${currentStep.solutionsFound}.`,
            ]}
            nextStep={
              currentStep.result === "completed"
                ? "All valid placements explored."
                : "Move to the next row if safe, or try the next column / backtrack."
            }
            timeComplexity="O(N!)"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        {currentStep?.solutionsFound && currentStep?.solutionsFound > 0 && (
          <div className="mt-6 rounded-xl border border-[#4B5320] bg-[#F7F1DD]/30 p-4">
            <h3 className="text-lg font-semibold text-[#4B5320]">Solutions Found</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {currentStep.solutions.map((sol, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center p-2 rounded border border-[#4B5320] bg-[#4B5320]/10"
                >
                  <span className="text-sm font-medium text-[#4B5320]">Solution {idx + 1}</span>
                  <span className="text-sm font-mono text-[#556B2F]">
                    [{sol.join(", ")}]
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <BeginnerGuidePanel guide={BACKTRACKING_STRINGS_BEGINNER_GUIDES["n-queens"]} />
      </div>
    </main>
  );
}

function QueenSvg({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-full w-full drop-shadow-sm"
      aria-hidden="true"
    >
      <path
        d="M5 24h22v3H5v-3Zm2-2L4 10l6.5 5L16 7l5.5 8L28 10l-3 12H7Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="4" cy="9" r="1.8" fill={fill} stroke={stroke} strokeWidth="1.1" />
      <circle cx="16" cy="5.5" r="2" fill={fill} stroke={stroke} strokeWidth="1.1" />
      <circle cx="28" cy="9" r="1.8" fill={fill} stroke={stroke} strokeWidth="1.1" />
    </svg>
  );
}
