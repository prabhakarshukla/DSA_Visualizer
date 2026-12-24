"use client";

import Link from "next/link";
import { Navbar } from "@/components/landing/navbar";
import { motion } from "framer-motion";
import { Database, Code2, RefreshCcw, Play, Zap, Shuffle } from "lucide-react";
import type { ReactNode } from "react";
import { VisualizerCard } from "@/components/visualizer-card";

type ModuleStatus = "Active" | "Ready" | "Next" | "Planned";

type BacktrackingOption = {
  title: string;
  description: string;
  href: string;
  status: ModuleStatus;
  icon: ReactNode;
  preview: string[];
};

const backtrackingOptions: BacktrackingOption[] = [
  {
    title: "N-Queens",
    description:
      "Place N queens on an N×N board so no two queens attack each other. Uses backtracking to explore all solutions.",
    href: "/backtracking/n-queens",
    status: "Ready",
    icon: <RefreshCcw className="h-4 w-4" />,
    preview: ["Place queens row by row", "Backtrack on conflict", "Find all solutions"],
  },
  {
    title: "Knight's Tour",
    description:
      "Move a knight across an N×N board so it visits every square exactly once. Uses backtracking with optional Warnsdorff's heuristic.",
    href: "/backtracking/knights-tour",
    status: "Ready",
    icon: <Play className="h-4 w-4" />,
    preview: ["Genuine backtracking", "Warnsdorff heuristic", "Visit every square"],
  },
  {
    title: "Traveling Salesman",
    description:
      "Find the minimum-cost Hamiltonian cycle visiting every city exactly once and returning to start. Uses backtracking with safe pruning.",
    href: "/backtracking/tsp",
    status: "Ready",
    icon: <Zap className="h-4 w-4" />,
    preview: ["Weighted graph", "Safe pruning", "Optimal tour"],
  },
  {
    title: "15-Puzzle",
    description:
      "Slide tiles 1–15 into order using IDA* (Iterative Deepening A*) with Manhattan Distance heuristic.",
    href: "/backtracking/15-puzzle",
    status: "Ready",
    icon: <Shuffle className="h-4 w-4" />,
    preview: ["IDA* search", "Manhattan heuristic", "Sliding tiles"],
  },
];

export default function BacktrackingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F1E8C7] px-4 pt-28 pb-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Backtracking Algorithms
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Backtracking explores all possible solutions by building candidates incrementally and
            abandoning paths that cannot lead to a valid solution. Watch how N-Queens places queens
            and backtracks when conflicts arise.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {backtrackingOptions.map((option) => (
            <VisualizerCard
              key={option.title}
              title={option.title}
              subtitle={option.description}
              href={option.href}
              status={option.status}
              icon={option.icon}
            />
          ))}
        </section>
      </div>
    </main>
    </>
  );
}
