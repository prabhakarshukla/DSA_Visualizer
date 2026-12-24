"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

export interface AuthActionState {
  error: string | null;
  success: string | null;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getRequestOrigin(): Promise<string> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin) {
    try {
      const parsed = new URL(origin);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // Fall through to host header
    }
  }

  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (host) {
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      success: null,
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const redirectTo = getSafeRedirectPath(
    String(formData.get("redirectTo") ?? ""),
    "/my-progress"
  );

  if (!EMAIL_REGEX.test(email)) {
    return { error: "Please enter a valid email address.", success: null };
  }

  if (!password) {
    return { error: "Please enter your password.", success: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      error: error.message || "Invalid email or password.",
      success: null,
    };
  }

  revalidatePath("/", "layout");
  redirect(redirectTo);
}

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      success: null,
    };
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!EMAIL_REGEX.test(email)) {
    return { error: "Please enter a valid email address.", success: null };
  }

  if (password.length < 8) {
    return {
      error: "Password must be at least 8 characters long.",
      success: null,
    };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match.", success: null };
  }

  const origin = await getRequestOrigin();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/my-progress`,
      data: fullName ? { full_name: fullName } : undefined,
    },
  });

  if (error) {
    return {
      error: error.message || "Unable to create account. Please try again.",
      success: null,
    };
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/my-progress");
  }

  return {
    error: null,
    success:
      "Account created! Check your email inbox for a confirmation link to finish signing in.",
  };
}

export async function signInWithGitHubAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "GitHub OAuth is unavailable because Supabase Auth is not configured.",
      success: null,
    };
  }

  const redirectTo = getSafeRedirectPath(
    String(formData.get("redirectTo") ?? ""),
    "/my-progress"
  );
  const origin = await getRequestOrigin();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
    },
  });

  if (error || !data.url) {
    return {
      error:
        error?.message ||
        "Unable to start GitHub sign-in. Ensure the GitHub provider is enabled in Supabase.",
      success: null,
    };
  }

  redirect(data.url);
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}
