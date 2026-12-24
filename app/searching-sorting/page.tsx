"use client";

import Link from "next/link";
import { Navbar } from "@/components/landing/navbar";
import { motion } from "framer-motion";
import { Search, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { VisualizerCard } from "@/components/visualizer-card";

type ModuleStatus = "Active" | "Ready" | "Next" | "Planned";

type SearchingSortingOption = {
  title: string;
  description: string;
  href: string;
  status: ModuleStatus;
  icon: ReactNode;
  preview: string[];
};

const searchingSortingOptions: SearchingSortingOption[] = [
  {
    title: "Linear Search",
    description: "Scan array elements one by one from left to right until the target is found.",
    href: "/searching-sorting/linear-search",
    status: "Ready",
    icon: <Search className="h-4 w-4" />,
    preview: ["Compare arr[0] with target", "Compare arr[1] with target", "... (stop on match)"],
  },
  {
    title: "Binary Search",
    description: "Repeatedly divide a sorted search interval in half.",
    href: "/searching-sorting/binary-search",
    status: "Ready",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Requires sorted array", "Compare middle element", "... (narrow range)"],
  },
];

export default function SearchingSortingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F1E8C7] px-4 pt-28 pb-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">Searching &amp; Sorting Visualizer</h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Scan and order array elements step by step. Watch how comparisons, swaps, and
            searches progress through the data.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {searchingSortingOptions.map((option) => (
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
