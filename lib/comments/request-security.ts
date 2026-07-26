import "server-only";
import { createHmac } from "node:crypto";
import { getCommentsEnv } from "@/lib/comments/env";

const MAX_MUTATION_PAYLOAD_BYTES = 32 * 1024;

export class RequestSecurityError extends Error {
  constructor(
    readonly code: "BAD_ORIGIN" | "BAD_CONTENT_TYPE" | "PAYLOAD_TOO_LARGE" | "BAD_JSON",
  ) {
    super(code);
    this.name = "RequestSecurityError";
  }
}

async function readBoundedBody(request: Request): Promise<string> {
  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytesRead = 0;
  let body = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      return body + decoder.decode();
    }

    bytesRead += value.byteLength;
    if (bytesRead > MAX_MUTATION_PAYLOAD_BYTES) {
      void reader.cancel();
      throw new RequestSecurityError("PAYLOAD_TOO_LARGE");
    }

    body += decoder.decode(value, { stream: true });
  }
}

function getHostOrigin(request: Request): string | null {
  const host = request.headers.get("host");
  const protocol = new URL(request.url).protocol;
  if (!host || (protocol !== "http:" && protocol !== "https:")) {
    return null;
  }

  try {
    return new URL(`${protocol}//${host}`).origin;
  } catch {
    return null;
  }
}

export function requireSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (
    origin === null ||
    (origin !== new URL(request.url).origin && origin !== getHostOrigin(request))
  ) {
    throw new RequestSecurityError("BAD_ORIGIN");
  }
}

export async function readMutationJson(request: Request): Promise<unknown> {
  requireSameOrigin(request);

  const contentType = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new RequestSecurityError("BAD_CONTENT_TYPE");
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null && Number(contentLength) > MAX_MUTATION_PAYLOAD_BYTES) {
    throw new RequestSecurityError("PAYLOAD_TOO_LARGE");
  }

  const body = await readBoundedBody(request);

  try {
    return JSON.parse(body) as unknown;
  } catch {
    throw new RequestSecurityError("BAD_JSON");
  }
}

export function getVisitorKey(request: Request, now = new Date(), secretOverride?: string): string {
  const normalizedAddress = request.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim() || "unknown-client";
  const secret = secretOverride ?? getCommentsEnv().rateLimitSecret;
  const day = now.toISOString().slice(0, 10);

  return createHmac("sha256", secret).update(`${day}:${normalizedAddress}`).digest("hex");
}
