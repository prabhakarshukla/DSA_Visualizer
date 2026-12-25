"use client";

import { RotateCcw, Search } from "lucide-react";
import { useCallback, useState } from "react";

import { LinkedListVisualizerShell } from "@/components/ds-visualizer/linked-list-shell";
import { useStepPlayback } from "@/components/ds-visualizer/use-step-playback";
import {
  CIRCULAR_DEFAULT_STATE,
  CIRCULAR_GUIDES,
  generateCircularSteps,
  type CircularListState,
  type CircularOperationKey,
  type CircularStep,
} from "@/lib/ds-steps/circular-list";

const operationOrder: CircularOperationKey[] = [
  "insert-beginning",
  "insert-end",
  "insert-position",
  "delete-beginning",
  "delete-end",
  "delete-position",
  "search",
  "traverse",
];

const operationLabels: Record<CircularOperationKey, string> = {
  "insert-beginning": "Insert Beginning",
  "insert-end": "Insert End",
  "insert-position": "Insert Position",
  "delete-beginning": "Delete Beginning",
  "delete-end": "Delete End",
  "delete-position": "Delete Position",
  search: "Search",
  traverse: "Traverse",
};

export default function CircularLinkedListPage() {
  const [listState, setListState] = useState<CircularListState>(CIRCULAR_DEFAULT_STATE);
  const [valueInput, setValueInput] = useState("");
  const [positionInput, setPositionInput] = useState("");
  const [selectedOperation, setSelectedOperation] = useState<CircularOperationKey>("insert-beginning");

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
  } = useStepPlayback<CircularStep>();

  const displayedState = currentStep ? currentStep.state : listState;

  const parsePosition = useCallback((): number | null => {
    const t = positionInput.trim();
    if (!t) return null;
    const n = Number(t);
    return Number.isInteger(n) ? n : null;
  }, [positionInput]);

  const runOperation = useCallback(
    (op: CircularOperationKey) => {
      setSelectedOperation(op);
      const { steps: generated, finalState } = generateCircularSteps(listState, op, {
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
    setListState(CIRCULAR_DEFAULT_STATE);
    setValueInput("");
    setPositionInput("");
    setSelectedOperation("insert-beginning");
  }, [resetPlayback]);

  return (
    <LinkedListVisualizerShell
      badge="Circular Linked List Visualizer"
      title="Circular Singly Linked List"
      subtitle="See how the last node wraps back to HEAD (no NULL termination) and how do-while loops prevent infinite traversal."
      keyConcepts={[
        "There is no NULL at the end: the last node's NEXT points back to HEAD.",
        "A single-node circular list points to itself (node.next == HEAD).",
        "Traversal uses a do-while loop and stops when temp returns to HEAD.",
        "Inserting or deleting HEAD requires updating the tail's NEXT pointer.",
      ]}
      nodes={displayedState.nodes}
      headAddress={displayedState.headAddress}
      hasPrev={false}
      isCircular={true}
      currentAddress={currentStep?.currentAddress ?? null}
      highlightAddress={currentStep?.highlightAddress ?? null}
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
          <button type="button" onClick={() => runOperation("search")} className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]"><Search className="h-3.5 w-3.5" /> Search Value</button>
          <button type="button" onClick={() => runOperation("traverse")} className="rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#556B2F]">Traverse</button>
          <button type="button" onClick={handleResetAll} className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#AAB76A] bg-[#F1E8C7] px-3 py-2 text-xs font-semibold text-[#4B5320] hover:bg-[#E7DCB3]"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
        </div>
      }
      operationOrder={operationOrder}
      operationLabels={operationLabels}
      selectedOperation={selectedOperation}
      onSelectOperation={setSelectedOperation}
      guides={CIRCULAR_GUIDES}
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
