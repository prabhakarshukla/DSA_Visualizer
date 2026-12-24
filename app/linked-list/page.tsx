"use client";

import Link from "next/link";
import { Navbar } from "@/components/landing/navbar";
import { motion } from "framer-motion";
import { ArrowRight, CircleDot, Link2, Network, Repeat2 } from "lucide-react";
import type { ReactNode } from "react";

type Option = {
  title: string;
  description: string;
  href: string;
  status: "Ready" | "Coming Soon";
  icon: ReactNode;
  preview: string;
};

const options: Option[] = [
  {
    title: "Singly Linked List",
    description: "Learn one-way node linking where each node stores only the next pointer.",
    href: "/linked-list/singly",
    status: "Ready",
    icon: <Link2 className="h-4 w-4" />,
    preview: "10 -> 20 -> NULL",
  },
  {
    title: "Doubly Linked List",
    description: "Understand previous + next pointers for bidirectional traversal.",
    href: "/linked-list/doubly",
    status: "Ready",
    icon: <Network className="h-4 w-4" />,
    preview: "NULL <- 10 <-> 20 -> NULL",
  },
  {
    title: "Circular Linked List",
    description: "See how the last node links back to the first node in a loop.",
    href: "/linked-list/circular",
    status: "Ready",
    icon: <CircleDot className="h-4 w-4" />,
    preview: "10 -> 20 -> 30 -> back to 10",
  },
  {
    title: "Doubly Circular Linked List",
    description: "Nodes have prev and next pointers, and both head/tail are circularly connected.",
    href: "/linked-list/doubly-circular",
    status: "Ready",
    icon: <Repeat2 className="h-4 w-4" />,
    preview: "30 <- 10 <-> 20 <-> 30 -> 10",
  },
];

export default function LinkedListOverviewPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F1E8C7] px-4 pt-28 pb-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">Linked List Visualizer</h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Linked lists are node-based data structures where nodes connect through pointers instead of contiguous memory.
            Choose a type below to start visual learning.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {options.map((option, index) => (
            <motion.article
              key={option.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              whileHover={{ y: -5 }}
              className="flex flex-col rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-5 shadow-[0_10px_25px_rgba(15,23,42,0.08)]"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-xl bg-[#4B5320] p-2 text-[#AAB76A]">{option.icon}</span>
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                    option.status === "Ready"
                      ? "border-[#AAB76A] bg-[#F7F1DD] text-[#556B2F]"
                      : "border-[#AAB76A] bg-[#F7F1DD] text-[#556B2F]"
                  }`}
                >
                  {option.status}
                </span>
              </div>

              <h2 className="text-lg font-semibold text-[#4B5320]">{option.title}</h2>
              <p className="mt-1 flex-1 text-sm text-[#556B2F]">{option.description}</p>

              <div className="mt-4 rounded-2xl border border-[#D8CCA3] bg-[#F7F1DD]/60 p-3 font-mono text-sm text-[#4B5320]">
                {option.preview}
              </div>

              <Link
                href={option.href}
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#556B2F] transition hover:text-[#4B5320]"
              >
                Open Visualizer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.article>
          ))}
        </section>
      </div>
    </main>
    </>
  );
}
