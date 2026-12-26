"use client";

import { useEffect } from "react";
import { useOptionalVoice } from "@/components/voice/voice-provider";

export interface StepExplanationCardProps {
  operation: string;
  why?: string;
  details: string[];
  stateLabel?: string;
  stateValue?: string;
  nextStep?: string;
  timeComplexity?: string;
}

export function StepExplanationCard({
  operation,
  why,
  details,
  stateLabel,
  stateValue,
  nextStep,
  timeComplexity,
}: StepExplanationCardProps) {
  const voice = useOptionalVoice();
  const primaryDetail = details[0] ?? why ?? "";

  useEffect(() => {
    if (!voice || !primaryDetail) return;
    voice.reportStepEvent({
      key: `step-${operation}-${primaryDetail}`,
      title: operation,
      text: primaryDetail,
      source: "step-card",
    });
  }, [voice, operation, primaryDetail]);

  return (
    <div className="mt-4 min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-5 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-6">
      <h3 className="text-lg font-semibold text-[#4B5320]">Step Explanation</h3>

      <div className="mt-4 space-y-3 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Operation</p>
          <p className="mt-1 font-medium text-[#4B5320]">{operation}</p>
        </div>

        {why && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Why</p>
            <p className="mt-1 leading-6 text-[#4B5320]">{why}</p>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Step-by-step process</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[#4B5320]">
            {details.map((item, idx) => (
              <li key={`step-detail-${idx}`}>{item}</li>
            ))}
          </ul>
        </div>

        {stateLabel && stateValue && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">{stateLabel}</p>
            <p className="mt-1 break-words font-mono text-[#4B5320]">{stateValue}</p>
          </div>
        )}

        {nextStep && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Next step</p>
            <p className="mt-1 leading-6 text-[#4B5320]">{nextStep}</p>
          </div>
        )}

        {timeComplexity && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Time complexity</p>
            <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-1 text-xs font-semibold text-[#556B2F]">
              {timeComplexity}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
