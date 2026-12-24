"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ProgressRecord } from "@/lib/progress/types";

interface ProgressContextValue {
  authenticated: boolean;
  loading: boolean;
  error: string | null;
  recordsBySlug: Record<string, ProgressRecord>;
  pendingSlugs: Set<string>;
  isCompleted: (slug: string) => boolean;
  toggleProgress: (slug: string, nextCompleted?: boolean) => Promise<boolean>;
  refresh: () => Promise<void>;
  clearError: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recordsBySlug, setRecordsBySlug] = useState<
    Record<string, ProgressRecord>
  >({});
  const [pendingSlugs, setPendingSlugs] = useState<Set<string>>(new Set());
  const inFlightRef = useRef<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/progress", {
        method: "GET",
        cache: "no-store",
      });
      const payload = (await response.json()) as {
        authenticated?: boolean;
        records?: ProgressRecord[];
        error?: string | null;
      };

      if (!response.ok) {
        setError(payload.error || "Failed to load progress.");
        return;
      }

      setAuthenticated(Boolean(payload.authenticated));
      const nextMap: Record<string, ProgressRecord> = {};
      for (const record of payload.records ?? []) {
        nextMap[record.algorithm_slug] = record;
      }
      setRecordsBySlug(nextMap);
      setError(payload.error ?? null);
    } catch {
      setError("Unable to load progress right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const response = await fetch("/api/progress", {
          method: "GET",
          cache: "no-store",
        });
        const payload = (await response.json()) as {
          authenticated?: boolean;
          records?: ProgressRecord[];
          error?: string | null;
        };

        if (!active) return;

        if (!response.ok) {
          setError(payload.error || "Failed to load progress.");
          return;
        }

        setAuthenticated(Boolean(payload.authenticated));
        const nextMap: Record<string, ProgressRecord> = {};
        for (const record of payload.records ?? []) {
          nextMap[record.algorithm_slug] = record;
        }
        setRecordsBySlug(nextMap);
        setError(payload.error ?? null);
      } catch {
        if (!active) return;
        setError("Unable to load progress right now.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadInitial();

    if (!isSupabaseConfigured()) {
      return () => {
        active = false;
      };
    }

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refresh();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [refresh, pathname]);

  const isCompleted = useCallback(
    (slug: string) => Boolean(recordsBySlug[slug]?.is_completed),
    [recordsBySlug]
  );

  const toggleProgress = useCallback(
    async (slug: string, nextCompleted?: boolean): Promise<boolean> => {
      if (inFlightRef.current.has(slug)) {
        return false;
      }

      const targetCompleted =
        typeof nextCompleted === "boolean"
          ? nextCompleted
          : !Boolean(recordsBySlug[slug]?.is_completed);

      inFlightRef.current.add(slug);
      setPendingSlugs(new Set(inFlightRef.current));
      setError(null);

      try {
        const response = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            algorithmSlug: slug,
            isCompleted: targetCompleted,
          }),
        });

        const payload = (await response.json()) as {
          record?: ProgressRecord;
          error?: string;
        };

        if (!response.ok || !payload.record) {
          setError(payload.error || "Failed to save progress.");
          return false;
        }

        setRecordsBySlug((prev) => ({
          ...prev,
          [slug]: payload.record!,
        }));
        return true;
      } catch {
        setError("Network error while saving progress.");
        return false;
      } finally {
        inFlightRef.current.delete(slug);
        setPendingSlugs(new Set(inFlightRef.current));
      }
    },
    [recordsBySlug]
  );

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      authenticated,
      loading,
      error,
      recordsBySlug,
      pendingSlugs,
      isCompleted,
      toggleProgress,
      refresh,
      clearError,
    }),
    [
      authenticated,
      loading,
      error,
      recordsBySlug,
      pendingSlugs,
      isCompleted,
      toggleProgress,
      refresh,
      clearError,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within a ProgressProvider");
  }
  return ctx;
}
