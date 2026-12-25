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

type QuickSortStep = {
  array: number[];
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  >;
  comparisons: number;
  swaps: number;
  partitions: number;
  low: number | null;
  high: number | null;
  pivotIndex: number | null;
  pivotValue: number | null;
  i: number | null;
  j: number | null;
  depth: number;
  phase:
    | "divide"
    | "base"
    | "pivot-selected"
    | "compare"
    | "boundary-move"
    | "swap"
    | "pivot-place"
    | "pivot-finalized"
    | "recurse-left"
    | "recurse-right"
    | "completed";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
  sortedPivots: number[];
};

const pseudocode: string[] = [
  "Input: arr, low, high",
  "if low < high:",
  "    pivotIndex = partition(arr, low, high)",
  "    quickSort(arr, low, pivotIndex - 1)",
  "    quickSort(arr, pivotIndex + 1, high)",
  "return arr",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "if low < high:",
  1: "    pivotIndex = partition(arr, low, high)",
  2: "    quickSort(arr, low, pivotIndex - 1)",
  3: "    quickSort(arr, pivotIndex + 1, high)",
  4: "return arr",
};

function generateSteps(array: number[]): QuickSortStep[] {
  const steps: QuickSortStep[] = [];
  let stepIndex = 0;
  const sortedPivots: number[] = [];

  const addStep = ({
    array: stepArray,
    cellStates,
    comparisons,
    swaps,
    partitions,
    low,
    high,
    pivotIndex,
    pivotValue,
    i,
    j,
    depth,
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
    swaps: number;
    partitions: number;
    low: number | null;
    high: number | null;
    pivotIndex: number | null;
    pivotValue: number | null;
    i: number | null;
    j: number | null;
    depth: number;
    phase: QuickSortStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
    sortedPivots: number[];
  }) => {
    steps.push({
      array: [...stepArray],
      cellStates: { ...cellStates },
      comparisons,
      swaps,
      partitions,
      low,
      high,
      pivotIndex,
      pivotValue,
      i,
      j,
      depth,
      phase,
      explanation,
      pseudocodeLine,
      result,
      sortedPivots: [...sortedPivots],
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Initial state
  addStep({
    array,
    cellStates: {},
    comparisons: 0,
    swaps: 0,
    partitions: 0,
    low: null,
    high: null,
    pivotIndex: null,
    pivotValue: null,
    i: null,
    j: null,
    depth: 0,
    phase: "divide",
    explanation: "Start Quick Sort. Pick a pivot, partition around it, then recurse on both sides.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
    sortedPivots: [...sortedPivots],
  });

  if (array.length <= 1) {
    addStep({
      array,
      cellStates: {},
      comparisons: 0,
      swaps: 0,
      partitions: 0,
      low: array.length > 0 ? 0 : null,
      high: array.length > 0 ? array.length - 1 : null,
      pivotIndex: null,
      pivotValue: null,
      i: null,
      j: null,
      depth: 0,
      phase: "base",
      explanation: `Array has ${array.length} element(s). Already sorted.`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "completed",
      sortedPivots: [...sortedPivots],
    });
    return steps;
  }

  const arr = [...array];
  const n = arr.length;
  let totalComparisons = 0;
  let totalSwaps = 0;
  let totalPartitions = 0;

  const cellStatesWithSorted = (
    overrides: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {}
  ): Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  > => {
    const states: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    for (const p of sortedPivots) {
      states[p] = "sorted";
    }
    return { ...states, ...overrides };
  };

  quickSortRecursive(arr, 0, n - 1, 0);

  addStep({
    array: arr,
    cellStates: {},
    comparisons: totalComparisons,
    swaps: totalSwaps,
    partitions: totalPartitions,
    low: null,
    high: null,
    pivotIndex: null,
    pivotValue: null,
    i: null,
    j: null,
    depth: 0,
    phase: "completed",
    explanation: "All partitions complete. Array is fully sorted.",
    pseudocodeLine: pseudocodeLineByStep[4],
    result: "completed",
    sortedPivots: [...sortedPivots],
  });

  return steps;

  function quickSortRecursive(
    workingArray: number[],
    low: number,
    high: number,
    depth: number
  ): void {
    if (low >= high) {
      // Base case: single element is already sorted
      sortedPivots.push(low);

      addStep({
        array: workingArray,
        cellStates: cellStatesWithSorted({ [low]: "sorted" }),
        comparisons: totalComparisons,
        swaps: totalSwaps,
        partitions: totalPartitions,
        low,
        high,
        pivotIndex: null,
        pivotValue: null,
        i: null,
        j: null,
        depth,
        phase: "base",
        explanation:
          low === high
            ? `Base case: single element at index ${low} is trivially sorted.`
            : `Empty range at index ${low}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
        sortedPivots: [...sortedPivots],
      });
      return;
    }

    // New active range
    addStep({
      array: workingArray,
      cellStates: cellStatesWithSorted(
        Object.fromEntries(
          [...Array(high - low + 1).keys()].map((k) => [low + k, "active"])
        )
      ),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      partitions: totalPartitions,
      low,
      high,
      pivotIndex: null,
      pivotValue: null,
      i: null,
      j: null,
      depth,
      phase: "divide",
      explanation: `Partition range [${low}, ${high}]. Pick pivot = arr[${high}] = ${workingArray[high]}.`,
      pseudocodeLine: pseudocodeLineByStep[0],
      result: "running",
      sortedPivots: [...sortedPivots],
    });

    const pivotValue = workingArray[high];
    const pivotIndex = high;

    // Pivot selected
    addStep({
      array: workingArray,
      cellStates: cellStatesWithSorted({
        [pivotIndex]: "active",
      }),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      partitions: totalPartitions,
      low,
      high,
      pivotIndex,
      pivotValue,
      i: low - 1,
      j: low,
      depth,
      phase: "pivot-selected",
      explanation: `Pivot = ${pivotValue} at index ${pivotIndex}. Boundary i = ${low - 1}, scan pointer j = ${low}.`,
      pseudocodeLine: pseudocodeLineByStep[1],
      result: "running",
      sortedPivots: [...sortedPivots],
    });

    let i = low - 1;

    for (let j = low; j < high; j += 1) {
      // Comparison step
      totalComparisons += 1;

      addStep({
        array: workingArray,
        cellStates: cellStatesWithSorted({
          [pivotIndex]: "active",
          [j]: "comparing",
        }),
        comparisons: totalComparisons,
        swaps: totalSwaps,
        partitions: totalPartitions,
        low,
        high,
        pivotIndex,
        pivotValue,
        i,
        j,
        depth,
        phase: "compare",
        explanation: `Compare arr[${j}] = ${workingArray[j]} with pivot = ${pivotValue}.`,
        pseudocodeLine: pseudocodeLineByStep[1],
        result: "running",
        sortedPivots: [...sortedPivots],
      });

      if (workingArray[j] <= pivotValue) {
        i += 1;

        // Boundary move (i pointer advanced)
        addStep({
          array: workingArray,
          cellStates: cellStatesWithSorted({
            [pivotIndex]: "active",
            [i]: "active",
            [j]: "comparing",
          }),
          comparisons: totalComparisons,
          swaps: totalSwaps,
          partitions: totalPartitions,
          low,
          high,
          pivotIndex,
          pivotValue,
          i,
          j,
          depth,
          phase: "boundary-move",
          explanation: `arr[${j}] = ${workingArray[j]} <= pivot. Move boundary i from ${i - 1} to ${i}.`,
          pseudocodeLine: pseudocodeLineByStep[1],
          result: "running",
          sortedPivots: [...sortedPivots],
        });

        // Swap step (only if i !== j, i.e., not a self-swap)
        if (i !== j) {
          [workingArray[i], workingArray[j]] = [workingArray[j], workingArray[i]];
          totalSwaps += 1;

          addStep({
            array: workingArray,
            cellStates: cellStatesWithSorted({
              [pivotIndex]: "active",
              [i]: "swapping",
              [j]: "swapping",
            }),
            comparisons: totalComparisons,
            swaps: totalSwaps,
            partitions: totalPartitions,
            low,
            high,
            pivotIndex,
            pivotValue,
            i,
            j,
            depth,
            phase: "swap",
            explanation: `Swap arr[${i}] and arr[${j}].`,
            pseudocodeLine: pseudocodeLineByStep[1],
            result: "running",
            sortedPivots: [...sortedPivots],
          });
        }
      }
    }

    // Place pivot at its final position: swap arr[i + 1] with arr[high]
    const pivotPos = i + 1;

    if (pivotPos !== high) {
      [workingArray[pivotPos], workingArray[high]] = [
        workingArray[high],
        workingArray[pivotPos],
      ];
      totalSwaps += 1;

      addStep({
        array: workingArray,
        cellStates: cellStatesWithSorted({
          [pivotPos]: "swapping",
          [high]: "swapping",
        }),
        comparisons: totalComparisons,
        swaps: totalSwaps,
        partitions: totalPartitions,
        low,
        high,
        pivotIndex: pivotPos,
        pivotValue,
        i: null,
        j: null,
        depth,
        phase: "pivot-place",
        explanation: `Place pivot ${pivotValue} at its final position index ${pivotPos}.`,
        pseudocodeLine: pseudocodeLineByStep[1],
        result: "running",
        sortedPivots: [...sortedPivots],
      });
    } else {
      // Pivot already in final position (no swap needed)
      addStep({
        array: workingArray,
        cellStates: cellStatesWithSorted({
          [pivotPos]: "active",
        }),
        comparisons: totalComparisons,
        swaps: totalSwaps,
        partitions: totalPartitions,
        low,
        high,
        pivotIndex: pivotPos,
        pivotValue,
        i: null,
        j: null,
        depth,
        phase: "pivot-place",
        explanation: `Pivot ${pivotValue} already at final position index ${pivotPos}.`,
        pseudocodeLine: pseudocodeLineByStep[1],
        result: "running",
        sortedPivots: [...sortedPivots],
      });
    }

    totalPartitions += 1;

    // Pivot finalized — mark as sorted
    sortedPivots.push(pivotPos);

    addStep({
      array: workingArray,
      cellStates: cellStatesWithSorted({
        [pivotPos]: "sorted",
      }),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      partitions: totalPartitions,
      low,
      high,
      pivotIndex: pivotPos,
      pivotValue,
      i: null,
      j: null,
      depth,
      phase: "pivot-finalized",
      explanation: `Pivot ${pivotValue} finalized at index ${pivotPos}. Left: [${low}, ${pivotPos - 1}], Right: [${pivotPos + 1}, ${high}].`,
      pseudocodeLine: pseudocodeLineByStep[1],
      result: "running",
      sortedPivots: [...sortedPivots],
    });

    // Recurse left partition
    addStep({
      array: workingArray,
      cellStates: cellStatesWithSorted({}),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      partitions: totalPartitions,
      low: low,
      high: pivotPos - 1,
      pivotIndex: pivotPos,
      pivotValue,
      i: null,
      j: null,
      depth: depth + 1,
      phase: "recurse-left",
      explanation: `Recurse on left partition [${low}, ${pivotPos - 1}].`,
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "running",
      sortedPivots: [...sortedPivots],
    });

    quickSortRecursive(workingArray, low, pivotPos - 1, depth + 1);

    // Recurse right partition
    addStep({
      array: workingArray,
      cellStates: cellStatesWithSorted({}),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      partitions: totalPartitions,
      low: pivotPos + 1,
      high,
      pivotIndex: pivotPos,
      pivotValue,
      i: null,
      j: null,
      depth: depth + 1,
      phase: "recurse-right",
      explanation: `Recurse on right partition [${pivotPos + 1}, ${high}].`,
      pseudocodeLine: pseudocodeLineByStep[3],
      result: "running",
      sortedPivots: [...sortedPivots],
    });

    quickSortRecursive(workingArray, pivotPos + 1, high, depth + 1);
  }
}

export default function QuickSortPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<QuickSortStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const [partitions, setPartitions] = useState(0);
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
    setSwaps(0);
    setPartitions(0);
    setResultMessage(null);
  }, []);

  const handleGenerateRandomArray = useCallback(() => {
    if (isLocked) return;
    const count = 5 + Math.floor(Math.random() * 6);
    const newArray: number[] = [];
    for (let i = 0; i < count; i += 1) {
      newArray.push(1 + Math.floor(Math.random() * 50));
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
      setSwaps(step.swaps);
      setPartitions(step.partitions);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          "Array is sorted." +
            (step.swaps > 0 ? ` (${step.swaps} swap(s) performed).` : " No swaps needed.")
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
    setSwaps(step.swaps);
    setPartitions(step.partitions);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        "Array is sorted." +
          (step.swaps > 0 ? ` (${step.swaps} swap(s) performed).` : " No swaps needed.")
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
    setSwaps(step.swaps);
    setPartitions(step.partitions);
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
            Quick Sort Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Pick a pivot (last element), partition the array so smaller elements
            go left and larger go right, then recurse on both sides. In-place,
            not stable, O(n log n) average.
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
              <h2 className="text-lg font-semibold text-[#4B5320]">Array Visual Area</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Current length: {array.length}
              </div>
            </div>

            <div className="mt-4">
              <ArrayCanvas cells={array} cellStates={currentStep?.cellStates ?? {}} />
            </div>

            {currentStep && currentStep.pivotValue != null && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Pivot:</span>
                <span className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  {currentStep.pivotValue}
                </span>
                <span className="text-xs opacity-70">at index {currentStep.pivotIndex}</span>
              </div>
            )}

            {currentStep && currentStep.i != null && currentStep.j != null && (
              <div className="mt-2 flex items-center gap-2 text-sm text-[#556B2F]">
                <span className="font-semibold">Boundary i:</span>
                <span className="rounded-xl border border-[#7D8F3B] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  {currentStep.i}
                </span>
                <span className="font-semibold">Scan j:</span>
                <span className="rounded-xl border border-[#7D8F3B] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  {currentStep.j}
                </span>
              </div>
            )}
          </div>

          {currentStep && (
            <StepExplanationCard
              operation={
                currentStep.result === "completed"
                  ? "Quick Sort Complete"
                  : "Partition Around Pivot"
              }
              why="Quick Sort places elements <= pivot on the left and > pivot on the right so the pivot lands in its final sorted index."
              details={[
                currentStep.explanation,
                `Comparisons = ${currentStep.comparisons}, swaps = ${currentStep.swaps}, partitions = ${currentStep.partitions}.`,
              ]}
              stateLabel="Current array"
              stateValue={`[${currentStep.array.join(", ")}]`}
              nextStep={
                currentStep.result === "completed"
                  ? "All partitions are sorted."
                  : "Continue partitioning or recursively sort left/right subarrays."
              }
              timeComplexity="O(n log n) avg / O(n²) worst"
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
                  Swaps
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{swaps}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Partitions
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{partitions}</p>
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Balanced partitions
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Average case
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Random pivot splits
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Worst case
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n²)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Already sorted or reverse sorted
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Auxiliary space
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Recursion stack</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Stable / In-place
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">
                  No / Yes
                </p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Not stable: swaps can reorder equals. In-place: no aux array.
                </p>
              </div>
            </div>
          </div>
        </section>

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["quick-sort"]} />
      </div>
    </main>
  );
}
