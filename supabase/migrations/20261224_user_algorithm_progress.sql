
CREATE TABLE IF NOT EXISTS public.user_algorithm_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  algorithm_slug TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT user_algorithm_progress_user_slug_unique UNIQUE (user_id, algorithm_slug),
  CONSTRAINT user_algorithm_progress_completion_timestamp_check CHECK (
    (is_completed = true AND completed_at IS NOT NULL)
    OR
    (is_completed = false AND completed_at IS NULL)
  )
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_algorithm_progress_completion_timestamp_check'
      AND conrelid = 'public.user_algorithm_progress'::regclass
  ) THEN
    ALTER TABLE public.user_algorithm_progress
      ADD CONSTRAINT user_algorithm_progress_completion_timestamp_check
      CHECK (
        (is_completed = true AND completed_at IS NOT NULL)
        OR
        (is_completed = false AND completed_at IS NULL)
      );
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_user_algorithm_progress_user_id
  ON public.user_algorithm_progress (user_id);

CREATE INDEX IF NOT EXISTS idx_user_algorithm_progress_user_completed
  ON public.user_algorithm_progress (user_id, is_completed, completed_at DESC);

CREATE OR REPLACE FUNCTION public.set_user_algorithm_progress_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_algorithm_progress_updated_at
  ON public.user_algorithm_progress;

CREATE TRIGGER trg_user_algorithm_progress_updated_at
  BEFORE UPDATE ON public.user_algorithm_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.set_user_algorithm_progress_updated_at();

ALTER TABLE public.user_algorithm_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own progress"
  ON public.user_algorithm_progress;
CREATE POLICY "Users can view their own progress"
  ON public.user_algorithm_progress
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own progress"
  ON public.user_algorithm_progress;
CREATE POLICY "Users can insert their own progress"
  ON public.user_algorithm_progress
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own progress"
  ON public.user_algorithm_progress;
CREATE POLICY "Users can update their own progress"
  ON public.user_algorithm_progress
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own progress"
  ON public.user_algorithm_progress;
CREATE POLICY "Users can delete their own progress"
  ON public.user_algorithm_progress
  FOR DELETE
  USING (auth.uid() = user_id);
