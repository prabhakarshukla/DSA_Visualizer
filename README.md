# DSA Visualizer

An interactive, beginner-first **Data Structures and Algorithms Visualizer** built with Next.js 16, TypeScript, Tailwind CSS v4, Framer Motion, and Supabase. Designed to help students learn algorithms visually through step-by-step execution, synchronized pseudocode, beginner guides, and personal progress tracking.

## Main Features

- **41 Interactive Algorithm & Data Structure Visualizers** across **12 categories**.
- **Full Playback Controls:** Start, Pause, Resume, Reset, Step Forward, Step Backward, and adjustable animation speed.
- **Synchronized Pseudocode & Step Explanations:** Complete pseudocode remains visible with active execution-line highlighting alongside beginner-friendly explanations of what is happening, why, and what changed.
- **Beginner's Guide & Knowledge Checks:** Collapsible intuition, real-world analogies, prerequisites, worked dry runs, complexity notes, edge cases, and interactive self-check questions.
- **Custom & Random Inputs:** Interactive array/graph/board builders, presets, and validation on visualizer pages.
- **Authentication & Personal DSA Progress Tracker:** Optional Supabase SSR email/password and GitHub OAuth sign-in, protected `/my-progress` dashboard, category-wise completion stats, and floating progress widget across all 41 algorithm routes.
- **Responsive Design:** Tested across desktop (`1920×1080`, `1440×900`), tablet (`768×1024`), and mobile (`390×844`, `360×800`) viewports.

## Supported Categories (12 Categories, 41 Algorithms)

1. **Arrays** — Array operations (`/arrays`)
2. **Linked List** — Singly, Doubly, Circular, Doubly Circular
3. **Stack** — Stack operations (`/stack`)
4. **Queue** — Linear Queue, Circular Queue, Deque, Priority Queue
5. **Trees** — Binary Search Tree (`/trees/binary`)
6. **Graph Algorithms** — BFS/DFS Traversal, Topological Sort, Cycle Detection, Prim's MST, Kruskal's MST, Dijkstra, Bellman-Ford, Biconnected Components, Floyd-Warshall
7. **Searching Algorithms** — Linear Search, Binary Search
8. **Sorting Algorithms** — Bubble, Selection, Insertion, Merge, Quick, Bucket, Heap Sort, Maximum Subarray (Divide & Conquer)
9. **Greedy Algorithms** — Fractional Knapsack, Job Scheduling, Huffman Coding
10. **Dynamic Programming** — 0/1 Knapsack
11. **Backtracking** — N-Queens, Knight's Tour, Traveling Salesperson (TSP), 15-Puzzle (IDA*)
12. **String Matching** — Brute Force, Boyer-Moore, Knuth–Morris–Pratt (KMP)

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, `proxy.ts`)
- **Language:** TypeScript 5, React 19
- **Styling & Animation:** Tailwind CSS v4, Framer Motion, Lucide React
- **Backend & Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL with RLS)

## Prerequisites

- **Node.js** 20+ and **npm** (or **pnpm**)
- A **Supabase** project *(optional — required only for user authentication and persistent `/my-progress` tracking; all 41 visualizers work without signing in)*

## Installation & Local Development

1. **Clone the repository and install dependencies:**

   ```bash
   git clone https://github.com/prabhakarshukla/DSA_Visualizer.git
   cd DSA_Visualizer
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` and fill in your Supabase project values:

   ```bash
   cp .env.example .env.local
   ```

   Required variables in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL (`https://<project-ref>.supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase publishable key (`sb_publishable_...`) or legacy anon key
   - `NEXT_PUBLIC_SITE_URL` — Canonical URL (e.g. `http://localhost:3000` locally)

   > Never commit `.env.local` or expose a `SUPABASE_SERVICE_ROLE_KEY` in client code.

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Supabase Setup (Optional Auth & Progress Tracker)

1. **Apply the SQL migration:**
   Run the migration in `supabase/migrations/20261224_user_algorithm_progress.sql` via the Supabase SQL Editor (or `supabase db push`). This creates the `public.user_algorithm_progress` table with `(user_id, algorithm_slug)` uniqueness, completion timestamp consistency checks, `updated_at` trigger, and Row Level Security (`auth.uid() = user_id`).

2. **Configure Auth Redirect URLs & GitHub OAuth (optional):**
   In **Supabase Dashboard → Authentication → URL Configuration**, add your callback URL to **Redirect URLs**:
   - Local: `http://localhost:3000/auth/callback`
   - Production: `https://<your-domain>/auth/callback`

   To enable **Continue with GitHub**, enable the GitHub provider in **Supabase Dashboard → Authentication → Providers** and configure your GitHub OAuth App Client ID/Secret with the Supabase callback URL.

## Production Build & Quality Checks

```bash
npx tsc --noEmit   # TypeScript type check
npm run lint       # ESLint check
npm run build      # Production build (62 static/dynamic routes)
npm run start      # Start production server
```

## Project Structure

```text
app/                    # Next.js App Router pages (landing, /algorithms, /my-progress, auth, 41 visualizers)
components/             # Shared UI, navbar, graph-engine, array-visualizer, learning, and progress widgets
lib/                    # Algorithm registry (lib/data.ts), learning modules, Supabase/auth/progress helpers
supabase/migrations/    # PostgreSQL schema and RLS migration for user_algorithm_progress
docs/                   # Development plans, changelog, architecture notes, and algorithm docs
proxy.ts                # Next.js 16 session refresh and /my-progress route protection
```

## Documentation

- [User Progress Tracker Architecture](docs/development/user-progress-tracker.md)
- [Phase 8 Beginner-First Architecture](docs/development/phase-8-beginner-first-architecture.md)
- [Development Changelog](docs/development/changelog.md)

## Known Limitations

- **Supabase optionality:** Without valid Supabase environment variables, visualizers still run normally, while login/signup and persistent progress saving are disabled.
- **15-Puzzle custom board input:** The 15-Puzzle visualizer supports preset and random solvable boards; custom arbitrary board editing is not exposed in the UI.
- **Viewport resize on `/about`:** Dynamically resizing the browser window from tablet to mobile while scrolled mid-page may require scrolling or reloading to re-trigger scroll-reveal animations.
