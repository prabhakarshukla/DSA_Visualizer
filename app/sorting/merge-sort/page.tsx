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

type MergeSortStep = {
  array: number[];
  auxArray: number[] | null;
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  >;
  auxCellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  >;
  comparisons: number;
  writes: number;
  merges: number;
  rangeStart: number | null;
  rangeEnd: number | null;
  mid: number | null;
  leftIdx: number | null;
  rightIdx: number | null;
  writeIdx: number | null;
  phase:
    | "divide"
    | "base"
    | "compare"
    | "copy-to-aux"
    | "copy-back"
    | "merge-complete"
    | "completed";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: arr, left, right",
  "if left < right:",
  "    mid = (left + right) / 2",
  "    mergeSort(arr, left, mid)",
  "    mergeSort(arr, mid + 1, right)",
  "    merge(arr, left, mid, right)",
  "return arr",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "if left < right:",
  1: "    mid = (left + right) / 2",
  2: "    mergeSort(arr, left, mid)",
  3: "    mergeSort(arr, mid + 1, right)",
  4: "    merge(arr, left, mid, right)",
  5: "return arr",
};

function generateSteps(array: number[]): MergeSortStep[] {
  const steps: MergeSortStep[] = [];
  let stepIndex = 0;

  const addStep = ({
    array: stepArray,
    auxArray: stepAuxArray,
    cellStates,
    auxCellStates,
    comparisons,
    writes,
    merges,
    rangeStart,
    rangeEnd,
    mid,
    leftIdx,
    rightIdx,
    writeIdx,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    array: number[];
    auxArray: number[] | null;
    cellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    >;
    auxCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    >;
    comparisons: number;
    writes: number;
    merges: number;
    rangeStart: number | null;
    rangeEnd: number | null;
    mid: number | null;
    leftIdx: number | null;
    rightIdx: number | null;
    writeIdx: number | null;
    phase: MergeSortStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      array: [...stepArray],
      auxArray: stepAuxArray ? [...stepAuxArray] : null,
      cellStates: { ...cellStates },
      auxCellStates: { ...auxCellStates },
      comparisons,
      writes,
      merges,
      rangeStart,
      rangeEnd,
      mid,
      leftIdx,
      rightIdx,
      writeIdx,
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
    auxArray: null,
    cellStates: {},
    auxCellStates: {},
    comparisons: 0,
    writes: 0,
    merges: 0,
    rangeStart: null,
    rangeEnd: null,
    mid: null,
    leftIdx: null,
    rightIdx: null,
    writeIdx: null,
    phase: "divide",
    explanation: "Start Merge Sort. Recursively divide array into halves, then merge sorted halves.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  if (array.length <= 1) {
    addStep({
      array,
      auxArray: null,
      cellStates: {},
      auxCellStates: {},
      comparisons: 0,
      writes: 0,
      merges: 0,
      rangeStart: array.length > 0 ? 0 : null,
      rangeEnd: array.length > 0 ? array.length - 1 : null,
      mid: null,
      leftIdx: null,
      rightIdx: null,
      writeIdx: null,
      phase: "base",
      explanation: `Array has ${array.length} element(s). Already sorted.`,
      pseudocodeLine: pseudocodeLineByStep[5],
      result: "completed",
    });
    return steps;
  }

  const arr = [...array];
  const n = arr.length;
  let totalComparisons = 0;
  let totalWrites = 0;
  let totalMerges = 0;

  mergeSortRecursive(arr, 0, n - 1);

  addStep({
    array: arr,
    auxArray: null,
    cellStates: {},
    auxCellStates: {},
    comparisons: totalComparisons,
    writes: totalWrites,
    merges: totalMerges,
    rangeStart: null,
    rangeEnd: null,
    mid: null,
    leftIdx: null,
    rightIdx: null,
    writeIdx: null,
    phase: "completed",
    explanation: "All merges complete. Array is fully sorted.",
    pseudocodeLine: pseudocodeLineByStep[5],
    result: "completed",
  });

  return steps;

  function mergeSortRecursive(
    workingArray: number[],
    left: number,
    right: number
  ): void {
    if (left >= right) {
      // Base case: single element is already sorted
      const baseCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      baseCellStates[left] = "sorted";

      addStep({
        array: workingArray,
        auxArray: null,
        cellStates: baseCellStates,
        auxCellStates: {},
        comparisons: totalComparisons,
        writes: totalWrites,
        merges: totalMerges,
        rangeStart: left,
        rangeEnd: right,
        mid: null,
        leftIdx: null,
        rightIdx: null,
        writeIdx: null,
        phase: "base",
        explanation:
          left === right
            ? `Base case: single element at index ${left} is trivially sorted.`
            : `Empty range at index ${left}.`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "running",
      });
      return;
    }

    const mid = Math.floor((left + right) / 2);

    // Division step
    const divideCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    for (let k = left; k <= right; k += 1) {
      divideCellStates[k] = "active";
    }

    addStep({
      array: workingArray,
      auxArray: null,
      cellStates: divideCellStates,
      auxCellStates: {},
      comparisons: totalComparisons,
      writes: totalWrites,
      merges: totalMerges,
      rangeStart: left,
      rangeEnd: right,
      mid,
      leftIdx: null,
      rightIdx: null,
      writeIdx: null,
      phase: "divide",
      explanation: `Divide range [${left}, ${right}] at mid = ${mid}. Left: [${left}, ${mid}], Right: [${mid + 1}, ${right}].`,
      pseudocodeLine: pseudocodeLineByStep[1],
      result: "running",
    });

    // Recurse left half
    mergeSortRecursive(workingArray, left, mid);

    // Recurse right half
    mergeSortRecursive(workingArray, mid + 1, right);

    // Merge both halves
    merge(workingArray, left, mid, right);
  }

  function merge(
    workingArray: number[],
    left: number,
    mid: number,
    right: number
  ): void {
    const aux: number[] = [];
    let i = left;
    let j = mid + 1;
    let k = left;

    // Mark merge start: left and right subarrays highlighted
    const mergeStartCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    for (let k2 = left; k2 <= right; k2 += 1) {
      mergeStartCellStates[k2] = "default";
    }
    for (let k2 = left; k2 <= mid; k2 += 1) {
      mergeStartCellStates[k2] = "comparing";
    }
    for (let k2 = mid + 1; k2 <= right; k2 += 1) {
      mergeStartCellStates[k2] = "comparing";
    }

    const mergeStartAuxStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};

    addStep({
      array: workingArray,
      auxArray: aux,
      cellStates: mergeStartCellStates,
      auxCellStates: mergeStartAuxStates,
      comparisons: totalComparisons,
      writes: totalWrites,
      merges: totalMerges,
      rangeStart: left,
      rangeEnd: right,
      mid,
      leftIdx: i,
      rightIdx: j,
      writeIdx: k,
      phase: "compare",
      explanation: `Merge ranges [${left}, ${mid}] and [${mid + 1}, ${right}]. Compare arr[${i}] = ${workingArray[i]} with arr[${j}] = ${workingArray[j]}.`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "running",
    });

    while (i <= mid && j <= right) {
      totalComparisons += 1;

      // Comparison step
      const compareCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k2 = left; k2 <= right; k2 += 1) {
        compareCellStates[k2] = "default";
      }
      compareCellStates[i] = "comparing";
      compareCellStates[j] = "comparing";

      addStep({
        array: workingArray,
        auxArray: aux,
        cellStates: compareCellStates,
        auxCellStates: {},
        comparisons: totalComparisons,
        writes: totalWrites,
        merges: totalMerges,
        rangeStart: left,
        rangeEnd: right,
        mid,
        leftIdx: i,
        rightIdx: j,
        writeIdx: k,
        phase: "compare",
        explanation: `Compare arr[${i}] = ${workingArray[i]} with arr[${j}] = ${workingArray[j]}. Select ${workingArray[i] <= workingArray[j] ? `left (arr[${i}])` : `right (arr[${j}])`} (stable: <= picks left on equality).`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
      });

      if (workingArray[i] <= workingArray[j]) {
        // Copy left element to auxiliary array
        aux.push(workingArray[i]);
        totalWrites += 1;

        const copyLeftCellStates: Record<
          number,
          "default" | "comparing" | "active" | "sorted" | "swapping"
        > = {};
        for (let k2 = left; k2 <= right; k2 += 1) {
          copyLeftCellStates[k2] = "default";
        }
        copyLeftCellStates[i] = "swapping";
        copyLeftCellStates[k] = "active";

        const copyLeftAuxStates: Record<
          number,
          "default" | "comparing" | "active" | "sorted" | "swapping"
        > = {};
        for (let k2 = 0; k2 < aux.length; k2 += 1) {
          copyLeftAuxStates[k2] = "swapping";
        }

        addStep({
          array: workingArray,
          auxArray: aux,
          cellStates: copyLeftCellStates,
          auxCellStates: copyLeftAuxStates,
          comparisons: totalComparisons,
          writes: totalWrites,
          merges: totalMerges,
          rangeStart: left,
          rangeEnd: right,
          mid,
          leftIdx: i,
          rightIdx: j,
          writeIdx: k,
          phase: "copy-to-aux",
          explanation: `Copy arr[${i}] = ${workingArray[i]} to auxiliary position ${k}.`,
          pseudocodeLine: pseudocodeLineByStep[4],
          result: "running",
        });

        i += 1;
      } else {
        // Copy right element to auxiliary array
        aux.push(workingArray[j]);
        totalWrites += 1;

        const copyRightCellStates: Record<
          number,
          "default" | "comparing" | "active" | "sorted" | "swapping"
        > = {};
        for (let k2 = left; k2 <= right; k2 += 1) {
          copyRightCellStates[k2] = "default";
        }
        copyRightCellStates[j] = "swapping";
        copyRightCellStates[k] = "active";

        const copyRightAuxStates: Record<
          number,
          "default" | "comparing" | "active" | "sorted" | "swapping"
        > = {};
        for (let k2 = 0; k2 < aux.length; k2 += 1) {
          copyRightAuxStates[k2] = "swapping";
        }

        addStep({
          array: workingArray,
          auxArray: aux,
          cellStates: copyRightCellStates,
          auxCellStates: copyRightAuxStates,
          comparisons: totalComparisons,
          writes: totalWrites,
          merges: totalMerges,
          rangeStart: left,
          rangeEnd: right,
          mid,
          leftIdx: i,
          rightIdx: j,
          writeIdx: k,
          phase: "copy-to-aux",
          explanation: `Copy arr[${j}] = ${workingArray[j]} to auxiliary position ${k}.`,
          pseudocodeLine: pseudocodeLineByStep[4],
          result: "running",
        });

        j += 1;
      }

      k += 1;
    }

    // Copy remaining left elements
    while (i <= mid) {
      aux.push(workingArray[i]);
      totalWrites += 1;

      const remainingLeftCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k2 = left; k2 <= right; k2 += 1) {
        remainingLeftCellStates[k2] = "default";
      }
      remainingLeftCellStates[i] = "swapping";
      remainingLeftCellStates[k] = "active";

      const remainingLeftAuxStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k2 = 0; k2 < aux.length; k2 += 1) {
        remainingLeftAuxStates[k2] = "swapping";
      }

      addStep({
        array: workingArray,
        auxArray: aux,
        cellStates: remainingLeftCellStates,
        auxCellStates: remainingLeftAuxStates,
        comparisons: totalComparisons,
        writes: totalWrites,
        merges: totalMerges,
        rangeStart: left,
        rangeEnd: right,
        mid,
        leftIdx: i,
        rightIdx: j,
        writeIdx: k,
        phase: "copy-to-aux",
        explanation: `Copy remaining left element arr[${i}] = ${workingArray[i]} to auxiliary position ${k}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
      });

      i += 1;
      k += 1;
    }

    // Copy remaining right elements
    while (j <= right) {
      aux.push(workingArray[j]);
      totalWrites += 1;

      const remainingRightCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k2 = left; k2 <= right; k2 += 1) {
        remainingRightCellStates[k2] = "default";
      }
      remainingRightCellStates[j] = "swapping";
      remainingRightCellStates[k] = "active";

      const remainingRightAuxStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k2 = 0; k2 < aux.length; k2 += 1) {
        remainingRightAuxStates[k2] = "swapping";
      }

      addStep({
        array: workingArray,
        auxArray: aux,
        cellStates: remainingRightCellStates,
        auxCellStates: remainingRightAuxStates,
        comparisons: totalComparisons,
        writes: totalWrites,
        merges: totalMerges,
        rangeStart: left,
        rangeEnd: right,
        mid,
        leftIdx: i,
        rightIdx: j,
        writeIdx: k,
        phase: "copy-to-aux",
        explanation: `Copy remaining right element arr[${j}] = ${workingArray[j]} to auxiliary position ${k}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
      });

      j += 1;
      k += 1;
    }

    // Copy back from auxiliary array to main array
    for (let m = left; m <= right; m += 1) {
      workingArray[m] = aux[m - left];
      totalWrites += 1;

      const copyBackCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k2 = left; k2 <= right; k2 += 1) {
        copyBackCellStates[k2] = "swapping";
      }
      copyBackCellStates[m] = "active";

      const copyBackAuxStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k2 = 0; k2 < aux.length; k2 += 1) {
        copyBackAuxStates[k2] = "default";
      }

      addStep({
        array: workingArray,
        auxArray: aux,
        cellStates: copyBackCellStates,
        auxCellStates: copyBackAuxStates,
        comparisons: totalComparisons,
        writes: totalWrites,
        merges: totalMerges,
        rangeStart: left,
        rangeEnd: right,
        mid,
        leftIdx: null,
        rightIdx: null,
        writeIdx: m,
        phase: "copy-back",
        explanation: `Copy auxiliary position ${m - left} back to arr[${m}] = ${workingArray[m]}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
      });
    }

    totalMerges += 1;

    // Mark merged range as sorted
    const sortedCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    for (let k2 = left; k2 <= right; k2 += 1) {
      sortedCellStates[k2] = "sorted";
    }

    addStep({
      array: workingArray,
      auxArray: null,
      cellStates: sortedCellStates,
      auxCellStates: {},
      comparisons: totalComparisons,
      writes: totalWrites,
      merges: totalMerges,
      rangeStart: left,
      rangeEnd: right,
      mid,
      leftIdx: null,
      rightIdx: null,
      writeIdx: null,
      phase: "merge-complete",
      explanation: `Merge complete. Range [${left}, ${right}] is now sorted.`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "running",
    });
  }
}

export default function MergeSortPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<MergeSortStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [writes, setWrites] = useState(0);
  const [merges, setMerges] = useState(0);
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
    setMerges(0);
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
      setWrites(step.writes);
      setMerges(step.merges);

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
    setMerges(step.merges);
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
    setMerges(step.merges);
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

  const showAuxiliary =
    currentStep?.auxArray != null && currentStep.auxArray.length > 0;

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Merge Sort Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Divide the array in half, recursively sort each half, then merge the
            sorted halves back together. Stable, O(n log n), uses O(n) auxiliary space.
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
              <h2 className="text-lg font-semibold text-[#4B5320]">
                Main Array & Auxiliary Array
              </h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Current length: {array.length}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F] mb-2">
                  Main Array
                </p>
                <ArrayCanvas cells={array} cellStates={currentStep?.cellStates ?? {}} />
              </div>

              {showAuxiliary && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F] mb-2">
                    Auxiliary Array (merge buffer)
                  </p>
                  <ArrayCanvas
                    cells={currentStep.auxArray!}
                    cellStates={currentStep.auxCellStates ?? {}}
                  />
                </div>
              )}
            </div>

            {currentStep?.auxArray != null && currentStep.auxArray.length === 0 && (
              <div className="mt-2 rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-sm text-[#556B2F]">
                  Auxiliary array is empty (no merge in progress).
                </p>
              </div>
            )}
          </div>

          {currentStep && (
            <StepExplanationCard
              operation={
                currentStep.result === "completed"
                  ? "Merge Sort Complete"
                  : "Divide & Merge Sorted Halves"
              }
              why="Merge Sort splits subarrays in half and merges two already-sorted halves in linear time."
              details={[
                currentStep.explanation,
                `Comparisons = ${currentStep.comparisons}, writes = ${currentStep.writes}, merges = ${currentStep.merges}.`,
              ]}
              stateLabel="Current array"
              stateValue={`[${currentStep.array.join(", ")}]`}
              nextStep={
                currentStep.result === "completed"
                  ? "The entire array is sorted."
                  : "Continue merging the next smaller front element."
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
                  Writes
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{writes}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Merges
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{merges}</p>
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
                  Always divides and merges
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Average / Worst case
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Temporary merge buffer</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Stable / In-place
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">
                  Yes / No
                </p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Stable: &lt;= picks left on tie. Not in-place: needs aux array.
                </p>
              </div>
            </div>
          </div>
        </section>

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["merge-sort"]} />
      </div>
    </main>
  );
}
