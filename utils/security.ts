import { z } from "zod";

export const FOCUS_MODES = ["web", "deep", "code", "academic"] as const;
export type FocusMode = (typeof FOCUS_MODES)[number];

const PRIVATE_HOSTNAME_PREFIXES = [
  "10.",
  "127.",
  "169.254.",
  "192.168.",
  "0.",
];

export function isPrivateOrReservedHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();

  if (
    host === "localhost" ||
    host === "::1" ||
    host === "::" ||
    host === "0.0.0.0" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }

  if (host.includes(":")) {
    return (
      host.startsWith("fe80:") ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.startsWith("::ffff:127.") ||
      host.startsWith("::ffff:10.") ||
      host.startsWith("::ffff:192.168.")
    );
  }

  if (PRIVATE_HOSTNAME_PREFIXES.some((prefix) => host.startsWith(prefix))) {
    return true;
  }

  const match172 = /^172\.(\d{1,3})\./.exec(host);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }

  const match100 = /^100\.(\d{1,3})\./.exec(host);
  if (match100) {
    const second = Number(match100[1]);
    if (second >= 64 && second <= 127) return true;
  }

  return false;
}

/**
 * Validates untrusted external URLs returned by search APIs so only public
 * HTTP(S) destinations without embedded credentials render in links/cards.
 */
export function getSafeExternalUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  if (parsed.username || parsed.password) {
    return null;
  }

  if (!parsed.hostname || isPrivateOrReservedHost(parsed.hostname)) {
    return null;
  }

  return parsed.toString();
}

export function extractHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, "");
  } catch {
    return "source";
  }
}

export function sanitizeSearchQuery(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.replace(/\s+/g, " ").trim();
  if (!normalized || normalized.length > 500) return null;
  return normalized;
}

export const sourceQuerySchema = z.object({
  question: z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .refine((s) => s.length >= 1 && s.length <= 500, {
      message: "Question must be between 1 and 500 characters.",
    }),
  focus: z.enum(FOCUS_MODES).optional().default("web"),
});

export const answerRequestSchema = z.object({
  question: z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .refine((s) => s.length >= 1 && s.length <= 500, {
      message: "Question must be between 1 and 500 characters.",
    }),
  focus: z.enum(FOCUS_MODES).optional().default("web"),
  sources: z
    .array(
      z.object({
        title: z.string().max(300).optional(),
        url: z.string().max(2048),
        content: z.string().max(12000),
        publishedDate: z.string().max(64).optional(),
      })
    )
    .max(12)
    .default([]),
});

export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "anonymous";
}

export function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return {
    check(key: string, now = Date.now()): {
      allowed: boolean;
      retryAfterSeconds: number;
    } {
      const cutoff = now - windowMs;
      const recent = (hits.get(key) || []).filter((ts) => ts > cutoff);

      if (recent.length >= maxRequests) {
        const oldest = recent[0] ?? now;
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((oldest + windowMs - now) / 1000)
        );
        hits.set(key, recent);
        return { allowed: false, retryAfterSeconds };
      }

      recent.push(now);
      hits.set(key, recent);
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
