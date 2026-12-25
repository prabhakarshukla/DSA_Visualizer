# DSA Visualizer

An interactive, beginner-first **Data Structures & Algorithms Visualizer** built with Next.js 16, TypeScript, Tailwind CSS v4, Framer Motion, and Supabase. All **41 visualizers** run without signing in; optional Supabase authentication unlocks personal progress tracking.

---

## Features

- **41 Visualizers across 12 Categories** — Arrays, Linked Lists, Stack, Queue, Trees, Graphs, Searching, Sorting, Greedy, Dynamic Programming, Backtracking, and String Matching.
- **Step-by-Step Playback** — Start, Pause, Resume, Reset, Step Forward/Backward, and speed control.
- **Synchronized Learning** — Full-list pseudocode with active-line highlighting, beginner-friendly step explanations, and collapsible `Beginner's Guide` panels with knowledge checks.
- **Custom & Random Inputs** — Interactive array, graph, and board builders with input validation.
- **Optional Auth & Progress Tracker** — Supabase SSR email/password + GitHub OAuth, protected `/my-progress` dashboard, category-wise completion stats, and a floating progress widget.

---

## Architecture

```text
Browser / Client (React 19 + Framer Motion)
  ├── Visualizer Pages (app/<category>/<algo>/page.tsx)
  │     ├── Playback Engine      ──► Step snapshots, speed/pause/cancel refs
  │     ├── Shared Renderers     ──► graph-engine/, array-visualizer/, item-bar-canvas.tsx
  │     └── Learning UI          ──► StepExplanationCard + BeginnerGuidePanel (lib/learning/)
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
Supabase (Auth + PostgreSQL)
  └── public.user_algorithm_progress
        ├── Unique (user_id, algorithm_slug)
        ├── Timestamp check constraint (is_completed <-> completed_at)
        └── Row Level Security (auth.uid() = user_id)
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, `proxy.ts`) |
| Language | TypeScript 5, React 19 |
| Styling & Motion | Tailwind CSS v4, Framer Motion, Lucide React |
| Auth & Database | Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL + RLS) |

---

## Quick Start

```bash
git clone https://github.com/prabhakarshukla/DSA_Visualizer.git
cd DSA_Visualizer
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables (`.env.local`)

Supabase is **optional** — all 41 visualizers work without it. Authentication and persistent progress saving require:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Supabase Setup (Optional)

1. **Database Migration:** Run `supabase/migrations/20261224_user_algorithm_progress.sql` in your Supabase SQL Editor.
2. **Redirect URLs:** In **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` (and your production `/auth/callback`).
3. **GitHub OAuth (Optional):** Enable the GitHub provider in **Authentication → Providers** with your GitHub OAuth App credentials.

---

## Algorithms & Data Structures (41 Routes)

| Category | Routes |
| --- | --- |
| **Arrays** | `/arrays` |
| **Linked List** | `/linked-list/singly`, `/linked-list/doubly`, `/linked-list/circular`, `/linked-list/doubly-circular` |
| **Stack** | `/stack` |
| **Queue** | `/queue/linear`, `/queue/circular`, `/queue/deque`, `/queue/priority` |
| **Trees** | `/trees/binary` |
| **Graph Algorithms** | `/graphs/traversal`, `/graphs/topological-sort`, `/graphs/cycle-detection`, `/graphs/prims`, `/graphs/kruskal`, `/graphs/dijkstra`, `/graphs/bellman-ford`, `/graphs/biconnected-components`, `/graphs/floyd-warshall` |
| **Searching** | `/searching-sorting/linear-search`, `/searching-sorting/binary-search` |
| **Sorting** | `/sorting/bubble-sort`, `/sorting/selection-sort`, `/sorting/insertion-sort`, `/sorting/merge-sort`, `/sorting/quick-sort`, `/sorting/bucket-sort`, `/sorting/max-subarray`, `/sorting/heap-sort` |
| **Greedy** | `/greedy/fractional-knapsack`, `/greedy/job-scheduling`, `/greedy/huffman-coding` |
| **Dynamic Programming** | `/dynamic-programming/knapsack` |
| **Backtracking** | `/backtracking/n-queens`, `/backtracking/knights-tour`, `/backtracking/tsp`, `/backtracking/15-puzzle` |
| **String Matching** | `/strings/brute-force`, `/strings/boyer-moore`, `/strings/kmp` |

---

## Scripts

```bash
npm run dev        # Start local development server
npm run build      # Build production bundle
npm run start      # Start production server
npm run lint       # Run ESLint
npx tsc --noEmit   # Run TypeScript type check
```

---

## Project Structure

```text
app/            Next.js App Router pages (landing, /algorithms, /my-progress, auth, 41 visualizers)
components/     Shared UI (navbar, graph-engine, array-visualizer, learning, progress widgets)
lib/            Algorithm registry (lib/data.ts), learning content, Supabase/auth/progress helpers
supabase/       PostgreSQL schema & RLS migrations
docs/           Algorithm writeups, architecture notes, and changelog
proxy.ts        Next.js 16 session refresh and /my-progress route protection
```

---

## Documentation

- [User Progress Tracker Architecture](docs/development/user-progress-tracker.md)
- [Phase 8 Beginner-First Architecture](docs/development/phase-8-beginner-first-architecture.md)
- [Development Changelog](docs/development/changelog.md)
- [Per-Algorithm Notes](docs/algorithms/)

---

## License

MIT — see [LICENSE](LICENSE).
