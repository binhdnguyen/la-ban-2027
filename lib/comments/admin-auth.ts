import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getCommentsEnv } from "@/lib/comments/env";

export const ADMIN_SESSION_COOKIE_NAME = "comments_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export class AdminAuthorizationError extends Error {
  constructor() {
    super("ADMIN_UNAUTHORIZED");
    this.name = "AdminAuthorizationError";
  }
}

type AdminSessionPayload = {
  sub: "comments-admin";
  exp: number;
};

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function base64UrlHmac(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function hasValidSignature(payload: string, signature: string, secret: string): boolean {
  if (!/^[A-Za-z0-9_-]+$/.test(signature)) {
    return false;
  }

  const expected = Buffer.from(base64UrlHmac(payload, secret), "ascii");
  const received = Buffer.from(signature, "ascii");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

function readSessionPayload(payload: string): AdminSessionPayload | null {
  if (!/^[A-Za-z0-9_-]+$/.test(payload)) {
    return null;
  }

  try {
    const decoded: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      !decoded ||
      typeof decoded !== "object" ||
      Array.isArray(decoded) ||
      Object.keys(decoded).length !== 2 ||
      !("sub" in decoded) ||
      !("exp" in decoded) ||
      decoded.sub !== "comments-admin" ||
      typeof decoded.exp !== "number" ||
      !Number.isSafeInteger(decoded.exp)
    ) {
      return null;
    }

    return { sub: decoded.sub, exp: decoded.exp };
  } catch {
    return null;
  }
}

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) {
    return null;
  }

  let value: string | null = null;
  for (const cookie of cookieHeader.split(";")) {
    const separator = cookie.indexOf("=");
    if (separator === -1) {
      if (cookie.trim() === name) {
        return null;
      }
      continue;
    }
    if (cookie.slice(0, separator).trim() !== name) {
      continue;
    }

    const candidate = cookie.slice(separator + 1).trim();
    if (!candidate || value !== null) {
      return null;
    }
    value = candidate;
  }

  return value;
}

export function readAdminSessionCookie(cookieHeader: string | null): string | null {
  return getCookieValue(cookieHeader, ADMIN_SESSION_COOKIE_NAME);
}

export function verifyAdminPassword(candidate: string, configuredPassword: string): boolean {
  return timingSafeEqual(sha256(candidate), sha256(configuredPassword));
}

export function createAdminSessionToken(
  secret: string,
  now = new Date(),
  maxAgeSeconds = ADMIN_SESSION_MAX_AGE_SECONDS,
): string {
  const payload: AdminSessionPayload = {
    sub: "comments-admin",
    exp: Math.floor(now.getTime() / 1_000) + maxAgeSeconds,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");

  return `${encodedPayload}.${base64UrlHmac(encodedPayload, secret)}`;
}

export function verifyAdminSessionToken(token: string, secret: string, now = new Date()): boolean {
  const segments = token.split(".");
  if (segments.length !== 2 || !segments[0] || !segments[1] || !hasValidSignature(segments[0], segments[1], secret)) {
    return false;
  }

  const payload = readSessionPayload(segments[0]);
  return payload !== null && payload.exp > Math.floor(now.getTime() / 1_000);
}

export function requireAdminSession(request: Request, secret = getCommentsEnv().adminSessionSecret): void {
  const token = readAdminSessionCookie(request.headers.get("cookie"));
  if (!token || !verifyAdminSessionToken(token, secret)) {
    throw new AdminAuthorizationError();
  }
}
