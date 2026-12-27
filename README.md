<p align="center">
  <img src="public/logo.png" alt="DSA Visualizer Logo" width="112" />
</p>

# DSA Visualizer

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-4B5320?style=flat-square&logo=vercel)](https://dsa-visualizer-three-mauve.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

An interactive, beginner-first **Data Structures & Algorithms Visualizer** built with **Next.js 16**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and **Supabase**, featuring **41 interactive visualizers across 12 categories** and an **82-clip Mithi v2 Flash (Anirban) Voice Mentor**.

All 41 visualizers and Voice Mentor audio explanations run immediately without signing in. Optional Supabase authentication unlocks personal progress tracking across sessions.

---

## Live Demo

- **Production App:** [https://dsa-visualizer-three-mauve.vercel.app](https://dsa-visualizer-three-mauve.vercel.app)
- **Repository:** [https://github.com/prabhakarshukla/DSA_Visualizer](https://github.com/prabhakarshukla/DSA_Visualizer)

---

## Screenshots

> _Add verified screenshots of the live UI here when ready (e.g., landing page, Dijkstra graph canvas with Voice Mentor active-line highlighter, and N-Queens chessboard)._
>
> - `[Screenshot Placeholder — Homepage & Category Explorer]`
> - `[Screenshot Placeholder — Algorithm Visualizer & Moving Voice Script Highlighter]`
> - `[Screenshot Placeholder — Mobile Responsive View (390×844)]`

---

## Key Features

- **41 Visualizers across 12 Categories** — Arrays, Linked Lists, Stack, Queue, Trees, Graph Algorithms, Searching, Sorting, Greedy, Dynamic Programming, Backtracking, and String Matching.
- **Step-by-Step Playback Controls** — Start, Pause, Resume, Reset, Step Forward/Backward, and adjustable playback speed.
- **Synchronized Learning Panels** — Complete pseudocode with execution-linked active-line highlighting, dynamic `Step Explanation` cards, and collapsible `Beginner's Guide` panels with dry runs and knowledge checks.
- **Two-Clip Voice Mentor (Mithi Anirban)** — Pre-generated Indian English male tutor audio (`82` MP3 clips = `41 × 2`) with a scrollable, auto-highlighting script reader, Play/Pause/Resume/Stop/Replay, speed control (`0.75x`–`1.5x`), and mute.
- **Interactive Custom & Random Inputs** — Build custom graphs, arrays, trees, and puzzle boards with input validation.
- **Optional Auth & Progress Tracker** — Supabase SSR email/password and GitHub OAuth (`/login`, `/signup`), protected `/my-progress` dashboard, category-wise completion stats, and a floating progress widget.

---

## Two-Clip Voice Mentor Architecture

Every one of the **41 registered algorithms** includes **two dedicated audio clips** stored as 24 kHz mono MP3 assets (`42.08 MB` total across `82` files) generated offline with **Mithi v2 Flash** (`anirban`, `en`):

1. **Clip A — Understand Algorithm (`explanation.mp3`):** Complete conceptual overview covering what the algorithm is, the problem it solves, real-world analogy, core approach, key concepts, practical applications, time/space complexity, advantages, limitations, and common mistakes.
2. **Clip B — Visualization Walkthrough (`walkthrough.mp3`):** Step-by-step narration aligned with the visualizer's exact execution sequence, comparisons, state updates, and final result.

### Runtime & Offline Pipeline

- **Deterministic Manifest (`lib/voice/audio-manifest.json`):** Maps each `algorithmId` to `{ explanationAudio, visualizationWalkthroughAudio }` under `public/audio/mithi/<algorithmId>/`.
- **Moving Script Highlighter (`components/voice/voice-player.tsx`):** Splits each clip into sentence-level lines (`splitScriptIntoLines()`), tracks real-time audio progress (`currentTime / duration`), highlights the active line, and auto-scrolls smoothly through the full script.
- **Fallback Chain (`lib/voice/voice-engine.ts`):** Routes `(algorithmId, clipId)` to `MithiAudioProvider` (`HTMLAudioElement`) first, falling back cleanly to optional server-proxied Neural TTS (`/api/voice/tts`) or `BrowserSpeechProvider` (`window.speechSynthesis`) if an asset is missing or fails to load.
- **Zero Runtime Python:** All Mithi v2 Flash inference runs offline via `scripts/voice/`; neither the browser nor Next.js/Vercel executes Python at runtime.

---

## System Architecture

```text
Browser / Client (React 19 + Framer Motion)
  ├── Visualizer Pages (app/<category>/<algo>/page.tsx)
  │     ├── Playback Engine      ──► Step snapshots, speed/pause/cancel refs
  │     ├── Shared Renderers     ──► graph-engine/, array-visualizer/, item-bar-canvas.tsx
  │     └── Learning UI          ──► StepExplanationCard + BeginnerGuidePanel (lib/learning/)
  │
  ├── Voice Mentor (VoiceProvider + VoicePlayer + MithiAudioProvider)
  │     ├── Static MP3 Clips     ──► /audio/mithi/<algorithmId>/{explanation,walkthrough}.mp3
  │     ├── Manifest & Scripts   ──► lib/voice/audio-manifest.json + lib/voice/scripts/
  │     └── Optional Fallback    ──► POST /api/voice/tts (rate-limited, same-origin)
  │
  └── Progress Widget (ProgressProvider + AlgorithmCompletionBar)
        └── GET / POST /api/progress
              │
              ▼
Next.js 16 Server & Proxy (proxy.ts -> lib/supabase/middleware.ts)
  ├── Session Refresh & Route Guard (/my-progress -> /login)
  ├── Server Auth Actions & OAuth Callback (app/auth/actions.ts, app/auth/callback/route.ts)
  └── Supabase Client / Server SSR (lib/supabase/client.ts, server.ts)
        │
        ▼
Supabase (Optional Auth + PostgreSQL)
  └── public.user_algorithm_progress
        ├── Unique (user_id, algorithm_slug)
        ├── Timestamp check constraint (is_completed <-> completed_at)
        └── Row Level Security (auth.uid() = user_id)
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.2.6` (App Router, Turbopack, `proxy.ts`) |
| Language | TypeScript `5`, React `19` |
| Styling & Motion | Tailwind CSS `v4`, Framer Motion, Lucide React |
| Voice Audio | Mithi v2 Flash (`anirban`, offline 24 kHz mono MP3), `HTMLAudioElement`, Web Speech fallback |
| Auth & Database | Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL + RLS) |
| Hosting | Vercel (Production Git integration on `main`) |

---

## Implemented Visualizers (41 Routes across 12 Categories)

| Category | Count | Algorithms & Routes |
| --- | :---: | --- |
| **Arrays** | 1 | Arrays (`/arrays`) |
| **Linked List** | 4 | Singly (`/linked-list/singly`), Doubly (`/linked-list/doubly`), Circular (`/linked-list/circular`), Doubly Circular (`/linked-list/doubly-circular`) |
| **Stack** | 1 | Stack (`/stack`) |
| **Queue** | 4 | Linear (`/queue/linear`), Circular (`/queue/circular`), Double Ended (`/queue/deque`), Priority (`/queue/priority`) |
| **Trees** | 1 | Binary Tree (`/trees/binary`) |
| **Graph Algorithms** | 9 | Graph Traversal (`/graphs/traversal`), Topological Sorting (`/graphs/topological-sort`), Cycle Detection (`/graphs/cycle-detection`), Prim's (`/graphs/prims`), Kruskal's (`/graphs/kruskal`), Dijkstra's (`/graphs/dijkstra`), Bellman-Ford (`/graphs/bellman-ford`), Biconnected Components (`/graphs/biconnected-components`), Floyd-Warshall (`/graphs/floyd-warshall`) |
| **Searching Algorithms** | 2 | Linear Search (`/searching-sorting/linear-search`), Binary Search (`/searching-sorting/binary-search`) |
| **Sorting Algorithms** | 8 | Bubble (`/sorting/bubble-sort`), Selection (`/sorting/selection-sort`), Insertion (`/sorting/insertion-sort`), Merge (`/sorting/merge-sort`), Quick (`/sorting/quick-sort`), Bucket (`/sorting/bucket-sort`), Maximum Subarray (`/sorting/max-subarray`), Heap (`/sorting/heap-sort`) |
| **Greedy Algorithms** | 3 | Fractional Knapsack (`/greedy/fractional-knapsack`), Job Scheduling (`/greedy/job-scheduling`), Huffman Coding (`/greedy/huffman-coding`) |
| **Dynamic Programming** | 1 | 0/1 Knapsack (`/dynamic-programming/knapsack`) |
| **Backtracking** | 4 | N-Queens (`/backtracking/n-queens`), Knight's Tour (`/backtracking/knights-tour`), Traveling Salesman (`/backtracking/tsp`), 15-Puzzle (`/backtracking/15-puzzle`) |
| **String Matching** | 3 | Brute Force (`/strings/brute-force`), Boyer-Moore (`/strings/boyer-moore`), Knuth–Morris–Pratt (`/strings/kmp`) |

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (tested with Node 24)
- **pnpm** 10+ (or `npm`)
- **Optional:** A [Supabase](https://supabase.com/) project (only needed for authentication & progress persistence)
- **Optional:** Local Mithi v2 Flash Python 3.12 environment (only needed if regenerating MP3 clips offline)

### Local Setup

```bash
git clone https://github.com/prabhakarshukla/DSA_Visualizer.git
cd DSA_Visualizer
pnpm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables (`.env.local`)

All 41 visualizers and pre-generated Voice Mentor MP3 clips work with **zero** environment variables configured.

```env
# Optional: Supabase Auth & Progress Tracker
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: Server-only Neural TTS fallback (never exposed to browser)
# AZURE_SPEECH_KEY=your-azure-speech-key
# AZURE_SPEECH_REGION=centralindia
# GOOGLE_TTS_API_KEY=your-google-cloud-tts-api-key
```

### Optional Supabase Setup

1. Run [`supabase/migrations/20261224_user_algorithm_progress.sql`](supabase/migrations/20261224_user_algorithm_progress.sql) in the Supabase SQL Editor.
2. Under **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` and your production `/auth/callback` URL.
3. Optionally enable GitHub OAuth under **Authentication → Providers**.

---

## Testing & Verification Commands

```bash
npx tsc --noEmit   # TypeScript type checking (0 errors)
npm run lint       # ESLint check
npm run build      # Next.js production build (63 routes)
npm run start      # Serve production build locally
```

### Offline Audio Regeneration (Optional)

```bash
# 1. Export normalized 82-clip catalog from lib/voice/scripts/
node scripts/voice/export_narration_catalog.mjs

# 2. Generate 24 kHz mono MP3s + audio-manifest.json via Mithi v2 Flash
python scripts/voice/generate_mithi_audio.py \
  --catalog scripts/voice/narration-catalog.json \
  --public-dir public \
  --manifest lib/voice/audio-manifest.json \
  --device cpu --threads 8
```

---

## Project Structure

```text
app/            Next.js App Router pages (landing, /algorithms, /my-progress, auth, API routes, 41 visualizers)
components/     Shared UI (navbar, ds-visualizer, graph-engine, array-visualizer, learning, progress, voice)
lib/            Algorithm registry (lib/data.ts), learning guides, voice engine & manifest, Supabase/progress helpers
public/         Static assets including 82 Mithi Anirban MP3 clips (public/audio/mithi/)
scripts/        Offline Mithi voice catalog export and Python batch-generation pipeline (scripts/voice/)
supabase/       PostgreSQL schema & RLS migrations
docs/           Architecture docs, per-algorithm notes, and changelog
proxy.ts        Next.js 16 session refresh and /my-progress route protection
```

---

## Planned Features

> _The following feature is planned for a future release and is **not yet implemented**._

### Coding Practice Platform

A LeetCode/NeetCode-inspired coding practice environment integrated into each algorithm topic, allowing users to learn an algorithm through visualization first and then strengthen their understanding by implementing it themselves.

- **Structured Coding Problems:** Problem statements with examples, constraints, and difficulty levels (`Easy`, `Medium`, `Hard`).
- **In-Browser Code Editor:** Multi-language support (`C++`, `Java`, `Python`).
- **Custom Test Cases & Execution:** Run user code against sample and custom test inputs with pass/fail feedback.
- **Submission & Progress Tracking:** User-wise solved problem history integrated with the existing progress tracker.

---

## Contributing

1. Fork the repository and create a feature branch from `main`.
2. Make focused changes and keep `lib/data.ts` as the single source of truth for algorithm routes.
3. Verify your changes before opening a pull request:
   ```bash
   npx tsc --noEmit && npm run lint && npm run build
   ```
4. Open a pull request against `main` with a clear summary of your changes and verification steps.

---

## Documentation

- [Voice Explanation Architecture](docs/development/voice-explanation-architecture.md)
- [User Progress Tracker Architecture](docs/development/user-progress-tracker.md)
- [Phase 8 Beginner-First Architecture](docs/development/phase-8-beginner-first-architecture.md)
- [Development Changelog](docs/development/changelog.md)
- [Per-Algorithm Notes](docs/algorithms/)

---

## License

MIT — see [LICENSE](LICENSE).
