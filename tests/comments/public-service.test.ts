import { describe, expect, it, vi } from "vitest";
import { getProgramCodes } from "@/lib/comments/programs";
import { createCommentsService } from "@/lib/comments/service";
import type { commentsRepository } from "@/lib/comments/repository";
import type { PublicComment } from "@/lib/comments/types";

type PublicRepository = Pick<
  typeof commentsRepository,
  "countAllVisible" | "listVisible" | "countVisible" | "insertVisible" | "insertReport"
>;

const programCode = getProgramCodes()[0];
const commentId = "a0b1c2d3-e4f5-4678-9abc-def012345678";
const publicComment: PublicComment = {
  id: commentId,
  programCode,
  displayName: "Người học",
  bodyMarkdown: "Chia sẻ hữu ích",
  createdAt: "2026-07-26T00:00:00.000Z",
};

function createRepository() {
  return {
    countAllVisible: vi.fn().mockResolvedValue({ [programCode]: 2 }),
    listVisible: vi.fn().mockResolvedValue({ comments: [publicComment], nextCursor: "next-page" }),
    countVisible: vi.fn().mockResolvedValue(3),
    insertVisible: vi.fn().mockResolvedValue(publicComment),
    insertReport: vi.fn().mockResolvedValue({ created: true, reportable: true }),
  } satisfies PublicRepository;
}

function createService(repository = createRepository()) {
  const consumeRateLimit = vi.fn().mockResolvedValue(undefined);
  const getVisitorKey = vi.fn(() => "a".repeat(64));
  const service = createCommentsService({
    repository,
    consumeRateLimit,
    getVisitorKey,
  });

  return { service, repository, consumeRateLimit, getVisitorKey };
}

function publishInput() {
  return {
    programCode,
    displayName: " Người học ",
    bodyMarkdown: "  Chia sẻ hữu ích  ",
    honeypot: "",
    formStartedAt: Date.now() - 2_000,
  };
}

describe("createCommentsService", () => {
  it("returns zero counts for programs absent from the database result", async () => {
    const { service, repository } = createService();

    const counts = await service.getCounts();

    expect(counts).toMatchObject({ [programCode]: 2 });
    expect(Object.keys(counts)).toEqual(getProgramCodes());
    expect(Object.values(counts).filter((count) => count === 0)).not.toHaveLength(0);
    expect(repository.countAllVisible).toHaveBeenCalledOnce();
  });

  it("rejects an invalid program and returns only the repository visible page", async () => {
    const { service, repository } = createService();

    await expect(service.list("not-a-program", null)).rejects.toMatchObject({
      name: "ValidationError",
      field: "programCode",
    });
    expect(repository.listVisible).not.toHaveBeenCalled();

    await expect(service.list(programCode, null)).resolves.toEqual({
      comments: [publicComment],
      nextCursor: "next-page",
      visibleCount: 3,
    });
    expect(repository.listVisible).toHaveBeenCalledWith(programCode, null);
    expect(repository.countVisible).toHaveBeenCalledWith(programCode);
  });

  it("validates first, consumes the comment limit, inserts a visible comment, and returns its count", async () => {
    const { service, repository, consumeRateLimit, getVisitorKey } = createService();
    const request = new Request("https://example.test/api/comments");

    await expect(service.publish(request, publishInput())).resolves.toEqual({
      comment: publicComment,
      visibleCount: 3,
    });

    expect(getVisitorKey).toHaveBeenCalledWith(request);
    expect(consumeRateLimit).toHaveBeenCalledWith("comment", "a".repeat(64));
    expect(repository.insertVisible).toHaveBeenCalledWith({
      programCode,
      displayName: "Người học",
      bodyMarkdown: "Chia sẻ hữu ích",
    });
    expect(repository.countVisible).toHaveBeenCalledWith(programCode);

    const invalidInput = { ...publishInput(), programCode: "not-a-program" };
    await expect(service.publish(request, invalidInput)).rejects.toMatchObject({
      name: "ValidationError",
      field: "programCode",
    });
    expect(consumeRateLimit).toHaveBeenCalledTimes(1);
  });

  it("never inserts a comment when rate limiting fails", async () => {
    const { service, repository, consumeRateLimit } = createService();
    const rateLimitError = new Error("RATE_LIMITED");
    consumeRateLimit.mockRejectedValueOnce(rateLimitError);

    await expect(service.publish(new Request("https://example.test/api/comments"), publishInput())).rejects.toBe(
      rateLimitError,
    );
    expect(repository.insertVisible).not.toHaveBeenCalled();
  });

  it("consumes the report limit and accepts both new and duplicate reports", async () => {
    const { service, repository, consumeRateLimit, getVisitorKey } = createService();
    const request = new Request("https://example.test/api/comments/id/report");
    repository.insertReport
      .mockResolvedValueOnce({ created: true, reportable: true })
      .mockResolvedValueOnce({ created: false, reportable: true });
    const input = { reason: "spam", detail: null, honeypot: "" };

    await expect(service.report(request, commentId, input)).resolves.toEqual({ accepted: true });
    await expect(service.report(request, commentId, input)).resolves.toEqual({ accepted: true });

    expect(getVisitorKey).toHaveBeenCalledWith(request);
    expect(consumeRateLimit).toHaveBeenNthCalledWith(1, "report", "a".repeat(64));
    expect(consumeRateLimit).toHaveBeenNthCalledWith(2, "report", "a".repeat(64));
    expect(repository.insertReport).toHaveBeenNthCalledWith(1, {
      commentId,
      reason: "spam",
      detail: null,
      reporterKeyHash: "a".repeat(64),
    });
    expect(repository.insertReport).toHaveBeenCalledTimes(2);
  });

  it("uses the same generic not-found error for an unreportable comment", async () => {
    const { service, repository } = createService();
    repository.insertReport.mockResolvedValueOnce({ created: false, reportable: false });

    await expect(
      service.report(new Request("https://example.test/api/comments/id/report"), commentId, {
        reason: "spam",
        detail: null,
        honeypot: "",
      }),
    ).rejects.toMatchObject({ name: "CommentNotFoundError" });
  });

  it("rejects malformed report UUIDs before accessing the repository", async () => {
    const { service, repository, consumeRateLimit } = createService();

    await expect(
      service.report(new Request("https://example.test/api/comments/id/report"), "not-a-uuid", {
        reason: "spam",
        detail: null,
        honeypot: "",
      }),
    ).rejects.toMatchObject({ name: "ValidationError", field: "commentId" });

    expect(consumeRateLimit).not.toHaveBeenCalled();
    expect(repository.insertReport).not.toHaveBeenCalled();
  });
});
