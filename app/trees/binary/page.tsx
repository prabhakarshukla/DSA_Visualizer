"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, PlayCircle, RotateCcw, Search } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  DsPlaybackCard,
  DsPredefinedGuideAndPseudocode,
} from "@/components/ds-visualizer/ds-learning-panels";
import { useStepPlayback } from "@/components/ds-visualizer/use-step-playback";
import {
  BINARY_TREE_GUIDES,
  DEFAULT_BINARY_TREE,
  generateBinaryTreeSteps,
  type BinaryTreeOperationKey,
  type BinaryTreeStep,
} from "@/lib/ds-steps/binary-tree";

const OPERATION_OPTIONS: Array<{ key: BinaryTreeOperationKey; label: string }> = [
  { key: "insert", label: "Insert" },
  { key: "delete", label: "Delete" },
  { key: "search", label: "Search" },
  { key: "inorder", label: "Inorder" },
  { key: "preorder", label: "Preorder" },
  { key: "postorder", label: "Postorder" },
  { key: "levelorder", label: "Level Order" },
];

export default function BinaryTreePage() {
  const [baseTree, setBaseTree] = useState<Array<string | null>>(DEFAULT_BINARY_TREE);
  const preOpTreeRef = useRef<Array<string | null>>(DEFAULT_BINARY_TREE);
  const [valueInput, setValueInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [selectedOp, setSelectedOp] = useState<BinaryTreeOperationKey>("inorder");

  const playback = useStepPlayback<BinaryTreeStep>();
  const currentStep = playback.currentStep;

  const displayedTree = currentStep ? currentStep.tree : baseTree;
  const highlightIndex = currentStep ? currentStep.highlightIndex : null;
  const secondaryIndex = currentStep ? currentStep.secondaryIndex : null;
  const visitedOrder = currentStep ? currentStep.visitedOrder : [];
  const callStack = currentStep?.callStack;
  const queue = currentStep?.queue;
  const showNotFound = currentStep?.notFound ?? false;
  const activeLine = currentStep ? currentStep.activeLine : -1;
  const statusNote =
    currentStep?.statusNote ??
    "Select an operation above or read the guide below before running playback.";
  const isError = currentStep?.isError ?? false;

  const nodes = useMemo(() => {
    const validIndices: number[] = [];
    displayedTree.forEach((value, index) => {
      if (value !== null) validIndices.push(index);
    });

    return validIndices.map((index) => {
      const level = Math.floor(Math.log2(index + 1));
      const levelStart = 2 ** level - 1;
      const pos = index - levelStart;
      const slots = 2 ** level;
      const x = ((pos + 0.5) / slots) * 100;
      const y = 14 + level * 20;
      return { index, value: displayedTree[index] as string, x, y };
    });
  }, [displayedTree]);

  const maxLevel = useMemo(() => {
    if (nodes.length === 0) return 0;
    return Math.max(...nodes.map((node) => Math.floor(Math.log2(node.index + 1))));
  }, [nodes]);

  const treeHeight = Math.max(220, 120 + maxLevel * 56);

  const edges = useMemo(() => {
    const nodeMap = new Map(nodes.map((node) => [node.index, node]));
    const lines: Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> = [];
    for (const node of nodes) {
      const left = 2 * node.index + 1;
      const right = 2 * node.index + 2;
      if (nodeMap.has(left)) {
        const child = nodeMap.get(left)!;
        lines.push({
          key: `${node.index}-${left}`,
          x1: node.x,
          y1: node.y,
          x2: child.x,
          y2: child.y,
        });
      }
      if (nodeMap.has(right)) {
        const child = nodeMap.get(right)!;
        lines.push({
          key: `${node.index}-${right}`,
          x1: node.x,
          y1: node.y,
          x2: child.x,
          y2: child.y,
        });
      }
    }
    return lines;
  }, [nodes]);

  const runOperation = (op: BinaryTreeOperationKey) => {
    setSelectedOp(op);
    preOpTreeRef.current = baseTree;
    const { steps, finalTree } = generateBinaryTreeSteps(baseTree, op, valueInput);
    const hasValidationError = steps.length === 1 && Boolean(steps[0]?.isError);
    setValidationError(hasValidationError ? steps[0].statusNote : null);
    playback.loadAndPlay(steps);
    if (!hasValidationError && (op === "insert" || op === "delete")) {
      setBaseTree(finalTree);
    }
  };

  const handlePlaybackReset = () => {
    setValidationError(null);
    setBaseTree(preOpTreeRef.current);
    playback.reset();
  };

  const handleResetDefaultTree = () => {
    setValidationError(null);
    preOpTreeRef.current = DEFAULT_BINARY_TREE;
    setBaseTree(DEFAULT_BINARY_TREE);
    setValueInput("");
    playback.reset();
  };

  const currentGuide = BINARY_TREE_GUIDES[selectedOp];

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-8 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link href="/trees" className="text-[#556B2F] hover:text-[#4B5320]">
            &larr; Back to Trees overview
          </Link>
          <Link href="/" className="text-[#556B2F] hover:text-[#4B5320]">
            Back to homepage
          </Link>
        </div>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Binary Tree Visualizer
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#556B2F] sm:text-base">
            Explore level-order insertion, deepest-node deletion, searching, and all four tree
            traversals (Inorder, Preorder, Postorder, Level Order) with synchronized pseudocode and
            step-by-step playback.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto]">
            <div>
              <label htmlFor="binary-tree-node-value" className="sr-only">
                Node value
              </label>
              <input
                id="binary-tree-node-value"
                name="nodeValue"
                type="text"
                value={valueInput}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setValueInput(nextValue);
                  if (validationError && nextValue.trim() !== "") {
                    setValidationError(null);
                  }
                }}
                placeholder="Enter node value (e.g. 15)"
                className="w-full min-w-0 rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm outline-none ring-[#AAB76A] transition focus:ring"
              />
            </div>
            <button
              type="button"
              onClick={handleResetDefaultTree}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] px-4 py-2.5 text-sm font-medium text-[#556B2F] transition hover:bg-[#F1E8C7]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Tree
            </button>
          </div>

          {validationError && (
            <p
              role="alert"
              className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              {validationError}
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => runOperation("insert")}
              className="rounded-xl bg-[#4B5320] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#556B2F]"
            >
              Insert Node
            </button>
            <button
              type="button"
              onClick={() => runOperation("delete")}
              className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-sm font-medium text-[#4B5320] transition hover:bg-[#F1E8C7]"
            >
              Delete Node
            </button>
            <button
              type="button"
              onClick={() => runOperation("search")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7D8F3B] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#556B2F]"
            >
              <Search className="h-4 w-4" />
              Search Node
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => runOperation("inorder")}
              className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-sm font-medium text-[#4B5320] transition hover:bg-[#F1E8C7]"
            >
              Inorder Traversal
            </button>
            <button
              type="button"
              onClick={() => runOperation("preorder")}
              className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-sm font-medium text-[#4B5320] transition hover:bg-[#F1E8C7]"
            >
              Preorder Traversal
            </button>
            <button
              type="button"
              onClick={() => runOperation("postorder")}
              className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-sm font-medium text-[#4B5320] transition hover:bg-[#F1E8C7]"
            >
              Postorder Traversal
            </button>
            <button
              type="button"
              onClick={() => runOperation("levelorder")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-3 py-2 text-sm font-medium text-[#4B5320] transition hover:bg-[#F1E8C7]"
            >
              <PlayCircle className="h-4 w-4" />
              Level Order
            </button>
          </div>

          <div className="mt-5">
            <DsPlaybackCard
              status={playback.status}
              currentIndex={playback.currentIndex}
              totalSteps={playback.steps.length}
              speed={playback.speed}
              statusNote={statusNote}
              isError={isError}
              onPlay={playback.play}
              onPause={playback.pause}
              onReset={handlePlaybackReset}
              onStepBack={playback.stepBackward}
              onStepForward={playback.stepForward}
              onSpeedChange={playback.setSpeed}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div className="min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#4B5320]">Tree Visualization</h2>
                <span className="rounded-full border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                  Active Node:{" "}
                  {highlightIndex !== null && displayedTree[highlightIndex] !== null
                    ? `${displayedTree[highlightIndex]} (idx ${highlightIndex})`
                    : "-"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 text-xs font-medium sm:grid-cols-2">
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-[#4B5320]">
                  <span className="font-semibold text-[#556B2F]">Visited Order: </span>
                  {visitedOrder.length === 0 ? "Not visited yet" : visitedOrder.join(" -> ")}
                </div>

                {callStack !== undefined ? (
                  <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-[#4B5320]">
                    <span className="font-semibold text-[#556B2F]">Call Stack: </span>
                    {callStack.length === 0 ? "Empty" : callStack.join(" -> ")}
                  </div>
                ) : queue !== undefined ? (
                  <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-[#4B5320]">
                    <span className="font-semibold text-[#556B2F]">Queue (Front → Back): </span>
                    {queue.length === 0 ? "Empty" : `[${queue.join(", ")}]`}
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3 py-2 text-[#4B5320]">
                    <span className="font-semibold text-[#556B2F]">Node Count: </span>
                    {nodes.length}
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                <AnimatePresence>
                  {showNotFound && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mb-3 flex items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      Node not found in tree.
                    </motion.div>
                  )}
                </AnimatePresence>

                <div
                  className="relative w-full overflow-x-auto"
                  style={{ minHeight: `${treeHeight}px` }}
                >
                  <svg
                    className="absolute inset-0 h-full w-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    {edges.map((edge) => (
                      <line
                        key={edge.key}
                        x1={edge.x1}
                        y1={edge.y1 + 2}
                        x2={edge.x2}
                        y2={edge.y2 - 2}
                        stroke="#94a3b8"
                        strokeWidth="0.55"
                      />
                    ))}
                  </svg>

                  {nodes.map((node) => {
                    const isPrimary = highlightIndex === node.index;
                    const isSecondary = secondaryIndex === node.index;
                    return (
                      <motion.div
                        key={`node-${node.index}-${node.value}`}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                      >
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm transition-colors sm:h-12 sm:w-12 ${
                            isPrimary
                              ? "border-[#4B5320] bg-[#7D8F3B] text-white"
                              : isSecondary
                                ? "border-[#D97706] bg-[#FEF3C7] text-[#92400E]"
                                : "border-[#AAB76A] bg-[#F7F1DD] text-[#4B5320]"
                          }`}
                        >
                          {node.value}
                        </div>
                        <p className="mt-0.5 text-center text-[10px] font-medium text-[#556B2F]">
                          idx {node.index}
                        </p>
                      </motion.div>
                    );
                  })}

                  {nodes.length === 0 && (
                    <div className="flex h-full min-h-[220px] items-center justify-center text-sm font-medium text-[#556B2F]">
                      Tree is empty
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#AAB76A] bg-[#F7F1DD] p-4">
                  <p className="text-sm font-semibold text-[#4B5320]">Key Concepts</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs leading-5 text-[#556B2F] sm:text-sm">
                    <li>Each node has at most two children: left (2i + 1) and right (2i + 2).</li>
                    <li>A general Binary Tree is not required to be sorted like a BST.</li>
                    <li>Depth-first traversals use recursion (Call Stack); level-order uses a Queue.</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#AAB76A] bg-[#F7F1DD] p-4">
                  <p className="text-sm font-semibold text-[#4B5320]">Real-World Use Cases</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs leading-5 text-[#556B2F] sm:text-sm">
                    <li>Hierarchical folders and organization charts</li>
                    <li>Expression trees inside compilers and calculators</li>
                    <li>Decision trees in machine learning</li>
                  </ul>
                </div>
              </div>
          </div>
        </section>

        <DsPredefinedGuideAndPseudocode
          guide={currentGuide}
          activeLine={activeLine}
          operationSelector={
            <div className="flex flex-wrap gap-1.5">
              {OPERATION_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => {
                    setSelectedOp(option.key);
                    playback.reset();
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    selectedOp === option.key
                      ? "bg-[#4B5320] text-white"
                      : "border border-[#D8CCA3] bg-[#F1E8C7] text-[#4B5320] hover:bg-[#E7DCB3]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
        />
      </div>
    </main>
  );
}
