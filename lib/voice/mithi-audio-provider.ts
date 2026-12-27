import { getMithiAudioUrl } from "./audio-manifest";
import type {
  TtsProviderAdapter,
  VoiceOption,
  VoiceProviderKind,
  VoiceSpeakRequest,
} from "./voice-types";

export const MITHI_ANIRBAN_VOICE_ID = "mithi-anirban-en";

export const MITHI_ANIRBAN_VOICE_OPTION: VoiceOption = {
  id: MITHI_ANIRBAN_VOICE_ID,
  name: "Mithi Anirban (Indian English Male)",
  lang: "en-IN",
  provider: "mithi",
  qualityScore: 600,
  isIndianEnglish: true,
  isLocal: false,
  gender: "male",
};

/**
 * Plays pre-generated 24 kHz mono WAV narration clips produced by Mithi v2 Flash (Anirban, en).
 * Runs purely via HTMLAudioElement in the browser with zero runtime Python inference.
 */
export class MithiAudioProvider implements TtsProviderAdapter {
  public readonly kind: VoiceProviderKind = "mithi";
  public readonly label = "Mithi v2 Flash (Anirban Indian English)";

  private activeRunId = 0;
  private paused = false;
  private activeAudio: HTMLAudioElement | null = null;

  public isSupported(): boolean {
    return typeof window !== "undefined" && typeof Audio !== "undefined";
  }

  public listVoices(): VoiceOption[] {
    return [MITHI_ANIRBAN_VOICE_OPTION];
  }

  public hasAsset(algorithmId?: string, stepId?: string): boolean {
    return getMithiAudioUrl(algorithmId, stepId) !== null;
  }

  private cleanupAudio(): void {
    if (this.activeAudio) {
      this.activeAudio.onplay = null;
      this.activeAudio.ontimeupdate = null;
      this.activeAudio.onended = null;
      this.activeAudio.onerror = null;
      this.activeAudio.pause();
      this.activeAudio.src = "";
      this.activeAudio = null;
    }
  }

  public speak(
    request: VoiceSpeakRequest,
    onMissingOrError?: () => void
  ): void {
    const assetUrl = getMithiAudioUrl(request.algorithmId, request.stepId);
    if (!this.isSupported() || !assetUrl) {
      if (onMissingOrError) {
        onMissingOrError();
      } else {
        request.onError?.("Pre-generated Mithi audio is unavailable for this step.");
      }
      return;
    }

    const runId = ++this.activeRunId;
    this.paused = false;
    this.cleanupAudio();

    const audio = new Audio(assetUrl);
    audio.preload = "auto";
    audio.muted = request.muted;
    audio.playbackRate = Math.max(0.5, Math.min(2, request.rate));
    this.activeAudio = audio;

    audio.onplay = () => {
      if (this.activeRunId === runId && !this.paused) {
        request.onStart?.();
      }
    };

    audio.ontimeupdate = () => {
      if (this.activeRunId !== runId || this.paused) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        request.onProgress?.(Math.min(1, Math.max(0, audio.currentTime / audio.duration)));
      }
    };

    audio.onended = () => {
      if (this.activeRunId !== runId) return;
      request.onProgress?.(1);
      this.cleanupAudio();
      request.onEnd?.();
    };

    audio.onerror = () => {
      if (this.activeRunId !== runId) return;
      this.cleanupAudio();
      if (onMissingOrError) {
        onMissingOrError();
      } else {
        request.onError?.("Failed to load pre-generated audio asset.");
      }
    };

    void audio.play().catch(() => {
      if (this.activeRunId !== runId || this.paused) return;
      this.cleanupAudio();
      if (onMissingOrError) {
        onMissingOrError();
      } else {
        request.onError?.("Unable to play pre-generated audio clip.");
      }
    });
  }

  public pause(): void {
    this.paused = true;
    this.activeAudio?.pause();
  }

  public resume(): void {
    this.paused = false;
    void this.activeAudio?.play();
  }

  public cancel(): void {
    this.activeRunId += 1;
    this.paused = false;
    this.cleanupAudio();
  }
}
