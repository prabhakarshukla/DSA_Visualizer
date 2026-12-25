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

const MAX_TEXT_LEN = 60;
const MAX_PATTERN_LEN = 20;

const DEFAULT_TEXT = "ABABABCABABABCABABABC";
const DEFAULT_PATTERN = "ABABCABAB";

type AlgorithmState = "idle" | "running" | "paused" | "completed" | "rejected";

type KMPStep = {
  text: string;
  pattern: string;
  textIndex: number | null;
  patternIndex: number | null;
  lpsIndex: number | null;
  lpsLen: number | null;
  matchIndices: number[];
  preprocessingComparisons: number;
  searchComparisons: number;
  totalComparisons: number;
  matches: number;
  phase: "preprocessing-lps" | "searching" | "matching" | "mismatch" | "match-found" | "shift" | "complete";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Phase A: Build LPS array",
  "lps[0] = 0, len = 0, i = 1",
  "while i < m:",
  "    if pattern[i] == pattern[len]:",
  "        len = len + 1",
  "        lps[i] = len",
  "        i = i + 1",
  "    else if len != 0:",
  "        len = lps[len - 1]",
  "    else:",
  "        lps[i] = 0",
  "        i = i + 1",
  "Phase B: Search",
  "i = 0, j = 0",
  "while i < n:",
  "    if pattern[j] == text[i]:",
  "        i = i + 1",
  "        j = j + 1",
  "    if j == m:",
  "        matches.add(i - j)",
  "        j = lps[j - 1]",
  "    else if i < n and pattern[j] != text[i]:",
  "        if j != 0:",
  "            j = lps[j - 1]",
  "        else:",
  "            i = i + 1",
  "return matches",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "Phase A: Build LPS array",
  1: "lps[0] = 0, len = 0, i = 1",
  2: "while i < m:",
  3: "    if pattern[i] == pattern[len]:",
  4: "        len = len + 1",
  5: "        lps[i] = len",
  6: "        i = i + 1",
  7: "    else if len != 0:",
  8: "        len = lps[len - 1]",
  9: "    else:",
  10: "        lps[i] = 0",
  11: "        i = i + 1",
  12: "Phase B: Search",
  13: "i = 0, j = 0",
  14: "while i < n:",
  15: "    if pattern[j] == text[i]:",
  16: "        i = i + 1",
  17: "        j = j + 1",
  18: "    if j == m:",
  19: "        matches.add(i - j)",
  20: "        j = lps[j - 1]",
  21: "    else if i < n and pattern[j] != text[i]:",
  22: "        if j != 0:",
  23: "            j = lps[j - 1]",
  24: "        else:",
  25: "            i = i + 1",
  26: "return matches",
};

// Compute LPS (Longest Proper Prefix which is also Suffix) array
function computeLPS(pattern: string): number[] {
  const m = pattern.length;
  const lps = new Array(m).fill(0);
  let len = 0;
  let i = 1;
  while (i < m) {
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len !== 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i += 1;
    }
  }
  return lps;
}

function generateSteps(text: string, pattern: string): KMPStep[] {
  const steps: KMPStep[] = [];
  let stepIndex = 0;
  let preprocessingComparisons = 0;
  let searchComparisons = 0;
  const matchIndices: number[] = [];

  const n = text.length;
  const m = pattern.length;

  const addStep = ({
    text: stepText,
    pattern: stepPattern,
    textIndex,
    patternIndex,
    lpsIndex,
    lpsLen,
    matchIndices: stepMatchIndices,
    preprocessingComparisons: stepPreprocessingComparisons,
    searchComparisons: stepSearchComparisons,
    totalComparisons: stepTotalComparisons,
    matches: stepMatches,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    text: string;
    pattern: string;
    textIndex: number | null;
    patternIndex: number | null;
    lpsIndex: number | null;
    lpsLen: number | null;
    matchIndices: number[];
    preprocessingComparisons: number;
    searchComparisons: number;
    totalComparisons: number;
    matches: number;
    phase: KMPStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: KMPStep["result"];
  }) => {
    steps.push({
      text: stepText,
      pattern: stepPattern,
      textIndex,
      patternIndex,
      lpsIndex,
      lpsLen,
      matchIndices: [...stepMatchIndices],
      preprocessingComparisons: stepPreprocessingComparisons,
      searchComparisons: stepSearchComparisons,
      totalComparisons: stepTotalComparisons,
      matches: stepMatches,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Validate input
  if (n === 0) {
    addStep({
      text,
      pattern,
      textIndex: null,
      patternIndex: null,
      lpsIndex: null,
      lpsLen: null,
      matchIndices: [],
      preprocessingComparisons: 0,
      searchComparisons: 0,
      totalComparisons: 0,
      matches: 0,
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
      lpsIndex: null,
      lpsLen: null,
      matchIndices: [],
      preprocessingComparisons: 0,
      searchComparisons: 0,
      totalComparisons: 0,
      matches: 0,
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
      lpsIndex: null,
      lpsLen: null,
      matchIndices: [],
      preprocessingComparisons: 0,
      searchComparisons: 0,
      totalComparisons: 0,
      matches: 0,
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
    lpsIndex: null,
    lpsLen: null,
    matchIndices: [],
    preprocessingComparisons: 0,
    searchComparisons: 0,
    totalComparisons: 0,
    matches: 0,
    phase: "preprocessing-lps",
    explanation: `Starting KMP search. Text length=${n}, pattern length=${m}.`,
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  // Preprocess pattern: build LPS array
  const lps = computeLPS(pattern);

  // Record LPS construction steps
  let len = 0;
  let i = 1;
  while (i < m) {
    preprocessingComparisons += 1;
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      addStep({
        text,
        pattern,
        textIndex: null,
        patternIndex: null,
        lpsIndex: i,
        lpsLen: len,
        matchIndices: [],
        preprocessingComparisons,
        searchComparisons: 0,
        totalComparisons: preprocessingComparisons,
        matches: 0,
        phase: "preprocessing-lps",
        explanation: `pattern[${i}]="${pattern[i]}" matches pattern[${len}]="${pattern[len]}". lps[${i}]=${len}, len=${len}, i=${i + 1}.`,
        pseudocodeLine: pseudocodeLineByStep[3],
        result: "running",
      });
      i += 1;
    } else if (len !== 0) {
      len = lps[len - 1];
      addStep({
        text,
        pattern,
        textIndex: null,
        patternIndex: null,
        lpsIndex: i,
        lpsLen: len,
        matchIndices: [],
        preprocessingComparisons,
        searchComparisons: 0,
        totalComparisons: preprocessingComparisons,
        matches: 0,
        phase: "preprocessing-lps",
        explanation: `pattern[${i}]="${pattern[i]}" !== pattern[${len}]="${pattern[len]}". Fall back: len=lps[${len - 1}]=${len}.`,
        pseudocodeLine: pseudocodeLineByStep[7],
        result: "running",
      });
    } else {
      lps[i] = 0;
      addStep({
        text,
        pattern,
        textIndex: null,
        patternIndex: null,
        lpsIndex: i,
        lpsLen: 0,
        matchIndices: [],
        preprocessingComparisons,
        searchComparisons: 0,
        totalComparisons: preprocessingComparisons,
        matches: 0,
        phase: "preprocessing-lps",
        explanation: `pattern[${i}]="${pattern[i]}" !== pattern[0]="${pattern[0]}" and len=0. lps[${i}]=0, i=${i + 1}.`,
        pseudocodeLine: pseudocodeLineByStep[9],
        result: "running",
      });
      i += 1;
    }
  }

  // Final LPS array snapshot
  addStep({
    text,
    pattern,
    textIndex: null,
    patternIndex: null,
    lpsIndex: null,
    lpsLen: null,
    matchIndices: [],
    preprocessingComparisons,
    searchComparisons: 0,
    totalComparisons: preprocessingComparisons,
    matches: 0,
    phase: "preprocessing-lps",
    explanation: `LPS array complete: [${lps.join(", ")}].`,
    pseudocodeLine: pseudocodeLineByStep[11],
    result: "running",
  });

  // Phase B: Search
  let searchI = 0;
  let searchJ = 0;
  while (searchI < n) {
    // Character comparison
    searchComparisons += 1;
    addStep({
      text,
      pattern,
      textIndex: searchI,
      patternIndex: searchJ,
      lpsIndex: null,
      lpsLen: null,
      matchIndices: [...matchIndices],
      preprocessingComparisons,
      searchComparisons,
      totalComparisons: preprocessingComparisons + searchComparisons,
      matches: matchIndices.length,
      phase: "matching",
      explanation: `Comparing T[${searchI}]="${text[searchI]}" with P[${searchJ}]="${pattern[searchJ]}".`,
      pseudocodeLine: pseudocodeLineByStep[15],
      result: "running",
    });

    if (pattern[searchJ] === text[searchI]) {
      searchI += 1;
      searchJ += 1;

      if (searchJ === m) {
        // Full match found
        const matchIndex = searchI - searchJ;
        matchIndices.push(matchIndex);
        const prevJ = searchJ;
        searchJ = lps[searchJ - 1];
        addStep({
          text,
          pattern,
          textIndex: searchI,
          patternIndex: searchJ,
          lpsIndex: null,
          lpsLen: null,
          matchIndices: [...matchIndices],
          preprocessingComparisons,
          searchComparisons,
          totalComparisons: preprocessingComparisons + searchComparisons,
          matches: matchIndices.length,
          phase: "match-found",
          explanation: `Pattern found at index ${matchIndex}. Fall back: j=lps[${prevJ - 1}]=${searchJ}.`,
          pseudocodeLine: pseudocodeLineByStep[19],
          result: "running",
        });
      }
    } else if (searchI < n && pattern[searchJ] !== text[searchI]) {
      // Mismatch
      if (searchJ !== 0) {
        const prevJ = searchJ;
        searchJ = lps[searchJ - 1];
        addStep({
          text,
          pattern,
          textIndex: searchI,
          patternIndex: searchJ,
          lpsIndex: null,
          lpsLen: null,
          matchIndices: [...matchIndices],
          preprocessingComparisons,
          searchComparisons,
          totalComparisons: preprocessingComparisons + searchComparisons,
          matches: matchIndices.length,
          phase: "mismatch",
          explanation: `Mismatch at T[${searchI}]="${text[searchI]}" vs P[${prevJ}]="${pattern[prevJ]}". Fall back: j=lps[${prevJ - 1}]=${searchJ}.`,
          pseudocodeLine: pseudocodeLineByStep[22],
          result: "running",
        });
      } else {
        searchI += 1;
        addStep({
          text,
          pattern,
          textIndex: searchI,
          patternIndex: searchJ,
          lpsIndex: null,
          lpsLen: null,
          matchIndices: [...matchIndices],
          preprocessingComparisons,
          searchComparisons,
          totalComparisons: preprocessingComparisons + searchComparisons,
          matches: matchIndices.length,
          phase: "mismatch",
          explanation: `Mismatch at T[${searchI - 1}]="${text[searchI - 1]}" vs P[0]="${pattern[0]}". j=0, advance i to ${searchI}.`,
          pseudocodeLine: pseudocodeLineByStep[24],
          result: "running",
        });
      }
    }
  }

  // Final state
  addStep({
    text,
    pattern,
    textIndex: null,
    patternIndex: null,
    lpsIndex: null,
    lpsLen: null,
    matchIndices: [...matchIndices],
    preprocessingComparisons,
    searchComparisons,
    totalComparisons: preprocessingComparisons + searchComparisons,
    matches: matchIndices.length,
    phase: "complete",
    explanation:
      matchIndices.length === 0
        ? `Search complete. No matches found.`
        : `Search complete. Found ${matchIndices.length} match(es) at indices [${matchIndices.join(", ")}].`,
    pseudocodeLine: pseudocodeLineByStep[26],
    result: "completed",
  });

  return steps;
}

export default function KMPPage() {
  const [text, setText] = useState<string>(DEFAULT_TEXT);
  const [pattern, setPattern] = useState<string>(DEFAULT_PATTERN);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<KMPStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [preprocessingComparisons, setPreprocessingComparisons] = useState(0);
  const [searchComparisons, setSearchComparisons] = useState(0);
  const [totalComparisons, setTotalComparisons] = useState(0);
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
    setPreprocessingComparisons(0);
    setSearchComparisons(0);
    setTotalComparisons(0);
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
      setPreprocessingComparisons(step.preprocessingComparisons);
      setSearchComparisons(step.searchComparisons);
      setTotalComparisons(step.totalComparisons);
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
    setPreprocessingComparisons(step.preprocessingComparisons);
    setSearchComparisons(step.searchComparisons);
    setTotalComparisons(step.totalComparisons);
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
    setPreprocessingComparisons(step.preprocessingComparisons);
    setSearchComparisons(step.searchComparisons);
    setTotalComparisons(step.totalComparisons);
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
    const { textIndex, patternIndex, matchIndices, phase } = currentStep;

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

    // Mark pattern alignment under text at searchI - patternIndex
    const currentStepStart =
      currentStep !== null &&
      currentStep.textIndex !== null &&
      currentStep.patternIndex !== null
        ? currentStep.textIndex - currentStep.patternIndex
        : null;
    if (currentStepStart !== null) {
      for (let j = 0; j < pattern.length; j += 1) {
        const textIdx = currentStepStart + j;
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
            KMP String Matching
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Knuth–Morris–Pratt string matching: precomputes an LPS (Longest Proper Prefix which
            is also Suffix) array to skip ahead on mismatches without re-examining text
            characters. Reports every occurrence, including overlapping matches.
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

            <div className="mt-4 flex flex-col items-start gap-3 overflow-x-auto pb-2">
              {/* Text row */}
              <div className="flex items-end gap-1">
                {text.split("").map((ch, idx) => {
                  const state = textCellStates[idx] ?? "default";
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
                  const currentStepStart =
                    currentStep !== null &&
                    currentStep.textIndex !== null &&
                    currentStep.patternIndex !== null
                      ? currentStep.textIndex - currentStep.patternIndex
                      : null;
                  const textIdx = currentStepStart !== null ? currentStepStart + j : null;
                  const inRange = textIdx !== null && textIdx >= 0 && textIdx < text.length;
                  const state =
                    inRange && patternCellStates[j]
                      ? patternCellStates[j]
                      : inRange && textCellStates[textIdx]
                      ? textCellStates[textIdx]
                      : "default";
                  return (
                    <div
                      key={`pattern-${j}`}
                      className={cn(
                        "flex items-end justify-center rounded-b-xl border-b-2 border-t-2 font-mono text-sm font-bold min-w-[28px]",
                        currentStepStart !== null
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
                      ? "KMP Search Complete"
                      : currentStep.phase === "preprocessing-lps"
                        ? "Build LPS Prefix-Suffix Table"
                        : "Linear Text Scan with LPS Fallback"
                  }
                  why="KMP reuses matched prefix lengths via the LPS array so the text pointer never backtracks."
                  details={[
                    currentStep.explanation,
                    `Preprocessing comparisons = ${currentStep.preprocessingComparisons}, search comparisons = ${currentStep.searchComparisons}, matches = ${currentStep.matches}.`,
                  ]}
                  nextStep={
                    currentStep.result === "completed"
                      ? "All text characters scanned in linear time."
                      : "Advance on match or fall back via lps[j - 1] on mismatch."
                  }
                  timeComplexity="O(n + m)"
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
                  Preprocessing comparisons
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{preprocessingComparisons}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Search comparisons
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{searchComparisons}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Total comparisons
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{totalComparisons}</p>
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
                  LPS preprocessing
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(m)</p>
                <p className="mt-1 text-xs text-[#7A8650]">m = pattern length</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Search
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">n = text length</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Total time
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n + m)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Linear overall</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Auxiliary space
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(m)</p>
                <p className="mt-1 text-xs text-[#7A8650]">LPS array storage</p>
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

        <BeginnerGuidePanel guide={BACKTRACKING_STRINGS_BEGINNER_GUIDES["kmp"]} />
      </div>
    </main>
  );
}
