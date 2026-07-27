import "server-only";
import { decodeCommentCursor } from "@/lib/comments/cursor";
import { isValidProgramCode } from "@/lib/comments/programs";
import { commentsRepository, type AdminCommentFilter } from "@/lib/comments/repository";
import { ValidationError } from "@/lib/comments/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_HIDE_REASON_CODE_POINTS = 500;

type AdminCommentsRepository = Pick<typeof commentsRepository, "listForAdmin" | "setStatus">;

type AdminCommentsServiceDependencies = {
  repository: AdminCommentsRepository;
};

const defaultDependencies: AdminCommentsServiceDependencies = {
  repository: commentsRepository,
};

function validateCommentId(id: string): void {
  if (!UUID_PATTERN.test(id)) {
    throw new ValidationError("Bình luận không hợp lệ.", "commentId");
  }
}

function validateFilter(status: string | null): AdminCommentFilter {
  if (status === null || status === "all" || status === "visible" || status === "hidden" || status === "reported") {
    return status ?? "all";
  }

  throw new ValidationError("Bộ lọc trạng thái không hợp lệ.", "status");
}

function validateProgramFilter(programCode: string | null): void {
  if (programCode !== null && !isValidProgramCode(programCode)) {
    throw new ValidationError("Chương trình không hợp lệ.", "program");
  }
}

function validateHideReason(reason: unknown): string {
  if (typeof reason !== "string") {
    throw new ValidationError("Lý do ẩn bình luận không hợp lệ.", "reason");
  }

  const trimmed = reason.trim();
  if (!trimmed || [...trimmed].length > MAX_HIDE_REASON_CODE_POINTS) {
    throw new ValidationError("Lý do ẩn bình luận phải từ 1 đến 500 ký tự Unicode.", "reason");
  }

  return trimmed;
}

export function createAdminCommentsService(deps: AdminCommentsServiceDependencies = defaultDependencies) {
  return {
    async list(status: string | null, programCode: string | null, cursorValue: string | null) {
      const filter = validateFilter(status);
      validateProgramFilter(programCode);
      const cursor = decodeCommentCursor(cursorValue);

      return deps.repository.listForAdmin(filter, programCode, cursor);
    },

    async setStatus(id: string, status: unknown, reason: unknown): Promise<void> {
      validateCommentId(id);
      if (status !== "hidden" && status !== "visible") {
        throw new ValidationError("Trạng thái bình luận không hợp lệ.", "status");
      }

      await deps.repository.setStatus(id, status, status === "hidden" ? validateHideReason(reason) : null);
    },
  };
}

export const adminCommentsService = createAdminCommentsService();
