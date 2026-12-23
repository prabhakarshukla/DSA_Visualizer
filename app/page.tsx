import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { TrustSection } from "@/components/landing/trust-section";
import { Features } from "@/components/landing/features";
import { WhyChooseUs } from "@/components/landing/why-choose-us";
import { Stats } from "@/components/landing/stats";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Footer } from "@/components/landing/footer";
import { VisualizerCard } from "@/components/visualizer-card";
import { ALGORITHM_COUNT, groupAlgorithmsByCategory } from "@/lib/data";
import {
  BarChart3,
  Boxes,
  List,
  Unplug,
  ArrowRight,
  GitBranch,
  Network,
  ChartColumnIncreasing,
  RefreshCcw,
  Play,
  Zap,
  Shuffle,
  Route,
  TrendingUp,
  Share2,
  CheckCircle2,
  SortAsc,
  Clock,
  Search as SearchIcon,
  Code2,
  Database,
  Link2,
  CircleDot,
  Repeat2,
  Layers3,
  ListOrdered,
} from "lucide-react";

const whyItems = [
  {
    title: "Step-by-step learning",
    copy: "See each operation as it happens, not as static text.",
  },
  {
    title: "Exam revision",
    copy: "Quickly refresh high-value topics with visual memory.",
  },
  {
    title: "Interview practice",
    copy: "Explain behavior confidently with clear mental models.",
  },
];

const categoryDescriptions: Record<string, string> = {
  Arrays: "Index-based operations: insert, delete, search, and traverse elements step by step.",
  "Linked List": "Node-based structures: singly, doubly, circular, and doubly circular variants.",
  Stack: "LIFO behavior: push, pop, peek, and overflow/underflow animated.",
  Queue: "FIFO behavior: linear, circular, double-ended, and priority queues.",
  Trees: "Hierarchical structures: binary tree with traversals.",
  "Graph Algorithms":
    "Traversal, shortest paths, spanning trees, cycle detection, and all-pairs shortest path.",
  "Searching Algorithms": "Linear and binary search with step-by-step comparison.",
  "Sorting Algorithms":
    "Comparison and distribution-based sorting from O(n²) to O(n log n).",
  "Greedy Algorithms":
    "Locally optimal choices: fractional knapsack, job scheduling, Huffman coding.",
  "Dynamic Programming":
    "Overlapping subproblems: 0/1 knapsack with bottom-up DP.",
  Backtracking:
    "Incremental candidates with backtracking: N-Queens, TSP, and 15-Puzzle.",
};

const ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  ArrowRight,
  Boxes,
  CircleDot,
  Clock,
  Code2,
  Database,
  Link2,
  List,
  ListOrdered,
  Layers3,
  Network,
  Play,
  RefreshCcw,
  Route,
  Search: SearchIcon,
  Share2,
  SortAsc,
  TrendingUp,
  Unplug,
  Zap,
};

const renderIcon = (name: string) => {
  const Comp = ICON_MAP[name];
  if (!Comp) return <span>▭</span>;
  return <Comp className="h-4 w-4" />;
};

export default function Home() {
  const categories = groupAlgorithmsByCategory();

  return (
    <div className="min-h-screen bg-[#F1E8C7] text-[#4B5320]">
      <Navbar />

      <main className="pb-16">
        <Hero />

        <section className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/80 p-5 shadow-[0_10px_30px_rgba(75,83,32,0.06)] sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#4B5320] sm:text-3xl">
                  Algorithm Path
                </h2>
                <p className="mt-1 text-sm text-[#556B2F] sm:text-base">
                  Move through connected learning steps from arrays to advanced
                  patterns.
                </p>
                <p className="mt-2 inline-flex items-center rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-3 py-1 text-xs font-semibold text-[#556B2F]">
                  {ALGORITHM_COUNT} Visualizer Routes Available
                </p>
              </div>
              <BarChart3 className="hidden h-5 w-5 text-[#556B2F] sm:block" />
            </div>

            <div className="mt-8 space-y-10">
              {categories.map(([categoryName, algos]) => (
                <section key={categoryName} className="mb-10">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-xl font-bold tracking-tight text-[#4B5320]">
                        {categoryName}
                      </h3>
                      <p className="mt-1 text-sm text-[#556B2F]">
                        {categoryDescriptions[categoryName] || ""}
                      </p>
                    </div>
                    <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-1 text-xs font-medium text-[#556B2F]">
                      {algos.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {algos.map((algo) => (
                      <VisualizerCard
                        key={algo.id}
                        title={algo.title}
                        subtitle={algo.description}
                        href={algo.href}
                        status={algo.status}
                        icon={renderIcon(algo.icon)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pt-4 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl rounded-3xl border border-[#D8CCA3] bg-gradient-to-r from-[#4B5320] to-[#7D8F3B] p-6 text-[#F7F1DD] shadow-[0_10px_30px_rgba(75,83,32,0.2)]">
            <h3 className="text-xl font-semibold tracking-tight">Why visualize?</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {whyItems.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#AAB76A]/30 bg-[#AAB76A]/10 p-4"
                >
                  <p className="text-xs font-semibold text-[#AAB76A]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-sm text-[#F7F1DD]/90">{item.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <TrustSection />
        <Features />
        <WhyChooseUs />
        <Stats />
        <HowItWorks />
        <Faq />
        <FinalCta />
        <Footer />
      </main>
    </div>
  );
}
