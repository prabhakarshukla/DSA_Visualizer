import type {
  TtsProviderAdapter,
  VoiceGender,
  VoiceOption,
  VoiceProviderKind,
  VoiceSpeakRequest,
} from "./voice-types";

const MALE_VOICE_CUES = [
  "male",
  "man",
  "boy",
  "david",
  "mark",
  "ravi",
  "prabhat",
  "rishi",
  "george",
  "ryan",
  "daniel",
  "arthur",
  "oliver",
  "guy",
  "andrew",
  "brian",
  "christopher",
  "eric",
  "roger",
  "steffan",
  "alex",
  "fred",
  "aaron",
  "james",
  "thomas",
  "liam",
  "william",
  "connor",
  "nathan",
  "sam",
];

const FEMALE_VOICE_CUES = [
  "female",
  "woman",
  "girl",
  "zira",
  "samantha",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "veena",
  "neerja",
  "heera",
  "aria",
  "jenny",
  "michelle",
  "ava",
  "emma",
  "sonia",
  "libby",
  "clara",
  "natasha",
  "hazel",
  "susan",
  "helen",
  "eva",
  "google us english",
];

/**
 * Classifies a browser TTS voice as male, female, or unknown using name cues.
 */
export function detectVoiceGender(name: string): VoiceGender {
  const lower = (name || "").toLowerCase();
  if (!lower) return "unknown";

  if (/\bfemale\b|\bwoman\b|\bgirl\b/.test(lower)) return "female";
  if (/\bmale\b|\bman\b|\bboy\b/.test(lower)) return "male";

  for (const cue of FEMALE_VOICE_CUES) {
    if (cue.includes(" ") ? lower.includes(cue) : new RegExp(`\\b${cue}\\b`).test(lower)) {
      return "female";
    }
  }
  for (const cue of MALE_VOICE_CUES) {
    if (new RegExp(`\\b${cue}\\b`).test(lower)) {
      return "male";
    }
  }

  return "unknown";
}

/**
 * Scores an English voice for a calm, natural male tutor experience.
 * Preference: en-IN male > en-GB male > neutral English male.
 */
export function scoreMaleEnglishVoice(voice: {
  name: string;
  lang: string;
  localService?: boolean;
}): number {
  const lang = (voice.lang || "").toLowerCase();
  const name = (voice.name || "").toLowerCase();
  const gender = detectVoiceGender(voice.name);

  if (!lang.startsWith("en")) {
    return -1000;
  }

  let score = 0;

  if (lang === "en-in" || lang.startsWith("en_in")) {
    score += 120;
  } else if (lang === "en-gb" || lang.startsWith("en_gb")) {
    score += 90;
  } else if (
    lang.startsWith("en-au") ||
    lang.startsWith("en-ca") ||
    lang.startsWith("en-ie") ||
    lang.startsWith("en-nz")
  ) {
    score += 65;
  } else {
    score += 50;
  }

  if (gender === "male") {
    score += 100;
  } else if (gender === "female") {
    score -= 500;
  }

  if (
    name.includes("natural") ||
    name.includes("neural") ||
    name.includes("online") ||
    name.includes("google")
  ) {
    score += 20;
  }

  if (voice.localService) {
    score += 5;
  }

  return score;
}

export function hasIndianEnglishVoice(voices: VoiceOption[]): boolean {
  return voices.some(
    (v) => v.isIndianEnglish && (v.gender ?? detectVoiceGender(v.name)) === "male"
  );
}

export function hasMaleEnglishVoice(voices: VoiceOption[]): boolean {
  return voices.some(
    (v) =>
      v.lang.toLowerCase().startsWith("en") &&
      (v.gender ?? detectVoiceGender(v.name)) === "male"
  );
}

/**
 * Picks ONLY an Indian English (en-IN) male voice (neural preferred over browser).
 * Returns null when Indian English is unavailable instead of silently falling back to UK/US.
 */
export function selectBestIndianMaleVoice(voices: VoiceOption[]): VoiceOption | null {
  const indianMale = voices.filter(
    (v) =>
      v.isIndianEnglish &&
      (v.gender ?? detectVoiceGender(v.name)) === "male"
  );
  if (indianMale.length === 0) return null;

  const sorted = [...indianMale].sort((a, b) => {
    if (a.provider === "neural" && b.provider !== "neural") return -1;
    if (b.provider === "neural" && a.provider !== "neural") return 1;
    if (b.qualityScore !== a.qualityScore) return b.qualityScore - a.qualityScore;
    return a.name.localeCompare(b.name);
  });
  return sorted[0] ?? null;
}

/**
 * Deterministically picks the best available male English voice (including UK/US fallbacks).
 * Never selects a female or non-English voice by default.
 */
export function selectBestMaleEnglishVoice(voices: VoiceOption[]): VoiceOption | null {
  const maleEnglish = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith("en") &&
      (v.gender ?? detectVoiceGender(v.name)) === "male"
  );
  if (maleEnglish.length === 0) return null;

  const sorted = [...maleEnglish].sort((a, b) => {
    if (b.qualityScore !== a.qualityScore) return b.qualityScore - a.qualityScore;
    return a.name.localeCompare(b.name);
  });
  return sorted[0] ?? null;
}

/**
 * Converts code/complexity symbols into natural spoken English/Hinglish phrasing
 * without altering any visible UI text.
 */
export function normalizePronunciation(raw: string): string {
  return raw
    .replace(/\bDijkstra's\b/g, "Dyke-stra's")
    .replace(/\bDijkstra\b/g, "Dyke-stra")
    .replace(/\bFloyd-Warshall\b/g, "Floyd War-shall")
    .replace(/\bKahn's\b/g, "Kaan's")
    .replace(/\bWarnsdorff's\b/g, "Varns-dorf's")
    .replace(/\bKnuth-Morris-Pratt\b/g, "Kuh-nooth Morris Pratt")
    .replace(/\bBoyer-Moore\b/g, "Boy-er Moore")
    .replace(/\bDeque\b/gi, "Deck")
    .replace(/\bIDA\*/g, "I D A star")
    .replace(/\bDAG\b/g, "D A G")
    .replace(/\bMST\b/g, "M S T")
    .replace(/\bBFS\b/g, "B F S")
    .replace(/\bDFS\b/g, "D F S")
    .replace(/\bKMP\b/g, "K M P")
    .replace(/\bLPS\b/g, "L P S")
    .replace(/\bTSP\b/g, "T S P")
    .replace(/\bN!/g, "N factorial")
    .replace(/matrix\[i\]\[k\]/g, "matrix of i, k")
    .replace(/matrix\[k\]\[j\]/g, "matrix of k, j")
    .replace(/matrix\[i\]\[j\]/g, "matrix of i, j")
    .replace(/matrix\[i\]\[i\]/g, "matrix of i, i")
    .replace(/arr\[j\]/g, "array of j")
    .replace(/lps\[j minus 1\]/g, "L P S of j minus 1")
    .replace(/\b2i\b/g, "2 i")
    .replace(/O\(\(V \+ E\) log V\)/g, "O of V plus E, log V")
    .replace(/O\(V \+ E\)/g, "O of V plus E")
    .replace(/O\(V\^?3\)|O\(V³\)/g, "O of V cubed")
    .replace(/O\(V\^?2\)|O\(V²\)/g, "O of V squared")
    .replace(/O\(V\s*\*?\s*E\)|O\(VE\)/g, "O of V times E")
    .replace(/O\(E log E\)/g, "O of E log E")
    .replace(/O\(n log n\)/gi, "O of n log n")
    .replace(/O\(log n\)/gi, "O of log n")
    .replace(/O\(n\^?2\)|O\(n²\)/gi, "O of n squared")
    .replace(/O\(n\)/gi, "O of n")
    .replace(/O\(1\)/gi, "O of 1")
    .replace(/O\(h\)/gi, "O of h")
    .replace(/O\(w\)/gi, "O of w")
    .replace(/!=/g, " not equal to ")
    .replace(/==/g, " equals ")
    .replace(/<=/g, " less than or equal to ")
    .replace(/>=/g, " greater than or equal to ")
    .replace(/<->/g, " linked both ways with ")
    .replace(/->|→/g, " to ")
    .replace(/←/g, " from ")
    .replace(/∞/g, "infinity")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rateToPercent(rate: number): string {
  const clamped = Math.max(0.5, Math.min(2, Number.isFinite(rate) ? rate : 0.9));
  const delta = Math.round((clamped - 1) * 100);
  return `${delta >= 0 ? "+" : ""}${delta}%`;
}

/**
 * Builds conversational SSML with natural pauses and subtle emphasis for an Indian English CS tutor.
 */
export function buildIndianTutorSsml(
  text: string,
  voiceName: string,
  rate: number
): string {
  const escaped = escapeXml(text.trim());
  const withQuestionBreaks = escaped
    .replace(/\?/g, '?<break time="320ms"/>')
    .replace(/\. /g, '. <break time="220ms"/>')
    .replace(/ — /g, ' <break time="240ms"/> ');

  return `<speak version="1.0" xml:lang="en-IN"><voice name="${escapeXml(
    voiceName
  )}"><prosody rate="${rateToPercent(rate)}">${withQuestionBreaks}</prosody></voice></speak>`;
}

export type SpokenChunk = {
  text: string;
  pauseAfterMs: number;
};

export type ScriptLine = {
  index: number;
  text: string;
  paragraphBreakBefore: boolean;
  startRatio: number;
  endRatio: number;
};

/**
 * Splits a clip's readable script into sentence-level lines with weighted timing ratios
 * matching the synthesized sentence & paragraph pause structure.
 */
export function splitScriptIntoLines(raw: string): ScriptLine[] {
  const paragraphs = raw
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const rawItems: Array<{ text: string; paragraphBreakBefore: boolean; weight: number }> = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const paragraph = paragraphs[pIdx];
    const sentences = paragraph
      .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
      .map((s) => s.trim())
      .filter(Boolean);
    const lines = sentences.length > 0 ? sentences : [paragraph];

    lines.forEach((line, sIdx) => {
      const pauseWeight = line.endsWith("?") ? 6 : 4;
      const paragraphWeight = sIdx === lines.length - 1 && pIdx < paragraphs.length - 1 ? 7 : 0;
      rawItems.push({
        text: line,
        paragraphBreakBefore: pIdx > 0 && sIdx === 0,
        weight: Math.max(8, line.length) + pauseWeight + paragraphWeight,
      });
    });
  }

  const totalWeight = rawItems.reduce((sum, item) => sum + item.weight, 0) || 1;
  let acc = 0;
  return rawItems.map((item, index) => {
    const startRatio = acc / totalWeight;
    acc += item.weight;
    const endRatio = index === rawItems.length - 1 ? 1 : acc / totalWeight;
    return {
      index,
      text: item.text,
      paragraphBreakBefore: item.paragraphBreakBefore,
      startRatio,
      endRatio,
    };
  });
}

/**
 * Maps normalized playback progress [0, 1] to the active ScriptLine index.
 */
export function getActiveScriptLineIndex(lines: ScriptLine[], progress: number): number {
  if (lines.length === 0) return -1;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  for (let i = 0; i < lines.length; i++) {
    if (clamped <= lines[i].endRatio || i === lines.length - 1) {
      return i;
    }
  }
  return lines.length - 1;
}

/**
 * Splits normalized narration into natural spoken chunks with calm pauses
 * between sentences and slightly longer pauses after key concepts or examples.
 */
export function splitIntoSpokenChunks(raw: string): SpokenChunk[] {
  const normalized = normalizePronunciation(raw);
  if (!normalized) return [];

  // Split on sentence endings (. ? !) followed by whitespace, without splitting decimals like 0.9x or 1.5
  const rawSentences = normalized
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: SpokenChunk[] = [];
  for (const sentence of rawSentences) {
    // Further split long sentences at em-dash pauses when both sides are substantial
    const parts = sentence.split(/\s+—\s+/);
    parts.forEach((part, idx) => {
      const cleaned = part.trim();
      if (!cleaned) return;
      const isLastPart = idx === parts.length - 1;
      const hasQuestion = cleaned.endsWith("?");
      const hasConceptCue =
        /^(imagine|for example|notice|remember|key idea|in short|recap|now|first|next)/i.test(
          cleaned
        ) || cleaned.includes(":");
      const pauseAfterMs = !isLastPart
        ? 260
        : hasQuestion
          ? 360
          : hasConceptCue
            ? 320
            : 210;
      chunks.push({ text: cleaned, pauseAfterMs });
    });
  }

  return chunks.length > 0 ? chunks : [{ text: normalized, pauseAfterMs: 340 }];
}

export class BrowserSpeechProvider implements TtsProviderAdapter {
  public readonly kind: VoiceProviderKind = "browser-speech";
  public readonly label = "Browser Speech Synthesis";

  private activeRunId = 0;
  private nativeVoices: SpeechSynthesisVoice[] = [];
  private pauseTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingNextChunk: (() => void) | null = null;

  private clearPauseTimer(): void {
    if (this.pauseTimer !== null) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
  }

  public isSupported(): boolean {
    return (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof window.speechSynthesis?.speak === "function" &&
      typeof SpeechSynthesisUtterance !== "undefined"
    );
  }

  public listVoices(): VoiceOption[] {
    if (!this.isSupported()) return [];
    const rawVoices = window.speechSynthesis.getVoices();
    this.nativeVoices = rawVoices;

    return rawVoices
      .filter((voice) => {
        const lang = (voice.lang || "").toLowerCase();
        return lang.startsWith("en");
      })
      .map((voice, index): VoiceOption => {
        const langLower = (voice.lang || "").toLowerCase();
        const gender = detectVoiceGender(voice.name);
        const isIndianEnglish =
          langLower === "en-in" ||
          langLower.startsWith("en_in") ||
          (langLower.startsWith("en") && voice.name.toLowerCase().includes("india"));

        return {
          id: voice.voiceURI || `${voice.name}-${voice.lang}-${index}`,
          name: voice.name,
          lang: voice.lang || "en",
          provider: "browser-speech",
          qualityScore: scoreMaleEnglishVoice(voice),
          isIndianEnglish,
          isLocal: Boolean(voice.localService),
          gender,
        };
      })
      .sort((a, b) => b.qualityScore - a.qualityScore);
  }

  public speak(request: VoiceSpeakRequest): void {
    if (!this.isSupported()) {
      request.onError?.("Browser speech synthesis is not supported on this device.");
      return;
    }

    const chunks = splitIntoSpokenChunks(request.text);
    if (chunks.length === 0) {
      request.onEnd?.();
      return;
    }

    const runId = ++this.activeRunId;
    this.clearPauseTimer();
    this.pendingNextChunk = null;
    window.speechSynthesis.cancel();

    const voices =
      this.nativeVoices.length > 0 ? this.nativeVoices : window.speechSynthesis.getVoices();
    this.nativeVoices = voices;

    const chosenNative = request.voiceId
      ? voices.find(
          (v, idx) => (v.voiceURI || `${v.name}-${v.lang}-${idx}`) === request.voiceId
        )
      : undefined;

    let resolvedVoice: SpeechSynthesisVoice | undefined = chosenNative;
    if (!resolvedVoice) {
      const options = this.listVoices();
      const best = selectBestMaleEnglishVoice(options);
      resolvedVoice = best
        ? voices.find(
            (v, idx) => (v.voiceURI || `${v.name}-${v.lang}-${idx}`) === best.id
          )
        : undefined;
    }

    if (!resolvedVoice) {
      request.onError?.(
        "No Indian English male voice is active. Configure neural TTS credentials or pick an optional fallback male voice in Voice Settings."
      );
      return;
    }

    let started = false;
    const speakChunk = (index: number) => {
      if (this.activeRunId !== runId) return;
      if (index >= chunks.length) {
        this.pendingNextChunk = null;
        request.onEnd?.();
        return;
      }

      const chunk = chunks[index];
      const utterance = new SpeechSynthesisUtterance(chunk.text);
      utterance.rate = request.rate;
      utterance.volume = request.muted ? 0 : 1;
      utterance.voice = resolvedVoice;
      utterance.lang = resolvedVoice.lang || "en-GB";

      utterance.onstart = () => {
        if (this.activeRunId !== runId) return;
        if (!started) {
          started = true;
          request.onStart?.();
        }
        request.onProgress?.(chunks.length > 0 ? index / chunks.length : 0);
      };

      utterance.onend = () => {
        if (this.activeRunId !== runId) return;
        if (index + 1 >= chunks.length) {
          this.pendingNextChunk = null;
          request.onProgress?.(1);
          request.onEnd?.();
          return;
        }
        const scheduleNext = () => {
          this.clearPauseTimer();
          this.pauseTimer = setTimeout(() => {
            this.pauseTimer = null;
            this.pendingNextChunk = null;
            speakChunk(index + 1);
          }, chunk.pauseAfterMs);
        };
        this.pendingNextChunk = scheduleNext;
        scheduleNext();
      };

      utterance.onerror = (event) => {
        if (this.activeRunId !== runId) return;
        if (event.error === "interrupted" || event.error === "canceled") {
          return;
        }
        this.clearPauseTimer();
        this.pendingNextChunk = null;
        request.onError?.(`Speech playback error: ${event.error}`);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakChunk(0);
  }

  public pause(): void {
    this.clearPauseTimer();
    if (!this.isSupported()) return;
    window.speechSynthesis.pause();
  }

  public resume(): void {
    if (!this.isSupported()) return;
    if (this.pendingNextChunk) {
      const fn = this.pendingNextChunk;
      this.pendingNextChunk = null;
      fn();
      return;
    }
    window.speechSynthesis.resume();
  }

  public cancel(): void {
    this.activeRunId += 1;
    this.clearPauseTimer();
    this.pendingNextChunk = null;
    if (!this.isSupported()) return;
    window.speechSynthesis.cancel();
  }
}

export type PreGeneratedAudioAdapter = TtsProviderAdapter & {
  hasAsset: (algorithmId?: string, stepId?: string) => boolean;
  speak: (request: VoiceSpeakRequest, onMissingOrError?: () => void) => void;
};

export class VoiceEngine {
  private mithiProvider: PreGeneratedAudioAdapter | null;
  private neuralProvider: TtsProviderAdapter | null;
  private browserProvider: TtsProviderAdapter;
  private lastSpokenProvider: "mithi" | "neural" | "browser" | null = null;

  constructor(options?: {
    mithiProvider?: PreGeneratedAudioAdapter | null;
    neuralProvider?: TtsProviderAdapter | null;
    browserProvider?: TtsProviderAdapter;
  }) {
    this.mithiProvider = options?.mithiProvider ?? null;
    this.neuralProvider = options?.neuralProvider ?? null;
    this.browserProvider = options?.browserProvider ?? new BrowserSpeechProvider();
  }

  public getActiveProvider(): TtsProviderAdapter | null {
    if (this.mithiProvider && this.mithiProvider.isSupported()) {
      return this.mithiProvider;
    }
    if (this.neuralProvider && this.neuralProvider.isSupported()) {
      return this.neuralProvider;
    }
    if (this.browserProvider.isSupported()) {
      return this.browserProvider;
    }
    return null;
  }

  public getActiveProviderKind(): VoiceProviderKind {
    return this.getActiveProvider()?.kind ?? "unavailable";
  }

  public getProviderQualityNote(selectedVoice: VoiceOption | null): string {
    const kind = this.getActiveProviderKind();
    if (kind === "unavailable") {
      return "Voice unavailable in this browser";
    }
    if (!selectedVoice) {
      return "Indian English Male unavailable";
    }
    if (selectedVoice.provider === "mithi") {
      return "Mithi Anirban (24 kHz Indian English Male)";
    }
    if (selectedVoice.provider === "neural") {
      return `Neural Indian English (${selectedVoice.id})`;
    }
    const gender = selectedVoice.gender ?? detectVoiceGender(selectedVoice.name);
    if (selectedVoice.isIndianEnglish && gender === "male") {
      return `Browser Speech (${selectedVoice.lang} Male)`;
    }
    if (gender === "male") {
      return `Optional Fallback (${selectedVoice.lang} Male)`;
    }
    return `Optional Fallback (${selectedVoice.lang})`;
  }

  public async listVoices(): Promise<VoiceOption[]> {
    const mithiVoices = this.mithiProvider?.isSupported()
      ? await this.mithiProvider.listVoices()
      : [];
    const neuralVoices = this.neuralProvider?.isSupported()
      ? await this.neuralProvider.listVoices()
      : [];
    const browserVoices = this.browserProvider.isSupported()
      ? await this.browserProvider.listVoices()
      : [];
    return [...mithiVoices, ...neuralVoices, ...browserVoices];
  }

  private speakFallback(request: VoiceSpeakRequest): boolean {
    if (
      this.neuralProvider &&
      this.neuralProvider.isSupported() &&
      (!request.voiceId || request.voiceId.startsWith("en-IN-") || request.voiceId === "mithi-anirban-en")
    ) {
      this.lastSpokenProvider = "neural";
      this.neuralProvider.speak(request);
      return true;
    }
    if (this.browserProvider.isSupported()) {
      this.lastSpokenProvider = "browser";
      this.browserProvider.speak(request);
      return true;
    }
    request.onError?.("Voice narration is not supported in this browser.");
    return false;
  }

  public speak(request: VoiceSpeakRequest): boolean {
    this.cancel();

    const prefersMithi =
      !request.voiceId || request.voiceId === "mithi-anirban-en";
    if (
      prefersMithi &&
      this.mithiProvider &&
      this.mithiProvider.isSupported() &&
      this.mithiProvider.hasAsset(request.algorithmId, request.stepId)
    ) {
      this.lastSpokenProvider = "mithi";
      this.mithiProvider.speak(request, () => {
        this.speakFallback(request);
      });
      return true;
    }

    return this.speakFallback(request);
  }

  public pause(): void {
    if (this.lastSpokenProvider === "mithi") {
      this.mithiProvider?.pause();
      return;
    }
    if (this.lastSpokenProvider === "neural") {
      this.neuralProvider?.pause();
      return;
    }
    if (this.lastSpokenProvider === "browser") {
      this.browserProvider.pause();
      return;
    }
    this.getActiveProvider()?.pause();
  }

  public resume(): void {
    if (this.lastSpokenProvider === "mithi") {
      this.mithiProvider?.resume();
      return;
    }
    if (this.lastSpokenProvider === "neural") {
      this.neuralProvider?.resume();
      return;
    }
    if (this.lastSpokenProvider === "browser") {
      this.browserProvider.resume();
      return;
    }
    this.getActiveProvider()?.resume();
  }

  public cancel(): void {
    this.mithiProvider?.cancel();
    this.neuralProvider?.cancel();
    this.browserProvider.cancel();
    this.lastSpokenProvider = null;
  }

  public dispose(): void {
    this.cancel();
  }
}
