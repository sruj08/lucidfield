/**
 * Bounded per-IP sliding-window rate limiter for Next.js Route Handlers.
 * Protects upstream AI/scraper credits and enforces server-side abuse boundaries
 * without external Redis coupling.
 */

interface BucketEntry {
  count: number;
  resetAtMs: number;
}

const MAX_TRACKED_KEYS = 2000;
const buckets = new Map<string, BucketEntry>();

export interface RateLimitVerdict {
  readonly allowed: boolean;
  readonly limit: number;
  readonly remaining: number;
  readonly retryAfterSec: number;
}

export function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp ? realIp.slice(0, 64) : "127.0.0.1";
}

export function checkServerRateLimit(
  request: Request,
  routeKey: string,
  limitPerMinute = 60
): RateLimitVerdict {
  const now = Date.now();
  const windowMs = 60_000;
  const key = `${routeKey}:${getClientIp(request)}`;

  if (buckets.size > MAX_TRACKED_KEYS) {
    for (const [k, v] of buckets) {
      if (v.resetAtMs <= now) buckets.delete(k);
      if (buckets.size <= MAX_TRACKED_KEYS / 2) break;
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAtMs <= now) {
    buckets.set(key, { count: 1, resetAtMs: now + windowMs });
    return {
      allowed: true,
      limit: limitPerMinute,
      remaining: Math.max(0, limitPerMinute - 1),
      retryAfterSec: 60,
    };
  }

  existing.count += 1;
  const retryAfterSec = Math.max(1, Math.ceil((existing.resetAtMs - now) / 1000));
  if (existing.count > limitPerMinute) {
    return {
      allowed: false,
      limit: limitPerMinute,
      remaining: 0,
      retryAfterSec,
    };
  }

  return {
    allowed: true,
    limit: limitPerMinute,
    remaining: Math.max(0, limitPerMinute - existing.count),
    retryAfterSec,
  };
}
