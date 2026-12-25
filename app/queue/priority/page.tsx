"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, Eye, RotateCcw } from "lucide-react";
import { useCallback, useState } from "react";

import {
  DsPlaybackCard,
  DsPredefinedGuideAndPseudocode,
} from "@/components/ds-visualizer/ds-learning-panels";
import { useStepPlayback } from "@/components/ds-visualizer/use-step-playback";
import {
  generatePriorityQueueSteps,
  PRIORITY_QUEUE_GUIDES,
  sortByPriority,
  type PriorityItem,
  type PriorityQueueOperationKey,
  type PriorityQueueStep,
} from "@/lib/ds-steps/priority-queue";
import { cn } from "@/lib/utils";

const defaultQueue: PriorityItem[] = [
  { value: "10", priority: 3 },
  { value: "20", priority: 1 },
  { value: "30", priority: 2 },
];
const defaultMaxCapacity = 6;

const operationOrder: PriorityQueueOperationKey[] = ["insert", "delete", "peek", "isempty", "isfull"];
const operationLabels: Record<PriorityQueueOperationKey, string> = {
  insert: "Insert (Priority)",
  delete: "Delete Highest",
  peek: "Peek Highest",
  isempty: "isEmpty",
  isfull: "isFull",
};

export default function PriorityQueuePage() {
  const [queue, setQueue] = useState<PriorityItem[]>(() => sortByPriority(defaultQueue));
  const [valueInput, setValueInput] = useState("");
  const [priorityInput, setPriorityInput] = useState("");
  const [capacityInput, setCapacityInput] = useState(String(defaultMaxCapacity));
  const [maxCapacity, setMaxCapacity] = useState(defaultMaxCapacity);
  const [capacityError, setCapacityError] = useState<string | null>(null);
  const [selectedOperation, setSelectedOperation] = useState<PriorityQueueOperationKey>("insert");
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
  } = useStepPlayback<PriorityQueueStep>();

  const displayedQueue = currentStep ? currentStep.queue : queue;
  const compareIndex = currentStep?.compareIndex ?? null;
  const insertedIndex = currentStep?.insertedIndex ?? null;
  const highlightFront = currentStep?.highlightFront ?? false;
  const showOverflowWarning = currentStep?.overflow ?? false;
  const showUnderflowWarning = currentStep?.underflow ?? false;
  const activeGuide = PRIORITY_QUEUE_GUIDES[selectedOperation];

  const handleCapacityUpdate = useCallback(() => {
    const parsed = Number(capacityInput);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setCapacityError("Max capacity must be a positive integer greater than 0.");
      return;
    }
    if (parsed < queue.length) {
      setCapacityError(`Current queue size is ${queue.length}. Capacity cannot be smaller than ${queue.length}.`);
      return;
    }
    setCapacityError(null);
    setMaxCapacity(parsed);
    resetPlayback();
  }, [capacityInput, queue.length, resetPlayback]);

  const runOperation = useCallback(
    (op: PriorityQueueOperationKey) => {
      setCapacityError(null);
      setSelectedOperation(op);
      const parsedPriority = priorityInput.trim() === "" ? null : Number(priorityInput);
      const { steps: generated, finalQueue } = generatePriorityQueueSteps(queue, maxCapacity, op, {
        value: valueInput,
        priority: parsedPriority,
      });
      setQueue(finalQueue);
      loadAndPlay(generated);
      if (op === "insert" && !generated.some((s) => s.isError)) {
        setValueInput("");
        setPriorityInput("");
      }
    },
    [queue, maxCapacity, valueInput, priorityInput, loadAndPlay]
  );

  const handleResetAll = useCallback(() => {
    resetPlayback();
    setQueue(sortByPriority(defaultQueue));
    setMaxCapacity(defaultMaxCapacity);
    setCapacityInput(String(defaultMaxCapacity));
    setValueInput("");
    setPriorityInput("");
    setCapacityError(null);
    setSelectedOperation("insert");
  }, [resetPlayback]);

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/queue" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to Queue overview
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_14px_40px_rgba(75,83,32,0.1)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#556B2F]">Priority Queue Visualizer</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Priority Queue (Min-Priority + FIFO Ties)</h1>
              <p className="mt-2 max-w-3xl text-sm text-[#556B2F] sm:text-base">
                Smaller priority numbers have higher priority (P:1 comes before P:2). Equal priorities preserve FIFO
                arrival order. Read the steps below and watch priority comparisons step by step.
              </p>
            </div>
            <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
              Size: {displayedQueue.length}/{maxCapacity} · Highest: {displayedQueue[0] ? `${displayedQueue[0].value} (P:${displayedQueue[0].priority})` : "Empty"}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
            <h2 className="text-sm font-semibold text-[#4B5320]">Key Concepts</h2>
            <ul className="mt-2 grid gap-1.5 text-sm text-[#556B2F] sm:grid-cols-2">
              <li>• Elements are served by priority, not raw arrival order.</li>
              <li>• Smaller priority number = higher priority (P:1 serves before P:3).</li>
              <li>• Equal priorities break ties deterministically via FIFO order.</li>
              <li>• Highest-priority element always sits at FRONT (index 0).</li>
            </ul>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#4B5320]">Priority Queue Container</h2>
                <span className="text-xs font-semibold text-[#556B2F]">Sorted by priority (ascending)</span>
              </div>

              {showOverflowWarning && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Priority Queue Overflow: capacity ({maxCapacity}) reached.
                </div>
              )}

              {showUnderflowWarning && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Priority Queue Underflow: queue is empty.
                </div>
              )}

              <div className="mt-4 flex min-h-36 flex-wrap items-center gap-3 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                {displayedQueue.length === 0 ? (
                  <p className="text-sm text-[#556B2F]">Priority Queue is empty.</p>
                ) : (
                  <AnimatePresence initial={false}>
                    {displayedQueue.map((item, idx) => {
                      const isFront = idx === 0;
                      const isComparing = compareIndex === idx;
                      const isInserted = insertedIndex === idx;
                      const isActive = isInserted || (isFront && highlightFront);
                      return (
                        <motion.div
                          key={`pq-${idx}-${item.value}-${item.priority}`}
                          layout={!shouldReduceMotion}
                          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                          transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 24 }}
                          className={cn(
                            "min-w-[92px] rounded-xl border px-3.5 py-2.5 text-center shadow-sm",
                            isActive
                              ? "border-[#4B5320] bg-[#AAB76A] text-[#4B5320]"
                              : isComparing
                                ? "border-[#556B2F] bg-[#FED66A] text-[#4B5320]"
                                : "border-[#D8CCA3] bg-[#F7F1DD] text-[#4B5320]"
                          )}
                        >
                          <p className="text-[10px] font-semibold uppercase text-[#556B2F]">
                            {isFront ? "FRONT · HIGHEST" : `idx ${idx}`}
                          </p>
                          <p className="mt-0.5 text-base font-bold">{item.value}</p>
                          <p className="mt-0.5 text-xs font-semibold text-[#556B2F]">P: {item.priority}</p>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h2 className="text-lg font-semibold text-[#4B5320]">Operations &amp; Capacity</h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pq-value-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Value
                  </label>
                  <input
                    id="pq-value-input"
                    name="pqValue"
                    type="text"
                    value={valueInput}
                    onChange={(event) => setValueInput(event.target.value)}
                    placeholder="e.g. 40"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
                <div>
                  <label htmlFor="pq-priority-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Priority (1 = Highest)
                  </label>
                  <input
                    id="pq-priority-input"
                    name="pqPriority"
                    type="number"
                    value={priorityInput}
                    onChange={(event) => setPriorityInput(event.target.value)}
                    placeholder="e.g. 2"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
                <div>
                  <label htmlFor="pq-capacity-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Max Capacity
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="pq-capacity-input"
                      name="pqCapacity"
                      type="number"
                      min={1}
                      value={capacityInput}
                      onChange={(event) => setCapacityInput(event.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                    />
                    <button
                      type="button"
                      onClick={handleCapacityUpdate}
                      className="rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]"
                    >
                      Set
                    </button>
                  </div>
                </div>
              </div>

              {capacityError && <p className="mt-2 text-xs font-medium text-red-700">{capacityError}</p>}

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button type="button" onClick={() => runOperation("insert")} className="rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">
                  Insert (Priority)
                </button>
                <button type="button" onClick={() => runOperation("delete")} className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#F1E8C7]">
                  Delete Highest
                </button>
                <button type="button" onClick={() => runOperation("peek")} className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">
                  <Eye className="h-3.5 w-3.5" /> Peek Highest
                </button>
                <button type="button" onClick={() => runOperation("isempty")} className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]">
                  isEmpty
                </button>
                <button type="button" onClick={() => runOperation("isfull")} className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]">
                  isFull
                </button>
                <button type="button" onClick={handleResetAll} className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]">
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
              statusNote={currentStep?.statusNote ?? "Select an operation pill below to read its steps, or Insert/Delete above."}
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
