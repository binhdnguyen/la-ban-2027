import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCommentsEnv } = vi.hoisted(() => ({
  getCommentsEnv: vi.fn(),
}));

vi.mock("@/lib/comments/env", () => ({ getCommentsEnv }));

import {
  RequestSecurityError,
  getVisitorKey,
  readMutationJson,
} from "@/lib/comments/request-security";

const requestUrl = "https://example.test/api/comments";
const jsonHeaders = {
  origin: "https://example.test",
  "content-type": "application/json",
};

function mutationRequest(headers: HeadersInit, body = "{}") {
  return new Request(requestUrl, { method: "POST", headers, body });
}

beforeEach(() => {
  getCommentsEnv.mockReset();
  getCommentsEnv.mockReturnValue({ rateLimitSecret: "environment-secret" });
});

describe("readMutationJson", () => {
  it("accepts same-origin JSON mutation requests", async () => {
    const request = new Request(requestUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ body: "ok" }),
    });

    await expect(readMutationJson(request)).resolves.toEqual({ body: "ok" });
  });

  it("accepts a browser origin when Next normalizes the request URL host", async () => {
    const request = new Request("http://localhost:3101/api/comments", {
      method: "POST",
      headers: {
        origin: "http://127.0.0.1:3101",
        host: "127.0.0.1:3101",
        "content-type": "application/json",
      },
      body: JSON.stringify({ body: "ok" }),
    });

    await expect(readMutationJson(request)).resolves.toEqual({ body: "ok" });
  });

  it("rejects a missing origin when Host does not produce an origin", async () => {
    const request = mutationRequest({ "content-type": "application/json" });

    await expect(readMutationJson(request)).rejects.toMatchObject({
      code: "BAD_ORIGIN",
    } satisfies Partial<RequestSecurityError>);
  });

  it("rejects a foreign origin", async () => {
    const request = mutationRequest({
      origin: "https://attacker.test",
      "content-type": "application/json",
    });

    await expect(readMutationJson(request)).rejects.toThrow(/origin/i);
  });

  it.each([undefined, "text/plain"])("rejects missing or wrong JSON content type: %s", async (contentType) => {
    const headers = new Headers({ origin: "https://example.test" });
    if (contentType) {
      headers.set("content-type", contentType);
    }

    await expect(readMutationJson(mutationRequest(headers))).rejects.toMatchObject({
      code: "BAD_CONTENT_TYPE",
    } satisfies Partial<RequestSecurityError>);
  });

  it("rejects invalid JSON", async () => {
    await expect(readMutationJson(mutationRequest(jsonHeaders, "not-json"))).rejects.toMatchObject({
      code: "BAD_JSON",
    } satisfies Partial<RequestSecurityError>);
  });

  it("rejects a content-length header over 32 KiB", async () => {
    await expect(
      readMutationJson(mutationRequest({ ...jsonHeaders, "content-length": "32769" })),
    ).rejects.toMatchObject({ code: "PAYLOAD_TOO_LARGE" } satisfies Partial<RequestSecurityError>);
  });

  it("rejects a body over 32 KiB without a content-length header", async () => {
    const body = JSON.stringify({ body: "a".repeat(32 * 1024) });

    await expect(readMutationJson(mutationRequest(jsonHeaders, body))).rejects.toMatchObject({
      code: "PAYLOAD_TOO_LARGE",
    } satisfies Partial<RequestSecurityError>);
  });

  it("stops reading an oversized streaming body without a content-length header", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(new TextEncoder().encode("a".repeat(32 * 1024 + 1)));
        return new Promise<void>(() => undefined);
      },
    });
    const request = new Request(requestUrl, {
      method: "POST",
      headers: jsonHeaders,
      body,
      duplex: "half",
    } as RequestInit);

    await expect(readMutationJson(request)).rejects.toMatchObject({
      code: "PAYLOAD_TOO_LARGE",
    } satisfies Partial<RequestSecurityError>);
  });
});

describe("getVisitorKey", () => {
  const now = new Date("2026-07-26T10:00:00Z");

  it("does not expose the raw IP in the visitor key", () => {
    const request = new Request("https://example.test", {
      headers: { "x-forwarded-for": "203.0.113.8, 10.0.0.1" },
    });

    const key = getVisitorKey(request, now, "test-secret");

    expect(key).toMatch(/^[a-f0-9]{64}$/);
    expect(key).not.toContain("203.0.113.8");
  });

  it("rotates visitor keys daily", () => {
    const request = new Request("https://example.test", {
      headers: { "x-forwarded-for": " 203.0.113.8 , 10.0.0.1" },
    });

    expect(getVisitorKey(request, new Date("2026-07-26T23:59:59Z"), "test-secret")).not.toBe(
      getVisitorKey(request, new Date("2026-07-27T00:00:00Z"), "test-secret"),
    );
  });

  it("uses an unknown-client fallback when the forwarding header is absent", () => {
    const request = new Request("https://example.test");

    expect(getVisitorKey(request, now, "test-secret")).toMatch(/^[a-f0-9]{64}$/);
  });

  it("reads the production secret lazily only when no explicit override is provided", () => {
    const request = new Request("https://example.test");

    getVisitorKey(request, now, "test-secret");
    expect(getCommentsEnv).not.toHaveBeenCalled();

    getVisitorKey(request, now);
    expect(getCommentsEnv).toHaveBeenCalledTimes(1);
  });
});
