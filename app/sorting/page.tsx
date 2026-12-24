"use client";

import Link from "next/link";
import { Navbar } from "@/components/landing/navbar";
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
    description: "Find minimum element and place it at the front.",
    href: "/sorting/selection-sort",
    status: "Ready",
    icon: <Clock className="h-4 w-4" />,
    preview: ["Find minimum", "Swap to front", "Repeat for rest"],
  },
  {
    title: "Insertion Sort",
    description: "Build sorted portion one element at a time.",
    href: "/sorting/insertion-sort",
    status: "Ready",
    icon: <SortAsc className="h-4 w-4" />,
    preview: ["Take next element", "Insert in correct spot", "Shift larger elements"],
  },
  {
    title: "Merge Sort",
    description: "Divide array in half, sort recursively, merge.",
    href: "/sorting/merge-sort",
    status: "Ready",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Split in half", "Sort each half", "Merge sorted halves"],
  },
  {
    title: "Quick Sort",
    description: "Pick pivot, partition around it, recurse.",
    href: "/sorting/quick-sort",
    status: "Ready",
    icon: <SortAsc className="h-4 w-4" />,
    preview: ["Choose pivot", "Partition elements", "Recurse on sides"],
  },
  {
    title: "Bucket Sort",
    description: "Distribute elements into buckets, sort each bucket, collect.",
    href: "/sorting/bucket-sort",
    status: "Ready",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Distribute to buckets", "Sort each bucket", "Collect back"],
  },
  {
    title: "Maximum Subarray",
    description: "Find contiguous subarray with largest sum (divide & conquer).",
    href: "/sorting/max-subarray",
    status: "Ready",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Divide at midpoint", "Find crossing subarray", "Combine results"],
  },
  {
    title: "Heap Sort",
    description: "Build max-heap, extract root repeatedly.",
    href: "/sorting/heap-sort",
    status: "Ready",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Build heap", "Extract root", "Rebuild heap"],
  },
];

export default function SortingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F1E8C7] px-4 pt-28 pb-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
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
    </>
  );
}
