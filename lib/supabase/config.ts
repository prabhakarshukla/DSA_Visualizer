export interface SupabaseConfigStatus {
  configured: boolean;
  issues: string[];
}

function readSupabaseEnv(): { url?: string; key?: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return { url, key };
}

function isValidSupabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function validatePublicKey(key: string): string | null {
  if (/\s/.test(key)) {
    return "NEXT_PUBLIC_SUPABASE_ANON_KEY contains whitespace.";
  }
  if (key.startsWith("sb_secret_")) {
    return "NEXT_PUBLIC_SUPABASE_ANON_KEY must be a public anon or sb_publishable_* key, not a secret key.";
  }
  return null;
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const { url, key } = readSupabaseEnv();
  const issues: string[] = [];

  if (!url) {
    issues.push("NEXT_PUBLIC_SUPABASE_URL is missing or empty.");
  } else if (!isValidSupabaseUrl(url)) {
    issues.push(
      "NEXT_PUBLIC_SUPABASE_URL must be a valid http:// or https:// URL."
    );
  }

  if (!key) {
    issues.push("NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or empty.");
  } else {
    const keyIssue = validatePublicKey(key);
    if (keyIssue) {
      issues.push(keyIssue);
    }
  }

  return {
    configured: issues.length === 0,
    issues,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfigStatus().configured;
}

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const { url, key } = readSupabaseEnv();
  const status = getSupabaseConfigStatus();

  if (!url || !key || !status.configured) {
    throw new Error(
      `Supabase Auth is not configured: ${status.issues.join(" ")}`
    );
  }

  return { url, anonKey: key };
}
