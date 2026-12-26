"use client";

import { useEffect } from "react";
import { AlgorithmControls } from "@/components/algorithm-controls";
import { useOptionalVoice } from "@/components/voice/voice-provider";
import { cn } from "@/lib/utils";
import type { PlaybackSpeed, PlaybackStatus } from "./use-step-playback";

export type PredefinedOperationGuide = {
  title: string;
  summary: string;
  whySteps: string[];
  dryRun: string;
  edgeCases: string;
  timeComplexity: string;
  spaceComplexity?: string;
  pseudocode: string[];
};

export function DsPlaybackCard({
  status,
  currentIndex,
  totalSteps,
  speed,
  statusNote,
  isError,
  onPlay,
  onPause,
  onReset,
  onStepBack,
  onStepForward,
  onSpeedChange,
}: {
  status: PlaybackStatus;
  currentIndex: number;
  totalSteps: number;
  speed: PlaybackSpeed;
  statusNote: string | null;
  isError?: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
}) {
  const voice = useOptionalVoice();
  const reportStepEvent = voice?.reportStepEvent;
  const notifyVisualizerPaused = voice?.notifyVisualizerPaused;
  const notifyVisualizerReset = voice?.notifyVisualizerReset;
  const isPlaying = status === "playing";
  const isPaused = status === "paused";
  const hasSteps = totalSteps > 0;

  useEffect(() => {
    if (!reportStepEvent || !notifyVisualizerPaused || !notifyVisualizerReset) return;
    if (status === "idle" && totalSteps === 0) {
      notifyVisualizerReset();
      return;
    }
    if (status === "paused") {
      notifyVisualizerPaused();
    }
    if (totalSteps > 0 && statusNote) {
      reportStepEvent({
        key: `ds-${currentIndex}-${statusNote}`,
        text: statusNote,
        source: "ds",
      });
    }
  }, [
    reportStepEvent,
    notifyVisualizerPaused,
    notifyVisualizerReset,
    status,
    currentIndex,
    totalSteps,
    statusNote,
  ]);

  return (
    <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-5 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[#4B5320]">Playback Controls</h3>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#D8CCA3] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#4B5320]">
            {hasSteps ? `Step ${currentIndex + 1} / ${totalSteps}` : "Step 0 / 0"}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
              isError
                ? "bg-red-100 text-red-800"
                : status === "completed"
                  ? "bg-[#AAB76A] text-[#4B5320]"
                  : status === "playing"
                    ? "bg-[#7D8F3B] text-white"
                    : "bg-[#F1E8C7] text-[#556B2F]"
            )}
          >
            {isError ? "Validation" : status}
          </span>
        </div>
      </div>

      <AlgorithmControls
        startDisabled={!hasSteps || isPlaying}
        pauseDisabled={!isPlaying}
        resumeDisabled={!isPaused}
        resetDisabled={!hasSteps && status === "idle"}
        stepBackDisabled={!hasSteps || currentIndex <= 0}
        stepForwardDisabled={!hasSteps || currentIndex >= totalSteps - 1}
        speedDisabled={false}
        speed={speed}
        onStart={onPlay}
        onPause={onPause}
        onResume={onPlay}
        onReset={onReset}
        onStepBack={onStepBack}
        onStepForward={onStepForward}
        onSpeedChange={onSpeedChange}
        startTooltip="Play / Replay operation steps"
        pauseTooltip="Pause playback"
        resumeTooltip="Resume playback"
        resetTooltip="Reset to initial state"
        stepBackTooltip="Step backward one execution state"
        stepForwardTooltip="Step forward one execution state"
      />

      {statusNote && (
        <div
          className={cn(
            "mt-3 rounded-xl border px-3 py-2 text-xs font-medium",
            isError
              ? "border-red-300 bg-red-50 text-red-800"
              : "border-[#D8CCA3] bg-[#F1E8C7] text-[#4B5320]"
          )}
        >
          {statusNote}
        </div>
      )}
    </div>
  );
}

export function DsPredefinedGuideAndPseudocode({
  guide,
  activeLine,
  operationSelector,
}: {
  guide: PredefinedOperationGuide;
  activeLine: number | null;
  operationSelector?: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#4B5320]">Complete Step-by-Step Explanation</h2>
          <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-semibold text-[#4B5320]">
            {guide.timeComplexity}
          </span>
        </div>

        {operationSelector && <div className="mt-3">{operationSelector}</div>}

        <div className="mt-4 space-y-4 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Operation</p>
            <p className="mt-1 font-semibold text-[#4B5320]">{guide.title}</p>
            <p className="mt-1 text-[#556B2F]">{guide.summary}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
              Complete Algorithm Steps (What & Why)
            </p>
            <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-[#4B5320]">
              {guide.whySteps.map((stepText, index) => (
                <li key={`why-${index}`}>{stepText}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Worked Example</p>
            <p className="mt-1 break-words font-mono text-xs leading-relaxed text-[#4B5320]">{guide.dryRun}</p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-[#556B2F]">
            <span>
              <strong className="text-[#4B5320]">Time:</strong> {guide.timeComplexity}
            </span>
            {guide.spaceComplexity && (
              <span>
                <strong className="text-[#4B5320]">Space:</strong> {guide.spaceComplexity}
              </span>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Edge Cases & Notes</p>
            <p className="mt-1 text-xs leading-relaxed text-[#556B2F]">{guide.edgeCases}</p>
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#4B5320] p-6 text-[#F7F1DD] shadow-[0_10px_30px_rgba(75,83,32,0.2)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#AAB76A]">Pseudocode</h2>
          <span className="text-xs text-[#F7F1DD]/75">{guide.title}</span>
        </div>
        <div className="mt-4 space-y-1.5 overflow-x-auto font-mono text-sm leading-6">
          {guide.pseudocode.map((line, index) => {
            const isActive = activeLine === index;
            return (
              <div
                key={`pseudocode-${index}`}
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "rounded-lg px-3 py-1 transition-colors",
                  isActive ? "bg-[#AAB76A] font-bold text-[#4B5320]" : "text-[#F7F1DD]/90"
                )}
              >
                <span className="mr-3 inline-block w-4 select-none text-xs opacity-60">{index + 1}</span>
                <span className="whitespace-pre">{line}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
