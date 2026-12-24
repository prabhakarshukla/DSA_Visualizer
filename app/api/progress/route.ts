import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isValidAlgorithmSlug } from "@/lib/progress/algorithms";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { authenticated: false, records: [], error: "Supabase Auth is not configured." },
      { status: 200 }
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { authenticated: false, records: [], error: null },
        { status: 200 }
      );
    }

    const { data, error } = await supabase
      .from("user_algorithm_progress")
      .select("algorithm_slug, is_completed, completed_at, updated_at")
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        {
          authenticated: true,
          records: [],
          error: error.message || "Failed to load progress records.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { authenticated: true, records: data ?? [], error: null },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        authenticated: false,
        records: [],
        error: "Unable to load progress records.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const algorithmSlug =
    typeof (body as { algorithmSlug?: unknown })?.algorithmSlug === "string"
      ? (body as { algorithmSlug: string }).algorithmSlug.trim()
      : "";
  const isCompleted = (body as { isCompleted?: unknown })?.isCompleted;

  if (!algorithmSlug || !isValidAlgorithmSlug(algorithmSlug)) {
    return NextResponse.json(
      { error: "Unknown or invalid algorithm slug." },
      { status: 400 }
    );
  }

  if (typeof isCompleted !== "boolean") {
    return NextResponse.json(
      { error: "isCompleted must be a boolean." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required to save progress." },
        { status: 401 }
      );
    }

    const completedAt = isCompleted ? new Date().toISOString() : null;

    const { data, error } = await supabase
      .from("user_algorithm_progress")
      .upsert(
        {
          user_id: user.id,
          algorithm_slug: algorithmSlug,
          is_completed: isCompleted,
          completed_at: completedAt,
        },
        { onConflict: "user_id,algorithm_slug" }
      )
      .select("algorithm_slug, is_completed, completed_at, updated_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save progress." },
        { status: 500 }
      );
    }

    return NextResponse.json({ record: data }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error while saving progress." },
      { status: 500 }
    );
  }
}
