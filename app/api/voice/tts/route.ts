import { NextRequest, NextResponse } from "next/server";
import { buildIndianTutorSsml } from "@/lib/voice/voice-engine";
import {
  SlidingWindowRateLimiter,
  isAllowedSameOriginRequest,
  resolveNeuralProviderConfig,
  validateTtsRequestBody,
} from "@/lib/voice/neural-config";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const MAX_RAW_BODY_BYTES = 8192;
const UPSTREAM_TIMEOUT_MS = 10_000;

const minuteRateLimiter = new SlidingWindowRateLimiter(20, 60_000);
const hourlyRateLimiter = new SlidingWindowRateLimiter(120, 60 * 60_000);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

async function resolveCallerKey(req: NextRequest): Promise<{
  key: string;
  authenticated: boolean;
}> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.id) {
        return { key: `user:${user.id}`, authenticated: true };
      }
    } catch {
      // Fall back to IP-keyed rate limiting if auth check fails
    }
  }
  return { key: `ip:${getClientIp(req)}`, authenticated: false };
}

export async function GET() {
  const config = resolveNeuralProviderConfig();
  return NextResponse.json({
    configured: config.provider !== null,
    provider: config.provider,
    voices: config.voices,
    message: config.message,
  });
}

export async function POST(req: NextRequest) {
  if (
    !isAllowedSameOriginRequest({
      origin: req.headers.get("origin"),
      host: req.headers.get("host"),
      secFetchSite: req.headers.get("sec-fetch-site"),
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    })
  ) {
    return NextResponse.json(
      { error: "Cross-origin TTS requests are not allowed." },
      { status: 403 }
    );
  }

  const config = resolveNeuralProviderConfig();
  if (!config.provider) {
    return NextResponse.json({ error: config.message }, { status: 503 });
  }

  const caller = await resolveCallerKey(req);
  if (process.env.VOICE_TTS_REQUIRE_AUTH === "true" && !caller.authenticated) {
    return NextResponse.json(
      { error: "Authentication is required to use Neural Voice Mentor." },
      { status: 401 }
    );
  }

  const minCheck = minuteRateLimiter.check(caller.key);
  if (!minCheck.allowed) {
    return NextResponse.json(
      { error: "Too many voice requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(minCheck.retryAfterSeconds) },
      }
    );
  }

  const hourCheck = hourlyRateLimiter.check(caller.key);
  if (!hourCheck.allowed) {
    return NextResponse.json(
      { error: "Hourly voice synthesis limit reached. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(hourCheck.retryAfterSeconds) },
      }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 }
    );
  }

  let rawTextBody = "";
  try {
    rawTextBody = await req.text();
  } catch {
    return NextResponse.json({ error: "Unable to read request body." }, { status: 400 });
  }

  if (Buffer.byteLength(rawTextBody, "utf8") > MAX_RAW_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload exceeds maximum allowed size." },
      { status: 413 }
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawTextBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const validation = validateTtsRequestBody(parsedBody, config.provider);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: validation.status }
    );
  }

  if (config.provider === "azure") {
    const ssml = buildIndianTutorSsml(
      validation.text,
      validation.voiceId,
      validation.rate
    );

    try {
      const response = await fetch(
        `https://${config.azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
          method: "POST",
          headers: {
            "Ocp-Apim-Subscription-Key": config.azureKey!,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
          },
          body: ssml,
          signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        }
      );

      if (!response.ok) {
        return NextResponse.json(
          { error: "Voice synthesis service is temporarily unavailable." },
          { status: 502 }
        );
      }

      const audioBuffer = await response.arrayBuffer();
      if (audioBuffer.byteLength === 0) {
        return NextResponse.json(
          { error: "Voice synthesis returned empty audio." },
          { status: 502 }
        );
      }

      return new NextResponse(audioBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "private, max-age=300",
        },
      });
    } catch (err) {
      const isTimeout =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");
      return NextResponse.json(
        {
          error: isTimeout
            ? "Voice synthesis timed out. Please try again."
            : "Voice synthesis service could not be reached.",
        },
        { status: isTimeout ? 504 : 502 }
      );
    }
  }

  // Google Cloud Text-to-Speech (en-IN-Neural2-B)
  const ssml = `<speak>${escapeXml(validation.text)
    .replace(/\?/g, '?<break time="320ms"/>')
    .replace(/\. /g, '. <break time="220ms"/>')}</speak>`;

  try {
    const googleRes = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(
        config.googleKey!
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { ssml },
          voice: {
            languageCode: "en-IN",
            name: "en-IN-Neural2-B",
            ssmlGender: "MALE",
          },
          audioConfig: {
            audioEncoding: "MP3",
            speakingRate: validation.rate,
          },
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      }
    );

    if (!googleRes.ok) {
      return NextResponse.json(
        { error: "Voice synthesis service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = (await googleRes.json()) as { audioContent?: string };
    if (!data.audioContent) {
      return NextResponse.json(
        { error: "Voice synthesis returned empty audio." },
        { status: 502 }
      );
    }

    const audioBytes = Buffer.from(data.audioContent, "base64");
    return new NextResponse(audioBytes, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    return NextResponse.json(
      {
        error: isTimeout
          ? "Voice synthesis timed out. Please try again."
          : "Voice synthesis service could not be reached.",
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
