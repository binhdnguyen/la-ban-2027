import { describe, expect, it } from "vitest";
import {
  createAdminSessionToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "@/lib/comments/admin-auth";

const password = "correct horse battery staple";
const sessionSecret = "session-secret-for-tests";
const issuedAt = new Date("2026-07-27T00:00:00.000Z");

describe("admin authentication", () => {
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
});
