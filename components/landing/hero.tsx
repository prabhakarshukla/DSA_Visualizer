"use client";

import { motion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { VisualizerMockup } from "./visualizer-mockup";
import { ALGORITHM_COUNT, ALGORITHMS } from "@/lib/data";

const DATA_STRUCTURE_CATEGORIES = new Set([
  "Arrays",
  "Linked List",
  "Stack",
  "Queue",
  "Trees",
]);
const DATA_STRUCTURE_COUNT = ALGORITHMS.filter((algo) =>
  DATA_STRUCTURE_CATEGORIES.has(algo.category)
).length;

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden px-4 pb-16 pt-28 sm:px-6 sm:pt-36 lg:px-8 lg:pb-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-10 top-28 size-48 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-48 size-64 rounded-full bg-[color:var(--chart-2)]/20 blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm"
          >
            <Sparkles className="size-3.5 text-primary" />
            Interactive learning, beautifully animated
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="mt-5 text-balance font-heading text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            Learn Data Structures & Algorithms{" "}
            <span className="text-primary">Visually</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Master DSA concepts through beautiful interactive animations instead of
            static code. Watch every step unfold and finally understand how
            algorithms really work.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              href="/algorithms"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:w-auto"
            >
              <ArrowRight className="size-4" />
              Explore Algorithms
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.36 }}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground"
          >
            <span><strong className="text-foreground">{ALGORITHM_COUNT}</strong> algorithms</span>
            <span className="h-4 w-px bg-border" />
            <span><strong className="text-foreground">{DATA_STRUCTURE_COUNT}</strong> data structures</span>
            <span className="h-4 w-px bg-border" />
            <span><strong className="text-foreground">100%</strong> interactive</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <VisualizerMockup />
        </motion.div>
      </div>
    </section>
  );
}
