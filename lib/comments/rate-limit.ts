import "server-only";
import { randomInt } from "node:crypto";
import { commentsRepository } from "@/lib/comments/repository";
import type { RateLimitAction } from "@/lib/comments/types";

export const RATE_LIMIT_POLICIES = {
  comment: { limit: 3, windowSeconds: 600 },
  report: { limit: 5, windowSeconds: 600 },
  admin_login: { limit: 5, windowSeconds: 900 },
} as const;

export type RateLimitRepository = Pick<
  typeof commentsRepository,
  "incrementRateLimit" | "deleteExpiredRateLimitBuckets"
>;

export class RateLimitError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super("RATE_LIMITED");
    this.name = "RateLimitError";
  }
}

function cleanupExpiredBuckets(repository: RateLimitRepository): void {
  if (randomInt(100) !== 0) {
    return;
  }

  try {
    void Promise.resolve(repository.deleteExpiredRateLimitBuckets()).catch(() => undefined);
  } catch {
    // Cleanup is opportunistic and must not affect mutation requests.
  }
}

export async function consumeRateLimit(
  action: RateLimitAction,
  visitorKey: string,
  repository: RateLimitRepository = commentsRepository,
): Promise<void> {
  cleanupExpiredBuckets(repository);

  const policy = RATE_LIMIT_POLICIES[action];
  const bucket = await repository.incrementRateLimit(visitorKey, action, policy.windowSeconds);
  if (bucket.count <= policy.limit) {
    return;
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((new Date(bucket.windowStart).getTime() + policy.windowSeconds * 1_000 - Date.now()) / 1_000),
  );
  throw new RateLimitError(retryAfterSeconds);
}
