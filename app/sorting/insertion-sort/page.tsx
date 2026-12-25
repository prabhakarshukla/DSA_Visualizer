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

type InsertionSortStep = {
  array: number[];
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "sorted" | "swapping"
  >;
  comparisons: number;
  shifts: number;
  pass: number;
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
  keyValue: number | null;
  keyPosition: number | null;
};

const pseudocode: string[] = [
  "Input: arr, n",
  "for i = 1 to n - 1:",
  "    key = arr[i]",
  "    j = i - 1",
  "    while j >= 0 and arr[j] > key:",
  "        arr[j + 1] = arr[j]",
  "        j = j - 1",
  "    arr[j + 1] = key",
  "return arr",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "for i = 1 to n - 1:",
  1: "    key = arr[i]",
  2: "    j = i - 1",
  3: "    while j >= 0 and arr[j] > key:",
  4: "        arr[j + 1] = arr[j]",
  5: "        j = j - 1",
  6: "    arr[j + 1] = key",
  7: "return arr",
};

function generateSteps(array: number[]): InsertionSortStep[] {
  const steps: InsertionSortStep[] = [];
  let stepIndex = 0;

  const addStep = ({
    array: stepArray,
    cellStates,
    comparisons,
    shifts,
    pass,
    explanation,
    pseudocodeLine,
    result,
    keyValue,
    keyPosition,
  }: {
    array: number[];
    cellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    >;
    comparisons: number;
    shifts: number;
    pass: number;
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
    keyValue: number | null;
    keyPosition: number | null;
  }) => {
    steps.push({
      array: [...stepArray],
      cellStates,
      comparisons,
      shifts,
      pass,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
      keyValue: keyValue,
      keyPosition,
    });
    stepIndex += 1;
  };

  // Initial state
  addStep({
    array,
    cellStates: {},
    comparisons: 0,
    shifts: 0,
    pass: 0,
    explanation: "Start Insertion Sort. Build sorted prefix from left to right.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
    keyValue: null,
    keyPosition: null,
  });

  if (array.length <= 1) {
    addStep({
      array,
      cellStates: {},
      comparisons: 0,
      shifts: 0,
      pass: 0,
      explanation: `Array has ${array.length} element(s). Already sorted.`,
      pseudocodeLine: "return arr",
      result: "completed",
      keyValue: null,
      keyPosition: null,
    });
    return steps;
  }

  const arr = [...array];
  const n = arr.length;
  let totalComparisons = 0;
  let totalShifts = 0;

  for (let i = 1; i < n; i += 1) {
    const key = arr[i];
    let j = i - 1;

    // Pass start: mark current outer-loop position as active (key position)
    const passStartCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    for (let k = 0; k < i; k += 1) {
      passStartCellStates[k] = "sorted";
    }
    passStartCellStates[i] = "active";

    addStep({
      array: arr,
      cellStates: passStartCellStates,
      comparisons: totalComparisons,
      shifts: totalShifts,
      pass: i,
      explanation: `Pass ${i}: select key = arr[${i}] = ${key} and insert into sorted portion.`,
      pseudocodeLine: pseudocodeLineByStep[1],
      result: "running",
      keyValue: key,
      keyPosition: i,
    });

    while (j >= 0 && arr[j] > key) {
      // Comparison step
      const compareCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k = 0; k < i; k += 1) {
        compareCellStates[k] = "sorted";
      }
      compareCellStates[i] = "active";
      compareCellStates[j] = "comparing";

      totalComparisons += 1;

      addStep({
        array: arr,
        cellStates: compareCellStates,
        comparisons: totalComparisons,
        shifts: totalShifts,
        pass: i,
        explanation: `Compare arr[${j}] = ${arr[j]} with key = ${key}.`,
        pseudocodeLine: pseudocodeLineByStep[3],
        result: "running",
        keyValue: key,
        keyPosition: i,
      });

      // Shift step
      const shiftCellStates: Record<
        number,
        "default" | "comparing" | "active" | "sorted" | "swapping"
      > = {};
      for (let k = 0; k < i; k += 1) {
        shiftCellStates[k] = "sorted";
      }
      shiftCellStates[j] = "swapping";
      shiftCellStates[j + 1] = "swapping";
      // Position i (original key position) is overwritten when j + 1 === i.
      // Do not mark it as active since the key has been moved out.
      if (j + 1 !== i) {
        shiftCellStates[i] = "default";
      }

      arr[j + 1] = arr[j];
      totalShifts += 1;

      addStep({
        array: arr,
        cellStates: shiftCellStates,
        comparisons: totalComparisons,
        shifts: totalShifts,
        pass: i,
        explanation: `Shift arr[${j}] = ${arr[j]} to position ${j + 1}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
        keyValue: key,
        keyPosition: i,
      });

      j -= 1;
    }

    // Insert key at position j + 1
    arr[j + 1] = key;

    const insertCellStates: Record<
      number,
      "default" | "comparing" | "active" | "sorted" | "swapping"
    > = {};
    for (let k = 0; k <= i; k += 1) {
      insertCellStates[k] = "sorted";
    }
    insertCellStates[j + 1] = "active";

    addStep({
      array: arr,
      cellStates: insertCellStates,
      comparisons: totalComparisons,
      shifts: totalShifts,
      pass: i,
      explanation: `Insert key = ${key} at position ${j + 1}.`,
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "running",
      keyValue: key,
      keyPosition: j + 1,
    });
  }

  addStep({
    array: arr,
    cellStates: {},
    comparisons: totalComparisons,
    shifts: totalShifts,
    pass: n - 1,
    explanation: "All passes complete. Array is fully sorted.",
    pseudocodeLine: "return arr",
    result: "completed",
    keyValue: null,
    keyPosition: null,
  });

  return steps;
}

export default function InsertionSortPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<InsertionSortStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [shifts, setShifts] = useState(0);
  const [passes, setPasses] = useState(0);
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
    setShifts(0);
    setPasses(0);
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
      setShifts(step.shifts);
      setPasses(step.pass);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          "Array is sorted." +
            (step.shifts > 0 ? ` (${step.shifts} shift(s) performed).` : " No shifts needed.")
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
    setShifts(step.shifts);
    setPasses(step.pass);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        "Array is sorted." +
          (step.shifts > 0 ? ` (${step.shifts} shift(s) performed).` : " No shifts needed.")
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
    setShifts(step.shifts);
    setPasses(step.pass);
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
            Insertion Sort Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Build a sorted portion one element at a time. Take each element as
            a key, shift larger elements right, and insert the key in place.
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

            {currentStep?.keyValue != null && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[#4B5320]">
                <span className="font-semibold">Key:</span>
                <span className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 font-mono">
                  {currentStep.keyValue}
                </span>
                <span className="text-xs opacity-70">at index {currentStep.keyPosition}</span>
              </div>
            )}
          </div>

          {currentStep && (
            <StepExplanationCard
              operation={
                currentStep.result === "completed"
                  ? "Sorting Complete"
                  : "Insert Key into Sorted Prefix"
              }
              why="Insertion Sort shifts larger elements one position right so the current key fits into its sorted spot."
              details={[
                currentStep.explanation,
                `Pass ${currentStep.pass}: comparisons = ${currentStep.comparisons}, shifts = ${currentStep.shifts}.`,
              ]}
              stateLabel="Current array"
              stateValue={`[${currentStep.array.join(", ")}]`}
              nextStep={
                currentStep.result === "completed"
                  ? "All elements are inserted in sorted order."
                  : "Compare or shift the next element in the sorted prefix."
              }
              timeComplexity="O(n²) worst / O(n) best"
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
                  Shifts
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{shifts}</p>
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Already sorted (no shifts)
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Average / Worst case
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n²)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Random or reverse sorted
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(1)</p>
                <p className="mt-1 text-xs text-[#7A8650]">In-place sorting</p>
              </div>
            </div>
          </div>
        </section>

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["insertion-sort"]} />
      </div>
    </main>
  );
}
