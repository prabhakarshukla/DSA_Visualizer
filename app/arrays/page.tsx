"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Edit3, RotateCcw, Search } from "lucide-react";
import { useCallback, useState } from "react";

import {
  DsPlaybackCard,
  DsPredefinedGuideAndPseudocode,
} from "@/components/ds-visualizer/ds-learning-panels";
import { useStepPlayback } from "@/components/ds-visualizer/use-step-playback";
import {
  ARRAY_GUIDES,
  generateArraySteps,
  type ArrayOperationKey,
  type ArrayStep,
} from "@/lib/ds-steps/arrays";
import { cn } from "@/lib/utils";

const defaultArray = ["10", "20", "30"];

const operationOrder: ArrayOperationKey[] = [
  "insert-beginning",
  "insert-end",
  "insert-index",
  "update-index",
  "delete-beginning",
  "delete-end",
  "delete-index",
  "search",
  "traverse",
];

const operationLabels: Record<ArrayOperationKey, string> = {
  "insert-beginning": "Insert at Beginning",
  "insert-end": "Insert at End",
  "insert-index": "Insert at Index",
  "update-index": "Update at Index",
  "delete-beginning": "Delete at Beginning",
  "delete-end": "Delete at End",
  "delete-index": "Delete at Index",
  search: "Search Value",
  traverse: "Traverse",
};

export default function ArraysPage() {
  const [array, setArray] = useState<string[]>(defaultArray);
  const [valueInput, setValueInput] = useState("");
  const [indexInput, setIndexInput] = useState("");
  const [selectedOperation, setSelectedOperation] = useState<ArrayOperationKey>("insert-beginning");
  const shouldReduceMotion = useReducedMotion();

  const {
    steps,
    currentIndex,
    currentStep,
    status,
    speed,
    setSpeed,
    loadAndPlay,
    play,
    pause,
    stepForward,
    stepBackward,
    reset: resetPlayback,
  } = useStepPlayback<ArrayStep>();

  const displayedArray = currentStep ? currentStep.array : array;
  const highlightedSet = new Set(currentStep?.highlightedIndices ?? []);
  const compareIndex = currentStep?.compareIndex ?? null;
  const activeGuide = ARRAY_GUIDES[selectedOperation];

  const parseIndex = useCallback((): number | null => {
    const trimmed = indexInput.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isInteger(num) ? num : null;
  }, [indexInput]);

  const runOperation = useCallback(
    (op: ArrayOperationKey) => {
      setSelectedOperation(op);
      const { steps: generated, finalArray } = generateArraySteps(array, op, {
        value: valueInput,
        index: parseIndex(),
      });
      setArray(finalArray);
      loadAndPlay(generated);
      if (op.startsWith("insert") || op === "update-index") {
        if (valueInput.trim() && !generated[0]?.isError) {
          setValueInput("");
        }
      }
    },
    [array, valueInput, parseIndex, loadAndPlay]
  );

  const handleResetAll = useCallback(() => {
    resetPlayback();
    setArray(defaultArray);
    setValueInput("");
    setIndexInput("");
    setSelectedOperation("insert-beginning");
  }, [resetPlayback]);

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]"
        >
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_14px_40px_rgba(75,83,32,0.1)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#556B2F]">
                Arrays Visualizer
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                Array Operations Explorer
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-[#556B2F] sm:text-base">
                Read any operation&apos;s complete explanation and pseudocode below, then run it to watch
                index shifting, updates, comparisons, and deletions step by step.
              </p>
            </div>
            <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
              Length: {displayedArray.length}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
            <h2 className="text-sm font-semibold text-[#4B5320]">Key Concepts</h2>
            <ul className="mt-2 grid gap-1.5 text-sm text-[#556B2F] sm:grid-cols-2">
              <li>• Elements live in contiguous memory indexed from 0 to n - 1.</li>
              <li>• Direct access &amp; update at an index takes O(1) time.</li>
              <li>• Insertions/deletions at the beginning or middle shift elements in O(n) time.</li>
              <li>• Append or remove at the end takes O(1) time (0 shifts).</li>
            </ul>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#4B5320]">Array Visual Area</h2>
                <span className="text-xs font-medium text-[#556B2F]">
                  Valid index range: {displayedArray.length > 0 ? `0 .. ${displayedArray.length - 1}` : "empty (insert at 0)"}
                </span>
              </div>

              <div className="mt-4 flex min-h-32 flex-wrap items-center gap-3 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                {displayedArray.length === 0 ? (
                  <p className="text-sm text-[#556B2F]">Array is empty. Insert an element to begin.</p>
                ) : (
                  <AnimatePresence initial={false}>
                    {displayedArray.map((item, idx) => {
                      const isHighlighted = highlightedSet.has(idx);
                      const isCompare = compareIndex === idx;
                      return (
                        <motion.div
                          key={`arr-${idx}-${item}`}
                          layout={!shouldReduceMotion}
                          initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.9 }}
                          transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 24 }}
                          className={cn(
                            "min-w-[74px] rounded-xl border px-4 py-3 text-center shadow-sm transition-colors",
                            isHighlighted
                              ? "border-[#4B5320] bg-[#AAB76A] text-[#4B5320]"
                              : isCompare
                                ? "border-[#556B2F] bg-[#FED66A] text-[#4B5320]"
                                : "border-[#D8CCA3] bg-[#F7F1DD] text-[#4B5320]"
                          )}
                        >
                          <p className="text-base font-bold">{item || "—"}</p>
                          <p className="mt-1 text-xs text-[#556B2F]">index {idx}</p>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h2 className="text-lg font-semibold text-[#4B5320]">Operations</h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="array-value-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Value
                  </label>
                  <input
                    id="array-value-input"
                    name="arrayValue"
                    type="text"
                    value={valueInput}
                    onChange={(event) => setValueInput(event.target.value)}
                    placeholder="Enter value (e.g. 25)"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
                <div>
                  <label htmlFor="array-index-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Index
                  </label>
                  <input
                    id="array-index-input"
                    name="arrayIndex"
                    type="number"
                    value={indexInput}
                    onChange={(event) => setIndexInput(event.target.value)}
                    placeholder="Enter index (e.g. 1)"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => runOperation("insert-beginning")}
                  className="rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F]"
                >
                  Insert at Beginning
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("insert-end")}
                  className="rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F]"
                >
                  Insert at End
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("insert-index")}
                  className="rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F]"
                >
                  Insert at Index
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("update-index")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#E7DCB3]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Update at Index
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("delete-beginning")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#F1E8C7]"
                >
                  Delete at Beginning
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("delete-end")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#F1E8C7]"
                >
                  Delete at End
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("delete-index")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#F1E8C7]"
                >
                  Delete at Index
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("search")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F]"
                >
                  <Search className="h-3.5 w-3.5" /> Search Value
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("traverse")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F]"
                >
                  <ArrowRight className="h-3.5 w-3.5" /> Traverse
                </button>
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#E7DCB3]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Array to Default
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <DsPlaybackCard
              status={status}
              currentIndex={currentIndex}
              totalSteps={steps.length}
              speed={speed}
              statusNote={currentStep?.statusNote ?? "Select an operation or click one of the operation pills below to read its steps before running."}
              isError={currentStep?.isError}
              onPlay={play}
              onPause={pause}
              onReset={handleResetAll}
              onStepBack={stepBackward}
              onStepForward={stepForward}
              onSpeedChange={setSpeed}
            />
          </div>
        </section>

        <DsPredefinedGuideAndPseudocode
          guide={activeGuide}
          activeLine={currentStep?.activeLine ?? null}
          operationSelector={
            <div className="flex flex-wrap gap-1.5">
              {operationOrder.map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setSelectedOperation(op)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs font-medium transition",
                    selectedOperation === op
                      ? "border-[#4B5320] bg-[#4B5320] text-[#F7F1DD]"
                      : "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F] hover:border-[#7D8F3B]"
                  )}
                >
                  {operationLabels[op]}
                </button>
              ))}
            </div>
          }
        />
      </div>
    </main>
  );
}
