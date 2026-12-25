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

type HeapSortStep = {
  array: number[];
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  >;
  comparisons: number;
  swaps: number;
  heapifyCount: number;
  extractedCount: number;
  heapSize: number | null;
  parentIndex: number | null;
  leftChildIndex: number | null;
  rightChildIndex: number | null;
  largestIndex: number | null;
  stage: "build" | "extract" | null;
  phase:
    | "build-heap"
    | "heapify-start"
    | "compare"
    | "swap"
    | "heapify-complete"
    | "extract"
    | "reduce-heap"
    | "completed";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: arr, n",
  "buildHeap(arr, n)",
  "for i = n - 1 down to 1:",
  "    swap(arr[0], arr[i])",
  "    heapSize = i",
  "    heapify(arr, 0, heapSize)",
  "return arr",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "buildHeap(arr, n)",
  1: "for i = n - 1 down to 1:",
  2: "    swap(arr[0], arr[i])",
  3: "    heapSize = i",
  4: "    heapify(arr, 0, heapSize)",
  5: "return arr",
};

function generateSteps(array: number[]): HeapSortStep[] {
  const steps: HeapSortStep[] = [];
  let stepIndex = 0;
  const sortedPositions: number[] = [];

  const addStep = ({
    array: stepArray,
    cellStates,
    comparisons,
    swaps,
    heapifyCount,
    extractedCount,
    heapSize,
    parentIndex,
    leftChildIndex,
    rightChildIndex,
    largestIndex,
    stage,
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
    heapifyCount: number;
    extractedCount: number;
    heapSize: number | null;
    parentIndex: number | null;
    leftChildIndex: number | null;
    rightChildIndex: number | null;
    largestIndex: number | null;
    stage: "build" | "extract" | null;
    phase: HeapSortStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      array: [...stepArray],
      cellStates: { ...cellStates },
      comparisons,
      swaps,
      heapifyCount,
      extractedCount,
      heapSize,
      parentIndex,
      leftChildIndex,
      rightChildIndex,
      largestIndex,
      stage,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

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
    for (const p of sortedPositions) {
      states[p] = "sorted";
    }
    return { ...states, ...overrides };
  };

  // Initial state
  addStep({
    array,
    cellStates: {},
    comparisons: 0,
    swaps: 0,
    heapifyCount: 0,
    extractedCount: 0,
    heapSize: null,
    parentIndex: null,
    leftChildIndex: null,
    rightChildIndex: null,
    largestIndex: null,
    stage: null,
    phase: "build-heap",
    explanation:
      "Start Heap Sort. Build a max heap, then repeatedly extract the root into the sorted suffix.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  if (array.length <= 1) {
    addStep({
      array,
      cellStates: array.length > 0 ? { [0]: "sorted" } : {},
      comparisons: 0,
      swaps: 0,
      heapifyCount: 0,
      extractedCount: array.length > 0 ? 1 : 0,
      heapSize: array.length > 0 ? array.length : null,
      parentIndex: null,
      leftChildIndex: null,
      rightChildIndex: null,
      largestIndex: null,
      stage: null,
      phase: "completed",
      explanation: `Array has ${array.length} element(s). Already sorted.`,
      pseudocodeLine: pseudocodeLineByStep[5],
      result: "completed",
    });
    return steps;
  }

  const arr = [...array];
  const n = arr.length;
  let totalComparisons = 0;
  let totalSwaps = 0;
  let totalHeapifyCount = 0;
  let totalExtractedCount = 0;

  function heapify(workingArray: number[], i: number, heapSize: number): void {
    let current = i;
    let heapifySteps = 0;

    while (true) {
      let largest = current;
      const left = 2 * current + 1;
      const right = 2 * current + 2;

      // Heapify start step
      heapifySteps += 1;
      totalHeapifyCount += 1;

      addStep({
        array: workingArray,
        cellStates: cellStatesWithSorted({
          [current]: "active",
        }),
        comparisons: totalComparisons,
        swaps: totalSwaps,
        heapifyCount: totalHeapifyCount,
        extractedCount: totalExtractedCount,
        heapSize,
        parentIndex: current,
        leftChildIndex: left < heapSize ? left : null,
        rightChildIndex: right < heapSize ? right : null,
        largestIndex: null,
        stage: "build",
        phase: "heapify-start",
        explanation: `Heapify at index ${current} (value ${workingArray[current]}). Heap size: ${heapSize}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
      });

      // Compare left child
      if (left < heapSize) {
        totalComparisons += 1;
        if (workingArray[left] > workingArray[largest]) {
          largest = left;
        }

        addStep({
          array: workingArray,
          cellStates: cellStatesWithSorted({
            [current]: "active",
            [left]: "comparing",
          }),
          comparisons: totalComparisons,
          swaps: totalSwaps,
          heapifyCount: totalHeapifyCount,
          extractedCount: totalExtractedCount,
          heapSize,
          parentIndex: current,
          leftChildIndex: left,
          rightChildIndex: right < heapSize ? right : null,
          largestIndex: largest,
          stage: "build",
          phase: "compare",
          explanation: `Compare left child arr[${left}] = ${workingArray[left]} with largest candidate arr[${largest}] = ${workingArray[largest]}.`,
          pseudocodeLine: pseudocodeLineByStep[4],
          result: "running",
        });
      }

      // Compare right child
      if (right < heapSize) {
        totalComparisons += 1;
        if (workingArray[right] > workingArray[largest]) {
          largest = right;
        }

        addStep({
          array: workingArray,
          cellStates: cellStatesWithSorted({
            [current]: "active",
            [right]: "comparing",
          }),
          comparisons: totalComparisons,
          swaps: totalSwaps,
          heapifyCount: totalHeapifyCount,
          extractedCount: totalExtractedCount,
          heapSize,
          parentIndex: current,
          leftChildIndex: left < heapSize ? left : null,
          rightChildIndex: right,
          largestIndex: largest,
          stage: "build",
          phase: "compare",
          explanation: `Compare right child arr[${right}] = ${workingArray[right]} with largest candidate arr[${largest}] = ${workingArray[largest]}.`,
          pseudocodeLine: pseudocodeLineByStep[4],
          result: "running",
        });
      }

      if (largest === current) {
        // Heapify complete for this subtree
        addStep({
          array: workingArray,
          cellStates: cellStatesWithSorted({
            [current]: "active",
          }),
          comparisons: totalComparisons,
          swaps: totalSwaps,
          heapifyCount: totalHeapifyCount,
          extractedCount: totalExtractedCount,
          heapSize,
          parentIndex: current,
          leftChildIndex: left < heapSize ? left : null,
          rightChildIndex: right < heapSize ? right : null,
          largestIndex: current,
          stage: "build",
          phase: "heapify-complete",
          explanation: `Heapify complete at index ${current}. Value ${workingArray[current]} is in correct position for this subtree.`,
          pseudocodeLine: pseudocodeLineByStep[4],
          result: "running",
        });
        break;
      }

      // Swap parent with largest child
      totalSwaps += 1;
      [workingArray[current], workingArray[largest]] = [
        workingArray[largest],
        workingArray[current],
      ];

      addStep({
        array: workingArray,
        cellStates: cellStatesWithSorted({
          [current]: "swapping",
          [largest]: "swapping",
        }),
        comparisons: totalComparisons,
        swaps: totalSwaps,
        heapifyCount: totalHeapifyCount,
        extractedCount: totalExtractedCount,
        heapSize,
        parentIndex: current,
        leftChildIndex: left < heapSize ? left : null,
        rightChildIndex: right < heapSize ? right : null,
        largestIndex: largest,
        stage: "build",
        phase: "swap",
        explanation: `Swap arr[${current}] = ${workingArray[largest]} with arr[${largest}] = ${workingArray[current]}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
      });

      current = largest;
    }
  }

  // Build Max Heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i -= 1) {
    addStep({
      array: arr,
      cellStates: cellStatesWithSorted({
        [i]: "active",
      }),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      heapifyCount: totalHeapifyCount,
      extractedCount: totalExtractedCount,
      heapSize: n,
      parentIndex: i,
      leftChildIndex: 2 * i + 1 < n ? 2 * i + 1 : null,
      rightChildIndex: 2 * i + 2 < n ? 2 * i + 2 : null,
      largestIndex: null,
      stage: "build",
      phase: "build-heap",
      explanation: `Build max heap: heapify index ${i} (value ${arr[i]}).`,
      pseudocodeLine: pseudocodeLineByStep[0],
      result: "running",
    });

    heapify(arr, i, n);
  }

  // Extract phase
  for (let i = n - 1; i >= 1; i -= 1) {
    // Extract step: swap root with last element
    addStep({
      array: arr,
      cellStates: cellStatesWithSorted({
        [0]: "active",
        [i]: "active",
      }),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      heapifyCount: totalHeapifyCount,
      extractedCount: totalExtractedCount,
      heapSize: i + 1,
      parentIndex: 0,
      leftChildIndex: 1 < i + 1 ? 1 : null,
      rightChildIndex: 2 < i + 1 ? 2 : null,
      largestIndex: null,
      stage: "extract",
      phase: "extract",
      explanation: `Extract max: swap root arr[0] = ${arr[0]} with last element arr[${i}] = ${arr[i]}.`,
      pseudocodeLine: pseudocodeLineByStep[1],
      result: "running",
    });

    totalSwaps += 1;
    [arr[0], arr[i]] = [arr[i], arr[0]];

    addStep({
      array: arr,
      cellStates: cellStatesWithSorted({
        [0]: "swapping",
        [i]: "swapping",
      }),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      heapifyCount: totalHeapifyCount,
      extractedCount: totalExtractedCount,
      heapSize: i + 1,
      parentIndex: 0,
      leftChildIndex: 1 < i + 1 ? 1 : null,
      rightChildIndex: 2 < i + 1 ? 2 : null,
      largestIndex: null,
      stage: "extract",
      phase: "extract",
      explanation: `Swap complete. arr[${i}] = ${arr[i]} is now in its final sorted position.`,
      pseudocodeLine: pseudocodeLineByStep[1],
      result: "running",
    });

    // Reduce heap size and mark as sorted
    totalExtractedCount += 1;
    sortedPositions.push(i);

    addStep({
      array: arr,
      cellStates: cellStatesWithSorted({
        [i]: "sorted",
      }),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      heapifyCount: totalHeapifyCount,
      extractedCount: totalExtractedCount,
      heapSize: i,
      parentIndex: null,
      leftChildIndex: null,
      rightChildIndex: null,
      largestIndex: null,
      stage: "extract",
      phase: "reduce-heap",
      explanation: `Reduce heap size to ${i}. Element ${arr[i]} is finalized at index ${i}. Sorted suffix: [${i}, ${n - 1}].`,
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "running",
    });

    // Heapify the new root
    addStep({
      array: arr,
      cellStates: cellStatesWithSorted({
        [0]: "active",
      }),
      comparisons: totalComparisons,
      swaps: totalSwaps,
      heapifyCount: totalHeapifyCount,
      extractedCount: totalExtractedCount,
      heapSize: i,
      parentIndex: 0,
      leftChildIndex: 1 < i ? 1 : null,
      rightChildIndex: 2 < i ? 2 : null,
      largestIndex: null,
      stage: "extract",
      phase: "heapify-start",
      explanation: `Heapify new root at index 0 (value ${arr[0]}). Heap size: ${i}.`,
      pseudocodeLine: pseudocodeLineByStep[3],
      result: "running",
    });

    heapify(arr, 0, i);
  }

  // Final completed state
  addStep({
    array: arr,
    cellStates: cellStatesWithSorted({}),
    comparisons: totalComparisons,
    swaps: totalSwaps,
    heapifyCount: totalHeapifyCount,
    extractedCount: totalExtractedCount,
    heapSize: null,
    parentIndex: null,
    leftChildIndex: null,
    rightChildIndex: null,
    largestIndex: null,
    stage: null,
    phase: "completed",
    explanation: "All extractions complete. Array is fully sorted.",
    pseudocodeLine: pseudocodeLineByStep[5],
    result: "completed",
  });

  return steps;
}

export default function HeapSortPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<HeapSortStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const [heapifyCount, setHeapifyCount] = useState(0);
  const [extractedCount, setExtractedCount] = useState(0);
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
    setHeapifyCount(0);
    setExtractedCount(0);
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
      setHeapifyCount(step.heapifyCount);
      setExtractedCount(step.extractedCount);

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
    setHeapifyCount(step.heapifyCount);
    setExtractedCount(step.extractedCount);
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
    setHeapifyCount(step.heapifyCount);
    setExtractedCount(step.extractedCount);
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

  const heapSize = currentStep?.heapSize;
  const showSortedSuffix = currentStep?.extractedCount != null && currentStep.extractedCount > 0;

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Heap Sort Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Build a max heap, repeatedly extract the root into the sorted suffix,
            and restore the heap. In-place, not stable, O(n log n).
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
              <h2 className="text-lg font-semibold text-[#4B5320]">Array & Heap Tree</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Current length: {array.length}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F] mb-2">
                  Array Visualization
                </p>
                <ArrayCanvas cells={array} cellStates={currentStep?.cellStates ?? {}} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F] mb-2">
                  Binary Heap Tree
                </p>
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-4 min-h-[200px] overflow-auto">
                  {array.length === 0 ? (
                    <p className="text-sm text-[#556B2F]">Array is empty.</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      {array.map((value, index) => {
                        const state = currentStep?.cellStates?.[index] ?? "default";
                        const isSorted = state === "sorted";
                        const isActive = state === "active";
                        const isComparing = state === "comparing";
                        const isSwapping = state === "swapping";
                        const nodeStyle: React.CSSProperties = {
                          padding: "4px 8px",
                          margin: "2px 0",
                          borderRadius: "6px",
                          border: "1px solid",
                          textAlign: "center",
                          fontSize: "12px",
                          fontWeight: "600",
                          backgroundColor:
                            state === "default"
                              ? "#F7F1DD"
                              : state === "comparing"
                                ? "#F1E8C7"
                                : state === "active"
                                  ? "#AAB76A"
                                  : state === "swapping"
                                    ? "#FED66A"
                                    : "#F1E8C7",
                          borderColor:
                            state === "default"
                              ? "#D8CCA3"
                              : state === "comparing"
                                ? "#7D8F3B"
                                : state === "active"
                                  ? "#556B2F"
                                  : state === "swapping"
                                    ? "#AAB76A"
                                    : "#7D8F3B",
                          color:
                            state === "active" ? "#ffffff" : "#4B5320",
                        };
                        return (
                          <div key={index} style={nodeStyle}>
                            <div>{value}</div>
                            <div style={{ fontSize: "10px", opacity: 0.7 }}>
                              idx {index}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {currentStep?.heapSize != null && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Heap size:</span>
                <span className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  {currentStep.heapSize}
                </span>
              </div>
            )}

            {currentStep?.parentIndex != null && (
              <div className="mt-2 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Parent:</span>
                <span className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  index {currentStep.parentIndex} (value {array[currentStep.parentIndex] ?? "—"})
                </span>
                {currentStep.leftChildIndex != null && (
                  <span className="ml-2">
                    <span className="font-semibold">Left:</span>
                    <span className="rounded-xl border border-[#7D8F3B] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                      index {currentStep.leftChildIndex} (value {array[currentStep.leftChildIndex] ?? "—"})
                    </span>
                  </span>
                )}
                {currentStep.rightChildIndex != null && (
                  <span className="ml-2">
                    <span className="font-semibold">Right:</span>
                    <span className="rounded-xl border border-[#7D8F3B] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                      index {currentStep.rightChildIndex} (value {array[currentStep.rightChildIndex] ?? "—"})
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>

          {currentStep && (
            <StepExplanationCard
              operation={
                currentStep.result === "completed"
                  ? "Heap Sort Complete"
                  : "Build Max-Heap & Extract Max"
              }
              why="Heap Sort keeps the largest remaining element at index 0, swaps it to the sorted end, and restores the max-heap."
              details={[
                currentStep.explanation,
                `Comparisons = ${currentStep.comparisons}, swaps = ${currentStep.swaps}, heapify calls = ${currentStep.heapifyCount}.`,
              ]}
              stateLabel="Current array"
              stateValue={`[${currentStep.array.join(", ")}]`}
              nextStep={
                currentStep.result === "completed"
                  ? "All elements are extracted in ascending order."
                  : "Sift down to restore max-heap or extract the next root."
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
                  Heapify
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{heapifyCount}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Extracted
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{extractedCount}</p>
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
                  Build heap
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Bottom-up heap construction
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Total (best / avg / worst)
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  All inputs perform same work
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Auxiliary space
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(1)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Iterative, in-place
                </p>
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

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["heap-sort"]} />
      </div>
    </main>
  );
}
