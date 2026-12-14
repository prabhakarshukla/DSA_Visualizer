"use client";

import Link from "next/link";
import { Plus, RotateCcw, Shuffle, Trash2, Zap } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { ArrayCanvas } from "@/components/array-visualizer";
import { cn } from "@/lib/utils";

const defaultArray = [-2, 1, -3, 4, -1, 2, 1, -5, 4];

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type MaxSubarrayStep = {
  array: number[];
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  >;
  comparisons: number;
  recursionDepth: number;
  maxSum: number | null;
  low: number | null;
  high: number | null;
  mid: number | null;
  crossLow: number | null;
  crossHigh: number | null;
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

function generateSteps(array: number[]): MaxSubarrayStep[] {
  const steps: MaxSubarrayStep[] = [];
  let stepIndex = 0;
  let totalComparisons = 0;
  let maxSum = -Infinity;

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
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    array: number[];
    cellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    >;
    comparisons: number;
    recursionDepth: number;
    maxSum: number | null;
    low: number | null;
    high: number | null;
    mid: number | null;
    crossLow: number | null;
    crossHigh: number | null;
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
  ): number {
    let leftSum = -Infinity;
    let sum = 0;
    let crossLow = mid;

    for (let i = mid; i >= low; i -= 1) {
      sum += workingArray[i];
      totalComparisons += 1;

      const crossingCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k = low; k <= high; k += 1) {
        crossingCellStates[k] = "default";
      }
      crossingCellStates[i] = "comparing";

      if (sum > leftSum) {
        leftSum = sum;
        crossLow = i;
        crossingCellStates[crossLow] = "active";
      }

      addStep({
        array: workingArray,
        cellStates: crossingCellStates,
        comparisons: totalComparisons,
        recursionDepth: depth,
        maxSum: Math.max(maxSum, leftSum),
        low,
        high,
        mid,
        crossLow,
        crossHigh: null,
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
        "default" | "comparing" | "active" | "sorted" | "swapping"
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
        maxSum: Math.max(maxSum, leftSum, rightSum),
        low,
        high,
        mid,
        crossLow,
        crossHigh,
        phase: "crossing",
        explanation: `Crossing: right sum at index ${j} = ${workingArray[j]}. Running right sum = ${sum}.`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "running",
      });
    }

    const crossMax = leftSum + rightSum;
    maxSum = Math.max(maxSum, crossMax);
    totalComparisons += 1;

    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: Math.max(maxSum, crossMax),
      low,
      high,
      mid,
      crossLow,
      crossHigh,
      phase: "combine",
      explanation: `Crossing subarray [${crossLow}, ${crossHigh}] sum = ${crossMax} (left ${leftSum} + right ${rightSum}).`,
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "running",
    });

    return crossMax;
  }

  function maxSubarrayRecursive(
    workingArray: number[],
    low: number,
    high: number,
    depth: number
  ): number {
    // Base case: single element
    if (low === high) {
      totalComparisons += 1;

      const baseCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      baseCellStates[low] = "active";
      maxSum = Math.max(maxSum, workingArray[low]);

      addStep({
        array: workingArray,
        cellStates: baseCellStates,
        comparisons: totalComparisons,
        recursionDepth: depth,
        maxSum: Math.max(maxSum, workingArray[low]),
        low,
        high,
        mid: null,
        crossLow: null,
        crossHigh: null,
        phase: "divide",
        explanation: `Base case: single element at index ${low} = ${workingArray[low]}.`,
        pseudocodeLine: pseudocodeLineByStep[1],
        result: "running",
      });

      return workingArray[low];
    }

    const mid = Math.floor((low + high) / 2);

    // Divide step
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: maxSum === -Infinity ? null : maxSum,
      low,
      high,
      mid,
      crossLow: null,
      crossHigh: null,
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
      maxSum: maxSum === -Infinity ? null : maxSum,
      low,
      high: mid,
      mid: null,
      crossLow: null,
      crossHigh: null,
      phase: "conquer-left",
      explanation: `Conquer left half [${low}, ${mid}].`,
      pseudocodeLine: pseudocodeLineByStep[3],
      result: "running",
    });

    const leftMax = maxSubarrayRecursive(workingArray, low, mid, depth + 1);

    // Conquer right
    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: maxSum === -Infinity ? null : maxSum,
      low: mid + 1,
      high,
      mid: null,
      crossLow: null,
      crossHigh: null,
      phase: "conquer-right",
      explanation: `Conquer right half [${mid + 1}, ${high}].`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "running",
    });

    const rightMax = maxSubarrayRecursive(workingArray, mid + 1, high, depth + 1);

    // Crossing
    const crossMax = maxCrossingSubarray(workingArray, low, mid, high, depth);

    // Combine
    const result = Math.max(leftMax, rightMax, crossMax);
    maxSum = Math.max(maxSum, result);
    totalComparisons += 1;

    addStep({
      array: workingArray,
      cellStates: {},
      comparisons: totalComparisons,
      recursionDepth: depth,
      maxSum: Math.max(maxSum, result),
      low,
      high,
      mid,
      crossLow: null,
      crossHigh: null,
      phase: "combine",
      explanation: `Combine [${low}, ${high}]: max(left=${leftMax}, right=${rightMax}, cross=${crossMax}) = ${result}.`,
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "running",
    });

    return result;
  }

  maxSubarrayRecursive(arr, 0, n - 1, 0);

  // Final completed state
  addStep({
    array: arr,
    cellStates: {},
    comparisons: totalComparisons,
    recursionDepth: 0,
    maxSum: maxSum === -Infinity ? null : maxSum,
    low: null,
    high: null,
    mid: null,
    crossLow: null,
    crossHigh: null,
    phase: "completed",
    explanation: `Maximum subarray sum = ${maxSum}.`,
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
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);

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
    cancelRef.current = true;
    pauseRef.current = false;
    setAlgorithmState("idle");
    setSteps([]);
    setCurrentStepIndex(0);
    setComparisons(0);
    setRecursionDepth(0);
    setMaxSum(null);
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

    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(array);
    setSteps(generatedSteps);
    setCurrentStepIndex(0);

    for (let i = 0; i < generatedSteps.length; i += 1) {
      if (cancelRef.current) return;

      while (pauseRef.current) {
        await speedSleep(100);
        if (cancelRef.current) return;
      }

      setCurrentStepIndex(i);
      const step = generatedSteps[i];
      setComparisons(step.comparisons);
      setRecursionDepth(step.recursionDepth);
      setMaxSum(step.maxSum);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(`Maximum subarray sum = ${step.maxSum}.`);
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
    }

    setAlgorithmState("idle");
  }, [array, isLocked, speed, resetVisualizer]);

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
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(`Maximum subarray sum = ${step.maxSum}.`);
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
    setComparisons(step.comparisons);
    setRecursionDepth(step.recursionDepth);
    setMaxSum(step.maxSum);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex]);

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
      <div className="mx-auto w-full max-w-6xl space-y-6">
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
              <h2 className="text-lg font-semibold text-[#4B5320]">Array Visualization</h2>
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
          </div>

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
                startDisabled={
                  isLocked || algorithmState === "completed"
                }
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
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.2)]">
            <h3 className="text-lg font-semibold text-[#AAB76A]">Pseudocode</h3>
            <div className="mt-3 space-y-1 font-mono text-sm leading-6 text-[#F7F1DD]/95">
              {pseudocode.map((line) => {
                const isActive = currentStep?.pseudocodeLine === line;
                return (
                  <p
                    key={line}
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
      </div>
    </main>
  );
}
