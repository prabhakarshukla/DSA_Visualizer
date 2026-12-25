"use client";

import { AnimatePresence, motion } from "framer-motion";

import type { CellState } from "./types";
import { ArrayCell } from "./array-cell";

type ArrayCanvasProps = {
  cells: (string | number)[];
  cellStates: Record<number, CellState>;
  className?: string;
  emptyState?: React.ReactNode;
};

const baseClassName =
  "min-h-28 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4 flex flex-wrap items-end gap-3";

export function ArrayCanvas({ cells, cellStates, className = "", emptyState }: ArrayCanvasProps) {
  return (
    <motion.div
      layout
      className={`${baseClassName} ${className}`.trim()}
    >
      {cells.length === 0 ? (
        emptyState ?? <p className="text-sm text-[#556B2F]">Array is empty.</p>
      ) : (
        <AnimatePresence initial={false}>
          {cells.map((value, index) => {
            const state = cellStates[index] ?? "default";
            return (
              <ArrayCell key={`cell-${index}`} value={value} index={index} state={state} />
            );
          })}
        </AnimatePresence>
      )}
    </motion.div>
  );
}
