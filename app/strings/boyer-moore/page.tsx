"use client";

import Link from "next/link";
import { Play, RefreshCcw } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { BACKTRACKING_STRINGS_BEGINNER_GUIDES } from "@/lib/learning/backtracking-strings";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { cn } from "@/lib/utils";
import type { CellState } from "@/components/array-visualizer/types";
import { CELL_STATE_COLORS } from "@/components/array-visualizer/types";

const MAX_TEXT_LEN = 60;
const MAX_PATTERN_LEN = 20;

const DEFAULT_TEXT = "ABCABAB";
const DEFAULT_PATTERN = "AB";

type AlgorithmState = "idle" | "running" | "paused" | "completed" | "rejected";

type BoyerMooreStep = {
  text: string;
  pattern: string;
  textIndex: number | null;
  patternIndex: number | null;
  startIndex: number | null;
  matchIndices: number[];
  comparisons: number;
  matches: number;
  badCharShift: number | null;
  goodSuffixShift: number | null;
  actualShift: number | null;
  phase: "preprocessing" | "scanning" | "matching" | "mismatch" | "match-found" | "shift" | "complete";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Preprocess pattern (bad character table, good suffix table)",
  "i = 0",
  "while i <= n - m:",
  "    j = m - 1",
  "    while j >= 0 and T[i+j] == P[j]:",
  "        j = j - 1",
  "    if j < 0:",
  "        matches.add(i)",
  "        i += bmGs[0]",
  "    else:",
  "        bcShift = max(1, j - badChar[T[i+j]])",
  "        gsShift = bmGs[j]",
  "        i += max(bcShift, gsShift)",
  "return matches",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "Preprocess pattern (bad character table, good suffix table)",
  1: "i = 0",
  2: "while i <= n - m:",
  3: "    j = m - 1",
  4: "    while j >= 0 and T[i+j] == P[j]:",
  5: "        j = j - 1",
  6: "    if j < 0:",
  7: "        matches.add(i)",
  8: "        i += bmGs[0]",
  9: "    else:",
  10: "        bcShift = max(1, j - badChar[T[i+j]])",
  11: "        gsShift = bmGs[j]",
  12: "        i += max(bcShift, gsShift)",
  13: "return matches",
};

// Bad character table: rightmost occurrence of each character in pattern
function computeBadCharTable(pattern: string): Map<string, number> {
  const table = new Map<string, number>();
  for (let i = 0; i < pattern.length; i += 1) {
    table.set(pattern[i], i);
  }
  return table;
}

// Suffix array: suff[i] = length of longest suffix of pattern ending at position i
function computeSuffixes(pattern: string): number[] {
  const m = pattern.length;
  const suff = new Array(m).fill(0);
  suff[m - 1] = m;
  for (let i = m - 2; i >= 0; i -= 1) {
    let j = i;
    while (j >= 0 && pattern[j] === pattern[m - 1 - i + j]) {
      j -= 1;
    }
    suff[i] = i - j;
  }
  return suff;
}

// Good suffix shift table
function computeGoodSuffixShifts(pattern: string, suff: number[]): number[] {
  const m = pattern.length;
  const bmGs = new Array(m).fill(m);

  // Case 1: suffix is also a prefix
  let j = 0;
  for (let i = m - 1; i >= 0; i -= 1) {
    if (suff[i] === i + 1) {
      while (j < m - 1 - i) {
        if (bmGs[j] === m) {
          bmGs[j] = m - 1 - i;
        }
        j += 1;
      }
    }
  }

  // Case 2: suffix occurs somewhere inside the pattern
  for (let i = 0; i <= m - 2; i += 1) {
    bmGs[m - 1 - suff[i]] = m - 1 - i;
  }

  return bmGs;
}

function generateSteps(text: string, pattern: string): BoyerMooreStep[] {
  const steps: BoyerMooreStep[] = [];
  let stepIndex = 0;
  let comparisons = 0;
  const matchIndices: number[] = [];

  const n = text.length;
  const m = pattern.length;

  const addStep = ({
    text: stepText,
    pattern: stepPattern,
    textIndex,
    patternIndex,
    startIndex,
    matchIndices: stepMatchIndices,
    comparisons: stepComparisons,
    matches: stepMatches,
    badCharShift,
    goodSuffixShift,
    actualShift,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    text: string;
    pattern: string;
    textIndex: number | null;
    patternIndex: number | null;
    startIndex: number | null;
    matchIndices: number[];
    comparisons: number;
    matches: number;
    badCharShift: number | null;
    goodSuffixShift: number | null;
    actualShift: number | null;
    phase: BoyerMooreStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: BoyerMooreStep["result"];
  }) => {
    steps.push({
      text: stepText,
      pattern: stepPattern,
      textIndex,
      patternIndex,
      startIndex,
      matchIndices: [...stepMatchIndices],
      comparisons: stepComparisons,
      matches: stepMatches,
      badCharShift,
      goodSuffixShift,
      actualShift,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Preprocess pattern
  const badCharTable = computeBadCharTable(pattern);
  const suff = computeSuffixes(pattern);
  const bmGs = computeGoodSuffixShifts(pattern, suff);

  addStep({
    text,
    pattern,
    textIndex: null,
    patternIndex: null,
    startIndex: null,
    matchIndices: [],
    comparisons: 0,
    matches: 0,
    badCharShift: null,
    goodSuffixShift: null,
    actualShift: null,
    phase: "preprocessing",
    explanation: `Preprocessing pattern: bad character table and good suffix table computed.`,
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  // Validate input
  if (n === 0) {
    addStep({
      text,
      pattern,
      textIndex: null,
      patternIndex: null,
      startIndex: null,
      matchIndices: [],
      comparisons: 0,
      matches: 0,
      badCharShift: null,
      goodSuffixShift: null,
      actualShift: null,
      phase: "complete",
      explanation: "Text is empty. Nothing to search.",
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "completed",
    });
    return steps;
  }

  if (m === 0) {
    addStep({
      text,
      pattern,
      textIndex: null,
      patternIndex: null,
      startIndex: null,
      matchIndices: [],
      comparisons: 0,
      matches: 0,
      badCharShift: null,
      goodSuffixShift: null,
      actualShift: null,
      phase: "complete",
      explanation: "Pattern is empty. Please enter a non-empty pattern.",
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "completed",
    });
    return steps;
  }

  if (m > n) {
    addStep({
      text,
      pattern,
      textIndex: null,
      patternIndex: null,
      startIndex: null,
      matchIndices: [],
      comparisons: 0,
      matches: 0,
      badCharShift: null,
      goodSuffixShift: null,
      actualShift: null,
      phase: "complete",
      explanation: `Pattern (length ${m}) is longer than text (length ${n}).`,
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "completed",
    });
    return steps;
  }

  // Initial state
  addStep({
    text,
    pattern,
    textIndex: null,
    patternIndex: null,
    startIndex: null,
    matchIndices: [],
    comparisons: 0,
    matches: 0,
    badCharShift: null,
    goodSuffixShift: null,
    actualShift: null,
    phase: "scanning",
    explanation: `Starting Boyer-Moore search. Text length=${n}, pattern length=${m}.`,
    pseudocodeLine: pseudocodeLineByStep[2],
    result: "running",
  });

  // Boyer-Moore search
  let i = 0;
  while (i <= n - m) {
    // Align pattern at position i
    addStep({
      text,
      pattern,
      textIndex: null,
      patternIndex: null,
      startIndex: i,
      matchIndices: [...matchIndices],
      comparisons,
      matches: matchIndices.length,
      badCharShift: null,
      goodSuffixShift: null,
      actualShift: null,
      phase: "shift",
      explanation: `Aligning pattern at text index ${i}.`,
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "running",
    });

    // Compare right to left
    let j = m - 1;
    let matched = true;
    while (j >= 0) {
      comparisons += 1;

      // Show character comparison
      addStep({
        text,
        pattern,
        textIndex: i + j,
        patternIndex: j,
        startIndex: i,
        matchIndices: [...matchIndices],
        comparisons,
        matches: matchIndices.length,
        badCharShift: null,
        goodSuffixShift: null,
        actualShift: null,
        phase: "matching",
        explanation: `Comparing T[${i + j}]="${text[i + j]}" with P[${j}]="${pattern[j]}".`,
        pseudocodeLine: pseudocodeLineByStep[4],
        result: "running",
      });

      if (text[i + j] !== pattern[j]) {
        // Mismatch
        matched = false;
        const textChar = text[i + j];
        const lastOcc = badCharTable.get(textChar) ?? -1;
        const bcShift = Math.max(1, j - lastOcc);
        const gsShift = bmGs[j];
        const actualShift = Math.max(bcShift, gsShift);

        addStep({
          text,
          pattern,
          textIndex: i + j,
          patternIndex: j,
          startIndex: i,
          matchIndices: [...matchIndices],
          comparisons,
          matches: matchIndices.length,
          badCharShift: bcShift,
          goodSuffixShift: gsShift,
          actualShift,
          phase: "mismatch",
          explanation: `Mismatch at T[${i + j}]="${textChar}" vs P[${j}]="${pattern[j]}". Bad char shift=${bcShift}, good suffix shift=${gsShift}, actual shift=${actualShift}.`,
          pseudocodeLine: pseudocodeLineByStep[10],
          result: "running",
        });

        i += actualShift;
        break;
      }

      // Character matched
      j -= 1;
    }

    if (matched && j < 0) {
      // Full match found
      matchIndices.push(i);
      const gsShift = bmGs[0];
      addStep({
        text,
        pattern,
        textIndex: null,
        patternIndex: null,
        startIndex: i,
        matchIndices: [...matchIndices],
        comparisons,
        matches: matchIndices.length,
        badCharShift: null,
        goodSuffixShift: gsShift,
        actualShift: gsShift,
        phase: "match-found",
        explanation: `Pattern found at index ${i}.`,
        pseudocodeLine: pseudocodeLineByStep[7],
        result: "running",
      });
      i += gsShift;
    }
  }

  // Final state
  addStep({
    text,
    pattern,
    textIndex: null,
    patternIndex: null,
    startIndex: null,
    matchIndices: [...matchIndices],
    comparisons,
    matches: matchIndices.length,
    badCharShift: null,
    goodSuffixShift: null,
    actualShift: null,
    phase: "complete",
    explanation:
      matchIndices.length === 0
        ? `Search complete. No matches found.`
        : `Search complete. Found ${matchIndices.length} match(es) at indices [${matchIndices.join(", ")}].`,
    pseudocodeLine: pseudocodeLineByStep[13],
    result: "completed",
  });

  return steps;
}

export default function BoyerMoorePage() {
  const [text, setText] = useState<string>(DEFAULT_TEXT);
  const [pattern, setPattern] = useState<string>(DEFAULT_PATTERN);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<BoyerMooreStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [matches, setMatches] = useState(0);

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
    setComparisons(0);
    setMatches(0);
  }, []);

  const handleRun = useCallback(async () => {
    if (text.length === 0) {
      setAlgorithmState("rejected");
      return;
    }
    if (pattern.length === 0) {
      setAlgorithmState("rejected");
      return;
    }
    if (pattern.length > text.length) {
      setAlgorithmState("rejected");
      return;
    }

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setMatches(0);

    const generatedSteps = generateSteps(text, pattern);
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
      setMatches(step.matches);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
      if (cancelRef.current || runIdRef.current !== runId) return;
    }

    setAlgorithmState("idle");
  }, [text, pattern, speed]);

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
    setMatches(step.matches);
    if (step.result === "completed") {
      setAlgorithmState("completed");
    } else {
      setAlgorithmState("idle");
    }
  }, [steps, currentStepIndex, algorithmState]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setMatches(step.matches);
    setAlgorithmState("idle");
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value);
    if (algorithmState !== "idle") resetVisualizer();
  };

  const handlePatternChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPattern(event.target.value);
    if (algorithmState !== "idle") resetVisualizer();
  };

  // Build cell states for text and pattern visualization
  const textCellStates: Record<number, CellState> = {};
  const patternCellStates: Record<number, CellState> = {};

  if (currentStep) {
    const { textIndex, patternIndex, startIndex, matchIndices, phase } = currentStep;

    // Mark confirmed matches as "found" on text
    for (const matchStart of matchIndices) {
      for (let j = 0; j < pattern.length; j += 1) {
        textCellStates[matchStart + j] = "found";
      }
    }

    // Mark current comparison cells
    if (textIndex !== null && patternIndex !== null) {
      if (phase === "mismatch") {
        textCellStates[textIndex] = "eliminated";
        patternCellStates[patternIndex] = "eliminated";
      } else if (phase === "matching") {
        textCellStates[textIndex] = "active";
        patternCellStates[patternIndex] = "active";
      }
    }

    // Mark pattern alignment under text at startIndex
    if (startIndex !== null) {
      for (let j = 0; j < pattern.length; j += 1) {
        const textIdx = startIndex + j;
        if (textIdx >= 0 && textIdx < text.length) {
          // Don't overwrite found/eliminated/active states
          if (!textCellStates[textIdx]) {
            textCellStates[textIdx] = "comparing";
          }
        }
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Boyer-Moore String Matching
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Boyer-Moore string matching: scans right-to-left and uses bad character
            and good suffix heuristics to skip ahead on mismatches. Reports every
            occurrence, including overlapping matches.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-[#556B2F]">Text</label>
              <input
                type="text"
                value={text}
                onChange={handleTextChange}
                placeholder="Enter text"
                maxLength={MAX_TEXT_LEN}
                className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] focus:border-[#AAB76A] focus:outline-none transition"
                disabled={isLocked}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-[#556B2F]">Pattern</label>
              <input
                type="text"
                value={pattern}
                onChange={handlePatternChange}
                placeholder="Enter pattern"
                maxLength={MAX_PATTERN_LEN}
                className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] focus:border-[#AAB76A] focus:outline-none transition"
                disabled={isLocked}
              />
            </div>
            <button
              onClick={handleRun}
              disabled={isLocked || algorithmState === "completed"}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked || algorithmState === "completed"
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Play className="mr-1 inline h-4 w-4" /> Match
            </button>
            <button
              onClick={handleReset}
              disabled={algorithmState === "idle" && steps.length === 0}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                algorithmState === "idle" && steps.length === 0
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <RefreshCcw className="mr-1 inline h-4 w-4" /> Reset
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Text + Pattern Visualization */}
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Pattern Alignment</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Text: {text.length} · Pattern: {pattern.length}
              </div>
            </div>

            <div className="mt-4 flex flex-col items-start gap-3">
              {/* Text row */}
              <div className="flex items-end gap-1">
                {text.split("").map((ch, idx) => {
                  const state = textCellStates[idx] ?? "default";
                  const style = CELL_STATE_COLORS[state];
                  return (
                    <div
                      key={`text-${idx}`}
                      className={cn(
                        "flex items-end justify-center rounded-t-xl border-t-2 border-b-2 font-mono text-sm font-bold min-w-[28px]",
                        state === "found"
                          ? "bg-[#4B5320] border-[#4B5320] text-[#ffffff]"
                          : state === "active"
                            ? "bg-[#AAB76A] border-[#556B2F] text-[#ffffff]"
                            : state === "comparing"
                              ? "bg-[#F1E8C7] border-[#7D8F3B] text-[#4B5320]"
                              : state === "eliminated"
                                ? "bg-[#E9DFBA] border-[#D8CCA3] text-[#7A8650]"
                                : "bg-transparent border-transparent text-[#556B2F]"
                      )}
                      title={`T[${idx}] = "${ch}"`}
                    >
                      {ch}
                    </div>
                  );
                })}
              </div>

              {/* Pattern row */}
              <div className="flex items-end gap-1">
                {pattern.split("").map((ch, j) => {
                  const textIdx = (currentStep?.startIndex ?? 0) + j;
                  const inRange = textIdx >= 0 && textIdx < text.length;
                  const state =
                    inRange && patternCellStates[j]
                      ? patternCellStates[j]
                      : inRange && textCellStates[textIdx]
                      ? textCellStates[textIdx]
                      : "default";
                  const isAligned = inRange;
                  return (
                    <div
                      key={`pattern-${j}`}
                      className={cn(
                        "flex items-end justify-center rounded-b-xl border-b-2 border-t-2 font-mono text-sm font-bold min-w-[28px]",
                        isAligned
                          ? state === "found"
                            ? "bg-[#4B5320] border-[#4B5320] text-[#ffffff]"
                            : state === "active"
                              ? "bg-[#AAB76A] border-[#556B2F] text-[#ffffff]"
                              : state === "comparing"
                                ? "bg-[#F1E8C7] border-[#7D8F3B] text-[#4B5320]"
                                : state === "eliminated"
                                  ? "bg-[#E9DFBA] border-[#D8CCA3] text-[#7A8650]"
                                  : "bg-transparent border-transparent text-[#556B2F]"
                          : "bg-transparent border-transparent text-[#4B5320]/40"
                      )}
                      title={`P[${j}] = "${ch}"`}
                    >
                      {ch}
                    </div>
                  );
                })}
              </div>

              {/* Index labels */}
              <div className="flex gap-1 mt-2">
                {text.split("").map((_, idx) => (
                  <div
                    key={`label-${idx}`}
                    className="flex items-center justify-center min-w-[28px] text-[10px] text-[#7A8650] font-mono"
                  >
                    {idx}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-4 text-xs text-[#556B2F]">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-[#4B5320]" /> <span>Match found</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-[#AAB76A]" /> <span>Comparing</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-[#F1E8C7] border border-[#7D8F3B]" />{" "}
                <span>Pattern aligned</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-[#E9DFBA] border border-[#D8CCA3]" />{" "}
                <span>Mismatch</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            {currentStep && (
              <div className="mb-4">
                <StepExplanationCard
                  operation={
                    currentStep.result === "completed"
                      ? "Boyer-Moore Search Complete"
                      : "Right-to-Left Scan & Bad-Character Shift"
                  }
                  why="Scanning from right to left lets Boyer-Moore jump past multiple characters whenever a mismatched text character occurs earlier or not at all in the pattern."
                  details={[
                    currentStep.explanation,
                    `Comparisons = ${currentStep.comparisons}, matches found = ${currentStep.matches}.`,
                  ]}
                  nextStep={
                    currentStep.result === "completed"
                      ? "All alignments scanned."
                      : "Compare leftward or apply the bad-character shift."
                  }
                  timeComplexity="O(n / m) best / O(n · m) worst"
                />
              </div>
            )}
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

          {/* Statistics */}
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
                  Matches
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{matches}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Text length
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{text.length}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Pattern length
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{pattern.length}</p>
              </div>
            </div>
          </div>

          {/* Pseudocode */}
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

          {/* Complexity */}
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Complexity</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Time (best)
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n/m)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Best case: large skips</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Time (worst)
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n × m)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Worst case: repeated partial matches</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(k)</p>
                <p className="mt-1 text-xs text-[#7A8650]">k = alphabet size (bad char table)</p>
              </div>
            </div>
          </div>
        </section>

        {algorithmState === "rejected" && (
          <div className="mt-4 rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
            <p className="text-sm font-medium text-[#4B5320]">
              {text.length === 0
                ? "Please enter text to search."
                : pattern.length === 0
                  ? "Please enter a non-empty pattern."
                  : `Pattern (${pattern.length}) is longer than text (${text.length}).`}
            </p>
          </div>
        )}

        {currentStep?.result === "completed" && currentStep.matches > 0 && (
          <div className="mt-6 rounded-xl border border-[#4B5320] bg-[#F7F1DD]/30 p-4">
            <h3 className="text-lg font-semibold text-[#4B5320]">Matches Found</h3>
            <p className="mt-2 text-sm text-[#4B5320]">
              Pattern found at indices:{" "}
              <span className="font-mono text-[#556B2F]">
                [{currentStep.matchIndices.join(", ")}]
              </span>
            </p>
          </div>
        )}

        {currentStep?.result === "completed" && currentStep.matches === 0 && (
          <div className="mt-6 rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
            <h3 className="text-lg font-semibold text-[#556B2F]">No Match Found</h3>
            <p className="mt-2 text-sm text-[#556B2F]">
              Pattern does not occur in the text.
            </p>
          </div>
        )}

        <BeginnerGuidePanel guide={BACKTRACKING_STRINGS_BEGINNER_GUIDES["boyer-moore"]} />
      </div>
    </main>
  );
}
