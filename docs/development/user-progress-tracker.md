# User-wise DSA Progress Tracker

## Overview

Phase 4 Milestone 2 adds persistent, user-scoped progress tracking across all registered algorithms in `lib/data.ts` (`ALGORITHMS`). Users can mark or unmark any algorithm as completed from its visualizer page, filter algorithms by completion status on `/algorithms`, and inspect overall and category-wise progress on `/my-progress`.

---

## 1. Database Schema & SQL Migration

Migration file: [`supabase/migrations/20261224_user_algorithm_progress.sql`](../../supabase/migrations/20261224_user_algorithm_progress.sql)

### Table: `public.user_algorithm_progress`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Row identifier |
| `user_id` | `UUID` | `NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE` | Authenticated Supabase user ID |
| `algorithm_slug` | `TEXT` | `NOT NULL` | Matches `id` in `lib/data.ts` (`ALGORITHMS`) |
| `is_completed` | `BOOLEAN` | `NOT NULL DEFAULT false` | Completion state |
| `completed_at` | `TIMESTAMPTZ` | Nullable | Timestamp when marked complete; `NULL` when unmarked |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | Row creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | Auto-updated via trigger on `UPDATE` |

- **Unique Constraint:** `CONSTRAINT user_algorithm_progress_user_slug_unique UNIQUE (user_id, algorithm_slug)`
- **Indexes:**
  - `idx_user_algorithm_progress_user_id` on `(user_id)`
  - `idx_user_algorithm_progress_user_completed` on `(user_id, is_completed, completed_at DESC)`

---

## 2. Row Level Security (RLS) Policies

RLS is enabled on `public.user_algorithm_progress`:

- **SELECT:** `auth.uid() = user_id`
- **INSERT:** `auth.uid() = user_id`
- **UPDATE:** `USING (auth.uid() = user_id)` and `WITH CHECK (auth.uid() = user_id)`
- **DELETE:** `auth.uid() = user_id`

Server routes (`app/api/progress/route.ts`) and server helpers (`lib/progress/server.ts`) derive `user.id` exclusively from `supabase.auth.getUser()` and never accept client-supplied `user_id` values.

---

## 3. State Management & Data Flow

1. **Server Rendering (`/my-progress`):**
   - `app/my-progress/page.tsx` verifies the user via `supabase.auth.getUser()`, loads rows via `getUserProgressRecords()` (`lib/progress/server.ts`), and computes stats via `buildProgressSummary()` (`lib/progress/calculations.ts`).
2. **Client Sync (`ProgressProvider` + `AlgorithmCompletionBar`):**
   - `components/progress/progress-provider.tsx` is mounted in `app/layout.tsx`, fetches `GET /api/progress`, and re-fetches on `supabase.auth.onAuthStateChange`.
   - `components/progress/algorithm-completion-bar.tsx` matches `usePathname()` against `REGISTERED_ALGORITHMS` (`lib/progress/algorithms.ts`). On any registered algorithm route, it displays completion status and a toggle button (or a sign-in link for unauthenticated visitors).
   - `POST /api/progress` validates `algorithmSlug` against `isValidAlgorithmSlug()`, verifies `supabase.auth.getUser()`, and executes an idempotent `upsert` on `(user_id, algorithm_slug)`.
   - `app/algorithms/page.tsx` and `components/visualizer-card.tsx` consume `useProgress()` to display completed badges and `All` / `Completed` / `Incomplete` filtering.

---

## 4. Progress Calculation Logic

Implemented as pure functions in `lib/progress/calculations.ts`:

- **`calculateOverallProgress(completed, total)`:** Computes `Math.round((clampedCompleted / total) * 100)`, returning `0%` safely when `total <= 0`.
- **`calculateCategoryProgress(algorithms, completedSlugs)`:** Groups algorithms by category using `groupAlgorithmsByCategory()` from `lib/data.ts` and computes `completed`, `total`, and `percentage` per category.
- **`buildProgressSummary(records, algorithms)`:** Filters records to valid registered slugs with `is_completed === true`, deduplicates by `algorithm_slug`, computes overall and category progress, sorts `recentlyCompleted` descending by `completed_at` / `updated_at`, and lists `incompleteAlgorithms` in registry order.

---

## 5. Extending Tracking for New Algorithms

No progress-specific configuration or per-page boilerplate is required. When adding a new visualizer:

1. Add the algorithm entry to `ALGORITHMS` in `lib/data.ts` with a unique `id`, matching `href`, `category`, and `status: "Ready"`.
2. `REGISTERED_ALGORITHMS`, `isValidAlgorithmSlug()`, `getAlgorithmByPathname()`, dashboard totals, category breakdowns, and the floating `AlgorithmCompletionBar` automatically pick up the new algorithm.

---

## 6. Local Supabase Setup & Migration Instructions

1. Ensure `.env.local` contains valid `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` values.
2. Apply `supabase/migrations/20261224_user_algorithm_progress.sql` via:
   - **Supabase CLI:** `supabase db push` (or `supabase migration up` for local Supabase), **or**
   - **Supabase Dashboard:** Paste the SQL from `supabase/migrations/20261224_user_algorithm_progress.sql` into **SQL Editor** and run it.
3. Verify RLS is active on `public.user_algorithm_progress` under **Database → Tables**.
