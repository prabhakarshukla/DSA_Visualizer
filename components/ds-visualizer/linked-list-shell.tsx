"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, ArrowRight, RotateCcw, Search } from "lucide-react";
import type React from "react";

import {
  DsPlaybackCard,
  DsPredefinedGuideAndPseudocode,
  type PredefinedOperationGuide,
} from "./ds-learning-panels";
import type { PlaybackSpeed, PlaybackStatus } from "./use-step-playback";
import { cn } from "@/lib/utils";

export type DisplayLinkedNode = {
  value: string;
  address: number;
  prevAddress?: number | null;
  nextAddress: number | null;
};

export function LinkedListVisualizerShell<TOp extends string>({
  badge,
  title,
  subtitle,
  keyConcepts,
  nodes,
  headAddress,
  tailAddress,
  hasPrev,
  isCircular,
  currentAddress,
  highlightAddress,
  direction,
  valueInput,
  positionInput,
  onValueChange,
  onPositionChange,
  operationButtons,
  operationOrder,
  operationLabels,
  selectedOperation,
  onSelectOperation,
  guides,
  activeLine,
  status,
  currentIndex,
  totalSteps,
  speed,
  statusNote,
  isError,
  onPlay,
  onPause,
  onReset,
  onStepBack,
  onStepForward,
  onSpeedChange,
}: {
  badge: string;
  title: string;
  subtitle: string;
  keyConcepts: string[];
  nodes: DisplayLinkedNode[];
  headAddress: number | null;
  tailAddress?: number | null;
  hasPrev: boolean;
  isCircular: boolean;
  currentAddress: number | null;
  highlightAddress: number | null;
  direction?: "forward" | "backward" | null;
  valueInput: string;
  positionInput: string;
  onValueChange: (val: string) => void;
  onPositionChange: (val: string) => void;
  operationButtons: React.ReactNode;
  operationOrder: TOp[];
  operationLabels: Record<TOp, string>;
  selectedOperation: TOp;
  onSelectOperation: (op: TOp) => void;
  guides: Record<TOp, PredefinedOperationGuide>;
  activeLine: number | null;
  status: PlaybackStatus;
  currentIndex: number;
  totalSteps: number;
  speed: PlaybackSpeed;
  statusNote: string | null;
  isError?: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link
          href="/linked-list"
          className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]"
        >
          &larr; Back to Linked List overview
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_14px_40px_rgba(75,83,32,0.1)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#556B2F]">{badge}</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
              <p className="mt-2 max-w-3xl text-sm text-[#556B2F] sm:text-base">{subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Length: {nodes.length}
              </span>
              <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                HEAD: {headAddress ?? "NULL"}
              </span>
              {tailAddress !== undefined && (
                <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                  TAIL: {tailAddress ?? "NULL"}
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
            <h2 className="text-sm font-semibold text-[#4B5320]">Key Concepts</h2>
            <ul className="mt-2 grid gap-1.5 text-sm text-[#556B2F] sm:grid-cols-2">
              {keyConcepts.map((item, i) => (
                <li key={`kc-${i}`}>• {item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#4B5320]">Linked List Visual Area</h2>
                {direction && (
                  <span className="rounded-full border border-[#7D8F3B] bg-[#F1E8C7] px-2.5 py-0.5 text-xs font-semibold text-[#4B5320]">
                    Direction: {direction === "forward" ? "Forward (NEXT →)" : "Backward (← PREV)"}
                  </span>
                )}
              </div>

              <div className="mt-4 overflow-x-auto rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                {nodes.length === 0 ? (
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#556B2F]">
                    <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-0.5 font-semibold">
                      HEAD = NULL
                    </span>
                    {tailAddress !== undefined && (
                      <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-0.5 font-semibold">
                        TAIL = NULL
                      </span>
                    )}
                    <span>List is empty. Insert a node to begin.</span>
                  </div>
                ) : (
                  <div className="min-w-max space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#556B2F]">
                      <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-0.5">
                        HEAD → {headAddress}
                      </span>
                      {tailAddress !== undefined && (
                        <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-0.5">
                          TAIL → {tailAddress}
                        </span>
                      )}
                      {currentAddress !== null && (
                        <span className="rounded-full border border-[#556B2F] bg-[#FED66A] px-2.5 py-0.5 text-[#4B5320]">
                          temp → {currentAddress}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {!isCircular && hasPrev && (
                        <span className="rounded-lg border border-dashed border-[#D8CCA3] bg-white/70 px-2 py-1 text-xs font-semibold text-[#7A8650]">
                          NULL ←
                        </span>
                      )}

                      <AnimatePresence initial={false}>
                        {nodes.map((node, index) => {
                          const isHighlighted = highlightAddress === node.address;
                          const isCurrent = currentAddress === node.address;
                          const isHead = headAddress === node.address;
                          const isTail = tailAddress === node.address || (!tailAddress && index === nodes.length - 1);
                          return (
                            <motion.div
                              key={`ll-${node.address}-${index}`}
                              layout={!shouldReduceMotion}
                              initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.9 }}
                              transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 24 }}
                              className="flex items-center gap-2"
                            >
                              <div
                                className={cn(
                                  "rounded-xl border shadow-sm transition-colors",
                                  isHighlighted
                                    ? "border-[#4B5320] bg-[#AAB76A] text-[#4B5320]"
                                    : isCurrent
                                      ? "border-[#556B2F] bg-[#FED66A] text-[#4B5320]"
                                      : "border-[#7D8F3B] bg-[#F7F1DD] text-[#4B5320]"
                                )}
                              >
                                <div className="flex items-center justify-between gap-2 border-b border-[#D8CCA3] px-3 py-1 text-[10px] font-semibold uppercase text-[#556B2F]">
                                  <span>addr {node.address}</span>
                                  <span>
                                    {isHead && isTail ? "HEAD / TAIL" : isHead ? "HEAD" : isTail && tailAddress !== undefined ? "TAIL" : `pos ${index}`}
                                  </span>
                                </div>
                                <div className="flex divide-x divide-[#D8CCA3] text-center">
                                  {hasPrev && (
                                    <div className="px-2.5 py-2">
                                      <p className="text-[10px] font-semibold uppercase text-[#556B2F]">PREV</p>
                                      <p className="font-mono text-xs font-semibold">
                                        {node.prevAddress ?? "NULL"}
                                      </p>
                                    </div>
                                  )}
                                  <div className="px-3.5 py-2">
                                    <p className="text-[10px] font-semibold uppercase text-[#556B2F]">DATA</p>
                                    <p className="text-base font-bold">{node.value}</p>
                                  </div>
                                  <div className="px-2.5 py-2">
                                    <p className="text-[10px] font-semibold uppercase text-[#556B2F]">NEXT</p>
                                    <p className="font-mono text-xs font-semibold">
                                      {node.nextAddress ?? "NULL"}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {index < nodes.length - 1 ? (
                                hasPrev ? (
                                  <ArrowLeftRight className="h-4 w-4 shrink-0 text-[#556B2F]" />
                                ) : (
                                  <ArrowRight className="h-4 w-4 shrink-0 text-[#556B2F]" />
                                )
                              ) : isCircular ? (
                                <span className="rounded-lg border border-[#7D8F3B] bg-[#F7F1DD] px-2.5 py-1 text-xs font-semibold text-[#4B5320]">
                                  {hasPrev
                                    ? `⇄ wraps to HEAD (${headAddress})`
                                    : `→ wraps to HEAD (${headAddress})`}
                                </span>
                              ) : (
                                <span className="rounded-lg border border-dashed border-[#D8CCA3] bg-white/70 px-2 py-1 text-xs font-semibold text-[#7A8650]">
                                  → NULL
                                </span>
                              )}
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>

                    {isCircular && (
                      <p className="text-xs font-medium text-[#556B2F]">
                        Circular Link Integrity: TAIL.next = {nodes[nodes.length - 1]?.nextAddress} (HEAD)
                        {hasPrev ? ` · HEAD.prev = ${nodes[0]?.prevAddress} (TAIL)` : ""}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h2 className="text-lg font-semibold text-[#4B5320]">Operations</h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ll-value-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Value
                  </label>
                  <input
                    id="ll-value-input"
                    name="llValue"
                    type="text"
                    value={valueInput}
                    onChange={(event) => onValueChange(event.target.value)}
                    placeholder="Enter value (e.g. 25)"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
                <div>
                  <label htmlFor="ll-pos-input" className="mb-1 block text-xs font-medium text-[#556B2F]">
                    Position (0-based)
                  </label>
                  <input
                    id="ll-pos-input"
                    name="llPosition"
                    type="number"
                    value={positionInput}
                    onChange={(event) => onPositionChange(event.target.value)}
                    placeholder="Enter position (e.g. 1)"
                    className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
                  />
                </div>
              </div>

              <div className="mt-4">{operationButtons}</div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <DsPlaybackCard
              status={status}
              currentIndex={currentIndex}
              totalSteps={totalSteps}
              speed={speed}
              statusNote={
                statusNote ??
                "Select an operation pill below to read its steps, or run any operation to watch pointers update."
              }
              isError={isError}
              onPlay={onPlay}
              onPause={onPause}
              onReset={onReset}
              onStepBack={onStepBack}
              onStepForward={onStepForward}
              onSpeedChange={onSpeedChange}
            />
          </div>
        </section>

        <DsPredefinedGuideAndPseudocode
          guide={guides[selectedOperation]}
          activeLine={activeLine}
          operationSelector={
            <div className="flex flex-wrap gap-1.5">
              {operationOrder.map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => onSelectOperation(op)}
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

export { RotateCcw, Search };
