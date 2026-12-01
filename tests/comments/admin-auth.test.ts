import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AdminAuthorizationError,
  createAdminSessionToken,
  readAdminSessionCookie,
  requireAdminSession,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "@/lib/comments/admin-auth";

const password = "correct horse battery staple";
const sessionSecret = "session-secret-for-tests";
const issuedAt = new Date("2026-07-27T00:00:00.000Z");

describe("admin authentication", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("compares passwords without exposing the configured value", () => {
    expect(verifyAdminPassword(password, password)).toBe(true);
    expect(verifyAdminPassword("incorrect", password)).toBe(false);
  });

  it("verifies a session before its eight-hour expiry", () => {
    const token = createAdminSessionToken(sessionSecret, issuedAt);

    expect(verifyAdminSessionToken(token, sessionSecret, new Date("2026-07-27T07:59:59.000Z"))).toBe(true);
  });

  it("rejects expired sessions", () => {
    const token = createAdminSessionToken(sessionSecret, issuedAt);

    expect(verifyAdminSessionToken(token, sessionSecret, new Date("2026-07-27T08:00:00.000Z"))).toBe(false);
  });

  it("rejects one-character token tampering", () => {
    const token = createAdminSessionToken(sessionSecret, issuedAt);
    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;

    expect(verifyAdminSessionToken(tampered, sessionSecret, issuedAt)).toBe(false);
  });

  it("rejects invalid base64 and JSON without leaking parse failures", () => {
    expect(verifyAdminSessionToken("not-base64.not-a-signature", sessionSecret, issuedAt)).toBe(false);
  });

  it("rejects a noncanonical signature that decodes to the same HMAC bytes", () => {
    const token = createAdminSessionToken(sessionSecret, issuedAt);
    const [payload, signature] = token.split(".") as [string, string];
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const finalIndex = alphabet.indexOf(signature.at(-1) ?? "");
    const equivalentIndex = Math.floor(finalIndex / 4) * 4 + ((finalIndex + 1) % 4);
    const noncanonicalSignature = `${signature.slice(0, -1)}${alphabet[equivalentIndex]}`;

    expect(Buffer.from(noncanonicalSignature, "base64url")).toEqual(Buffer.from(signature, "base64url"));
    expect(verifyAdminSessionToken(`${payload}.${noncanonicalSignature}`, sessionSecret, issuedAt)).toBe(false);
  });

  it("returns generic failure for a correctly signed payload with invalid JSON", () => {
    const payload = Buffer.from("not JSON").toString("base64url");
    const signature = createHmac("sha256", sessionSecret).update(payload).digest("base64url");

    expect(() => verifyAdminSessionToken(`${payload}.${signature}`, sessionSecret, issuedAt)).not.toThrow();
    expect(verifyAdminSessionToken(`${payload}.${signature}`, sessionSecret, issuedAt)).toBe(false);
  });

  it("rejects base64url characters outside the canonical alphabet", () => {
    const token = createAdminSessionToken(sessionSecret, issuedAt);
    const [payload, signature] = token.split(".") as [string, string];

    expect(verifyAdminSessionToken(`${payload}!.${signature}`, sessionSecret, issuedAt)).toBe(false);
    expect(verifyAdminSessionToken(`${payload}.${signature}!`, sessionSecret, issuedAt)).toBe(false);
  });

  it("parses exactly one non-empty session cookie for pages and API routes", () => {
    const token = createAdminSessionToken(sessionSecret, issuedAt);

    expect(readAdminSessionCookie(null)).toBeNull();
    expect(readAdminSessionCookie("comments_admin_session")).toBeNull();
    expect(readAdminSessionCookie("comments_admin_session=")).toBeNull();
    expect(readAdminSessionCookie(`comments_admin_session=${token}; comments_admin_session=${token}`)).toBeNull();
    expect(readAdminSessionCookie(`other=value; comments_admin_session=${token}; next=value`)).toBe(token);
  });

  it("requires one unambiguous exact-name session cookie", () => {
    // requireAdminSession checks expiry against the real clock; pin it so the fixed-date token stays valid.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(issuedAt);
    const token = createAdminSessionToken(sessionSecret, issuedAt);
    const request = (cookie: string | null) => new Request("https://example.test/api/admin/comments", {
      headers: cookie === null ? undefined : { cookie },
    });

    expect(() => requireAdminSession(request(null), sessionSecret)).toThrow(AdminAuthorizationError);
    expect(() => requireAdminSession(request("other=value; comments_admin_session_extra=value"), sessionSecret))
      .toThrow(AdminAuthorizationError);
    expect(() => requireAdminSession(request("comments_admin_session"), sessionSecret)).toThrow(AdminAuthorizationError);
    expect(() => requireAdminSession(
      request(`comments_admin_session; comments_admin_session=${token}`),
      sessionSecret,
    )).toThrow(AdminAuthorizationError);
    expect(() => requireAdminSession(request("comments_admin_session="), sessionSecret)).toThrow(AdminAuthorizationError);
    expect(() => requireAdminSession(request(`other=value; comments_admin_session=${token}; next=value`), sessionSecret))
      .not.toThrow();
    expect(() => requireAdminSession(
      request(`comments_admin_session=${token}; comments_admin_session=${token}`),
      sessionSecret,
    )).toThrow(AdminAuthorizationError);
  });
});
