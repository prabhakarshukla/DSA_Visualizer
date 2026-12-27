export type VoiceProviderKind = "mithi" | "neural" | "browser-speech" | "unavailable";

export type VoiceSpeed = 0.75 | 0.9 | 1 | 1.25 | 1.5;

export const DEFAULT_VOICE_SPEED: VoiceSpeed = 0.9;

export const VOICE_SPEEDS: readonly VoiceSpeed[] = [0.75, 0.9, 1, 1.25, 1.5];

export type NarrationClipId = "explanation" | "walkthrough";

export type NarrationClip = {
  id: NarrationClipId;
  label: string;
  text: string;
  pronunciationText?: string;
};

export type AlgorithmNarrationScript = {
  slug: string;
  title: string;
  category: string;
  clips: {
    explanation: NarrationClip;
    walkthrough: NarrationClip;
  };
};

export type VoiceGender = "male" | "female" | "unknown";

export type VoiceOption = {
  id: string;
  name: string;
  lang: string;
  provider: VoiceProviderKind;
  qualityScore: number;
  isIndianEnglish: boolean;
  isLocal: boolean;
  gender?: VoiceGender;
};

export type VoiceSpeakRequest = {
  text: string;
  rate: VoiceSpeed;
  voiceId: string | null;
  muted: boolean;
  algorithmId?: string;
  stepId?: string;
  onStart?: () => void;
  onProgress?: (progress: number) => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
};

export type TtsProviderAdapter = {
  kind: VoiceProviderKind;
  label: string;
  isSupported: () => boolean;
  listVoices: () => Promise<VoiceOption[]> | VoiceOption[];
  speak: (request: VoiceSpeakRequest) => void;
  pause: () => void;
  resume: () => void;
  cancel: () => void;
};

export type VoicePlaybackState = "idle" | "loading" | "playing" | "paused" | "error";

export type VoiceStepEvent = {
  key: string;
  stepId?: string;
  title?: string;
  text: string;
  source: "ds" | "step-card" | "graph";
};
