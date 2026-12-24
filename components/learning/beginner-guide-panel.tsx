"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, ChevronDown, HelpCircle, Lightbulb, AlertTriangle, Clock } from "lucide-react";

export type PrerequisiteItem = {
  term: string;
  definition: string;
};

export type CounterGlossaryItem = {
  label: string;
  meaning: string;
};

export type KnowledgeCheckQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type BeginnerGuideData = {
  id: string;
  title: string;
  overview: {
    problem: string;
    whyNeeded: string;
    whereUseful: string;
    limitations: string;
  };
  prerequisites: PrerequisiteItem[];
  intuition: {
    analogy: string;
    steps: string[];
  };
  dryRun: {
    title: string;
    initialState: string;
    steps: string[];
    finalResult: string;
  };
  glossary: CounterGlossaryItem[];
  complexity: {
    best: string;
    average?: string;
    worst: string;
    space: string;
    reasoning: string;
  };
  edgeCases: string[];
  knowledgeCheck: KnowledgeCheckQuestion[];
};

export function BeginnerGuidePanel({ guide }: { guide: BeginnerGuideData }) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    overview: true,
    prerequisites: false,
    intuition: false,
    dryRun: false,
    glossary: false,
    complexity: false,
    edgeCases: false,
    knowledgeCheck: false,
  });

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      aria-label={`${guide.title} Beginner Learning Guide`}
      className="mx-auto mt-6 w-full max-w-7xl rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-5 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8CCA3] pb-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[#7D8F3B]" />
          <div>
            <h2 className="text-lg font-bold text-[#4B5320] sm:text-xl">
              Beginner&apos;s Guide: {guide.title}
            </h2>
            <p className="text-xs text-[#556B2F]">
              Problem intuition, prerequisites, dry run, complexity reasoning, and self-check questions.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {/* 1. Overview */}
        <CollapsibleGuideSection
          title="1. What is this algorithm?"
          icon={<Lightbulb className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.overview}
          onToggle={() => toggleSection("overview")}
        >
          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-[#D8CCA3] bg-white p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Problem it solves</p>
              <p className="mt-1 leading-6 text-[#4B5320]">{guide.overview.problem}</p>
            </div>
            <div className="rounded-xl border border-[#D8CCA3] bg-white p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Why do we need it?</p>
              <p className="mt-1 leading-6 text-[#4B5320]">{guide.overview.whyNeeded}</p>
            </div>
            <div className="rounded-xl border border-[#D8CCA3] bg-white p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Where is it useful?</p>
              <p className="mt-1 leading-6 text-[#4B5320]">{guide.overview.whereUseful}</p>
            </div>
            <div className="rounded-xl border border-[#D8CCA3] bg-white p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Key limitation</p>
              <p className="mt-1 leading-6 text-[#4B5320]">{guide.overview.limitations}</p>
            </div>
          </div>
        </CollapsibleGuideSection>

        {/* 2. Prerequisites */}
        <CollapsibleGuideSection
          title="2. Prerequisites & Key Terms"
          icon={<BookOpen className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.prerequisites}
          onToggle={() => toggleSection("prerequisites")}
        >
          <div className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
            {guide.prerequisites.map((item) => (
              <div key={item.term} className="rounded-xl border border-[#D8CCA3] bg-white p-3">
                <p className="font-semibold text-[#4B5320]">{item.term}</p>
                <p className="mt-1 text-xs leading-5 text-[#556B2F]">{item.definition}</p>
              </div>
            ))}
          </div>
        </CollapsibleGuideSection>

        {/* 3. Intuition */}
        <CollapsibleGuideSection
          title="3. Intuition & Real-World Analogy"
          icon={<Lightbulb className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.intuition}
          onToggle={() => toggleSection("intuition")}
        >
          <div className="space-y-3 text-sm text-[#4B5320]">
            <div className="rounded-xl border border-[#AAB76A] bg-white p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Real-World Analogy</p>
              <p className="mt-1 leading-6">{guide.intuition.analogy}</p>
            </div>
            <div className="rounded-xl border border-[#D8CCA3] bg-white p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">How the Logic Works Step by Step</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5 leading-6">
                {guide.intuition.steps.map((step, i) => (
                  <li key={`intuition-${i}`}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </CollapsibleGuideSection>

        {/* 4. Worked Example / Dry Run */}
        <CollapsibleGuideSection
          title="4. Worked Example (Dry Run)"
          icon={<CheckCircle2 className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.dryRun}
          onToggle={() => toggleSection("dryRun")}
        >
          <div className="space-y-2.5 rounded-xl border border-[#D8CCA3] bg-white p-4 text-sm text-[#4B5320]">
            <p className="font-semibold">{guide.dryRun.title}</p>
            <p className="rounded-lg bg-[#F1E8C7] px-3 py-2 font-mono text-xs">
              Initial: {guide.dryRun.initialState}
            </p>
            <ol className="list-decimal space-y-1 pl-5 text-xs leading-6 sm:text-sm">
              {guide.dryRun.steps.map((s, i) => (
                <li key={`dryrun-${i}`}>{s}</li>
              ))}
            </ol>
            <p className="rounded-lg border border-[#AAB76A] bg-[#EEF0D9] px-3 py-2 font-mono text-xs font-semibold">
              Final Result: {guide.dryRun.finalResult}
            </p>
          </div>
        </CollapsibleGuideSection>

        {/* 5. Counters & Labels Glossary */}
        <CollapsibleGuideSection
          title="5. What Do the Live Counters Mean?"
          icon={<BookOpen className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.glossary}
          onToggle={() => toggleSection("glossary")}
        >
          <div className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
            {guide.glossary.map((g) => (
              <div key={g.label} className="rounded-xl border border-[#D8CCA3] bg-white p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-[#556B2F]">{g.label}</p>
                <p className="mt-1 text-xs leading-5 text-[#4B5320]">{g.meaning}</p>
              </div>
            ))}
          </div>
        </CollapsibleGuideSection>

        {/* 6. Complexity */}
        <CollapsibleGuideSection
          title="6. Time & Space Complexity (Why?)"
          icon={<Clock className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.complexity}
          onToggle={() => toggleSection("complexity")}
        >
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                <p className="text-[11px] font-semibold uppercase text-[#556B2F]">Best</p>
                <p className="mt-0.5 font-mono font-bold text-[#4B5320]">{guide.complexity.best}</p>
              </div>
              {guide.complexity.average && (
                <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                  <p className="text-[11px] font-semibold uppercase text-[#556B2F]">Average</p>
                  <p className="mt-0.5 font-mono font-bold text-[#4B5320]">{guide.complexity.average}</p>
                </div>
              )}
              <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                <p className="text-[11px] font-semibold uppercase text-[#556B2F]">Worst</p>
                <p className="mt-0.5 font-mono font-bold text-[#4B5320]">{guide.complexity.worst}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                <p className="text-[11px] font-semibold uppercase text-[#556B2F]">Space</p>
                <p className="mt-0.5 font-mono font-bold text-[#4B5320]">{guide.complexity.space}</p>
              </div>
            </div>
            <p className="rounded-xl border border-[#D8CCA3] bg-white p-3 text-xs leading-6 text-[#4B5320] sm:text-sm">
              {guide.complexity.reasoning}
            </p>
          </div>
        </CollapsibleGuideSection>

        {/* 7. Edge Cases */}
        <CollapsibleGuideSection
          title="7. Edge Cases & Limitations"
          icon={<AlertTriangle className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.edgeCases}
          onToggle={() => toggleSection("edgeCases")}
        >
          <ul className="list-disc space-y-1.5 rounded-xl border border-[#D8CCA3] bg-white p-4 pl-8 text-xs leading-6 text-[#4B5320] sm:text-sm">
            {guide.edgeCases.map((ec, i) => (
              <li key={`ec-${i}`}>{ec}</li>
            ))}
          </ul>
        </CollapsibleGuideSection>

        {/* 8. Knowledge Check */}
        <CollapsibleGuideSection
          title="8. Quick Understanding Check"
          icon={<HelpCircle className="h-4 w-4 text-[#7D8F3B]" />}
          open={!!openSections.knowledgeCheck}
          onToggle={() => toggleSection("knowledgeCheck")}
        >
          <div className="space-y-4">
            {guide.knowledgeCheck.map((q, qIndex) => {
              const chosen = selectedAnswers[qIndex];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;
              return (
                <div key={`q-${qIndex}`} className="rounded-xl border border-[#D8CCA3] bg-white p-3.5 text-sm">
                  <p className="font-semibold text-[#4B5320]">
                    Q{qIndex + 1}. {q.question}
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = chosen === optIdx;
                      const showRight = isAnswered && optIdx === q.correctIndex;
                      const showWrong = isAnswered && selected && !isCorrect;
                      return (
                          <button
                            key={`q-${qIndex}-opt-${optIdx}`}
                            type="button"
                            aria-pressed={selected}
                            onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIdx }))
                          }
                          className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                            showRight
                              ? "border-[#556B2F] bg-[#EEF0D9] text-[#4B5320]"
                              : showWrong
                                ? "border-red-400 bg-red-50 text-red-700"
                                : selected
                                  ? "border-[#7D8F3B] bg-[#F7F1DD] text-[#4B5320]"
                                  : "border-[#D8CCA3] bg-[#FFFDF5] text-[#4B5320] hover:bg-[#F7F1DD]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className={`mt-2.5 rounded-lg px-3 py-2 text-xs leading-5 ${isCorrect ? "bg-[#EEF0D9] text-[#4B5320]" : "bg-amber-50 text-amber-900"}`}>
                      <span className="font-semibold">{isCorrect ? "Correct: " : "Explanation: "}</span>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </CollapsibleGuideSection>
      </div>
    </section>
  );
}

function CollapsibleGuideSection({
  title,
  icon,
  open,
  onToggle,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const panelId = `guide-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className="overflow-hidden rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#4B5320] transition-colors hover:bg-[#EAE0BA]"
      >
        <span className="flex items-center gap-2">
          {icon}
          {title}
        </span>
        <ChevronDown className={`h-4 w-4 text-[#556B2F] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={panelId} className="border-t border-[#D8CCA3] p-4">
          {children}
        </div>
      )}
    </div>
  );
}
