"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { VOICE_SPEEDS } from "@/lib/voice/voice-types";
import {
  getActiveScriptLineIndex,
  splitScriptIntoLines,
} from "@/lib/voice/voice-engine";
import { useVoice } from "./voice-provider";
import { VoiceSettings } from "./voice-settings";

export function VoicePlayer() {
  const {
    script,
    voiceEnabled,
    playbackState,
    playbackProgress,
    activeClipId,
    speed,
    muted,
    followSteps,
    voices,
    selectedVoiceId,
    hasIndianEnglish,
    hasMaleEnglish,
    neuralConfigured,
    neuralStatusMessage,
    isPreviewing,
    providerKind,
    providerQualityNote,
    errorMessage,
    liveStepText,
    setVoiceEnabled,
    playOrResume,
    playClip,
    pause,
    stop,
    replayClip,
    setSpeed,
    toggleMute,
    setVoiceId,
    previewVoice,
    stopPreview,
    setFollowSteps,
  } = useVoice();

  const [expanded, setExpanded] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const activeLineRef = useRef<HTMLParagraphElement | null>(null);

  const currentClipText = script?.clips[activeClipId]?.text ?? "";
  const scriptLines = useMemo(
    () => splitScriptIntoLines(currentClipText),
    [currentClipText]
  );

  const isClipActive =
    !liveStepText &&
    (playbackState === "playing" ||
      playbackState === "paused" ||
      playbackState === "loading");
  const activeLineIndex = isClipActive
    ? getActiveScriptLineIndex(scriptLines, playbackProgress)
    : -1;

  useEffect(() => {
    if (expanded && activeLineIndex >= 0) {
      activeLineRef.current?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [expanded, activeLineIndex]);

  if (!script) {
    return null;
  }

  const currentClip = script.clips[activeClipId];
  const isPlaying = playbackState === "playing";
  const isLoading = playbackState === "loading";
  const isUnavailable = providerKind === "unavailable";
  const panelId = "dsa-voice-mentor-panel";

  return (
    <aside
      aria-label="Voice Mentor Explanation Player"
      className="fixed bottom-3 left-3 z-50 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:left-6"
    >
      {!expanded ? (
        <div className="inline-flex items-center gap-1 rounded-full border border-[#AAB76A] bg-[#4B5320] p-1 text-xs font-semibold text-[#F7F1DD] shadow-md">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            aria-controls={panelId}
            aria-label={`Open Voice Mentor for ${script.title}`}
            className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 transition-colors hover:bg-[#556B2F]"
          >
            {isLoading ? (
              <Loader2 className="size-3.5 animate-spin text-[#AAB76A]" />
            ) : (
              <Headphones className="size-3.5 text-[#AAB76A]" />
            )}
            <span>Voice Mentor</span>
            {isPlaying && (
              <span className="h-2 w-2 rounded-full bg-[#AAB76A]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              playClip("walkthrough");
            }}
            aria-label={`Play Visualization Walkthrough for ${script.title}`}
            className="hidden rounded-full border border-[#AAB76A]/60 bg-[#556B2F] px-2.5 py-1 text-[10px] font-semibold text-[#F7F1DD] transition-colors hover:bg-[#647D38] sm:inline-flex"
          >
            Walkthrough
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={voiceEnabled}
            aria-label={voiceEnabled ? "Turn Voice Mentor OFF" : "Turn Voice Mentor ON"}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
              voiceEnabled
                ? "bg-[#AAB76A] text-[#4B5320] hover:bg-[#b8c47a]"
                : "bg-[#34331f] text-[#D8CCA3] hover:bg-[#3f3e26]"
            }`}
          >
            {voiceEnabled ? "ON" : "OFF"}
          </button>
        </div>
      ) : (
        <div
          id={panelId}
          role="region"
          aria-label={`Voice Mentor controls for ${script.title}`}
          className="w-[calc(100vw-1.5rem)] max-w-[420px] rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD] p-4 text-[#4B5320] shadow-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Headphones className="size-4 shrink-0 text-[#556B2F]" />
                <p className="truncate text-sm font-bold text-[#4B5320]">
                  Voice Mentor — {script.title}
                </p>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-[#556B2F]">
                {providerQualityNote}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={voiceEnabled}
                aria-label={voiceEnabled ? "Turn Voice Mentor OFF" : "Turn Voice Mentor ON"}
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  voiceEnabled
                    ? "border-[#4B5320] bg-[#4B5320] text-[#F7F1DD]"
                    : "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                }`}
              >
                {voiceEnabled ? "Voice: ON" : "Voice: OFF"}
              </button>

              <button
                type="button"
                onClick={() => setShowSettings((prev) => !prev)}
                aria-expanded={showSettings}
                aria-label="Toggle voice settings"
                className={`rounded-xl border p-1.5 transition ${
                  showSettings
                    ? "border-[#4B5320] bg-[#4B5320] text-[#F7F1DD]"
                    : "border-[#D8CCA3] bg-[#F1E8C7] text-[#4B5320] hover:bg-[#E7DCB3]"
                }`}
              >
                <Settings2 className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Minimize Voice Mentor"
                className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-1.5 text-[#4B5320] transition hover:bg-[#E7DCB3]"
              >
                <ChevronDown className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Two Primary Audio Clip Options */}
          <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Voice narration clips">
            <button
              type="button"
              onClick={() => playClip("explanation")}
              aria-pressed={activeClipId === "explanation"}
              className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                activeClipId === "explanation"
                  ? "border-[#4B5320] bg-[#4B5320] text-[#F7F1DD]"
                  : "border-[#D8CCA3] bg-[#F1E8C7] text-[#4B5320] hover:bg-[#E7DCB3]"
              }`}
            >
              <BookOpen className="size-3.5 shrink-0" />
              <span className="truncate">Understand Algorithm</span>
            </button>

            <button
              type="button"
              onClick={() => playClip("walkthrough")}
              aria-pressed={activeClipId === "walkthrough"}
              className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                activeClipId === "walkthrough"
                  ? "border-[#4B5320] bg-[#4B5320] text-[#F7F1DD]"
                  : "border-[#D8CCA3] bg-[#F1E8C7] text-[#4B5320] hover:bg-[#E7DCB3]"
              }`}
            >
              <Play className="size-3.5 shrink-0" />
              <span className="truncate">Visualization Walkthrough</span>
            </button>
          </div>

          {isUnavailable && (
            <p
              role="status"
              className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900"
            >
              Audio playback is unavailable on this device. Visual explanations remain active.
            </p>
          )}

          {errorMessage && !isUnavailable && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-3 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#556B2F]">
              <span>
                {liveStepText
                  ? "Live Step Narration"
                  : currentClip.label}
              </span>
              <span className="text-[11px] uppercase">
                {!liveStepText && activeLineIndex >= 0
                  ? `Line ${activeLineIndex + 1} / ${scriptLines.length}`
                  : playbackState}
              </span>
            </div>

            {!liveStepText && (
              <div
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#D8CCA3]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-[#4B5320] transition-[width] duration-200"
                  style={{
                    width: `${isClipActive ? Math.round(playbackProgress * 100) : 0}%`,
                  }}
                />
              </div>
            )}

            {!voiceEnabled ? (
              <div className="mt-2 max-h-44 overflow-y-auto pr-1 text-xs leading-5 text-[#4B5320]">
                <p className="mb-2 font-medium text-[#556B2F]">
                  Voice is OFF. Choose Understand Algorithm or Visualization Walkthrough above to listen with Mithi Anirban:
                </p>
                <div className="space-y-1.5 opacity-80">
                  {scriptLines.map((line) => (
                    <p
                      key={`script-line-${line.index}`}
                      className={line.paragraphBreakBefore ? "pt-1.5" : undefined}
                    >
                      {line.text}
                    </p>
                  ))}
                </div>
              </div>
            ) : liveStepText ? (
              <div className="mt-2 max-h-44 overflow-y-auto pr-1 text-xs leading-5 text-[#4B5320]">
                <p className="rounded-xl bg-[#4B5320] px-2.5 py-1.5 font-medium text-[#F7F1DD]">
                  {liveStepText}
                </p>
              </div>
            ) : (
              <div
                role="region"
                aria-label={`${currentClip.label} full script`}
                className="mt-2 max-h-44 space-y-1 overflow-y-auto pr-1 text-xs leading-5"
              >
                {scriptLines.map((line) => {
                  const isActive = line.index === activeLineIndex;
                  const isPast = activeLineIndex >= 0 && line.index < activeLineIndex;
                  return (
                    <p
                      key={`script-line-${line.index}`}
                      ref={isActive ? activeLineRef : undefined}
                      data-active-line={isActive ? "true" : "false"}
                      className={`transition-colors ${
                        line.paragraphBreakBefore ? "mt-2" : ""
                      } ${
                        isActive
                          ? "rounded-xl bg-[#4B5320] px-2.5 py-1.5 font-medium text-[#F7F1DD] shadow-sm"
                          : isPast
                            ? "px-1.5 py-0.5 text-[#4B5320]/65"
                            : "px-1.5 py-0.5 text-[#4B5320]"
                      }`}
                    >
                      {line.text}
                    </p>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {isPlaying ? (
                <button
                  type="button"
                  onClick={pause}
                  aria-label="Pause voice explanation"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-[#F7F1DD] transition hover:bg-[#556B2F]"
                >
                  <Pause className="size-3.5" />
                  Pause
                </button>
              ) : (
                <button
                  type="button"
                  onClick={playOrResume}
                  disabled={!voiceEnabled || isUnavailable}
                  aria-label={playbackState === "paused" ? "Resume voice explanation" : "Play voice explanation"}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4B5320] px-3 py-2 text-xs font-semibold text-[#F7F1DD] transition hover:bg-[#556B2F] disabled:opacity-45"
                >
                  <Play className="size-3.5" />
                  {playbackState === "paused" ? "Resume" : "Play"}
                </button>
              )}

              <button
                type="button"
                onClick={stop}
                disabled={playbackState === "idle"}
                aria-label="Stop voice explanation"
                className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-2 text-[#4B5320] transition hover:bg-[#E7DCB3] disabled:opacity-45"
              >
                <Square className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={replayClip}
                disabled={!voiceEnabled || isUnavailable}
                aria-label="Replay current audio clip"
                className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-2 text-[#4B5320] transition hover:bg-[#E7DCB3] disabled:opacity-45"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute voice explanation" : "Mute voice explanation"}
                aria-pressed={muted}
                className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-2 text-[#4B5320] transition hover:bg-[#E7DCB3]"
              >
                {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
              </button>

              <div className="flex items-center rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-0.5">
                {VOICE_SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    aria-label={`Set voice speed ${s}x`}
                    aria-pressed={speed === s}
                    className={`rounded-lg px-1.5 py-1 text-[11px] font-semibold transition ${
                      speed === s
                        ? "bg-[#4B5320] text-[#F7F1DD]"
                        : "text-[#556B2F] hover:text-[#4B5320]"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {showSettings && (
            <VoiceSettings
              voices={voices}
              selectedVoiceId={selectedVoiceId}
              hasIndianEnglish={hasIndianEnglish}
              hasMaleEnglish={hasMaleEnglish}
              neuralConfigured={neuralConfigured}
              neuralStatusMessage={neuralStatusMessage}
              isPreviewing={isPreviewing}
              voiceEnabled={voiceEnabled}
              speed={speed}
              providerQualityNote={providerQualityNote}
              followSteps={followSteps}
              onVoiceChange={setVoiceId}
              onPreviewVoice={previewVoice}
              onStopPreview={stopPreview}
              onFollowStepsChange={setFollowSteps}
            />
          )}
        </div>
      )}
    </aside>
  );
}
