"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Code, GraduationCap, Play, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/landing/reveal";
import { Navbar } from "@/components/landing/navbar";

const GITHUB_URL = "https://github.com/prabhakarshukla/DSA_Visualizer";

const capabilities = [
  {
    title: "Interactive algorithm visualizations",
    copy: "Watch sorting, graph, tree, and backtracking algorithms execute step by step with animated visuals.",
  },
  {
    title: "Step-by-step execution",
    copy: "Play, pause, and scrub through every operation at your own pace to build real intuition.",
  },
  {
    title: "Playback controls",
    copy: "Step forward, step backward, adjust speed, and restart any visualization anytime.",
  },
  {
    title: "Algorithm explanations",
    copy: "Each visualizer includes pseudocode, complexity information, and clear descriptions of what is happening.",
  },
  {
    title: "Complexity information",
    copy: "Time and space complexity are displayed alongside every algorithm so you can connect visuals to theory.",
  },
  {
    title: "Multiple data structures and categories",
    copy: "Arrays, linked lists, stacks, queues, trees, graphs, searching, sorting, greedy, DP, and backtracking.",
  },
];

const stack = [
  { name: "Next.js", description: "React framework for the App Router and server-side rendering." },
  { name: "TypeScript", description: "Static type checking for reliable, maintainable code." },
  { name: "Tailwind CSS", description: "Utility-first CSS for the cream and olive visual identity." },
  { name: "Framer Motion", description: "Smooth animations and transitions throughout the UI." },
  { name: "lucide-react", description: "Consistent, lightweight iconography across all pages." },
];

function ExternalButton({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl border border-border bg-[#F7F1DD] px-7 py-3 text-base font-semibold text-[#4B5320] transition-colors hover:bg-[#F1E8C7] ${className ?? ""}`}
    >
      {children}
    </a>
  );
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F1E8C7] text-[#4B5320]">
      <Navbar />
      <main className="pb-16">
        <section className="px-4 pt-28 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320] mb-6 block">
              &larr; Back to homepage
            </Link>
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-semibold text-primary">About</span>
              <h1 className="mt-3 text-balance font-heading text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl">
                About DSA Visualizer
              </h1>
              <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                DSA Visualizer is an interactive educational platform for
                understanding Data Structures and Algorithms through visual,
                step-by-step execution.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-semibold text-primary">Why this project exists</span>
              <h2 className="mt-3 text-balance font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Visualize it, and it finally clicks
              </h2>
              <p className="mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground sm:text-lg">
                Algorithms are easier to understand when you can see them in
                motion. Instead of reading static pseudocode, you can watch
                every comparison, swap, and traversal unfold in real time —
                building intuition that lasts beyond the exam.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <div className="mb-8 text-center">
              <span className="text-sm font-semibold text-primary">Key capabilities</span>
              <h2 className="mt-3 text-balance font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                What you can do here
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((cap, i) => (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-sm transition hover:border-[#AAB76A]"
                >
                  <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <GraduationCap className="size-5" />
                  </div>
                  <h3 className="mb-2 font-semibold text-[#4B5320]">{cap.title}</h3>
                  <p className="text-sm text-[#556B2F] leading-relaxed">{cap.copy}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <div className="mb-8 text-center">
              <span className="text-sm font-semibold text-primary">Technology stack</span>
              <h2 className="mt-3 text-balance font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Built with
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {stack.map((tech, i) => (
                <motion.div
                  key={tech.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-4 text-center"
                >
                  <h4 className="font-semibold text-[#4B5320]">{tech.name}</h4>
                  <p className="mt-1 text-xs text-[#556B2F]">{tech.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-16 lg:py-24">
          <div className="mx-auto w-full max-w-5xl">
            <Reveal className="mx-auto max-w-3xl text-center">
              <span className="text-sm font-semibold text-primary">Contribute</span>
              <h2 className="mt-3 text-balance font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Open source, open for everyone
              </h2>
              <p className="mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground sm:text-lg">
                DSA Visualizer is free and open source. Explore the code,
                report issues, or contribute new visualizers on GitHub.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <ExternalButton className="bg-[#F7F1DD] border-[#D8CCA3] text-[#4B5320] hover:bg-[#F1E8C7]">
                  <Users className="size-4" />
                  View on GitHub
                </ExternalButton>
                <Link href="/algorithms">
                  <Button size="lg" variant="outline" className="gap-2 rounded-xl px-7 text-base font-semibold">
                    <Play className="size-4" />
                    Explore Visualizers
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
    </div>
  );
}
