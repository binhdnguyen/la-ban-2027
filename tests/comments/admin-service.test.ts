import { describe, expect, it, vi } from "vitest";
import { createAdminCommentsService } from "@/lib/comments/admin-service";
import { getProgramCodes } from "@/lib/comments/programs";
import type { commentsRepository } from "@/lib/comments/repository";

const programCode = getProgramCodes()[0];
const commentId = "a0b1c2d3-e4f5-4678-9abc-def012345678";

type AdminRepository = Pick<typeof commentsRepository, "listForAdmin" | "setStatus">;

function createRepository() {
  return {
    listForAdmin: vi.fn().mockResolvedValue({ comments: [], nextCursor: null }),
    setStatus: vi.fn().mockResolvedValue(undefined),
  } satisfies AdminRepository;
}

describe("createAdminCommentsService", () => {
  it("only accepts supported status filters", async () => {
    const repository = createRepository();
    const service = createAdminCommentsService({ repository });

    for (const status of [null, "all", "visible", "hidden", "reported"]) {
      await expect(service.list(status, null, null)).resolves.toEqual({ comments: [], nextCursor: null });
    }
    await expect(service.list("pending", null, null)).rejects.toMatchObject({
      name: "ValidationError",
      field: "status",
    });
  });

  it("rejects unknown program filters", async () => {
    const repository = createRepository();
    const service = createAdminCommentsService({ repository });

    await expect(service.list("all", "unknown-program", null)).rejects.toMatchObject({
      name: "ValidationError",
      field: "program",
    });
    expect(repository.listForAdmin).not.toHaveBeenCalled();

    await expect(service.list("reported", programCode, null)).resolves.toEqual({ comments: [], nextCursor: null });
    expect(repository.listForAdmin).toHaveBeenCalledWith("reported", programCode, null);
  });

  it("requires a trimmed non-empty hide reason of at most 500 Unicode code points", async () => {
    const repository = createRepository();
    const service = createAdminCommentsService({ repository });

    await expect(service.setStatus(commentId, "hidden", "   ")).rejects.toMatchObject({
      name: "ValidationError",
      field: "reason",
    });
    await expect(service.setStatus(commentId, "hidden", "a".repeat(501))).rejects.toMatchObject({
      name: "ValidationError",
      field: "reason",
    });

    await service.setStatus(commentId, "hidden", "  Vi phạm quy tắc thảo luận  ");
    expect(repository.setStatus).toHaveBeenCalledWith(commentId, "hidden", "Vi phạm quy tắc thảo luận");
  });

  it("always clears the hide reason when restoring a comment", async () => {
    const repository = createRepository();
    const service = createAdminCommentsService({ repository });

    await service.setStatus(commentId, "visible", "ignored");

    expect(repository.setStatus).toHaveBeenCalledWith(commentId, "visible", null);
  });

  it("only accepts hidden or visible target states", async () => {
    const repository = createRepository();
    const service = createAdminCommentsService({ repository });

    await expect(service.setStatus(commentId, "reported", "reason")).rejects.toMatchObject({
      name: "ValidationError",
      field: "status",
    });
    expect(repository.setStatus).not.toHaveBeenCalled();
  });
});
