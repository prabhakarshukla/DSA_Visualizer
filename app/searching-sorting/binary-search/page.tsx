"use client";

import Link from "next/link";
import { Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { useVoiceStepSync } from "@/components/voice/voice-provider";
import { SEARCHING_SORTING_BEGINNER_GUIDES } from "@/lib/learning/searching-sorting";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { ArrayCanvas } from "@/components/array-visualizer";
import { cn } from "@/lib/utils";

const defaultArray = [10, 20, 30, 40, 50];
const defaultTarget = 30;

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type BinarySearchStep = {
  array: number[];
  cellStates: Record<
    number,
    "default" | "comparing" | "active" | "found" | "eliminated"
  >;
  low: number | null;
  high: number | null;
  mid: number | null;
  foundIndex: number | null;
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "found" | "not-found" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: sorted arr, n, target",
  "low = 0, high = n - 1",
  "while low <= high:",
  "    mid = (low + high) / 2",
  "    if arr[mid] == target:",
  "        return mid",
  "    if target < arr[mid]:",
  "        high = mid - 1",
  "    else:",
  "        low = mid + 1",
  "return -1",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "low = 0, high = n - 1",
  1: "while low <= high:",
  2: "    mid = (low + high) / 2",
  3: "    if arr[mid] == target:",
  4: "    if target < arr[mid]:",
  5: "        high = mid - 1",
  6: "        low = mid + 1",
  7: "return -1",
};

function isSortedAscending(array: number[]): boolean {
  for (let i = 1; i < array.length; i += 1) {
    if (array[i] < array[i - 1]) return false;
  }
  return true;
}

function generateSteps(array: number[], target: number): BinarySearchStep[] {
  const steps: BinarySearchStep[] = [];
  let stepIndex = 0;

  const addStep = ({
    low,
    high,
    mid,
    foundIndex,
    cellStates,
    explanation,
    pseudocodeLine,
    result,
  }: {
    low: number | null;
    high: number | null;
    mid: number | null;
    foundIndex: number | null;
    cellStates: Record<
      number,
      "default" | "comparing" | "active" | "found" | "eliminated"
    >;
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "found" | "not-found" | null;
  }) => {
    steps.push({
      array: [...array],
      cellStates,
      low,
      high,
      mid,
      foundIndex,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Initial state
  addStep({
    low: 0,
    high: array.length - 1,
    mid: null,
    foundIndex: null,
    cellStates: {},
    explanation: "Initialize search range: low = 0, high = last index.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  if (array.length === 0) {
    addStep({
      low: null,
      high: null,
      mid: null,
      foundIndex: null,
      cellStates: {},
      explanation: "Array is empty. Target not found.",
      pseudocodeLine: "return -1",
      result: "not-found",
    });
    return steps;
  }

  let low = 0;
  let high = array.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    const cellStates: Record<
      number,
      "default" | "comparing" | "active" | "found" | "eliminated"
    > = {};

    // Mark cells outside current search range as eliminated
    for (let i = 0; i < array.length; i += 1) {
      if (i < low || i > high) {
        cellStates[i] = "eliminated";
      }
    }
    // Mark low and high as comparing (boundaries)
    cellStates[low] = "comparing";
    cellStates[high] = "comparing";
    // Mark mid as active (current comparison)
    cellStates[mid] = "active";

    addStep({
      low,
      high,
      mid,
      foundIndex: null,
      cellStates,
      explanation: `Compare middle element arr[${mid}] = ${array[mid]} with target ${target}.`,
      pseudocodeLine: pseudocodeLineByStep[3],
      result: "running",
    });

    if (array[mid] === target) {
      cellStates[mid] = "found";
      addStep({
        low,
        high,
        mid,
        foundIndex: mid,
        cellStates,
        explanation: `Found target ${target} at index ${mid}.`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "found",
      });
      return steps;
    }

    if (target < array[mid]) {
      // Eliminate right half (mid + 1 to high)
      addStep({
        low,
        high,
        mid,
        foundIndex: null,
        cellStates,
        explanation: `Target ${target} < arr[${mid}]. Eliminate right half; set high = ${mid - 1}.`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "running",
      });
      high = mid - 1;
    } else {
      // Eliminate left half (low to mid)
      addStep({
        low,
        high,
        mid,
        foundIndex: null,
        cellStates,
        explanation: `Target ${target} > arr[${mid}]. Eliminate left half; set low = ${mid + 1}.`,
        pseudocodeLine: pseudocodeLineByStep[6],
        result: "running",
      });
      low = mid + 1;
    }
  }

  addStep({
    low: null,
    high: null,
    mid: null,
    foundIndex: null,
    cellStates: {},
    explanation: `Target ${target} not found. Search range is empty (low > high).`,
    pseudocodeLine: "return -1",
    result: "not-found",
  });

  return steps;
}

export default function BinarySearchPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [arrayInput, setArrayInput] = useState<string>(defaultArray.join(", "));
  const [targetInput, setTargetInput] = useState(String(defaultTarget));
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<BinarySearchStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const runIdRef = useRef(0);

  const target = Number(targetInput);
  const isValidTarget = !Number.isNaN(target) && targetInput.trim() !== "";
  const arrayIsSorted = isSortedAscending(array);

  const currentStep = steps[currentStepIndex] ?? null;
  const isRunning = algorithmState === "running";
  const isPaused = algorithmState === "paused";
  const isLocked = isRunning || isPaused;

  useVoiceStepSync({
    key: currentStep ? `bs-${currentStepIndex}-${currentStep.explanation}` : null,
    title: "Binary Search",
    text: currentStep?.explanation,
    source: "step-card",
    isPaused,
    isIdle: algorithmState === "idle" && steps.length === 0,
  });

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
    setResultMessage(null);
    setValidationError(null);
  }, []);

  const handleGenerateRandomSortedArray = useCallback(() => {
    if (isLocked) return;
    const count = 5 + Math.floor(Math.random() * 6);
    const newArray: number[] = [];
    let value = 1;
    for (let i = 0; i < count; i += 1) {
      value += 1 + Math.floor(Math.random() * 5);
      newArray.push(value);
    }
    setArray(newArray);
    setArrayInput(newArray.join(", "));
    resetVisualizer();
  }, [isLocked, resetVisualizer]);

  const handleRun = useCallback(async () => {
    if (!isValidTarget) {
      setResultMessage("Please enter a valid target number.");
      return;
    }
    if (array.length === 0) {
      setResultMessage("Array is empty. Add values first.");
      return;
    }
    if (!arrayIsSorted) {
      setValidationError(
        "Array must be sorted in ascending order for Binary Search. Please sort your input or use Generate Random Sorted Array.",
      );
      setResultMessage(null);
      return;
    }
    setValidationError(null);

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(array, target);
    setSteps(generatedSteps);
    setCurrentStepIndex(0);

    for (let i = 0; i < generatedSteps.length; i += 1) {
      if (cancelRef.current || runIdRef.current !== runId) return;

      while (pauseRef.current) {
        await speedSleep(100);
        if (cancelRef.current || runIdRef.current !== runId) return;
      }

      setCurrentStepIndex(i);
      setComparisons(i + 1);

      const step = generatedSteps[i];
      if (step.result === "found") {
        setAlgorithmState("completed");
        setResultMessage(`Found target ${target} at index ${step.foundIndex}.`);
        return;
      }
      if (step.result === "not-found") {
        setAlgorithmState("completed");
        setResultMessage(`Target ${target} not found in the array.`);
        return;
      }

      await speedSleep(900 * getSpeedMultiplier(speed));
      if (cancelRef.current || runIdRef.current !== runId) return;
    }

    setAlgorithmState("idle");
  }, [array, target, isValidTarget, arrayIsSorted, isLocked, speed, resetVisualizer]);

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
    setComparisons(nextIndex + 1);
    if (step.result === "found") {
      setAlgorithmState("completed");
      setResultMessage(`Found target ${target} at index ${step.foundIndex}.`);
    } else if (step.result === "not-found") {
      setAlgorithmState("completed");
      setResultMessage(`Target ${target} not found in the array.`);
    } else {
      setAlgorithmState("idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState, target]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    setAlgorithmState("idle");
    setResultMessage(null);
    setValidationError(null);
    setComparisons(nextIndex + 1);
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleArrayInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setArrayInput(raw);

    if (raw.trim() === "") {
      setArray([]);
      setValidationError("Enter at least one sorted number (e.g. 10, 20, 30).");
      return;
    }

    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");

    const hasInvalidToken = parts.some((part) => !/^-?\d+(\.\d+)?$/.test(part));
    if (hasInvalidToken) {
      setValidationError("Invalid input: enter comma-separated numbers only (e.g. 10, 20, 30).");
      return;
    }

    const numbers = parts.map((s) => Number(s));
    setArray(numbers);
    if (!isSortedAscending(numbers)) {
      setValidationError("Array must be sorted in ascending order for Binary Search.");
    } else {
      setValidationError(null);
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
            Binary Search Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Search a sorted array by repeatedly dividing the search interval in half.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={arrayInput}
              onChange={handleArrayInputChange}
              placeholder="e.g. 10, 20, 30, 40, 50 (must be sorted)"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <input
              type="text"
              value={targetInput}
              onChange={(event) => setTargetInput(event.target.value)}
              placeholder="Target value"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
            />
            <button
              onClick={handleGenerateRandomSortedArray}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Shuffle className="mr-1 inline h-4 w-4" /> Generate Sorted
            </button>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <span className="text-sm font-medium text-[#556B2F]">
              Array: [{array.join(", ")}]
            </span>
            {array.length > 0 && (
              <span className="text-sm font-medium text-[#556B2F]">
                Target: {targetInput}
              </span>
            )}
          </div>

          {validationError && (
            <div className="mt-4 rounded-xl border border-[#DC2626] bg-[#FEE2E2] p-3">
              <p className="text-sm font-medium text-[#DC2626]">{validationError}</p>
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">
                Array Visual Area
              </h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Current length: {array.length}
              </div>
            </div>

            <div className="mt-4">
              <ArrayCanvas
                cells={array}
                cellStates={currentStep?.cellStates ?? {}}
              />
            </div>

            {currentStep && currentStep.low !== null && currentStep.high !== null && (
              <div className="mt-2 flex items-center gap-2 text-xs text-[#556B2F]">
                <span className="font-semibold">Range:</span>
                <span>[{currentStep.low}, {currentStep.high}]</span>
                {currentStep.mid !== null && (
                  <>
                    <span className="mx-1">|</span>
                    <span className="font-semibold">Mid: {currentStep.mid}</span>
                  </>
                )}
              </div>
            )}
          </div>

          {resultMessage && (
            <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
              <p className={`text-sm font-medium ${resultMessage.includes("not found") ? "text-[#DC2626]" : "text-[#4B5320]"}`}>
                {resultMessage}
              </p>
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Controls</h3>
            <div className="mt-4">
              <AlgorithmControls
                startDisabled={
                  isLocked ||
                  algorithmState === "completed" ||
                  !arrayIsSorted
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
            <h3 className="text-lg font-semibold text-[#4B5320]">
              Step Explanation
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Operation
                </p>
                <p className="mt-1 font-medium text-[#4B5320]">
                  {currentStep?.explanation ??
                    "Ready to start binary search. Ensure array is sorted."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Comparisons
                </p>
                <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 text-xs font-semibold text-[#556B2F]">
                  {comparisons}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Result
                </p>
                <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  currentStep?.result === "found"
                    ? "border-[#AAB76A] bg-[#F1E8C7] text-[#4B5320]"
                    : currentStep?.result === "not-found"
                    ? "border-[#DC2626] bg-[#FEE2E2] text-[#DC2626]"
                    : "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                }`}>
                  {currentStep?.result ?? "idle"}
                </span>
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(1)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Target at middle index
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Average / Worst case
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Halves search range each step
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(1)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  Constant extra space (iterative)
                </p>
              </div>
            </div>
          </div>
        </section>

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["binary-search"]} />
      </div>
    </main>
  );
}
