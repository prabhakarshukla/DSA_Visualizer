import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ProgressRecord } from "./types";

export interface ServerProgressResult {
  authenticated: boolean;
  records: ProgressRecord[];
  error: string | null;
}

export async function getUserProgressRecords(): Promise<ServerProgressResult> {
  if (!isSupabaseConfigured()) {
    return { authenticated: false, records: [], error: null };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { authenticated: false, records: [], error: null };
    }

    const { data, error } = await supabase
      .from("user_algorithm_progress")
      .select("algorithm_slug, is_completed, completed_at, updated_at")
      .eq("user_id", user.id);

    if (error) {
      return {
        authenticated: true,
        records: [],
        error: error.message || "Failed to load progress records.",
      };
    }

    return {
      authenticated: true,
      records: (data ?? []) as ProgressRecord[],
      error: null,
    };
  } catch {
    return {
      authenticated: false,
      records: [],
      error: "Unable to connect to progress service.",
    };
  }
}
