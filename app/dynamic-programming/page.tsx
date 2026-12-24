"use client";

import Link from "next/link";
import { Navbar } from "@/components/landing/navbar";
import { motion } from "framer-motion";
import { CheckCircle2, Code2, Database } from "lucide-react";
import type { ReactNode } from "react";
import { VisualizerCard } from "@/components/visualizer-card";

type ModuleStatus = "Active" | "Ready" | "Next" | "Planned";

type DpOption = {
  title: string;
  description: string;
  href: string;
  status: ModuleStatus;
  icon: ReactNode;
  preview: string[];
};

const dpOptions: DpOption[] = [
  {
    title: "0/1 Knapsack",
    description:
      "Maximize value in a knapsack using bottom-up dynamic programming. Each item can be selected at most once.",
    href: "/dynamic-programming/knapsack",
    status: "Ready",
    icon: <Database className="h-4 w-4" />,
    preview: ["Fill DP table", "Include/exclude decision", "Reconstruct selected items"],
  },
];

export default function DynamicProgrammingPage() {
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
            Dynamic Programming
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Dynamic programming solves complex problems by breaking them into overlapping subproblems.
            Watch how the DP table is filled cell by cell and how the optimal solution is reconstructed.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dpOptions.map((option) => (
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
