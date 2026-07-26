import { afterEach, describe, expect, it, vi } from "vitest";

import { CommentClientError, fetchComments } from "@/components/program-comments/client";

describe("comment browser client", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("preserves the stable API error details and retry delay", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: { code: "RATE_LIMITED", message: "Hãy thử lại sau.", field: "bodyMarkdown" },
        }),
        { status: 429, headers: { "Retry-After": "12", "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchComments("IT-E7")).rejects.toMatchObject({
      name: CommentClientError.name,
      code: "RATE_LIMITED",
      field: "bodyMarkdown",
      retryAfterSeconds: 12,
    });
    expect(fetchMock).toHaveBeenCalledWith("/api/comments?program=IT-E7", {
      cache: "no-store",
      signal: undefined,
    });
  });
});
