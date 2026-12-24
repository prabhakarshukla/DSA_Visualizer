/**
 * Validates a post-authentication redirect path to prevent open redirects.
 * Only relative paths starting with a single `/` are permitted.
 */
export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/my-progress"
): string {
  if (!candidate || typeof candidate !== "string") {
    return fallback;
  }

  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }

  // Disallow control characters or protocol schemes embedded after whitespace
  if (/[\x00-\x1f\x7f]/.test(trimmed)) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
