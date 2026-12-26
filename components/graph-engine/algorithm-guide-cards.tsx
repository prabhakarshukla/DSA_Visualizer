"use client";

import { useEffect } from "react";
import { useOptionalVoice } from "@/components/voice/voice-provider";

export interface GraphAlgorithmGuideCardsProps {
  operation: string;
  concept: string;
  steps: string[];
  resultLabel?: string;
  resultValue?: string;
  timeComplexity: string;
  examNote: string;
  pseudocode: readonly string[];
  activeLine?: number | null;
  stepId?: string;
}

export function GraphAlgorithmGuideCards({
  operation,
  concept,
  steps,
  resultLabel,
  resultValue,
  timeComplexity,
  examNote,
  pseudocode,
  activeLine = null,
  stepId,
}: GraphAlgorithmGuideCardsProps) {
  const voice = useOptionalVoice();
  const latestStep = steps.length > 0 ? steps[steps.length - 1] : "";

  useEffect(() => {
    if (!voice || activeLine === null || !latestStep) return;
    voice.reportStepEvent({
      key: `graph-${activeLine}-${latestStep}`,
      stepId,
      title: operation,
      text: latestStep,
      source: "graph",
    });
  }, [voice, activeLine, stepId, operation, latestStep]);

  return (
    <section className="mx-auto mt-6 grid w-full max-w-7xl grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
        <h3 className="text-lg font-semibold text-[#4B5320]">Step Explanation</h3>

        <div className="mt-4 space-y-3 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Operation</p>
            <p className="mt-1 font-medium text-[#4B5320]">{operation}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Concept</p>
            <p className="mt-1 break-words leading-6 text-[#4B5320]">{concept}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Step-by-step process</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[#4B5320]">
              {steps.map((step, index) => (
                <li key={`step-exp-${index}`}>{step}</li>
              ))}
            </ul>
          </div>
          {resultLabel && resultValue && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">{resultLabel}</p>
              <p className="mt-1 break-words font-mono text-[#4B5320]">{resultValue}</p>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Time complexity</p>
            <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-1 text-xs font-semibold text-[#556B2F]">
              {timeComplexity}
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Exam note</p>
            <p className="mt-1 leading-6 text-[#4B5320]">{examNote}</p>
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#4B5320] p-6 text-[#F7F1DD] shadow-[0_10px_30px_rgba(15,23,42,0.2)]">
        <h3 className="text-lg font-semibold text-[#AAB76A]">Pseudocode</h3>
        <div className="mt-3 space-y-1 overflow-x-auto font-mono text-sm leading-6 text-[#F7F1DD]/95">
          {pseudocode.map((line, index) => (
            <p
              key={`pseudocode-${index}`}
              className={
                activeLine === index
                  ? "whitespace-pre rounded bg-[#7D8F3B] px-2 text-white"
                  : "whitespace-pre"
              }
            >
              {line === "" ? " " : line}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
