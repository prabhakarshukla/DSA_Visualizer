"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ArrowDown, Eye, RotateCcw, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

import {
  DsPlaybackCard,
  DsPredefinedGuideAndPseudocode,
} from "@/components/ds-visualizer/ds-learning-panels";
import { useStepPlayback } from "@/components/ds-visualizer/use-step-playback";
import {
  generateStackSteps,
  STACK_GUIDES,
  type StackOperationKey,
  type StackStep,
} from "@/lib/ds-steps/stack";
import { cn } from "@/lib/utils";

const defaultStack = ["10", "20"];
const defaultMaxSize = 6;

const operationOrder: StackOperationKey[] = ["push", "pop", "peek", "isempty", "isfull"];
const operationLabels: Record<StackOperationKey, string> = {
  push: "Push",
  pop: "Pop",
  peek: "Peek",
  isempty: "isEmpty",
  isfull: "isFull",
};

export default function StackPage() {
  const [stack, setStack] = useState<string[]>(defaultStack);
  const [valueInput, setValueInput] = useState("");
  const [maxSize, setMaxSize] = useState<number>(defaultMaxSize);
  const [capacityInput, setCapacityInput] = useState<string>(String(defaultMaxSize));
  const [capacityError, setCapacityError] = useState<string | null>(null);
  const [selectedOperation, setSelectedOperation] = useState<StackOperationKey>("push");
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
  } = useStepPlayback<StackStep>();

  const displayedStack = currentStep ? currentStep.stack : stack;
  const displayedTopIndex = currentStep ? currentStep.topIndex : stack.length - 1;
  const highlightTop = currentStep?.highlightTop ?? false;
  const showOverflowWarning = currentStep?.overflow ?? false;
  const showUnderflowWarning = currentStep?.underflow ?? false;
  const activeGuide = STACK_GUIDES[selectedOperation];

  const handleCapacityUpdate = useCallback(() => {
    const parsed = Number(capacityInput);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setCapacityError("Capacity must be a positive integer greater than 0.");
      return;
    }
    if (parsed < stack.length) {
      setCapacityError(`Current stack size is ${stack.length}. Capacity cannot be smaller than ${stack.length}.`);
      return;
    }
    setCapacityError(null);
    setMaxSize(parsed);
    resetPlayback();
  }, [capacityInput, stack.length, resetPlayback]);

  const runOperation = useCallback(
    (op: StackOperationKey) => {
      setCapacityError(null);
      setSelectedOperation(op);
      const { steps: generated, finalStack } = generateStackSteps(stack, maxSize, op, valueInput);
      setStack(finalStack);
      loadAndPlay(generated);
      if (op === "push" && valueInput.trim() && !generated.some((s) => s.isError)) {
        setValueInput("");
      }
    },
    [stack, maxSize, valueInput, loadAndPlay]
  );

  const handleResetAll = useCallback(() => {
    resetPlayback();
    setStack(defaultStack);
    setMaxSize(defaultMaxSize);
    setCapacityInput(String(defaultMaxSize));
    setValueInput("");
    setCapacityError(null);
    setSelectedOperation("push");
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
                Stack Visualizer
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                LIFO Stack Operations Explorer
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-[#556B2F] sm:text-base">
                Read each stack operation&apos;s complete explanation and pseudocode below, then step through
                TOP pointer updates, Push, Pop, Peek, Overflow, and Underflow.
              </p>
            </div>
            <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
              Size: {displayedStack.length}/{maxSize} · TOP: {displayedTopIndex}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
            <h2 className="text-sm font-semibold text-[#4B5320]">Key Concepts</h2>
            <ul className="mt-2 grid gap-1.5 text-sm text-[#556B2F] sm:grid-cols-2">
              <li>• LIFO (Last In, First Out): the newest element is removed first.</li>
              <li>• All operations (Push, Pop, Peek) happen at one end: TOP.</li>
              <li>• Overflow occurs when Push is attempted at TOP == MAX - 1.</li>
              <li>• Underflow occurs when Pop/Peek is attempted at TOP == -1.</li>
            </ul>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#4B5320]">Stack Container (Vertical LIFO)</h2>
                <span className="text-xs font-semibold text-[#556B2F]">
                  {displayedStack.length === 0
                    ? "Empty (TOP = -1)"
                    : displayedStack.length >= maxSize
                      ? `Full (TOP = ${maxSize - 1})`
                      : `Active TOP = ${displayedTopIndex}`}
                </span>
              </div>

              {showOverflowWarning && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Stack Overflow: TOP reached MAX - 1 ({maxSize - 1}).
                </div>
              )}

              {showUnderflowWarning && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Stack Underflow: stack is empty (TOP = -1).
                </div>
              )}

              <div className="mt-4 flex flex-col items-center justify-end rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-5 min-h-[260px]">
                {displayedStack.length === 0 ? (
                  <p className="text-sm text-[#556B2F]">Stack is empty (TOP = -1). Push an item to start.</p>
                ) : (
                  <div className="flex w-full max-w-xs flex-col-reverse gap-2">
                    <AnimatePresence initial={false}>
                      {displayedStack.map((item, idx) => {
                        const isTop = idx === displayedStack.length - 1;
                        return (
                          <motion.div
                            key={`stack-${idx}-${item}`}
                            layout={!shouldReduceMotion}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
                            transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 24 }}
                            className={cn(
                              "flex items-center justify-between rounded-xl border px-4 py-2.5 shadow-sm",
                              isTop && highlightTop
                                ? "border-[#4B5320] bg-[#AAB76A] text-[#4B5320]"
                                : isTop
                                  ? "border-[#7D8F3B] bg-[#F7F1DD] text-[#4B5320]"
                                  : "border-[#D8CCA3] bg-white/80 text-[#4B5320]"
                            )}
                          >
                            <span className="text-xs font-medium text-[#556B2F]">index {idx}</span>
                            <span className="text-base font-bold">{item}</span>
                            <span className="text-xs font-semibold text-[#556B2F]">
                              {isTop ? "← TOP" : ""}
                            </span>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h2 className="text-lg font-semibold text-[#4B5320]">Operations &amp; Capacity</h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="stack-value-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Push Value
                  </label>
                  <input
                    id="stack-value-input"
                    name="stackValue"
                    type="text"
                    value={valueInput}
                    onChange={(event) => setValueInput(event.target.value)}
                    placeholder="Enter value (e.g. 30)"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
                <div>
                  <label htmlFor="stack-capacity-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Max Capacity
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="stack-capacity-input"
                      name="stackCapacity"
                      type="number"
                      min={1}
                      value={capacityInput}
                      onChange={(event) => setCapacityInput(event.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                    />
                    <button
                      type="button"
                      onClick={handleCapacityUpdate}
                      className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#E7DCB3]"
                    >
                      Set
                    </button>
                  </div>
                </div>
              </div>

              {capacityError && (
                <p className="mt-2 text-xs font-medium text-red-700">{capacityError}</p>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => runOperation("push")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F]"
                >
                  <ArrowDown className="h-3.5 w-3.5" /> Push
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("pop")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#F1E8C7]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Pop
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("peek")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F]"
                >
                  <Eye className="h-3.5 w-3.5" /> Peek
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("isempty")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#E7DCB3]"
                >
                  isEmpty
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("isfull")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#E7DCB3]"
                >
                  isFull
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#E7DCB3]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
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
              statusNote={currentStep?.statusNote ?? "Select an operation pill below to read its steps, or run Push/Pop/Peek above."}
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
