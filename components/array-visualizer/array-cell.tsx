"use client";

import { motion, useReducedMotion } from "framer-motion";

import type { ArrayCellProps } from "./types";
import { CELL_STATE_COLORS } from "./types";

const baseClassName =
  "rounded-xl border px-4 py-3 text-center shadow-sm flex flex-col items-center justify-center min-w-[64px]";

export function ArrayCell({ value, index, state }: ArrayCellProps) {
  const style = CELL_STATE_COLORS[state];
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      key={`cell-${index}`}
      layout
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.92 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        backgroundColor: style.bg,
        borderColor: style.border,
        color: style.text,
      }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.9 }}
      transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 26 }}
      className={baseClassName}
      style={{
        backgroundColor: style.bg,
        borderColor: style.border,
        color: style.text,
      }}
    >
      <p className="text-sm font-semibold">{value}</p>
      <p className="mt-1 text-xs opacity-80">index {index}</p>
    </motion.div>
  );
}
