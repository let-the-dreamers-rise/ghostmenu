import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../lib/http-error";

function readPositiveInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
}

const MAX_REQUESTS = readPositiveInt("AI_RATE_LIMIT_MAX", 30);
const WINDOW_MS = readPositiveInt("AI_RATE_LIMIT_WINDOW_MS", 10 * 60 * 1000);
const MAX_KEYS = 10_000;

type Bucket = { timestamps: number[] };
const buckets = new Map<string, Bucket>();

function pruneIfHuge(): void {
  if (buckets.size <= MAX_KEYS) return;
  const cutoff = Date.now() - WINDOW_MS;
  for (const [key, bucket] of buckets) {
    const fresh = bucket.timestamps.filter((t) => t > cutoff);
    if (fresh.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = fresh;
    }
    if (buckets.size <= MAX_KEYS) break;
  }
}

function clientKey(req: Request): string {
  if (req.ownerId) return `owner:${req.ownerId}`;
  const fwd = req.get("x-forwarded-for");
  const ip = (fwd ? fwd.split(",")[0]?.trim() : "") || req.ip || "unknown";
  return `ip:${ip}`;
}

function friendlyMessage(retryAfterSec: number): string {
  if (retryAfterSec >= 60) {
    const mins = Math.ceil(retryAfterSec / 60);
    return `You're sending requests faster than we can keep up. Please wait about ${mins} minute${mins === 1 ? "" : "s"} and try again.`;
  }
  return `You're sending requests faster than we can keep up. Please wait ${retryAfterSec} second${retryAfterSec === 1 ? "" : "s"} and try again.`;
}

export function aiRateLimit(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const key = clientKey(req);

  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { timestamps: [] };
    buckets.set(key, bucket);
  }

  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= MAX_REQUESTS) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterMs = Math.max(0, oldest + WINDOW_MS - now);
    const retryAfterSec = Math.max(1, Math.ceil(retryAfterMs / 1000));
    res.setHeader("Retry-After", String(retryAfterSec));
    res.setHeader("X-RateLimit-Limit", String(MAX_REQUESTS));
    res.setHeader("X-RateLimit-Remaining", "0");
    res.setHeader(
      "X-RateLimit-Reset",
      String(Math.ceil((oldest + WINDOW_MS) / 1000)),
    );
    next(new HttpError(429, friendlyMessage(retryAfterSec), "rate_limited"));
    return;
  }

  bucket.timestamps.push(now);
  pruneIfHuge();

  res.setHeader("X-RateLimit-Limit", String(MAX_REQUESTS));
  res.setHeader(
    "X-RateLimit-Remaining",
    String(Math.max(0, MAX_REQUESTS - bucket.timestamps.length)),
  );

  next();
}
