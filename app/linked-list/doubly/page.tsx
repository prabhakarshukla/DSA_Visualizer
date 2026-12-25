"use client";

import { RotateCcw, Search } from "lucide-react";
import { useCallback, useState } from "react";

import { LinkedListVisualizerShell } from "@/components/ds-visualizer/linked-list-shell";
import { useStepPlayback } from "@/components/ds-visualizer/use-step-playback";
import {
  DOUBLY_DEFAULT_STATE,
  DOUBLY_GUIDES,
  generateDoublySteps,
  type DoublyListState,
  type DoublyOperationKey,
  type DoublyStep,
} from "@/lib/ds-steps/doubly-list";

const operationOrder: DoublyOperationKey[] = [
  "insert-beginning",
  "insert-end",
  "insert-position",
  "delete-beginning",
  "delete-end",
  "delete-position",
  "search",
  "traverse-forward",
  "traverse-backward",
];

const operationLabels: Record<DoublyOperationKey, string> = {
  "insert-beginning": "Insert Beginning",
  "insert-end": "Insert End",
  "insert-position": "Insert Position",
  "delete-beginning": "Delete Beginning",
  "delete-end": "Delete End",
  "delete-position": "Delete Position",
  search: "Search",
  "traverse-forward": "Traverse Forward",
  "traverse-backward": "Traverse Backward",
};

export default function DoublyLinkedListPage() {
  const [listState, setListState] = useState<DoublyListState>(DOUBLY_DEFAULT_STATE);
  const [valueInput, setValueInput] = useState("");
  const [positionInput, setPositionInput] = useState("");
  const [selectedOperation, setSelectedOperation] = useState<DoublyOperationKey>("insert-beginning");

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
  } = useStepPlayback<DoublyStep>();

  const displayedState = currentStep ? currentStep.state : listState;

  const parsePosition = useCallback((): number | null => {
    const t = positionInput.trim();
    if (!t) return null;
    const n = Number(t);
    return Number.isInteger(n) ? n : null;
  }, [positionInput]);

  const runOperation = useCallback(
    (op: DoublyOperationKey) => {
      setSelectedOperation(op);
      const { steps: generated, finalState } = generateDoublySteps(listState, op, {
        value: valueInput,
        position: parsePosition(),
      });
      setListState(finalState);
      loadAndPlay(generated);
      if (op.startsWith("insert") && valueInput.trim() && !generated.some((s) => s.isError)) {
        setValueInput("");
      }
    },
    [listState, valueInput, parsePosition, loadAndPlay]
  );

  const handleResetAll = useCallback(() => {
    resetPlayback();
    setListState(DOUBLY_DEFAULT_STATE);
    setValueInput("");
    setPositionInput("");
    setSelectedOperation("insert-beginning");
  }, [resetPlayback]);

  return (
    <LinkedListVisualizerShell
      badge="Doubly Linked List Visualizer"
      title="Doubly Linked List"
      subtitle="Watch HEAD, TAIL, PREV, and NEXT pointers update symmetrically in both directions."
      keyConcepts={[
        "Each node stores PREV, DATA, and NEXT pointers.",
        "HEAD.prev is NULL and TAIL.next is NULL.",
        "Tracking TAIL makes both Insert/Delete at Beginning and End O(1).",
        "Supports both forward (NEXT) and backward (PREV) traversal.",
      ]}
      nodes={displayedState.nodes}
      headAddress={displayedState.headAddress}
      tailAddress={displayedState.tailAddress}
      hasPrev={true}
      isCircular={false}
      currentAddress={currentStep?.currentAddress ?? null}
      highlightAddress={currentStep?.highlightAddress ?? null}
      direction={currentStep?.direction ?? null}
      valueInput={valueInput}
      positionInput={positionInput}
      onValueChange={setValueInput}
      onPositionChange={setPositionInput}
      operationButtons={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button type="button" onClick={() => runOperation("insert-beginning")} className="rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">Insert at Beginning</button>
          <button type="button" onClick={() => runOperation("insert-end")} className="rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">Insert at End</button>
          <button type="button" onClick={() => runOperation("insert-position")} className="rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">Insert at Position</button>
          <button type="button" onClick={() => runOperation("delete-beginning")} className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#F1E8C7]">Delete at Beginning</button>
          <button type="button" onClick={() => runOperation("delete-end")} className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#F1E8C7]">Delete at End</button>
          <button type="button" onClick={() => runOperation("delete-position")} className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#F1E8C7]">Delete at Position</button>
          <button type="button" onClick={() => runOperation("search")} className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]"><Search className="h-3.5 w-3.5" /> Search</button>
          <button type="button" onClick={() => runOperation("traverse-forward")} className="rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">Traverse Forward</button>
          <button type="button" onClick={() => runOperation("traverse-backward")} className="rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">Traverse Backward</button>
          <button type="button" onClick={handleResetAll} className="col-span-2 inline-flex items-center justify-center gap-1 rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3] sm:col-span-3"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
        </div>
      }
      operationOrder={operationOrder}
      operationLabels={operationLabels}
      selectedOperation={selectedOperation}
      onSelectOperation={setSelectedOperation}
      guides={DOUBLY_GUIDES}
      activeLine={currentStep?.activeLine ?? null}
      status={status}
      currentIndex={currentIndex}
      totalSteps={steps.length}
      speed={speed}
      statusNote={currentStep?.statusNote ?? null}
      isError={currentStep?.isError}
      onPlay={play}
      onPause={pause}
      onReset={handleResetAll}
      onStepBack={stepBackward}
      onStepForward={stepForward}
      onSpeedChange={setSpeed}
    />
  );
}
