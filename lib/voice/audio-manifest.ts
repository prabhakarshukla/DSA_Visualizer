import manifestJson from "./audio-manifest.json";
import type { NarrationClipId } from "./voice-types";

export type AlgorithmAudioEntry = {
  explanationAudio?: string;
  visualizationWalkthroughAudio?: string;
};

export type AudioManifest = {
  version: number;
  provider: string;
  voice: string;
  lang: string;
  sampleRate: number;
  channels?: number;
  format: string;
  algorithms: Record<string, AlgorithmAudioEntry>;
};

const MANIFEST: AudioManifest = manifestJson as AudioManifest;

export function getAudioManifest(): AudioManifest {
  return MANIFEST;
}

export function getMithiClipUrl(
  algorithmId: string | undefined,
  clipId: NarrationClipId | undefined
): string | null {
  if (!algorithmId || !clipId) return null;
  const algoMap = MANIFEST.algorithms[algorithmId];
  if (!algoMap) return null;
  if (clipId === "explanation") {
    return algoMap.explanationAudio ?? null;
  }
  if (clipId === "walkthrough") {
    return algoMap.visualizationWalkthroughAudio ?? null;
  }
  return null;
}

export function getMithiAudioUrl(
  algorithmId: string | undefined,
  stepId: string | undefined
): string | null {
  if (stepId === "explanation" || stepId === "walkthrough") {
    return getMithiClipUrl(algorithmId, stepId);
  }
  return null;
}

export function hasMithiAudioForAlgorithm(algorithmId: string | undefined): boolean {
  if (!algorithmId) return false;
  const algoMap = MANIFEST.algorithms[algorithmId];
  return Boolean(
    algoMap?.explanationAudio && algoMap?.visualizationWalkthroughAudio
  );
}
