"use client";

import { motion, useReducedMotion } from "framer-motion";

import type { CellState } from "@/components/array-visualizer/types";
import { CELL_STATE_COLORS } from "@/components/array-visualizer/types";

type ItemBarCanvasProps<T> = {
  items: T[];
  getLabel: (item: T) => string;
  getValue: (item: T) => number;
  getMaxValue: () => number;
  cellStates: Record<number, CellState>;
  className?: string;
  emptyState?: React.ReactNode;
};

const baseClassName =
  "min-h-28 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4 flex flex-col gap-3";

export function ItemBarCanvas<T>({
  items,
  getLabel,
  getValue,
  cellStates,
  className = "",
  emptyState,
}: ItemBarCanvasProps<T>) {
  const shouldReduceMotion = useReducedMotion();
  if (items.length === 0) {
    return emptyState ?? <p className="text-sm text-[#556B2F]">No items.</p>;
  }

  return (
    <motion.div layout className={`${baseClassName} ${className}`.trim()}>
      {items.map((item, index) => {
        const state = cellStates[index] ?? "default";
        const style = CELL_STATE_COLORS[state];
        const value = getValue(item);
        const values = items.map((it) => getValue(it));
        const finitePositiveValues = values.filter(
          (v) => Number.isFinite(v) && v > 0
        );
        const finiteMax =
          finitePositiveValues.length > 0
            ? Math.max(...finitePositiveValues)
            : 0;

        let barWidth = 0;
        if (value === Infinity) {
          barWidth = 100;
        } else if (Number.isFinite(value) && value > 0 && finiteMax > 0) {
          barWidth = Math.min((value / finiteMax) * 100, 100);
        }

        return (
          <motion.div
            key={`${getLabel(item)}-${index}`}
            layout
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              backgroundColor: style.bg,
              borderColor: style.border,
              color: style.text,
            }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
            transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 26 }}
            className="flex flex-col items-start gap-1"
            style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
          >
            <div className="flex justify-between w-full text-sm font-semibold">
              <span>{getLabel(item)}</span>
              <span>{getValue(item)}</span>
            </div>
            <div className="w-full h-2 bg-[#D8CCA3] rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{
                  backgroundColor: state === "default" ? "#7D8F3B" : style.border,
                  width: `${Math.max(barWidth, 4)}%`,
                }}
              />
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
