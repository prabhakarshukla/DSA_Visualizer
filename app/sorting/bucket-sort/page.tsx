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

const defaultArray = [50, 30, 40, 10, 20];

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type BucketSortStep = {
  array: number[];
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  >;
  comparisons: number;
  writes: number;
  passes: number;
  bucketsUsed: number;
  distributionTarget: number | null;
  distributionSource: number | null;
  bucketSorting: number | null;
  bucketIndex: number | null;
  phase: "distribute" | "sort-buckets" | "collect" | "completed";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: arr, n",
  "if n <= 1: return arr",
  "minVal = min(arr), maxVal = max(arr)",
  "Create n empty buckets",
  "for each element x in arr:",
  "    bucketIndex = floor((x - minVal) * n / (maxVal - minVal + 1))",
  "    append x to bucket[bucketIndex]",
  "for each bucket b:",
  "    sort b using insertion sort",
  "Concatenate all buckets back into arr",
  "return arr",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "if n <= 1: return arr",
  1: "minVal = min(arr), maxVal = max(arr)",
  2: "Create n empty buckets",
  3: "for each element x in arr:",
  4: "    bucketIndex = floor((x - minVal) * n / (maxVal - minVal + 1))",
  5: "    append x to bucket[bucketIndex]",
  6: "for each bucket b:",
  7: "    sort b using insertion sort",
  8: "Concatenate all buckets back into arr",
  9: "return arr",
};

function generateSteps(array: number[]): BucketSortStep[] {
  const steps: BucketSortStep[] = [];
  let stepIndex = 0;

  const addStep = ({
    array: stepArray,
    cellStates,
    comparisons,
    writes,
    passes,
    bucketsUsed,
    distributionTarget,
    distributionSource,
    bucketSorting,
    bucketIndex,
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
    writes: number;
    passes: number;
    bucketsUsed: number;
    distributionTarget: number | null;
    distributionSource: number | null;
    bucketSorting: number | null;
    bucketIndex: number | null;
    phase: BucketSortStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      array: [...stepArray],
      cellStates: { ...cellStates },
      comparisons,
      writes,
      passes,
      bucketsUsed,
      distributionTarget,
      distributionSource,
      bucketSorting,
      bucketIndex,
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
    writes: 0,
    passes: 0,
    bucketsUsed: 0,
    distributionTarget: null,
    distributionSource: null,
    bucketSorting: null,
    bucketIndex: null,
    phase: "distribute",
    explanation: "Start Bucket Sort. Distribute elements into buckets, sort each bucket, then collect back.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  if (array.length <= 1) {
    addStep({
      array,
      cellStates: array.length > 0 ? { [0]: "sorted" } : {},
      comparisons: 0,
      writes: 0,
      passes: 0,
      bucketsUsed: array.length > 0 ? 1 : 0,
      distributionTarget: null,
      distributionSource: null,
      bucketSorting: null,
      bucketIndex: null,
      phase: "completed",
      explanation: `Array has ${array.length} element(s). Already sorted.`,
      pseudocodeLine: pseudocodeLineByStep[9],
      result: "completed",
    });
    return steps;
  }

  const arr = [...array];
  const n = arr.length;
  const minVal = Math.min(...arr);
  const maxVal = Math.max(...arr);
  const range = maxVal - minVal + 1;

  let totalComparisons = 0;
  let totalWrites = 0;
  let totalPasses = 0;
  let totalBucketsUsed = 0;

  // Create n empty buckets
  const buckets: number[][] = Array.from({ length: n }, () => []);

  // Distribution phase
  for (let i = 0; i < n; i += 1) {
    const value = arr[i];
    // Bucket index with min-offset to handle negative numbers
    const bucketIndex =
      range === 1
        ? 0
        : Math.floor(((value - minVal) * n) / range);

    totalWrites += 1;
    buckets[bucketIndex].push(value);

    const distributeCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    distributeCellStates[i] = "swapping";

    addStep({
      array: arr,
      cellStates: distributeCellStates,
      comparisons: totalComparisons,
      writes: totalWrites,
      passes: 0,
      bucketsUsed: totalBucketsUsed,
      distributionTarget: bucketIndex,
      distributionSource: i,
      bucketSorting: null,
      bucketIndex: null,
      phase: "distribute",
      explanation: `Distribute arr[${i}] = ${value} into bucket ${bucketIndex}.`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "running",
    });
  }

  totalBucketsUsed = buckets.filter((b) => b.length > 0).length;

  // Sort each bucket using insertion sort
  for (let b = 0; b < n; b += 1) {
    if (buckets[b].length === 0) continue;

    const bucketSortingCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    bucketSortingCellStates[b] = "active";

    addStep({
      array: arr,
      cellStates: bucketSortingCellStates,
      comparisons: totalComparisons,
      writes: totalWrites,
      passes: 0,
      bucketsUsed: totalBucketsUsed,
      distributionTarget: null,
      distributionSource: null,
      bucketSorting: b,
      bucketIndex: null,
      phase: "sort-buckets",
      explanation: `Sort bucket ${b} (${buckets[b].length} element(s)) using insertion sort.`,
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "running",
    });

    const bucket = buckets[b];
    for (let i = 1; i < bucket.length; i += 1) {
      const key = bucket[i];
      let j = i - 1;

      totalComparisons += 1;

      const compareCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      compareCellStates[b] = "active";

      addStep({
        array: arr,
        cellStates: compareCellStates,
        comparisons: totalComparisons,
        writes: totalWrites,
        passes: 0,
        bucketsUsed: totalBucketsUsed,
        distributionTarget: null,
        distributionSource: null,
        bucketSorting: b,
        bucketIndex: j,
        phase: "sort-buckets",
        explanation: `Bucket ${b}: compare bucket[${j}] = ${bucket[j]} with key = ${key}.`,
        pseudocodeLine: pseudocodeLineByStep[7],
        result: "running",
      });

      while (j >= 0 && bucket[j] > key) {
        bucket[j + 1] = bucket[j];
        totalWrites += 1;

        const shiftCellStates: Record<
          number,
          "default" | "comparing" | "active" | "sorted" | "swapping"
        > = {};
        shiftCellStates[b] = "active";

        addStep({
          array: arr,
          cellStates: shiftCellStates,
          comparisons: totalComparisons,
          writes: totalWrites,
          passes: 0,
          bucketsUsed: totalBucketsUsed,
          distributionTarget: null,
          distributionSource: null,
          bucketSorting: b,
          bucketIndex: j,
          phase: "sort-buckets",
          explanation: `Bucket ${b}: shift bucket[${j}] = ${bucket[j]} right.`,
          pseudocodeLine: pseudocodeLineByStep[7],
          result: "running",
        });

        j -= 1;

        if (j >= 0) {
          totalComparisons += 1;

          const compareCellStates2: Record<
            number,
            "default" | "comparing" | "active" | "sorted" | "swapping"
          > = {};
          compareCellStates2[b] = "active";

          addStep({
            array: arr,
            cellStates: compareCellStates2,
            comparisons: totalComparisons,
            writes: totalWrites,
            passes: 0,
            bucketsUsed: totalBucketsUsed,
            distributionTarget: null,
            distributionSource: null,
            bucketSorting: b,
            bucketIndex: j,
            phase: "sort-buckets",
            explanation: `Bucket ${b}: compare bucket[${j}] = ${bucket[j]} with key = ${key}.`,
            pseudocodeLine: pseudocodeLineByStep[7],
            result: "running",
          });
        }
      }

      bucket[j + 1] = key;
      totalWrites += 1;

      const insertCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      insertCellStates[b] = "active";

      addStep({
        array: arr,
        cellStates: insertCellStates,
        comparisons: totalComparisons,
        writes: totalWrites,
        passes: 0,
        bucketsUsed: totalBucketsUsed,
        distributionTarget: null,
        distributionSource: null,
        bucketSorting: b,
        bucketIndex: j + 1,
        phase: "sort-buckets",
        explanation: `Bucket ${b}: insert key = ${key} at position ${j + 1}.`,
        pseudocodeLine: pseudocodeLineByStep[7],
        result: "running",
      });
    }
  }

  // Collection phase: concatenate buckets back into arr
  let arrIdx = 0;
  for (let b = 0; b < n; b += 1) {
    for (let k = 0; k < buckets[b].length; k += 1) {
      arr[arrIdx] = buckets[b][k];
      totalWrites += 1;
      totalPasses += 1;

      const collectCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      collectCellStates[arrIdx] = "sorted";

      addStep({
        array: arr,
        cellStates: collectCellStates,
        comparisons: totalComparisons,
        writes: totalWrites,
        passes: totalPasses,
        bucketsUsed: totalBucketsUsed,
        distributionTarget: null,
        distributionSource: null,
        bucketSorting: null,
        bucketIndex: arrIdx,
        phase: "collect",
        explanation: `Collect bucket ${b}[${k}] = ${buckets[b][k]} into arr[${arrIdx}].`,
        pseudocodeLine: pseudocodeLineByStep[8],
        result: "running",
      });

      arrIdx += 1;
    }
  }

  // Final completed state
  const finalCellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  > = {};
  for (let k = 0; k < n; k += 1) {
    finalCellStates[k] = "sorted";
  }

  addStep({
    array: arr,
    cellStates: finalCellStates,
    comparisons: totalComparisons,
    writes: totalWrites,
    passes: totalPasses,
    bucketsUsed: totalBucketsUsed,
    distributionTarget: null,
    distributionSource: null,
    bucketSorting: null,
    bucketIndex: null,
    phase: "completed",
    explanation: "All buckets collected. Array is fully sorted.",
    pseudocodeLine: pseudocodeLineByStep[9],
    result: "completed",
  });

  return steps;
}

export default function BucketSortPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<BucketSortStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [writes, setWrites] = useState(0);
  const [passes, setPasses] = useState(0);
  const [bucketsUsed, setBucketsUsed] = useState(0);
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
    setWrites(0);
    setPasses(0);
    setBucketsUsed(0);
    setResultMessage(null);
  }, []);

  const handleGenerateRandomArray = useCallback(() => {
    if (isLocked) return;
    const count = 5 + Math.floor(Math.random() * 6);
    const newArray: number[] = [];
    for (let i = 0; i < count; i += 1) {
      newArray.push(-25 + Math.floor(Math.random() * 51));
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
      setWrites(step.writes);
      setPasses(step.passes);
      setBucketsUsed(step.bucketsUsed);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          "Array is sorted." +
            (step.writes > 0 ? ` (${step.writes} write(s) performed).` : " No writes needed.")
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
      if (cancelRef.current || runIdRef.current !== runId) return;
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
    setWrites(step.writes);
    setPasses(step.passes);
    setBucketsUsed(step.bucketsUsed);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        "Array is sorted." +
          (step.writes > 0 ? ` (${step.writes} write(s) performed).` : " No writes needed.")
      );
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
    setWrites(step.writes);
    setPasses(step.passes);
    setBucketsUsed(step.bucketsUsed);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, algorithmState]);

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
            Bucket Sort Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Distribute elements into buckets, sort each bucket individually,
            then concatenate. Works best with uniformly distributed data.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={array.join(",")}
              onChange={handleArrayInputChange}
              placeholder="e.g. 50, 30, 40, 10, 20"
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

            {currentStep?.distributionTarget != null && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Bucket {currentStep.distributionTarget}:</span>
                <span className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  arr[{currentStep.distributionSource}] = {array[currentStep.distributionSource ?? 0]}
                </span>
              </div>
            )}

            {currentStep?.bucketSorting != null && (
              <div className="mt-2 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Sorting bucket {currentStep.bucketSorting}</span>
              </div>
            )}
          </div>

          {currentStep && (
            <StepExplanationCard
              operation={
                currentStep.result === "completed"
                  ? "Bucket Sort Complete"
                  : "Distribute, Sort Buckets & Gather"
              }
              why="Bucket Sort groups nearby values into range buckets, sorts each small bucket, and concatenates them in order."
              details={[
                currentStep.explanation,
                `Passes = ${currentStep.passes}, buckets used = ${currentStep.bucketsUsed}, writes = ${currentStep.writes}.`,
              ]}
              stateLabel="Current array"
              stateValue={`[${currentStep.array.join(", ")}]`}
              nextStep={
                currentStep.result === "completed"
                  ? "All buckets are gathered in ascending order."
                  : "Continue distributing, sorting, or gathering bucket elements."
              }
              timeComplexity="O(n + k) avg"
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
                  Writes
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{writes}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Buckets Used
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{bucketsUsed}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Passes
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{passes}</p>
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
                  Best case
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n + k)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Uniformly distributed data
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Average case
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n + k)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Uniformly distributed data
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Worst case
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n²)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  All elements in one bucket
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n + k)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  n buckets of size k
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Stable / In-place
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">
                  Yes / No
                </p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Stable: insertion sort preserves order. Not in-place: needs buckets.
                </p>
              </div>
            </div>
          </div>
        </section>

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["bucket-sort"]} />
      </div>
    </main>
  );
}
