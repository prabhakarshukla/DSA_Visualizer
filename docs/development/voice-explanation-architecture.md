# Voice Explanation Architecture — DSA Visualizer

## 1. Overview

The Voice Explanation system provides a beginner-friendly, **English-only, calm male tutor** audio learning experience across all **41 registered algorithm and data-structure routes**, using a **Two-Clip Architecture** powered by **Mithi v2 Flash (`anirban`, `en`, 24 kHz mono MP3)**.

Every registered algorithm has **exactly two primary audio clips**:
1. **Clip A (`explanationAudio`) — Understand the Algorithm:** Comprehensive conceptual explanation (what it is, problem solved, why/when used, core approach, key concepts, practical applications, time/space complexity, advantages, limitations, and common mistakes).
2. **Clip B (`visualizationWalkthroughAudio`) — Visualization Walkthrough:** Step-by-step narration following the exact visualizer execution sequence and written step explanations from initialization through completion.

**Total primary library:** `41 × 2 = 82` compressed MP3 clips.

## 2. Architecture & Files

- `lib/voice/voice-types.ts` — Shared TypeScript types (`NarrationClipId = "explanation" | "walkthrough"`, `NarrationClip`, `AlgorithmNarrationScript`, `TtsProviderAdapter`, `VoiceProviderKind`, `VoiceSpeed`, `VoiceStepEvent`).
- `lib/voice/audio-manifest.json` — Deterministic manifest mapping `algorithmId` to `{ explanationAudio, visualizationWalkthroughAudio }` (`/audio/mithi/<algorithmId>/explanation.mp3` and `walkthrough.mp3`).
- `lib/voice/audio-manifest.ts` — Lookup helpers (`getMithiClipUrl()`, `getMithiAudioUrl()`, `hasMithiAudioForAlgorithm()`, `getAudioManifest()`).
- `lib/voice/mithi-audio-provider.ts` — `MithiAudioProvider` (`TtsProviderAdapter` with `kind: "mithi"`), playing pre-generated MP3 clips via `HTMLAudioElement` with `playbackRate`, `pause()`, `resume()`, `cancel()`, and fallback hooks on missing/errored assets. Zero Python inference runs in the browser, Next.js server, or Vercel.
- `lib/voice/neural-provider.ts` & `app/api/voice/tts/route.ts` — Optional server-proxied Neural TTS fallback with origin checks, sliding-window rate limiting, and timeouts.
- `lib/voice/voice-engine.ts` — Provider orchestrator (`VoiceEngine`) routing `(algorithmId, clipId)` to `MithiAudioProvider` first, cancelling prior audio before starting new playback, and falling back to `NeuralTtsProvider` or `BrowserSpeechProvider` if an asset is missing or fails.
- `lib/voice/narration-content.ts` & `lib/voice/scripts/*.ts` — Route/slug registry and two-clip English-only scripts for all 41 routes.
- `components/voice/voice-provider.tsx` & `components/voice/voice-player.tsx` — Global `VoiceProvider` and bottom-left `Voice Mentor` player with two primary buttons (**Understand Algorithm** and **Visualization Walkthrough**), quick **Walkthrough** shortcut on the collapsed pill, Play/Pause/Resume/Stop/Replay, Speed (`0.75x`–`1.5x`), Mute, and route-change cancellation.

## 3. Offline Batch Generation & Compression Workflow

Generation scripts live in `scripts/voice/` and run offline using the WSL Mithi v2 Flash Python 3.12 environment (`/home/prabhakar/mithi-test/.venv`) and model (`C:\Users\prabh\mithi-test\mithi-v2-flash`):

1. **Export two-clip narration catalog:**
   ```bash
   node scripts/voice/export_narration_catalog.mjs
   ```
   Normalizes technical notation and exports all 82 clips to `scripts/voice/narration-catalog.json`, preserving paragraph transitions (`\n\n`).

2. **Generate 24 kHz mono WAVs and compress to MP3:**
   ```bash
   wsl -e /home/prabhakar/mithi-test/.venv/bin/python /mnt/c/Users/prabh/dsa-visualizer/scripts/voice/generate_mithi_audio.py --catalog /mnt/c/Users/prabh/dsa-visualizer/scripts/voice/narration-catalog.json --public-dir /mnt/c/Users/prabh/dsa-visualizer/public --manifest /mnt/c/Users/prabh/dsa-visualizer/lib/voice/audio-manifest.json --device cpu --threads 8
   ```
   - Synthesizes each sentence at 24 kHz mono, inserts natural punctuation pauses (`220ms`–`320ms`) and paragraph transition pauses (`420ms`), writes staging WAVs to `/tmp/mithi-wav-staging`, and encodes MP3 (`MPEG_LAYER_III`) directly to `public/audio/mithi/<algorithmId>/{explanation,walkthrough}.mp3`.
   - Production ships only the compressed `.mp3` files under `public/audio/mithi/` for fast static CDN delivery on Vercel and universal browser support.

## 4. Playback Lifecycle & Fallback

- Switching between **Understand Algorithm** and **Visualization Walkthrough**, changing routes, turning **Voice OFF**, or clicking **Stop** immediately cancels active playback via `activeRunId` and `paused` guards.
- When an audio asset is missing or fails to load, `MithiAudioProvider` triggers `VoiceEngine.speakFallback()` to use `NeuralTtsProvider` (if configured) or `BrowserSpeechProvider`.
