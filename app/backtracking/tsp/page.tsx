"use client";

import Link from "next/link";
import { Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { BACKTRACKING_STRINGS_BEGINNER_GUIDES } from "@/lib/learning/backtracking-strings";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { GraphCanvas } from "@/components/graph-engine";
import { cn } from "@/lib/utils";
import { pseudoRandom } from "@/lib/utils";

const defaultN = 4;
const MAX_N = 8;

const defaultCostMatrix: number[][] = [
  [0, 10, 15, 20],
  [10, 0, 35, 25],
  [15, 35, 0, 30],
  [20, 25, 30, 0],
];

type AlgorithmState = "idle" | "running" | "paused" | "completed" | "failed";

type TspStep = {
  cities: number;
  costMatrix: number[][];
  startCity: number;
  currentCity: number | null;
  path: number[];
  visited: boolean[];
  currentCost: number;
  recursionDepth: number;
  candidates: number[];
  candidateCosts: number[];
  selectedCandidate: number | null;
  bestPath: number[] | null;
  bestCost: number;
  backtrackedFrom: number | null;
  recursiveCalls: number;
  candidatesExplored: number;
  prunedBranches: number;
  backtracks: number;
  phase: "selecting" | "moving" | "backtracking" | "complete" | "failed" | "pruning";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | "failed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: n (cities), costMatrix, startCity",
  "Mark start city as visited, path = [startCity]",
  "recurse(startCity, cost=0, count=1)",
  "function recurse(city, cost, count):",
  "    if count == n:",
  "        totalCost = cost + costMatrix[city][startCity]",
  "        if totalCost < bestCost: record best tour",
  "        return",
  "    if usePruning && cost >= bestCost: prune branch",
  "    for each unvisited city next:",
  "        mark next as visited, add to path",
  "        recurse(next, cost + costMatrix[city][next], count + 1)",
  "        unmark next (backtrack)",
  "return best tour and bestCost",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "Input: n (cities), costMatrix, startCity",
  1: "Mark start city as visited, path = [startCity]",
  2: "recurse(startCity, cost=0, count=1)",
  3: "function recurse(city, cost, count):",
  4: "    if count == n:",
  5: "        totalCost = cost + costMatrix[city][startCity]",
  6: "        if totalCost < bestCost: record best tour",
  7: "        return",
  8: "    if usePruning && cost >= bestCost: prune branch",
  9: "    for each unvisited city next:",
  10: "        mark next as visited, add to path",
  11: "        recurse(next, cost + costMatrix[city][next], count + 1)",
  12: "        unmark next (backtrack)",
  13: "return best tour and bestCost",
};

function generateSteps(
  n: number,
  costMatrix: number[][],
  startCity: number,
  usePruning: boolean
): TspStep[] {
  const steps: TspStep[] = [];
  let stepIndex = 0;
  let recursiveCalls = 0;
  let candidatesExplored = 0;
  let prunedBranches = 0;
  let backtracks = 0;

  const visited: boolean[] = Array(n).fill(false);
  const path: number[] = [];
  let bestPath: number[] | null = null;
  let bestCost = Infinity;
  let solved = false;

  const addStep = ({
    currentCity,
    path: stepPath,
    visited: stepVisited,
    currentCost,
    recursionDepth,
    candidates,
    candidateCosts,
    selectedCandidate,
    bestPath: stepBestPath,
    bestCost: stepBestCost,
    backtrackedFrom,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    currentCity: number | null;
    path: number[];
    visited: boolean[];
    currentCost: number;
    recursionDepth: number;
    candidates: number[];
    candidateCosts: number[];
    selectedCandidate: number | null;
    bestPath: number[] | null;
    bestCost: number;
    backtrackedFrom: number | null;
    phase:
      | "selecting"
      | "moving"
      | "backtracking"
      | "complete"
      | "failed"
      | "pruning";
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | "failed" | null;
  }) => {
    steps.push({
      cities: n,
      costMatrix: costMatrix.map((row) => [...row]),
      startCity,
      currentCity,
      path: [...stepPath],
      visited: [...stepVisited],
      currentCost,
      recursionDepth,
      candidates: [...candidates],
      candidateCosts: [...candidateCosts],
      selectedCandidate: selectedCandidate !== null ? selectedCandidate : null,
      bestPath: stepBestPath ? [...stepBestPath] : null,
      bestCost: stepBestCost,
      backtrackedFrom,
      recursiveCalls,
      candidatesExplored,
      prunedBranches,
      backtracks,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Validate input
  if (!Number.isFinite(n) || n < 2 || n > MAX_N) {
    addStep({
      currentCity: null,
      path: [],
      visited: [],
      currentCost: 0,
      recursionDepth: 0,
      candidates: [],
      candidateCosts: [],
      selectedCandidate: null,
      bestPath: null,
      bestCost: 0,
      backtrackedFrom: null,
      phase: "failed",
      explanation: `Invalid city count ${n}. Must be an integer between 2 and ${MAX_N}.`,
      pseudocodeLine: pseudocodeLineByStep[13],
      result: "failed",
    });
    return steps;
  }

  // Validate cost matrix dimensions
  if (!Array.isArray(costMatrix) || costMatrix.length !== n) {
    addStep({
      currentCity: null,
      path: [],
      visited: [],
      currentCost: 0,
      recursionDepth: 0,
      candidates: [],
      candidateCosts: [],
      selectedCandidate: null,
      bestPath: null,
      bestCost: 0,
      backtrackedFrom: null,
      phase: "failed",
      explanation: `Invalid cost matrix: expected ${n} rows, got ${costMatrix.length}.`,
      pseudocodeLine: pseudocodeLineByStep[13],
      result: "failed",
    });
    return steps;
  }

  for (let i = 0; i < n; i += 1) {
    if (!Array.isArray(costMatrix[i]) || costMatrix[i].length !== n) {
      addStep({
        currentCity: null,
        path: [],
        visited: [],
        currentCost: 0,
        recursionDepth: 0,
        candidates: [],
        candidateCosts: [],
        selectedCandidate: null,
        bestPath: null,
        bestCost: 0,
        backtrackedFrom: null,
        phase: "failed",
        explanation: `Invalid cost matrix: row ${i} must have exactly ${n} columns.`,
        pseudocodeLine: pseudocodeLineByStep[13],
        result: "failed",
      });
      return steps;
    }
    for (let j = 0; j < n; j += 1) {
      const w = costMatrix[i][j];
      if (!Number.isFinite(w) || w < 0) {
        addStep({
          currentCity: null,
          path: [],
          visited: [],
          currentCost: 0,
          recursionDepth: 0,
          candidates: [],
          candidateCosts: [],
          selectedCandidate: null,
          bestPath: null,
          bestCost: 0,
          backtrackedFrom: null,
          phase: "failed",
          explanation: `Invalid weight at [${i}][${j}]: ${String(w)}. Must be a non-negative finite number.`,
          pseudocodeLine: pseudocodeLineByStep[13],
          result: "failed",
        });
        return steps;
      }
    }
  }

  if (!Number.isInteger(startCity) || startCity < 0 || startCity >= n) {
    addStep({
      currentCity: null,
      path: [],
      visited: [],
      currentCost: 0,
      recursionDepth: 0,
      candidates: [],
      candidateCosts: [],
      selectedCandidate: null,
      bestPath: null,
      bestCost: 0,
      backtrackedFrom: null,
      phase: "failed",
      explanation: `Invalid starting city ${startCity}. Must be between 0 and ${n - 1}.`,
      pseudocodeLine: pseudocodeLineByStep[13],
      result: "failed",
    });
    return steps;
  }

  // Initial state: mark start city visited
  visited[startCity] = true;
  path.push(startCity);

  addStep({
    currentCity: startCity,
    path: [...path],
    visited: [...visited],
    currentCost: 0,
    recursionDepth: 1,
    candidates: [],
    candidateCosts: [],
    selectedCandidate: null,
    bestPath: null,
    bestCost: Infinity,
    backtrackedFrom: null,
    phase: "selecting",
    explanation: `Starting TSP backtracking from city ${String.fromCharCode(65 + startCity)} (index ${startCity}).`,
    pseudocodeLine: pseudocodeLineByStep[1],
    result: "running",
  });

  function recurse(city: number, cost: number, count: number): void {
    recursiveCalls += 1;

    // Complete tour: all cities visited, return to start
    if (count === n) {
      const returnCost = costMatrix[city][startCity];
      const totalCost = cost + returnCost;

      if (totalCost < bestCost) {
        bestCost = totalCost;
        bestPath = [...path, startCity];
        solved = true;

        addStep({
          currentCity: city,
          path: [...path],
          visited: [...visited],
          currentCost: totalCost,
          recursionDepth: count,
          candidates: [],
          candidateCosts: [],
          selectedCandidate: null,
          bestPath: [...bestPath],
          bestCost,
          backtrackedFrom: null,
          phase: "complete",
          explanation: `New best tour found! Path: ${[...path, startCity].map((c) => String.fromCharCode(65 + c)).join(" \u2192 ")}, total cost: ${totalCost}.`,
          pseudocodeLine: pseudocodeLineByStep[5],
          result: "running",
        });
      }
      return;
    }

    // Safe pruning: if current cost >= best known complete tour cost, skip
    if (usePruning && bestCost !== Infinity && cost >= bestCost) {
      prunedBranches += 1;

      addStep({
        currentCity: city,
        path: [...path],
        visited: [...visited],
        currentCost: cost,
        recursionDepth: count,
        candidates: [],
        candidateCosts: [],
        selectedCandidate: null,
        bestPath: bestPath ? [...bestPath] : null,
        bestCost,
        backtrackedFrom: city,
        phase: "pruning",
        explanation: `Pruned branch at city ${String.fromCharCode(65 + city)}: current cost ${cost} >= best cost ${bestCost}.`,
        pseudocodeLine: pseudocodeLineByStep[7],
        result: "running",
      });
      return;
    }

    // Gather unvisited candidates
    const candidates: number[] = [];
    const candidateCosts: number[] = [];

    for (let next = 0; next < n; next += 1) {
      if (!visited[next]) {
        candidates.push(next);
        candidateCosts.push(costMatrix[city][next]);
      }
    }

    // Show candidate evaluation step
    if (candidates.length > 0) {
      addStep({
        currentCity: city,
        path: [...path],
        visited: [...visited],
        currentCost: cost,
        recursionDepth: count,
        candidates: [...candidates],
        candidateCosts: [...candidateCosts],
        selectedCandidate: null,
        bestPath: bestPath ? [...bestPath] : null,
        bestCost,
        backtrackedFrom: null,
        phase: "selecting",
        explanation: `Evaluating ${candidates.length} unvisited city/cities from city ${String.fromCharCode(65 + city)}.`,
        pseudocodeLine: pseudocodeLineByStep[8],
        result: "running",
      });

      for (let ci = 0; ci < candidates.length; ci += 1) {
        const next = candidates[ci];
        candidatesExplored += 1;

        addStep({
          currentCity: city,
          path: [...path],
          visited: [...visited],
          currentCost: cost,
          recursionDepth: count,
          candidates: [...candidates],
          candidateCosts: [...candidateCosts],
          selectedCandidate: next,
          bestPath: bestPath ? [...bestPath] : null,
          bestCost,
          backtrackedFrom: null,
          phase: "moving",
          explanation: `Considering move to city ${String.fromCharCode(65 + next)} (edge cost: ${costMatrix[city][next]}).`,
          pseudocodeLine: pseudocodeLineByStep[8],
          result: "running",
        });

        // Move to next city
        visited[next] = true;
        path.push(next);

        addStep({
          currentCity: next,
          path: [...path],
          visited: [...visited],
          currentCost: cost + costMatrix[city][next],
          recursionDepth: count + 1,
          candidates: [...candidates],
          candidateCosts: [...candidateCosts],
          selectedCandidate: next,
          bestPath: bestPath ? [...bestPath] : null,
          bestCost,
          backtrackedFrom: null,
          phase: "moving",
          explanation: `Moved to city ${String.fromCharCode(65 + next)}. Path cost: ${cost + costMatrix[city][next]}.`,
          pseudocodeLine: pseudocodeLineByStep[10],
          result: "running",
        });

        // Recurse
        recurse(next, cost + costMatrix[city][next], count + 1);

        // Backtrack
        path.pop();
        visited[next] = false;
        backtracks += 1;

        addStep({
          currentCity: city,
          path: [...path],
          visited: [...visited],
          currentCost: cost,
          recursionDepth: count,
          candidates: [...candidates],
          candidateCosts: [...candidateCosts],
          selectedCandidate: next,
          bestPath: bestPath ? [...bestPath] : null,
          bestCost,
          backtrackedFrom: next,
          phase: "backtracking",
          explanation: `Backtracked from city ${String.fromCharCode(65 + next)}.`,
          pseudocodeLine: pseudocodeLineByStep[11],
          result: "running",
        });
      }
    } else if (count < n) {
      // No unvisited cities but not complete (shouldn't happen for complete graph)
      addStep({
        currentCity: city,
        path: [...path],
        visited: [...visited],
        currentCost: cost,
        recursionDepth: count,
        candidates: [],
        candidateCosts: [],
        selectedCandidate: null,
        bestPath: bestPath ? [...bestPath] : null,
        bestCost,
        backtrackedFrom: city,
        phase: "backtracking",
        explanation: `No unvisited cities from city ${String.fromCharCode(65 + city)} \u2014 backtracking.`,
        pseudocodeLine: pseudocodeLineByStep[11],
        result: "running",
      });
    }
  }

  recurse(startCity, 0, 1);

  // Final step
  if (solved && bestPath) {
    const finalBestPath = bestPath as number[];
    addStep({
      currentCity: startCity,
      path: [...finalBestPath],
      visited: Array(n).fill(false),
      currentCost: bestCost,
      recursionDepth: 0,
      candidates: [],
      candidateCosts: [],
      selectedCandidate: null,
      bestPath: [...finalBestPath],
      bestCost,
      backtrackedFrom: null,
      phase: "complete",
      explanation: `TSP complete. Best tour: ${finalBestPath.map((c) => String.fromCharCode(65 + c)).join(" \u2192 ")}, cost: ${bestCost}.`,
      pseudocodeLine: pseudocodeLineByStep[13],
      result: "completed",
    });
  } else {
    addStep({
      currentCity: startCity,
      path: [...path],
      visited: [...visited],
      currentCost: 0,
      recursionDepth: 1,
      candidates: [],
      candidateCosts: [],
      selectedCandidate: null,
      bestPath: null,
      bestCost: Infinity,
      backtrackedFrom: null,
      phase: "failed",
      explanation: `No valid tour found from city ${String.fromCharCode(65 + startCity)}.`,
      pseudocodeLine: pseudocodeLineByStep[13],
      result: "failed",
    });
  }

  return steps;
}

function cityLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

function generateRandomMatrix(n: number, seed: number): number[][] {
  const matrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const w = 1 + Math.floor(pseudoRandom(seed + i * 10 + j) * 30);
      matrix[i][j] = w;
      matrix[j][i] = w;
    }
  }
  return matrix;
}

function matrixToString(matrix: number[][]): string {
  return matrix.map((row) => row.join(",")).join(";");
}

function parseMatrix(input: string, n: number): number[][] | null {
  const rows = input.split(";").map((r) => r.trim()).filter((r) => r !== "");
  if (rows.length !== n) return null;

  const matrix: number[][] = [];
  for (let i = 0; i < n; i += 1) {
    const vals = rows[i].split(",").map((v) => v.trim()).filter((v) => v !== "");
    if (vals.length !== n) return null;
    const row: number[] = [];
    for (let j = 0; j < n; j += 1) {
      const w = Number(vals[j]);
      if (!Number.isFinite(w) || w < 0) return null;
      row.push(w);
    }
    matrix.push(row);
  }
  return matrix;
}

export default function TspPage() {
  const [n, setN] = useState<number>(defaultN);
  const [startCity, setStartCity] = useState<number>(0);
  const [matrixInput, setMatrixInput] = useState<string>(matrixToString(defaultCostMatrix));
  const [usePruning, setUsePruning] = useState<boolean>(true);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<TspStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [recursiveCalls, setRecursiveCalls] = useState(0);
  const [candidatesExplored, setCandidatesExplored] = useState(0);
  const [prunedBranches, setPrunedBranches] = useState(0);
  const [backtracks, setBacktracks] = useState(0);
  const [bestCost, setBestCost] = useState<number>(Infinity);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [matrixError, setMatrixError] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const runIdRef = useRef(0);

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
    setRecursiveCalls(0);
    setCandidatesExplored(0);
    setPrunedBranches(0);
    setBacktracks(0);
    setBestCost(Infinity);
    setResultMessage(null);
    setMatrixError(null);
  }, []);

  const handleGenerateRandomGraph = useCallback(() => {
    if (isLocked) return;
    const randomN = 2 + Math.floor(pseudoRandom(Date.now()) * (MAX_N - 1));
    setN(randomN);
    setStartCity(0);
    const matrix = generateRandomMatrix(randomN, Date.now());
    setMatrixInput(matrixToString(matrix));
    setMatrixError(null);
    resetVisualizer();
  }, [isLocked, MAX_N, resetVisualizer]);

  const validateInputs = useCallback((): boolean => {
    if (!Number.isFinite(n) || n < 2 || n > MAX_N) {
      setResultMessage(`Invalid city count ${n}. Must be an integer between 2 and ${MAX_N}.`);
      return false;
    }
    if (!Number.isInteger(startCity) || startCity < 0 || startCity >= n) {
      setResultMessage(`Invalid starting city ${startCity}. Must be between 0 and ${n - 1}.`);
      return false;
    }
    const matrix = parseMatrix(matrixInput, n);
    if (!matrix) {
      setResultMessage(`Invalid cost matrix. Expected ${n} rows of ${n} non-negative numbers each, separated by commas and semicolons.`);
      setMatrixError("Invalid cost matrix format.");
      return false;
    }
    setMatrixError(null);
    return true;
  }, [n, startCity, matrixInput]);

  const handleRun = useCallback(async () => {
    if (!validateInputs()) return;

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);
    setMatrixError(null);

    const matrix = parseMatrix(matrixInput, n)!;
    const generatedSteps = generateSteps(n, matrix, startCity, usePruning);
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
      setRecursiveCalls(step.recursiveCalls);
      setCandidatesExplored(step.candidatesExplored);
      setPrunedBranches(step.prunedBranches);
      setBacktracks(step.backtracks);
      setBestCost(step.bestCost === Infinity ? Infinity : step.bestCost);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(step.explanation);
        return;
      }

      if (step.result === "failed") {
        setAlgorithmState("failed");
        setResultMessage(step.explanation);
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
    }

    setAlgorithmState("idle");
  }, [n, startCity, matrixInput, usePruning, isLocked, speed, validateInputs]);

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
    setRecursiveCalls(step.recursiveCalls);
    setCandidatesExplored(step.candidatesExplored);
    setPrunedBranches(step.prunedBranches);
    setBacktracks(step.backtracks);
    setBestCost(step.bestCost === Infinity ? Infinity : step.bestCost);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(step.explanation);
    } else if (step.result === "failed") {
      setAlgorithmState("failed");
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
    setRecursiveCalls(step.recursiveCalls);
    setCandidatesExplored(step.candidatesExplored);
    setPrunedBranches(step.prunedBranches);
    setBacktracks(step.backtracks);
    setBestCost(step.bestCost === Infinity ? Infinity : step.bestCost);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleNChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(event.target.value);
    if (!Number.isNaN(val) && Number.isInteger(val) && val >= 2 && val <= MAX_N) {
      setN(val);
      setStartCity(Math.min(startCity, val - 1));
      // Regenerate default matrix for new size
      const matrix = generateRandomMatrix(val, Date.now());
      setMatrixInput(matrixToString(matrix));
      setMatrixError(null);
    }
  };

  const handleStartCityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(event.target.value);
    if (!Number.isNaN(val) && Number.isInteger(val) && val >= 0 && val < n) {
      setStartCity(val);
    }
  };

  const handleMatrixChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMatrixInput(event.target.value);
    setMatrixError(null);
    setResultMessage(null);
  };

  // Build graph for visualization from current step
  const currentMatrix = currentStep?.costMatrix ?? defaultCostMatrix;
  const currentN = currentStep?.cities ?? n;
  const currentStart = currentStep?.startCity ?? startCity;

  // Build nodes (cities in a circle)
  const graphNodes: { id: number; x: number; y: number }[] = [];
  for (let i = 0; i < currentN; i += 1) {
    const angle = (i / currentN) * 2 * Math.PI;
    const radius = 28 + currentN * 2;
    const x = 50 + radius * Math.cos(angle);
    const y = 50 + radius * Math.sin(angle);
    graphNodes.push({ id: i, x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) });
  }

  // Build edges (complete graph, symmetric)
  const graphEdges: { from: number; to: number; weight: number }[] = [];
  for (let i = 0; i < currentN; i += 1) {
    for (let j = i + 1; j < currentN; j += 1) {
      graphEdges.push({ from: i, to: j, weight: currentMatrix[i][j] ?? 0 });
    }
  }

  // Determine path edges (consecutive cities in current path)
  const currentPath = currentStep?.path ?? [];
  const pathEdges = new Set<string>();
  for (let i = 0; i < currentPath.length - 1; i += 1) {
    const a = currentPath[i];
    const b = currentPath[i + 1];
    pathEdges.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
  }

  // Determine best tour edges
  const bestPath = currentStep?.bestPath ?? null;
  const bestEdges = new Set<string>();
  if (bestPath) {
    for (let i = 0; i < bestPath.length - 1; i += 1) {
      const a = bestPath[i];
      const b = bestPath[i + 1];
      bestEdges.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
    }
  }

  // Candidate edge (from current city to selected candidate)
  const currentCity = currentStep?.currentCity ?? null;
  const selectedCandidate = currentStep?.selectedCandidate ?? null;
  const candidateEdgeKey = currentCity !== null && selectedCandidate !== null
    ? `${Math.min(currentCity, selectedCandidate)}-${Math.max(currentCity, selectedCandidate)}`
    : null;

  // Visited cities
  const visitedSet = new Set<number>();
  (currentStep?.visited ?? []).forEach((v, i) => { if (v) visitedSet.add(i); });

  const isWhiteTheme = true;

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Traveling Salesman Problem
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Find the minimum-cost Hamiltonian cycle: visit every city exactly once and return to the start.
            Uses genuine backtracking with optional safe pruning.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="number"
              value={n}
              onChange={handleNChange}
              min="2"
              max={MAX_N}
              placeholder="Cities"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <input
              type="number"
              value={startCity}
              onChange={handleStartCityChange}
              min="0"
              max={n - 1}
              placeholder="Start city"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={usePruning}
                onChange={(e) => setUsePruning(e.target.checked)}
                className="rounded border-[#D8CCA3] text-[#7D8F3B] bg-[#F1E8C7] focus:ring-[#AAB76A]"
              />
              <span className="text-sm text-[#556B2F]">Safe pruning</span>
            </label>
            <button
              onClick={handleGenerateRandomGraph}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Shuffle className="mr-1 inline h-4 w-4" /> Random Graph
            </button>
          </div>

          <div className="mt-4">
            <textarea
              value={matrixInput}
              onChange={handleMatrixChange}
              rows={3}
              placeholder="Cost matrix (rows separated by ;, values by ,)
Example: 0,10,15,20;10,0,35,25;15,35,0,30;20,25,30,0"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring font-mono"
            />
            {matrixError && (
              <p className="mt-1 text-xs text-[#DC2626]">{matrixError}</p>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Weighted Graph</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Cities: {currentN}
              </div>
            </div>

            <div className="mt-4 flex justify-center overflow-x-auto">
              <GraphCanvas
                title=""
                nodes={graphNodes}
                edges={graphEdges}
                width={520}
                height={420}
                getNodePoint={(node) => ({ x: node.x, y: node.y })}
                renderEdge={({ edge, geometry, fromPoint, toPoint }) => {
                  const edgeKey = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
                  const isBest = bestEdges.has(edgeKey);
                  const isPath = pathEdges.has(edgeKey);
                  const isCandidate = edgeKey === candidateEdgeKey;

                  let stroke = "#D8CCA3";
                  let strokeWidth = 2;
                  let dasharray;

                  if (isBest) {
                    stroke = "#4B5320";
                    strokeWidth = 3.5;
                  } else if (isPath) {
                    stroke = "#AAB76A";
                    strokeWidth = 2.5;
                    dasharray = "6,4";
                  } else if (isCandidate) {
                    stroke = "#FED66A";
                    strokeWidth = 3;
                  }

                  return (
                    <g>
                      <path
                        d={geometry.path}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        strokeDasharray={dasharray}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={`M ${geometry.arrowPoints}`}
                        fill={stroke}
                        stroke="none"
                      />
                      <text
                        x={geometry.label.x}
                        y={geometry.label.y - 6}
                        fontSize="10"
                        fill="#556B2F"
                        textAnchor="middle"
                        fontWeight={isBest || isCandidate ? "bold" : "normal"}
                      >
                        {edge.weight}
                      </text>
                    </g>
                  );
                }}
                renderNode={({ node, point }) => {
                  const isCurrent = currentCity !== null && node.id === currentCity;
                  const isVisited = visitedSet.has(node.id);
                  const isStart = node.id === currentStart;

                  let fill = "#F7F1DD";
                  let stroke = "#D8CCA3";
                  let strokeWidth = 2;

                  if (isCurrent) {
                    fill = "#AAB76A";
                    stroke = "#556B2F";
                    strokeWidth = 3;
                  } else if (isVisited) {
                    fill = "#F1E8C7";
                    stroke = "#7D8F3B";
                    strokeWidth = 2.5;
                  }

                  return (
                    <g>
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r={18}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                      />
                      <text
                        x={point.x}
                        y={point.y + 4}
                        fontSize="12"
                        fill="#4B5320"
                        textAnchor="middle"
                        fontWeight="bold"
                      >
                        {cityLabel(node.id)}
                      </text>
                      {isStart && (
                        <circle
                          cx={point.x}
                          cy={point.y - 18}
                          r={5}
                          fill="#4B5320"
                          stroke="none"
                        />
                      )}
                    </g>
                  );
                }}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-1">
                <rect width="12" height="12" fill="#4B5320" stroke="#4B5320" />
                <span className="text-[#4B5320]">Best tour edge</span>
              </div>
              <div className="flex items-center gap-1">
                <path d="M0,6 L12,6" stroke="#AAB76A" strokeWidth="2.5" strokeDasharray="6,4" strokeLinecap="round" />
                <span className="text-[#4B5320]">Current path edge</span>
              </div>
              <div className="flex items-center gap-1">
                <path d="M0,6 L12,6" stroke="#FED66A" strokeWidth="3" strokeLinecap="round" />
                <span className="text-[#4B5320]">Candidate edge</span>
              </div>
              <div className="flex items-center gap-1">
                <circle cx="6" cy="6" r="4" fill="#AAB76A" stroke="#556B2F" />
                <span className="text-[#4B5320]">Current city</span>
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
                  Recursive calls
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{recursiveCalls}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Candidates explored
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{candidatesExplored}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Backtracks
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{backtracks}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Pruned branches
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{prunedBranches}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Best cost
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">
                  {bestCost === Infinity ? "\u221e" : bestCost}
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Current cost
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{currentStep?.currentCost ?? 0}</p>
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
                <p className="mt-1 text-xs text-[#7A8650]">Worst case: factorial backtracking</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(N²)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Cost matrix + recursion</p>
              </div>
            </div>
          </div>
        </section>

        {currentStep && (
          <StepExplanationCard
            operation={
              currentStep.result === "completed"
                ? "TSP Tour Search Complete"
                : "Explore City / Branch-and-Bound"
            }
            why="TSP visits all cities once and returns to start, pruning any partial path that already costs >= bestCost."
            details={[
              currentStep.explanation,
              `Current path: [${currentStep.path.join(" → ")}], pruned branches = ${currentStep.prunedBranches}, backtracks = ${currentStep.backtracks}.`,
            ]}
            nextStep={
              currentStep.result === "completed"
                ? "Optimal round-trip tour found."
                : "Visit the next unvisited city or backtrack if pruned."
            }
            timeComplexity="O(N!)"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        {currentStep?.bestPath && currentStep.result === "completed" && (
          <div className="mt-6 rounded-xl border border-[#4B5320] bg-[#F7F1DD]/30 p-4">
            <h3 className="text-lg font-semibold text-[#4B5320]">Optimal Tour</h3>
            <div className="mt-3 flex items-center gap-2 text-sm font-mono text-[#4B5320]">
              {currentStep.bestPath!.map((city, idx) => (
                <span key={idx}>
                  {cityLabel(city)}
                  {idx < currentStep.bestPath!.length - 1 ? " \u2192 " : ""}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#556B2F]">
              Total cost: {currentStep.bestCost} | Cities visited: {currentN}
            </p>
          </div>
        )}

        <BeginnerGuidePanel guide={BACKTRACKING_STRINGS_BEGINNER_GUIDES["tsp"]} />
      </div>
    </main>
  );
}
