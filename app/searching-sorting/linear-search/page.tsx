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

type LinearSearchStep = {
  array: number[];
  cellStates: Record<number, "default" | "comparing" | "found">;
  currentIndex: number | null;
  foundIndex: number | null;
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "found" | "not-found" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: arr, n, target",
  "for i = 0 to n - 1:",
  "    if arr[i] == target:",
  "        return i",
  "return -1",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "for i = 0 to n - 1:",
  1: "    if arr[i] == target:",
};

function generateSteps(array: number[], target: number): LinearSearchStep[] {
  const steps: LinearSearchStep[] = [];
  let stepIndex = 0;

  const addStep = ({
    currentIndex,
    foundIndex,
    cellStates,
    explanation,
    pseudocodeLine,
    result,
  }: {
    currentIndex: number | null;
    foundIndex: number | null;
    cellStates: Record<number, "default" | "comparing" | "found">;
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "found" | "not-found" | null;
  }) => {
    steps.push({
      array: [...array],
      cellStates,
      currentIndex,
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
    currentIndex: 0,
    foundIndex: null,
    cellStates: {},
    explanation: "Start comparing from index 0.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  if (array.length === 0) {
    addStep({
      currentIndex: null,
      foundIndex: null,
      cellStates: {},
      explanation: "Array is empty. Target not found.",
      pseudocodeLine: "return -1",
      result: "not-found",
    });
    return steps;
  }

  for (let i = 0; i < array.length; i += 1) {
    const cellStates: Record<number, "default" | "comparing" | "found"> = {};
    cellStates[i] = "comparing";

    if (array[i] === target) {
      cellStates[i] = "found";
      addStep({
        currentIndex: i,
        foundIndex: i,
        cellStates,
        explanation: `Found target ${target} at index ${i}.`,
        pseudocodeLine: pseudocodeLineByStep[1],
        result: "found",
      });
      return steps;
    }

    // Mark as searched (default) and continue
    addStep({
      currentIndex: i,
      foundIndex: null,
      cellStates,
      explanation: `Index ${i}: value ${array[i]} does not match target ${target}. Continue to next element.`,
      pseudocodeLine: pseudocodeLineByStep[1],
      result: "running",
    });
  }

  addStep({
    currentIndex: null,
    foundIndex: null,
    cellStates: {},
    explanation: `Target ${target} not found after checking all ${array.length} elements.`,
    pseudocodeLine: "return -1",
    result: "not-found",
  });

  return steps;
}

export default function LinearSearchPage() {
  const [array, setArray] = useState<number[]>(defaultArray);
  const [targetInput, setTargetInput] = useState(String(defaultTarget));
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<LinearSearchStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const runIdRef = useRef(0);

  const target = Number(targetInput);
  const isValidTarget = !Number.isNaN(target) && targetInput.trim() !== "";

  const currentStep = steps[currentStepIndex] ?? null;
  const isRunning = algorithmState === "running";
  const isPaused = algorithmState === "paused";
  const isLocked = isRunning || isPaused;

  useVoiceStepSync({
    key: currentStep ? `ls-${currentStepIndex}-${currentStep.explanation}` : null,
    title: "Linear Search",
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
    if (!isValidTarget) {
      setResultMessage("Please enter a valid target number.");
      return;
    }
    if (array.length === 0) {
      setResultMessage("Array is empty. Add values first.");
      return;
    }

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
  }, [array, target, isValidTarget, isLocked, speed, resetVisualizer]);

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
    setComparisons(nextIndex + 1);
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
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">Linear Search Visualizer</h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Search for a target value by comparing each array element sequentially from left to right.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={array.join(",")}
              onChange={handleArrayInputChange}
              placeholder="e.g. 10, 20, 30, 40, 50"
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
            <span className="text-sm font-medium text-[#556B2F]">Array: [{array.join(", ")}]</span>
            {array.length > 0 && (
              <span className="text-sm font-medium text-[#556B2F]">Target: {targetInput}</span>
            )}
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
                startDisabled={isLocked || algorithmState === "completed"}
                pauseDisabled={!isRunning}
                resumeDisabled={!isPaused}
                resetDisabled={algorithmState === "idle" && steps.length === 0}
                stepBackDisabled={steps.length === 0 || currentStepIndex === 0 || isRunning}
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
            <h3 className="text-lg font-semibold text-[#4B5320]">Step Explanation</h3>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Operation</p>
                <p className="mt-1 font-medium text-[#4B5320]">
                  {currentStep?.explanation ?? "Ready to start linear search."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Comparisons</p>
                <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-2.5 py-1 text-xs font-semibold text-[#556B2F]">
                  {comparisons}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Result</p>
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
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Best case</p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(1)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Target at first index</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Average / Worst case</p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Target at end or missing</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Space complexity</p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(1)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Constant extra space</p>
              </div>
            </div>
          </div>
        </section>

        <BeginnerGuidePanel guide={SEARCHING_SORTING_BEGINNER_GUIDES["linear-search"]} />
      </div>
    </main>
  );
}
