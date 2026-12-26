import type { VoiceOption } from "./voice-types";

export type NeuralProviderName = "azure" | "google";

export const MAX_TTS_TEXT_LENGTH = 1200;
export const ALLOWED_TTS_SPEEDS = [0.75, 0.9, 1, 1.25, 1.5] as const;

const REGION_REGEX = /^[a-z0-9-]{2,32}$/;
const CONTROL_CHARS_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

export type ResolvedNeuralConfig = {
  provider: NeuralProviderName | null;
  voices: VoiceOption[];
  message: string;
  azureKey?: string;
  azureRegion?: string;
  googleKey?: string;
};

/**
 * Resolves server-side Neural TTS provider configuration from environment variables.
 * Validates Azure region format to prevent SSRF/hostname injection.
 */
export function resolveNeuralProviderConfig(
  env: Record<string, string | undefined> = process.env
): ResolvedNeuralConfig {
  const preferred = env.VOICE_TTS_PROVIDER?.trim().toLowerCase();
  const azureKey = env.AZURE_SPEECH_KEY?.trim() || "";
  const azureRegion = env.AZURE_SPEECH_REGION?.trim().toLowerCase() || "";
  const googleKey = env.GOOGLE_TTS_API_KEY?.trim() || "";

  const azureValid = Boolean(azureKey && azureRegion && REGION_REGEX.test(azureRegion));
  const googleValid = Boolean(googleKey);

  const buildAzure = (): ResolvedNeuralConfig => ({
    provider: "azure",
    azureKey,
    azureRegion,
    voices: [
      {
        id: "en-IN-PrabhatNeural",
        name: "Azure Prabhat (Indian English Male)",
        lang: "en-IN",
        provider: "neural",
        qualityScore: 500,
        isIndianEnglish: true,
        isLocal: false,
        gender: "male",
      },
    ],
    message: "Azure Neural TTS (en-IN-PrabhatNeural) is configured.",
  });

  const buildGoogle = (): ResolvedNeuralConfig => ({
    provider: "google",
    googleKey,
    voices: [
      {
        id: "en-IN-Neural2-B",
        name: "Google Neural2-B (Indian English Male)",
        lang: "en-IN",
        provider: "neural",
        qualityScore: 480,
        isIndianEnglish: true,
        isLocal: false,
        gender: "male",
      },
    ],
    message: "Google Cloud Neural2 TTS (en-IN-Neural2-B) is configured.",
  });

  if (preferred === "google" && googleValid) {
    return buildGoogle();
  }
  if (preferred === "azure" && azureValid) {
    return buildAzure();
  }
  if (azureValid) {
    return buildAzure();
  }
  if (googleValid) {
    return buildGoogle();
  }

  return {
    provider: null,
    voices: [],
    message:
      "Neural Indian English TTS is not configured. Set AZURE_SPEECH_KEY + AZURE_SPEECH_REGION (en-IN-PrabhatNeural) or GOOGLE_TTS_API_KEY (en-IN-Neural2-B) on the server.",
  };
}

export type TtsValidationResult =
  | { ok: true; text: string; voiceId: string; rate: number }
  | { ok: false; status: number; error: string };

/**
 * Validates and sanitizes POST /api/voice/tts input against allowed voices, speeds, and max length.
 */
export function validateTtsRequestBody(
  body: unknown,
  provider: NeuralProviderName
): TtsValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, status: 400, error: "Invalid request payload." };
  }

  const record = body as Record<string, unknown>;
  const rawText = typeof record.text === "string" ? record.text : "";
  const sanitizedText = rawText.replace(CONTROL_CHARS_REGEX, " ").trim();

  if (!sanitizedText) {
    return { ok: false, status: 400, error: "Text is required." };
  }
  if (sanitizedText.length > MAX_TTS_TEXT_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Text must be ${MAX_TTS_TEXT_LENGTH} characters or fewer.`,
    };
  }

  const expectedVoiceId =
    provider === "azure" ? "en-IN-PrabhatNeural" : "en-IN-Neural2-B";
  const requestedVoice =
    typeof record.voiceId === "string" && record.voiceId.trim()
      ? record.voiceId.trim()
      : expectedVoiceId;

  if (requestedVoice !== expectedVoiceId) {
    return {
      ok: false,
      status: 400,
      error: "Requested voice is not enabled for this server provider.",
    };
  }

  const rawRate = typeof record.rate === "number" ? record.rate : 0.9;
  if (!Number.isFinite(rawRate) || rawRate < 0.75 || rawRate > 1.5) {
    return {
      ok: false,
      status: 400,
      error: "Speaking rate must be between 0.75 and 1.5.",
    };
  }

  return {
    ok: true,
    text: sanitizedText,
    voiceId: requestedVoice,
    rate: rawRate,
  };
}

/**
 * Verifies same-origin / non-cross-site requests to prevent third-party sites from proxying TTS.
 */
export function isAllowedSameOriginRequest(headers: {
  origin?: string | null;
  host?: string | null;
  secFetchSite?: string | null;
  siteUrl?: string | null;
}): boolean {
  const fetchSite = (headers.secFetchSite || "").toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }

  const origin = headers.origin?.trim();
  if (!origin) {
    // Allow same-origin requests where Origin may be omitted (e.g. direct server/test calls) unless sec-fetch-site was cross-site
    return true;
  }

  let originHost = "";
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const host = (headers.host || "").trim().toLowerCase();
  if (host && originHost === host) {
    return true;
  }

  if (headers.siteUrl) {
    try {
      const configuredHost = new URL(headers.siteUrl).host.toLowerCase();
      if (originHost === configuredHost) {
        return true;
      }
    } catch {
      // Ignore invalid siteUrl
    }
  }

  return false;
}

/**
 * Sliding-window in-memory rate limiter to prevent TTS API cost abuse.
 */
export class SlidingWindowRateLimiter {
  private hits = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  public check(key: string, now = Date.now()): {
    allowed: boolean;
    remaining: number;
    retryAfterSeconds: number;
  } {
    const cutoff = now - this.windowMs;
    const prev = this.hits.get(key) ?? [];
    const active = prev.filter((ts) => ts > cutoff);

    if (active.length >= this.maxRequests) {
      this.hits.set(key, active);
      const oldest = active[0] ?? now;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + this.windowMs - now) / 1000)
      );
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    active.push(now);
    this.hits.set(key, active);

    // Periodically prune stale keys to keep memory bounded
    if (this.hits.size > 2000) {
      for (const [k, timestamps] of this.hits.entries()) {
        if (timestamps.every((t) => t <= cutoff)) {
          this.hits.delete(k);
        }
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - active.length),
      retryAfterSeconds: 0,
    };
  }
}
