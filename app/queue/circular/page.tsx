"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ArrowDown, Eye, RotateCcw } from "lucide-react";
import { useCallback, useState } from "react";

import {
  DsPlaybackCard,
  DsPredefinedGuideAndPseudocode,
} from "@/components/ds-visualizer/ds-learning-panels";
import { useStepPlayback } from "@/components/ds-visualizer/use-step-playback";
import {
  CIRCULAR_QUEUE_GUIDES,
  generateCircularQueueSteps,
  type CircularQueueOperationKey,
  type CircularQueueState,
  type CircularQueueStep,
} from "@/lib/ds-steps/circular-queue";
import { cn } from "@/lib/utils";

const defaultValues = ["10", "20"];
const defaultMaxCapacity = 6;

const buildDefaultState = (capacity: number): CircularQueueState => {
  const arr = Array.from({ length: capacity }, () => null as string | null);
  arr[0] = defaultValues[0];
  if (capacity > 1) arr[1] = defaultValues[1];
  return { arr, front: 0, rear: Math.min(1, capacity - 1), size: Math.min(defaultValues.length, capacity) };
};

const operationOrder: CircularQueueOperationKey[] = ["enqueue", "dequeue", "peek-front", "isempty", "isfull"];
const operationLabels: Record<CircularQueueOperationKey, string> = {
  enqueue: "Enqueue",
  dequeue: "Dequeue",
  "peek-front": "Front / Peek",
  isempty: "isEmpty",
  isfull: "isFull",
};

export default function CircularQueuePage() {
  const [maxCapacity, setMaxCapacity] = useState(defaultMaxCapacity);
  const [capacityInput, setCapacityInput] = useState(String(defaultMaxCapacity));
  const [valueInput, setValueInput] = useState("");
  const [queue, setQueue] = useState<CircularQueueState>(() => buildDefaultState(defaultMaxCapacity));
  const [capacityError, setCapacityError] = useState<string | null>(null);
  const [selectedOperation, setSelectedOperation] = useState<CircularQueueOperationKey>("enqueue");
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
  } = useStepPlayback<CircularQueueStep>();

  const displayedState = currentStep ? currentStep.state : queue;
  const highlightSlot = currentStep?.highlightSlot ?? null;
  const showOverflowWarning = currentStep?.overflow ?? false;
  const showUnderflowWarning = currentStep?.underflow ?? false;
  const activeGuide = CIRCULAR_QUEUE_GUIDES[selectedOperation];

  const handleCapacityUpdate = useCallback(() => {
    const parsed = Number(capacityInput);
    if (!Number.isInteger(parsed) || parsed < 2) {
      setCapacityError("Circular Queue capacity must be an integer >= 2.");
      return;
    }
    if (parsed < queue.size) {
      setCapacityError(`Current queue has ${queue.size} elements. Capacity cannot be smaller than ${queue.size}.`);
      return;
    }
    // Compact existing logical elements into new capacity array
    const ordered: string[] = [];
    if (queue.front !== -1 && queue.size > 0) {
      let idx = queue.front;
      for (let count = 0; count < queue.size; count += 1) {
        const val = queue.arr[idx];
        if (val !== null) ordered.push(val);
        idx = (idx + 1) % queue.arr.length;
      }
    }
    const nextArr = Array.from({ length: parsed }, (_, i) => ordered[i] ?? null);
    setQueue({
      arr: nextArr,
      front: ordered.length === 0 ? -1 : 0,
      rear: ordered.length === 0 ? -1 : ordered.length - 1,
      size: ordered.length,
    });
    setMaxCapacity(parsed);
    setCapacityError(null);
    resetPlayback();
  }, [capacityInput, queue, resetPlayback]);

  const runOperation = useCallback(
    (op: CircularQueueOperationKey) => {
      setCapacityError(null);
      setSelectedOperation(op);
      const { steps: generated, finalState } = generateCircularQueueSteps(queue, op, valueInput);
      setQueue(finalState);
      loadAndPlay(generated);
      if (op === "enqueue" && valueInput.trim() && !generated.some((s) => s.isError)) {
        setValueInput("");
      }
    },
    [queue, valueInput, loadAndPlay]
  );

  const handleResetAll = useCallback(() => {
    resetPlayback();
    setMaxCapacity(defaultMaxCapacity);
    setCapacityInput(String(defaultMaxCapacity));
    setValueInput("");
    setQueue(buildDefaultState(defaultMaxCapacity));
    setCapacityError(null);
    setSelectedOperation("enqueue");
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
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#556B2F]">Circular Queue Visualizer</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Wrap-Around Circular Queue</h1>
              <p className="mt-2 max-w-3xl text-sm text-[#556B2F] sm:text-base">
                Watch how modulo arithmetic <code className="rounded bg-[#F1E8C7] px-1">(index + 1) % MAX</code> lets
                FRONT and REAR wrap from the end of the array back to index 0.
              </p>
            </div>
            <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
              Size: {displayedState.size}/{maxCapacity} · FRONT: {displayedState.front} · REAR: {displayedState.rear}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
            <h2 className="text-sm font-semibold text-[#4B5320]">Key Concepts</h2>
            <ul className="mt-2 grid gap-1.5 text-sm text-[#556B2F] sm:grid-cols-2">
              <li>• Reuses freed slots at the start of the buffer without shifting elements.</li>
              <li>• Modulo wrap-around: (MAX - 1 + 1) % MAX = 0.</li>
              <li>• Full condition: (REAR + 1) % MAX == FRONT.</li>
              <li>• Empty condition: FRONT == -1 (and REAR == -1).</li>
            </ul>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#4B5320]">Circular Buffer Slots (0 .. {displayedState.arr.length - 1})</h2>
                <span className="text-xs font-semibold text-[#556B2F]">
                  FRONT = {displayedState.front} · REAR = {displayedState.rear}
                </span>
              </div>

              {showOverflowWarning && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Circular Queue Overflow: (REAR + 1) % MAX collided with FRONT.
                </div>
              )}

              {showUnderflowWarning && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Circular Queue Underflow: queue is empty (FRONT = -1).
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4 sm:grid-cols-3">
                {displayedState.arr.map((slotVal, idx) => {
                  const isFront = displayedState.front === idx;
                  const isRear = displayedState.rear === idx;
                  const isHighlighted = highlightSlot === idx;
                  return (
                    <motion.div
                      key={`cq-slot-${idx}`}
                      animate={shouldReduceMotion ? undefined : { scale: isHighlighted ? 1.03 : 1 }}
                      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }}
                      className={cn(
                        "rounded-xl border p-3 text-center shadow-sm transition-colors",
                        isHighlighted
                          ? "border-[#4B5320] bg-[#AAB76A] text-[#4B5320]"
                          : slotVal !== null
                            ? "border-[#7D8F3B] bg-[#F7F1DD] text-[#4B5320]"
                            : "border-dashed border-[#D8CCA3] bg-white/60 text-[#7A8650]"
                      )}
                    >
                      <p className="text-[10px] font-semibold uppercase">
                        slot {idx} {isFront && isRear ? "· FRONT/REAR" : isFront ? "· FRONT" : isRear ? "· REAR" : ""}
                      </p>
                      <p className="mt-1 text-base font-bold">{slotVal ?? "empty"}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h2 className="text-lg font-semibold text-[#4B5320]">Operations &amp; Capacity</h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cq-value-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Enqueue Value
                  </label>
                  <input
                    id="cq-value-input"
                    name="cqValue"
                    type="text"
                    value={valueInput}
                    onChange={(event) => setValueInput(event.target.value)}
                    placeholder="Enter value (e.g. 40)"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
                <div>
                  <label htmlFor="cq-capacity-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Buffer Capacity (MAX)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="cq-capacity-input"
                      name="cqCapacity"
                      type="number"
                      min={2}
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
                <button
                  type="button"
                  onClick={() => runOperation("enqueue")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]"
                >
                  <ArrowDown className="h-3.5 w-3.5" /> Enqueue
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("dequeue")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#F1E8C7]"
                >
                  Dequeue
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("peek-front")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]"
                >
                  <Eye className="h-3.5 w-3.5" /> Front / Peek
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("isempty")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]"
                >
                  isEmpty
                </button>
                <button
                  type="button"
                  onClick={() => runOperation("isfull")}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]"
                >
                  isFull
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]"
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
              statusNote={currentStep?.statusNote ?? "Select an operation pill below to read its steps, or Enqueue/Dequeue to watch wrap-around."}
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
