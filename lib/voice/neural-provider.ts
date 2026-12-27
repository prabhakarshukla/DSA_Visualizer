import type {
  TtsProviderAdapter,
  VoiceOption,
  VoiceProviderKind,
  VoiceSpeakRequest,
} from "./voice-types";
import { normalizePronunciation } from "./voice-engine";

type NeuralStatusResponse = {
  configured: boolean;
  provider: "azure" | "google" | null;
  voices: VoiceOption[];
  message: string;
};

/**
 * Client-side adapter for the server-proxied Indian English Neural TTS endpoint (/api/voice/tts).
 * Never stores or exposes API credentials in the browser.
 */
export class NeuralTtsProvider implements TtsProviderAdapter {
  public readonly kind: VoiceProviderKind = "neural";
  public readonly label = "Indian English Neural TTS";

  private configured = false;
  private statusMessage = "Checking server neural TTS configuration...";
  private cachedVoices: VoiceOption[] = [];
  private activeRunId = 0;
  private paused = false;
  private activeAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private abortController: AbortController | null = null;

  public isSupported(): boolean {
    return this.configured && typeof window !== "undefined" && typeof Audio !== "undefined";
  }

  public isConfigured(): boolean {
    return this.configured;
  }

  public getStatusMessage(): string {
    return this.statusMessage;
  }

  public async refreshAvailability(): Promise<NeuralStatusResponse> {
    if (typeof window === "undefined") {
      return {
        configured: false,
        provider: null,
        voices: [],
        message: "Neural TTS requires a browser environment.",
      };
    }

    try {
      const res = await fetch("/api/voice/tts", { method: "GET" });
      if (!res.ok) {
        this.configured = false;
        this.cachedVoices = [];
        this.statusMessage = "Neural Indian English TTS is not configured.";
        return {
          configured: false,
          provider: null,
          voices: [],
          message: this.statusMessage,
        };
      }
      const data = (await res.json()) as NeuralStatusResponse;
      this.configured = Boolean(data.configured && data.voices?.length > 0);
      this.cachedVoices = Array.isArray(data.voices) ? data.voices : [];
      this.statusMessage = data.message || "Neural TTS status checked.";
      return data;
    } catch {
      this.configured = false;
      this.cachedVoices = [];
      this.statusMessage = "Unable to check neural TTS configuration.";
      return {
        configured: false,
        provider: null,
        voices: [],
        message: this.statusMessage,
      };
    }
  }

  public async listVoices(): Promise<VoiceOption[]> {
    if (this.cachedVoices.length === 0) {
      await this.refreshAvailability();
    }
    return this.cachedVoices;
  }

  private cleanupAudio(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.activeAudio) {
      this.activeAudio.onplay = null;
      this.activeAudio.ontimeupdate = null;
      this.activeAudio.onended = null;
      this.activeAudio.onerror = null;
      this.activeAudio.pause();
      this.activeAudio.src = "";
      this.activeAudio = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
  }

  public speak(request: VoiceSpeakRequest): void {
    if (!this.isSupported()) {
      request.onError?.(this.statusMessage);
      return;
    }

    const runId = ++this.activeRunId;
    this.paused = false;
    this.cleanupAudio();

    const controller = new AbortController();
    this.abortController = controller;
    const text = normalizePronunciation(request.text);

    void (async () => {
      try {
        const res = await fetch("/api/voice/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            voiceId: request.voiceId,
            rate: request.rate,
          }),
          signal: controller.signal,
        });

        if (this.activeRunId !== runId) return;
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          request.onError?.(err.error || `Neural TTS error (${res.status}).`);
          return;
        }

        const blob = await res.blob();
        if (this.activeRunId !== runId || this.paused) return;

        const objectUrl = URL.createObjectURL(blob);
        this.activeObjectUrl = objectUrl;
        const audio = new Audio(objectUrl);
        audio.muted = request.muted;
        audio.playbackRate = 1;
        this.activeAudio = audio;

        audio.onplay = () => {
          if (this.activeRunId === runId) request.onStart?.();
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
          request.onError?.("Failed to play neural audio stream.");
        };

        await audio.play();
      } catch (err) {
        if (this.activeRunId !== runId) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        request.onError?.("Neural TTS request failed.");
      }
    })();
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
