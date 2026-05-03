import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      ownerId: string;
    }
  }
}

const COOKIE_NAME = "gm_owner";
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const TOKEN_RE = /^[0-9a-f-]{36}$/i;

export function ownerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
  const existing = cookies?.[COOKIE_NAME];

  let ownerId: string;
  if (existing && TOKEN_RE.test(existing)) {
    ownerId = existing;
  } else {
    ownerId = randomUUID();
    res.cookie(COOKIE_NAME, ownerId, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure || req.get("x-forwarded-proto") === "https",
      maxAge: ONE_YEAR_MS,
      path: "/",
    });
  }

  req.ownerId = ownerId;
  next();
}
