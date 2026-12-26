"use client";

import { Play, Square } from "lucide-react";
import type { VoiceOption, VoiceSpeed } from "@/lib/voice/voice-types";
import { detectVoiceGender } from "@/lib/voice/voice-engine";

export function VoiceSettings({
  voices,
  selectedVoiceId,
  hasIndianEnglish,
  hasMaleEnglish,
  neuralConfigured,
  neuralStatusMessage,
  isPreviewing,
  voiceEnabled,
  speed,
  providerQualityNote,
  followSteps,
  onVoiceChange,
  onPreviewVoice,
  onStopPreview,
  onFollowStepsChange,
}: {
  voices: VoiceOption[];
  selectedVoiceId: string | null;
  hasIndianEnglish: boolean;
  hasMaleEnglish: boolean;
  neuralConfigured: boolean;
  neuralStatusMessage: string;
  isPreviewing: boolean;
  voiceEnabled: boolean;
  speed: VoiceSpeed;
  providerQualityNote: string;
  followSteps: boolean;
  onVoiceChange: (voiceId: string) => void;
  onPreviewVoice: (voiceId?: string | null) => void;
  onStopPreview: () => void;
  onFollowStepsChange: (enabled: boolean) => void;
}) {
  const indianMaleVoices = voices.filter(
    (v) => v.isIndianEnglish && (v.gender ?? detectVoiceGender(v.name)) === "male"
  );
  const fallbackMaleVoices = voices.filter(
    (v) => !v.isIndianEnglish && (v.gender ?? detectVoiceGender(v.name)) === "male"
  );
  const otherVoices = voices.filter(
    (v) => (v.gender ?? detectVoiceGender(v.name)) !== "male"
  );
  const selectableVoices =
    indianMaleVoices.length > 0 || fallbackMaleVoices.length > 0
      ? [...indianMaleVoices, ...fallbackMaleVoices]
      : otherVoices;
  const selectedVoice = voices.find((v) => v.id === selectedVoiceId) ?? null;

  return (
    <div className="mt-3 space-y-3 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-3 text-xs text-[#4B5320]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-[#556B2F]">Voice Settings</span>
        <div className="flex items-center gap-1.5">
          <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2 py-0.5 text-[11px] font-semibold text-[#4B5320]">
            {voiceEnabled ? "Voice: ON" : "Voice: OFF"}
          </span>
          <span className="rounded-full border border-[#AAB76A] bg-[#F7F1DD] px-2 py-0.5 text-[11px] font-semibold text-[#4B5320]">
            {speed}x
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-2.5 py-2 text-[11px]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[#556B2F]">Active Voice</span>
          <span className="font-medium text-[#4B5320]">{providerQualityNote}</span>
        </div>
        <p className="mt-0.5 font-semibold text-[#4B5320]">
          {selectedVoice
            ? `${selectedVoice.name} (${selectedVoice.lang})`
            : "None selected (Indian English Male unavailable)"}
        </p>
      </div>

      {!neuralConfigured && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-2 text-[11px] leading-4 text-amber-900">
          <p className="font-semibold">Neural Indian English TTS Not Configured</p>
          <p className="mt-0.5">{neuralStatusMessage}</p>
        </div>
      )}

      {!hasIndianEnglish && hasMaleEnglish && (
        <p className="rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-2.5 py-2 text-[11px] leading-4 text-[#556B2F]">
          No Indian English male voice (en-IN) is installed on this browser. Rather than silently switching to a British or American accent, you can preview and choose an optional male English fallback below.
        </p>
      )}

      {!hasMaleEnglish && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-2 text-[11px] leading-4 text-amber-900">
          No male English voice was detected on this browser or device. Rather than switching to a female voice automatically, you can choose an available English voice manually below if needed.
        </p>
      )}

      {selectableVoices.length > 0 && (
        <div>
          <label
            htmlFor="voice-mentor-select"
            className="block text-[11px] font-semibold uppercase tracking-wide text-[#556B2F]"
          >
            {indianMaleVoices.length > 0
              ? "Indian English & Fallback Male Voices"
              : hasMaleEnglish
                ? `Optional Fallback Male Voices (${fallbackMaleVoices.length})`
                : `Available English Voices (${selectableVoices.length})`}
          </label>
          <div className="mt-1 flex items-center gap-1.5">
            <select
              id="voice-mentor-select"
              name="voiceSelect"
              value={selectedVoiceId ?? ""}
              onChange={(e) => onVoiceChange(e.target.value)}
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-2.5 py-1.5 text-xs text-[#4B5320] outline-none ring-[#AAB76A] focus:ring"
            >
              {!selectedVoiceId && (
                <option value="">
                  Choose optional fallback voice...
                </option>
              )}
              {indianMaleVoices.length > 0 && (
                <optgroup label="Indian English Male (Preferred)">
                  {indianMaleVoices.map((voice) => (
                    <option key={voice.id} value={voice.id}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </optgroup>
              )}
              {fallbackMaleVoices.length > 0 && (
                <optgroup label="Optional Male English Fallbacks">
                  {fallbackMaleVoices.map((voice) => (
                    <option key={voice.id} value={voice.id}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </optgroup>
              )}
              {indianMaleVoices.length === 0 &&
                fallbackMaleVoices.length === 0 &&
                otherVoices.map((voice) => (
                  <option key={voice.id} value={voice.id}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
            </select>
            {isPreviewing ? (
              <button
                type="button"
                onClick={onStopPreview}
                aria-label="Stop voice preview"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#4B5320] bg-[#4B5320] px-2.5 py-1.5 text-[11px] font-semibold text-[#F7F1DD] transition hover:bg-[#556B2F]"
              >
                <Square className="size-3" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onPreviewVoice(selectedVoiceId)}
                disabled={!selectedVoiceId}
                aria-label="Preview selected voice"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] px-2.5 py-1.5 text-[11px] font-semibold text-[#4B5320] transition hover:bg-[#E7DCB3] disabled:opacity-45"
              >
                <Play className="size-3" />
                Preview
              </button>
            )}
          </div>
        </div>
      )}

      <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] p-2.5">
        <input
          id="voice-follow-steps-toggle"
          name="followSteps"
          type="checkbox"
          checked={followSteps}
          onChange={(e) => onFollowStepsChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#AAB76A] text-[#4B5320] accent-[#4B5320]"
        />
        <span>
          <span className="block font-semibold text-[#4B5320]">
            Follow Visualization Steps
          </span>
          <span className="block text-[11px] leading-4 text-[#556B2F]">
            Automatically narrates when you click Next, Previous, or run Autoplay, and stops on Pause or Reset.
          </span>
        </span>
      </label>
    </div>
  );
}
