import { beforeEach, describe, expect, it, vi } from "vitest";

const { randomInt } = vi.hoisted(() => ({ randomInt: vi.fn() }));

vi.mock("node:crypto", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:crypto")>();
  return { ...actual, randomInt };
});

import {
  RATE_LIMIT_POLICIES,
  RateLimitError,
  type RateLimitRepository,
  consumeRateLimit,
} from "@/lib/comments/rate-limit";

function createRepository(count: number): RateLimitRepository {
  return {
    incrementRateLimit: vi.fn().mockResolvedValue({
      count,
      windowStart: new Date().toISOString(),
    }),
    deleteExpiredRateLimitBuckets: vi.fn().mockResolvedValue(undefined),
  };
}

beforeEach(() => {
  randomInt.mockReset();
  randomInt.mockReturnValue(1);
});

describe("RATE_LIMIT_POLICIES", () => {
  it("uses the approved action policies", () => {
    expect(RATE_LIMIT_POLICIES.comment).toEqual({ limit: 3, windowSeconds: 600 });
    expect(RATE_LIMIT_POLICIES.report).toEqual({ limit: 5, windowSeconds: 600 });
    expect(RATE_LIMIT_POLICIES.admin_login).toEqual({ limit: 5, windowSeconds: 900 });
  });
});

describe("consumeRateLimit", () => {
  it.each([
    ["comment", 3],
    ["report", 5],
    ["admin_login", 5],
  ] as const)("allows a %s count at its threshold", async (action, count) => {
    await expect(consumeRateLimit(action, "visitor-key", createRepository(count))).resolves.toBeUndefined();
  });

  it("throws RateLimitError after the comment threshold with a positive retry-after", async () => {
    await expect(consumeRateLimit("comment", "visitor-key", createRepository(4))).rejects.toMatchObject({
      retryAfterSeconds: expect.any(Number),
    } satisfies Partial<RateLimitError>);

    try {
      await consumeRateLimit("comment", "visitor-key", createRepository(4));
    } catch (error) {
      expect(error).toBeInstanceOf(RateLimitError);
      expect((error as RateLimitError).retryAfterSeconds).toBeGreaterThan(0);
    }
  });

  it("opportunistically cleans expired buckets without failing the request when cleanup fails", async () => {
    randomInt.mockReturnValue(0);
    const repository = createRepository(1);
    repository.deleteExpiredRateLimitBuckets = vi.fn().mockRejectedValue(new Error("cleanup failed"));

    await expect(consumeRateLimit("comment", "visitor-key", repository)).resolves.toBeUndefined();
    expect(randomInt).toHaveBeenCalledWith(100);
    expect(repository.deleteExpiredRateLimitBuckets).toHaveBeenCalledTimes(1);
  });
});
