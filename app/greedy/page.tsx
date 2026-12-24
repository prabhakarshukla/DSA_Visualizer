"use client";

import Link from "next/link";
import { Navbar } from "@/components/landing/navbar";
import { motion } from "framer-motion";
import { TrendingUp, CheckCircle2, Clock, Code2 } from "lucide-react";
import type { ReactNode } from "react";
import { VisualizerCard } from "@/components/visualizer-card";

type ModuleStatus = "Active" | "Ready" | "Next" | "Planned";

type GreedyOption = {
  title: string;
  description: string;
  href: string;
  status: ModuleStatus;
  icon: ReactNode;
  preview: string[];
};

const greedyOptions: GreedyOption[] = [
  {
    title: "Fractional Knapsack",
    description: "Maximize value in a knapsack by taking items fractionally, sorted by value/weight ratio.",
    href: "/greedy/fractional-knapsack",
    status: "Ready",
    icon: <TrendingUp className="h-4 w-4" />,
    preview: ["Sort by value/weight ratio", "Take whole items", "Take fractional last item"],
  },
  {
    title: "Job Scheduling",
    description: "Maximize profit by scheduling jobs before their deadlines, one job per time slot.",
    href: "/greedy/job-scheduling",
    status: "Ready",
    icon: <Clock className="h-4 w-4" />,
    preview: ["Sort by profit descending", "Place in latest available slot", "Skip unschedulable jobs"],
  },
  {
    title: "Huffman Coding",
    description: "Build optimal prefix-free binary codes using a greedy min-priority queue.",
    href: "/greedy/huffman-coding",
    status: "Ready",
    icon: <Code2 className="h-4 w-4" />,
    preview: ["Count frequencies", "Merge two minimum nodes", "Generate prefix-free codes"],
  },
];

export default function GreedyPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F1E8C7] px-4 pt-28 pb-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Greedy Algorithms
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Greedy algorithms make locally optimal choices at each step with the hope of finding
            a global optimum. Watch how Fractional Knapsack and Job Sequencing select items
            based on greedy criteria.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {greedyOptions.map((option) => (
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
