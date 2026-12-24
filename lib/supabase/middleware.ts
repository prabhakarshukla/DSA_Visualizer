import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig, isSupabaseConfigured } from "./config";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

const PROTECTED_PATHS = ["/my-progress"];
const AUTH_PATHS = ["/login", "/signup"];

export function hasSupabaseAuthCookie(
  cookies: ReadonlyArray<{ name: string; value?: string }>
): boolean {
  return cookies.some(
    (cookie) =>
      cookie.name.startsWith("sb-") &&
      cookie.name.includes("-auth-token") &&
      Boolean(cookie.value)
  );
}

export function shouldMarkSessionExpired(
  cookies: ReadonlyArray<{ name: string; value?: string }>,
  error: { name?: string } | null
): boolean {
  if (!error) return false;
  return hasSupabaseAuthCookie(cookies);
}

function matchesPath(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isSupabaseConfigured()) {
    if (matchesPath(pathname, PROTECTED_PATHS)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "";
      loginUrl.searchParams.set("error", "auth_not_configured");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseConfig();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // Always validate the session with Supabase Auth via getUser(), never getSession().
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  const isAuthenticated = Boolean(user) && !error;

  if (!isAuthenticated && matchesPath(pathname, PROTECTED_PATHS)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    const safeTarget = getSafeRedirectPath(`${pathname}${search}`, "/my-progress");
    loginUrl.searchParams.set("redirectTo", safeTarget);
    if (shouldMarkSessionExpired(request.cookies.getAll(), error)) {
      loginUrl.searchParams.set("error", "session_expired");
    }
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthenticated && matchesPath(pathname, AUTH_PATHS)) {
    const progressUrl = request.nextUrl.clone();
    progressUrl.pathname = "/my-progress";
    progressUrl.search = "";
    return NextResponse.redirect(progressUrl);
  }

  return supabaseResponse;
}
