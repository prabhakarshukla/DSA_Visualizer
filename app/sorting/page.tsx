"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, SortAsc, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { VisualizerCard } from "@/components/visualizer-card";

type ModuleStatus = "Active" | "Ready" | "Next" | "Planned";

type SortingOption = {
  title: string;
  description: string;
  href: string;
  status: ModuleStatus;
  icon: ReactNode;
  preview: string[];
};

const sortingOptions: SortingOption[] = [
  {
    title: "Bubble Sort",
    description: "Compare adjacent elements and swap if out of order. Largest element bubbles to the end each pass.",
    href: "/sorting/bubble-sort",
    status: "Ready",
    icon: <SortAsc className="h-4 w-4" />,
    preview: ["Compare adjacent pair", "Swap if out of order", "Largest bubbles to end"],
  },
  {
    title: "Selection Sort",
    description: "Find minimum element and place it at the front. Coming soon.",
    href: "/sorting/selection-sort",
    status: "Planned",
    icon: <Clock className="h-4 w-4" />,
    preview: ["Find minimum", "Swap to front", "Repeat for rest"],
  },
  {
    title: "Insertion Sort",
    description: "Build sorted portion one element at a time. Coming soon.",
    href: "/sorting/insertion-sort",
    status: "Planned",
    icon: <SortAsc className="h-4 w-4" />,
    preview: ["Take next element", "Insert in correct spot", "Shift larger elements"],
  },
  {
    title: "Merge Sort",
    description: "Divide array in half, sort recursively, merge. Coming soon.",
    href: "/sorting/merge-sort",
    status: "Planned",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Split in half", "Sort each half", "Merge sorted halves"],
  },
  {
    title: "Quick Sort",
    description: "Pick pivot, partition around it, recurse. Coming soon.",
    href: "/sorting/quick-sort",
    status: "Planned",
    icon: <SortAsc className="h-4 w-4" />,
    preview: ["Choose pivot", "Partition elements", "Recurse on sides"],
  },
  {
    title: "Heap Sort",
    description: "Build max-heap, extract root repeatedly. Coming soon.",
    href: "/sorting/heap-sort",
    status: "Planned",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Build heap", "Extract root", "Rebuild heap"],
  },
];

export default function SortingPage() {
  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">Sorting Visualizer</h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Arrange array elements in ascending order step by step. Watch how comparisons,
            swaps, and sorted regions progress through the data.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortingOptions.map((option) => (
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
  );
}
