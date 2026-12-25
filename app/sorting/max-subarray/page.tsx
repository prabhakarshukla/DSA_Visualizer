"use client";

import Link from "next/link";
import { Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { SEARCHING_SORTING_BEGINNER_GUIDES } from "@/lib/learning/searching-sorting";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { ArrayCanvas } from "@/components/array-visualizer";
import { cn } from "@/lib/utils";

const defaultArray = [-2, 1, -3, 4, -1, 2, 1, -5, 4];

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type SubarrayResult = {
  sum: number;
  startIndex: number;
  endIndex: number;
};

type MaxSubarrayStep = {
  array: number[];
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping" | "found"
  >;
  comparisons: number;
  recursionDepth: number;
  maxSum: number | null;
  low: number | null;
  high: number | null;
  mid: number | null;
  crossLow: number | null;
  crossHigh: number | null;
  leftResult: SubarrayResult | null;
  rightResult: SubarrayResult | null;
  crossResult: SubarrayResult | null;
  winner: SubarrayResult | null;
  phase: "divide" | "conquer-left" | "conquer-right" | "crossing" | "combine" | "completed";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: arr, low, high",
  "if low == high:",
  "    return arr[low]",
  "mid = (low + high) / 2",
  "leftMax = maxSubarray(arr, low, mid)",
  "rightMax = maxSubarray(arr, mid + 1, high)",
  "crossMax = maxCrossingSubarray(arr, low, mid, high)",
  "return max(leftMax, rightMax, crossMax)",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "if low == high:",
  1: "    return arr[low]",
  2: "mid = (low + high) / 2",
  3: "leftMax = maxSubarray(arr, low, mid)",
  4: "rightMax = maxSubarray(arr, mid + 1, high)",
  5: "crossMax = maxCrossingSubarray(arr, low, mid, high)",
  6: "return max(leftMax, rightMax, crossMax)",
};

function better(a: SubarrayResult, b: SubarrayResult): SubarrayResult {
  if (a.sum !== b.sum) return a.sum > b.sum ? a : b;
  if (a.startIndex !== b.startIndex) return a.startIndex < b.startIndex ? a : b;
  return a.endIndex < b.endIndex ? a : b;
}

function generateSteps(array: number[]): MaxSubarrayStep[] {
  const steps: MaxSubarrayStep[] = [];
  let stepIndex = 0;
  let totalComparisons = 0;

  const addStep = ({
    array: stepArray,
    cellStates,
    comparisons,
    recursionDepth,
    maxSum: stepMaxSum,
    low,
    high,
    mid,
    crossLow,
    crossHigh,
    leftResult,
    rightResult,
    crossResult,
    winner,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    array: number[];
    cellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping" | "found"
    >;
    comparisons: number;
    recursionDepth: number;
    maxSum: number | null;
    low: number | null;
    high: number | null;
    mid: number | null;
    crossLow: number | null;
    crossHigh: number | null;
    leftResult: SubarrayResult | null;
    rightResult: SubarrayResult | null;
    crossResult: SubarrayResult | null;
    winner: SubarrayResult | null;
    phase: MaxSubarrayStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      array: [...stepArray],
      cellStates: { ...cellStates },
      comparisons,
      recursionDepth,
      maxSum: stepMaxSum,
      low,
      high,
      mid,
      crossLow,
      crossHigh,
      leftResult: leftResult ? { ...leftResult } : null,
      rightResult: rightResult ? { ...rightResult } : null,
      crossResult: crossResult ? { ...crossResult } : null,
      winner: winner ? { ...winner } : null,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Initial state
  addStep({
    array,
    cellStates: {},
    comparisons: 0,
    recursionDepth: 0,
    maxSum: null,
    low: null,
    high: null,
    mid: null,
    crossLow: null,
    crossHigh: null,
    leftResult: null,
    rightResult: null,
    crossResult: null,
    winner: null,
    phase: "divide",
    explanation: "Start Maximum Subarray (Divide & Conquer). Divide array into halves, find crossing subarray, combine results.",
    pseudocodeLine: pseudocodeLineByStep[2],
    result: "running",
  });

  if (array.length === 0) {
    addStep({
      array,
      cellStates: {},
      comparisons: 0,
      recursionDepth: 0,
      maxSum: null,
      low: null,
      high: null,
      mid: null,
      crossLow: null,
      crossHigh: null,
      leftResult: null,
      rightResult: null,
      crossResult: null,
      winner: null,
      phase: "completed",
      explanation: "Array is empty. Maximum subarray sum is undefined.",
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "completed",
    });
    return steps;
  }

  const arr = [...array];
  const n = arr.length;

  function maxCrossingSubarray(
    workingArray: number[],
    low: number,
    mid: number,
    high: number,
    depth: number
  ): SubarrayResult {
    let leftSum = -Infinity;
    let sum = 0;
    let crossLow = mid;

    for (let i = mid; i >= low; i -= 1) {
      sum += workingArray[i];
      totalComparisons += 1;

      const crossingCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping" | "found"
      > = {};
      for (let k = low; k <= high; k += 1) {
        crossingCellStates[k] = "default";
      }
      crossingCellStates[i] = "comparing";

      if (sum >= leftSum) {
        leftSum = sum;
        crossLow = i;
        crossingCellStates[crossLow] = "active";
      }

      addStep({
        array: workingArray,
        cellStates: crossingCellStates,
        comparisons: totalComparisons,
        recursionDepth: depth,
        maxSum: null,
        low,
        high,
        mid,
        crossLow,
        crossHigh: null,
        leftResult: null,
        rightResult: null,
        crossResult: null,
        winner: null,
        phase: "crossing",
        explanation: `Crossing: left sum at index ${i} = ${workingArray[i]}. Running left sum = ${sum}.`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "running",
      });
    }

    let rightSum = -Infinity;
    sum = 0;
    let crossHigh = mid + 1;

    for (let j = mid + 1; j <= high; j += 1) {
      sum += workingArray[j];
      totalComparisons += 1;

      const crossingCellStates2: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping" | "found"
      > = {};
      for (let k = low; k <= high; k += 1) {
        crossingCellStates2[k] = "default";
      }
      crossingCellStates2[j] = "comparing";

      if (sum > rightSum) {
        rightSum = sum;
        crossHigh = j;
        crossingCellStates2[crossHigh] = "active";
      }

      addStep({
        array: workingArray,
        cellStates: crossingCellStates2,
        comparisons: totalComparisons,
        recursionDepth: depth,
        maxSum: null,
        low,
        high,
        mid,
        crossLow,
        crossHigh,
        leftResult: null,
        rightResult: null,
        crossResult: null,
        winner: null,
        phase: "crossing",
        explanation: `Crossing: right sum at index ${j} = ${workingArray[j]}. Running right sum = ${sum}.`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "running",
      });
    }

    return { sum: leftSum + rightSum, startIndex: crossLow, endIndex: crossHigh };
  }

  function maxSubarrayRecursive(
    workingArray: number[],
    low: number,
    high: number,
    depth: number
  ): SubarrayResult {
    // Base case: single element
    if (low === high) {
      totalComparisons += 1;

      const baseCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping" | "found"
      > = {};
      baseCellStates[low] = "active";

      const result: SubarrayResult = {
        sum: workingArray[low],
        startIndex: low,
        endIndex: low,
      };

      addStep({
        array: workingArray,
        cellStates: baseCellStates,
        comparisons: totalComparisons,
        recursionDepth: depth,
        maxSum: result.sum,
        low,
        high,
        mid: null,
        crossLow: null,
        crossHigh: null,
        leftResult: null,
        rightResult: null,
        crossResult: null,
        winner: result,
        phase: "divide",
        explanation: `Base case: single element at index ${low} = ${workingArray[low]}.`,
        pseudocodeLine: pseudocodeLineByStep[1],
        result: "running",
      });

      return result;
    }

    const mid = Math.floor((low + high) / 2);

    // Divide step
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: null,
      low,
      high,
      mid,
      crossLow: null,
      crossHigh: null,
      leftResult: null,
      rightResult: null,
      crossResult: null,
      winner: null,
      phase: "divide",
      explanation: `Divide range [${low}, ${high}] at mid = ${mid}.`,
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "running",
    });

    // Conquer left
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: null,
      low,
      high: mid,
      mid: null,
      crossLow: null,
      crossHigh: null,
      leftResult: null,
      rightResult: null,
      crossResult: null,
      winner: null,
      phase: "conquer-left",
      explanation: `Conquer left half [${low}, ${mid}].`,
      pseudocodeLine: pseudocodeLineByStep[3],
      result: "running",
    });

    const leftResult = maxSubarrayRecursive(workingArray, low, mid, depth + 1);

    // Show left result after it returns
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: leftResult.sum,
      low,
      high: mid,
      mid: null,
      crossLow: null,
      crossHigh: null,
      leftResult,
      rightResult: null,
      crossResult: null,
      winner: leftResult,
      phase: "conquer-left",
      explanation: `Left result: [${leftResult.startIndex}, ${leftResult.endIndex}] sum = ${leftResult.sum}.`,
      pseudocodeLine: pseudocodeLineByStep[3],
      result: "running",
    });

    // Conquer right
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: leftResult.sum,
      low: mid + 1,
      high,
      mid: null,
      crossLow: null,
      crossHigh: null,
      leftResult,
      rightResult: null,
      crossResult: null,
      winner: leftResult,
      phase: "conquer-right",
      explanation: `Conquer right half [${mid + 1}, ${high}].`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "running",
    });

    const rightResult = maxSubarrayRecursive(workingArray, mid + 1, high, depth + 1);

    // Show right result after it returns
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: Math.max(leftResult.sum, rightResult.sum),
      low: mid + 1,
      high,
      mid: null,
      crossLow: null,
      crossHigh: null,
      leftResult,
      rightResult,
      crossResult: null,
      winner: better(leftResult, rightResult),
      phase: "conquer-right",
      explanation: `Right result: [${rightResult.startIndex}, ${rightResult.endIndex}] sum = ${rightResult.sum}.`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "running",
    });

    // Crossing
    const crossResult = maxCrossingSubarray(workingArray, low, mid, high, depth);

    // Show crossing result
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: Math.max(leftResult.sum, rightResult.sum, crossResult.sum),
      low,
      high,
      mid,
      crossLow: crossResult.startIndex,
      crossHigh: crossResult.endIndex,
      leftResult,
      rightResult,
      crossResult,
      winner: better(better(leftResult, rightResult), crossResult),
      phase: "crossing",
      explanation: `Crossing result: [${crossResult.startIndex}, ${crossResult.endIndex}] sum = ${crossResult.sum}.`,
      pseudocodeLine: pseudocodeLineByStep[5],
      result: "running",
    });

    // Combine
    const winner = better(better(leftResult, rightResult), crossResult);

    // Mark winning subarray cells as "found"
    const foundCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping" | "found"
    > = {};
    for (let k = winner.startIndex; k <= winner.endIndex; k += 1) {
      foundCellStates[k] = "found";
    }

    addStep({
      array: workingArray,
      cellStates: foundCellStates,
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: winner.sum,
      low,
      high,
      mid,
      crossLow: null,
      crossHigh: null,
      leftResult,
      rightResult,
      crossResult,
      winner,
      phase: "combine",
      explanation: `Combine [${low}, ${high}]: max(left=${leftResult.sum} [${leftResult.startIndex},${leftResult.endIndex}], right=${rightResult.sum} [${rightResult.startIndex},${rightResult.endIndex}], cross=${crossResult.sum} [${crossResult.startIndex},${crossResult.endIndex}]) = ${winner.sum} [${winner.startIndex},${winner.endIndex}].`,
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "running",
    });

    return winner;
  }

  const finalResult = maxSubarrayRecursive(arr, 0, n - 1, 0);

  // Final completed state - mark winning subarray as found
  const finalFoundCellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping" | "found"
  > = {};
  for (let k = finalResult.startIndex; k <= finalResult.endIndex; k += 1) {
    finalFoundCellStates[k] = "found";
  }

  addStep({
    array: arr,
    cellStates: finalFoundCellStates,
    comparisons: totalComparisons,
    recursionDepth: 0,
    maxSum: finalResult.sum,
    low: null,
    high: null,
    mid: null,
    crossLow: null,
    crossHigh: null,
    leftResult: null,
    rightResult: null,
    crossResult: null,
    winner: finalResult,
    phase: "completed",
    explanation: `Maximum subarray sum = ${finalResult.sum}, subarray [${finalResult.startIndex}, ${finalResult.endIndex}].`,
    pseudocodeLine: pseudocodeLineByStep[6],
    result: "completed",
  });

  return steps;
}

export default function MaxSubarrayPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<MaxSubarrayStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [recursionDepth, setRecursionDepth] = useState(0);
  const [maxSum, setMaxSum] = useState<number | null>(null);
  const [winningStart, setWinningStart] = useState<number | null>(null);
  const [winningEnd, setWinningEnd] = useState<number | null>(null);
  const [winningSubarray, setWinningSubarray] = useState<number[]>([]);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const runIdRef = useRef(0);

  const currentStep = steps[currentStepIndex] ?? null;
  const isRunning = algorithmState === "running";
  const isPaused = algorithmState === "paused";
  const isLocked = isRunning || isPaused;

  const speedSleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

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
    setRecursionDepth(0);
    setMaxSum(null);
    setWinningStart(null);
    setWinningEnd(null);
    setWinningSubarray([]);
    setResultMessage(null);
  }, []);

  const handleGenerateRandomArray = useCallback(() => {
    if (isLocked) return;
    const count = 5 + Math.floor(Math.random() * 6);
    const newArray: number[] = [];
    for (let i = 0; i < count; i += 1) {
      newArray.push(-20 + Math.floor(Math.random() * 41));
    }
    setArray(newArray);
    resetVisualizer();
  }, [isLocked, resetVisualizer]);

  const handleRun = useCallback(async () => {
    if (array.length === 0) {
      setResultMessage("Array is empty. Add values first.");
      return;
    }

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(array);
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
      setRecursionDepth(step.recursionDepth);
      setMaxSum(step.maxSum);
      setWinningStart(step.winner?.startIndex ?? null);
      setWinningEnd(step.winner?.endIndex ?? null);
      setWinningSubarray(
        step.winner
          ? array.slice(step.winner.startIndex, step.winner.endIndex + 1)
          : []
      );

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          `Maximum subarray sum = ${step.maxSum}, subarray [${step.winner?.startIndex}, ${step.winner?.endIndex}].`
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
    }

    setAlgorithmState("idle");
  }, [array, speed]);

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
    setRecursionDepth(step.recursionDepth);
    setMaxSum(step.maxSum);
    setWinningStart(step.winner?.startIndex ?? null);
    setWinningEnd(step.winner?.endIndex ?? null);
    setWinningSubarray(
      step.winner
        ? array.slice(step.winner.startIndex, step.winner.endIndex + 1)
        : []
    );
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        `Maximum subarray sum = ${step.maxSum}, subarray [${step.winner?.startIndex}, ${step.winner?.endIndex}].`
      );
    } else {
      setAlgorithmState("idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState, array]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setRecursionDepth(step.recursionDepth);
    setMaxSum(step.maxSum);
    setWinningStart(step.winner?.startIndex ?? null);
    setWinningEnd(step.winner?.endIndex ?? null);
    setWinningSubarray(
      step.winner
        ? array.slice(step.winner.startIndex, step.winner.endIndex + 1)
        : []
    );
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, array]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleArrayInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw === "") {
      setArray([]);
      return;
    }
    const parts = raw.split(",").map((s) => s.trim()).filter((s) => s !== "");
    const numbers = parts.map((s) => Number(s));
    if (numbers.every((n) => !Number.isNaN(n))) {
      setArray(numbers);
    }
  };

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Maximum Subarray Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Find the contiguous subarray with the largest sum using divide and
            conquer. Handles negative numbers correctly.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={array.join(",")}
              onChange={handleArrayInputChange}
              placeholder="e.g. -2, 1, -3, 4, -1, 2, 1, -5, 4"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <button
              onClick={handleGenerateRandomArray}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Shuffle className="mr-1 inline h-4 w-4" /> Generate Random
            </button>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <span className="text-sm font-medium text-[#556B2F]">
              Array: [{array.join(", ")}]
            </span>
          </div>

          <div className="mt-4 rounded-2xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">
                Array Visualization
              </h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Current length: {array.length}
              </div>
            </div>

            <div className="mt-4">
              <ArrayCanvas cells={array} cellStates={currentStep?.cellStates ?? {}} />
            </div>

            {currentStep?.low != null && currentStep?.high != null && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Range:</span>
                <span className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  [{currentStep.low}, {currentStep.high}]
                </span>
              </div>
            )}

            {currentStep?.mid != null && (
              <div className="mt-2 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Mid:</span>
                <span className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  {currentStep.mid}
                </span>
              </div>
            )}

            {currentStep?.crossLow != null && currentStep?.crossHigh != null && (
              <div className="mt-2 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Crossing:</span>
                <span className="rounded-xl border border-[#7D8F3B] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  [{currentStep.crossLow}, {currentStep.crossHigh}]
                </span>
              </div>
            )}

            {currentStep?.winner && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Winner:</span>
                <span className="rounded-xl border border-[#4B5320] bg-[#4B5320]/20 px-2.5 py-1 font-mono text-[#4B5320]">
                  [{currentStep.winner.startIndex}, {currentStep.winner.endIndex}] = {currentStep.winner.sum}
                </span>
              </div>
            )}
          </div>

          {currentStep && (
            <StepExplanationCard
              operation={
                currentStep.phase === "divide"
                  ? "Divide Subarray"
                  : currentStep.phase === "conquer-left"
                    ? "Conquer Left Subarray"
                    : currentStep.phase === "conquer-right"
                      ? "Conquer Right Subarray"
                      : currentStep.phase === "crossing"
                        ? "Evaluate Crossing Subarray"
                        : currentStep.phase === "combine"
                          ? "Combine Left, Right, and Crossing Results"
                          : "Complete — Maximum Subarray Found"
              }
              why={
                currentStep.phase === "divide"
                  ? "Break the problem into smaller halves until single-element base cases are reached."
                  : currentStep.phase === "conquer-left"
                    ? "Recursively find the maximum subarray sum inside the left half."
                    : currentStep.phase === "conquer-right"
                      ? "Recursively find the maximum subarray sum inside the right half."
                      : currentStep.phase === "crossing"
                        ? "Check streaks that start in the left half and cross the midpoint into the right half."
                        : currentStep.phase === "combine"
                          ? "Compare the best left, best right, and best crossing subarray sums to pick the overall winner."
                          : "All recursive subproblems and crossing checks have finished."
              }
              details={[
                currentStep.explanation,
                ...(currentStep.low !== null && currentStep.high !== null
                  ? [`Active range: indices [${currentStep.low}..${currentStep.high}]${currentStep.mid !== null ? `, midpoint mid = ${currentStep.mid}` : ""}.`]
                  : []),
                ...(currentStep.crossLow !== null && currentStep.crossHigh !== null
                  ? [`Crossing window: indices [${currentStep.crossLow}..${currentStep.crossHigh}].`]
                  : []),
                ...(currentStep.winner
                  ? [`Current best subarray: [${currentStep.winner.startIndex}..${currentStep.winner.endIndex}] with sum = ${currentStep.winner.sum}.`]
                  : []),
              ]}
              stateLabel="Current array"
              stateValue={`[${currentStep.array.join(", ")}]`}
              nextStep={
                currentStep.result === "completed"
                  ? "Execution complete. Press Reset or change inputs to try another array."
                  : currentStep.phase === "divide"
                    ? "Solve left and right halves, then scan across the midpoint."
                    : currentStep.phase === "crossing"
                      ? "Finish crossing scan and compare left, right, and crossing sums."
                      : "Return the winning subarray up to the parent recursive call."
              }
              timeComplexity="O(n log n)"
            />
          )}

          {resultMessage && (
            <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
              <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Controls</h3>
            <div className="mt-4">
              <AlgorithmControls
                startDisabled={isLocked || algorithmState === "completed"}
                pauseDisabled={!isRunning}
                resumeDisabled={!isPaused}
                resetDisabled={algorithmState === "idle" && steps.length === 0}
                stepBackDisabled={
                  steps.length === 0 || currentStepIndex === 0 || isRunning
                }
                stepForwardDisabled={
                  steps.length === 0 ||
                  currentStepIndex >= steps.length - 1 ||
                  isRunning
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
                  Recursion Depth
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{recursionDepth}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Max Sum
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{maxSum ?? "—"}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Start Index
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{winningStart ?? "—"}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  End Index
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{winningEnd ?? "—"}</p>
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
                      isActive
                        ? "bg-[#AAB76A] text-[#4B5320] font-bold"
                        : "bg-transparent text-[#F7F1DD]/90"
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Divide & conquer: T(n) = 2T(n/2) + O(n)
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Recursion stack</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Handles negatives
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">Yes</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Returns least negative if all negative
                </p>
              </div>
            </div>
          </div>
        </section>

        {winningSubarray.length > 0 && (
          <div className="mt-6 rounded-xl border border-[#4B5320] bg-[#F7F1DD]/30 p-4">
            <h3 className="text-lg font-semibold text-[#4B5320]">
              Winning Subarray
            </h3>
            <div className="mt-3 flex items-center gap-2 overflow-x-auto">
              {winningSubarray.map((v, i) => (
                <span
                  key={i}
                  className="px-3 py-2 rounded border border-[#4B5320] bg-[#4B5320]/10 text-[#4B5320] font-mono font-semibold"
                >
                  {v}
                </span>
              ))}
            </div>
            <p className="mt-2 text-sm text-[#556B2F]">
              Indices [{winningStart}, {winningEnd}]
            </p>
          </div>
        )}

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["max-subarray"]} />
      </div>
    </main>
  );
}
