import "server-only";
import { decodeCommentCursor } from "@/lib/comments/cursor";
import { getProgramCodes, isValidProgramCode } from "@/lib/comments/programs";
import { commentsRepository } from "@/lib/comments/repository";
import { consumeRateLimit } from "@/lib/comments/rate-limit";
import { getVisitorKey } from "@/lib/comments/request-security";
import type { CommentCounts, CommentPage, PublicComment } from "@/lib/comments/types";
import { ValidationError } from "@/lib/comments/types";
import { validateCreateCommentInput, validateReportInput } from "@/lib/comments/validation";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PublicCommentsRepository = Pick<
  typeof commentsRepository,
  "countAllVisible" | "listVisible" | "countVisible" | "insertVisible" | "insertReport"
>;

type CommentsServiceDependencies = {
  repository: PublicCommentsRepository;
  consumeRateLimit: typeof consumeRateLimit;
  getVisitorKey: typeof getVisitorKey;
};

const defaultDependencies: CommentsServiceDependencies = {
  repository: commentsRepository,
  consumeRateLimit,
  getVisitorKey,
};

export class CommentNotFoundError extends Error {
  constructor() {
    super("COMMENT_NOT_FOUND");
    this.name = "CommentNotFoundError";
  }
}

function validateProgramCode(programCode: string): void {
  if (!isValidProgramCode(programCode)) {
    throw new ValidationError("Chương trình không hợp lệ.", "programCode");
  }
}

function validateCommentId(commentId: string): void {
  if (!UUID_PATTERN.test(commentId)) {
    throw new ValidationError("Bình luận không hợp lệ.", "commentId");
  }
}

export function createCommentsService(deps: CommentsServiceDependencies = defaultDependencies) {
  return {
    async getCounts(): Promise<CommentCounts> {
      const counts = Object.fromEntries(getProgramCodes().map((programCode) => [programCode, 0])) as CommentCounts;
      const repositoryCounts = await deps.repository.countAllVisible();

      for (const [programCode, count] of Object.entries(repositoryCounts)) {
        if (programCode in counts) {
          counts[programCode] = count;
        }
      }

      return counts;
    },

    async list(programCode: string, cursorValue: string | null): Promise<CommentPage> {
      validateProgramCode(programCode);
      const cursor = decodeCommentCursor(cursorValue);
      const [page, visibleCount] = await Promise.all([
        deps.repository.listVisible(programCode, cursor),
        deps.repository.countVisible(programCode),
      ]);

      return { ...page, visibleCount };
    },

    async publish(
      request: Request,
      rawInput: unknown,
    ): Promise<{ comment: PublicComment; visibleCount: number }> {
      const input = validateCreateCommentInput(rawInput);
      const visitorKey = deps.getVisitorKey(request);
      await deps.consumeRateLimit("comment", visitorKey);

      const comment = await deps.repository.insertVisible({
        programCode: input.programCode,
        displayName: input.displayName,
        bodyMarkdown: input.bodyMarkdown,
      });
      const visibleCount = await deps.repository.countVisible(input.programCode);

      return { comment, visibleCount };
    },

    async report(request: Request, commentId: string, rawInput: unknown): Promise<{ accepted: true }> {
      validateCommentId(commentId);
      const input = validateReportInput(rawInput);
      const visitorKey = deps.getVisitorKey(request);
      await deps.consumeRateLimit("report", visitorKey);

      const result = await deps.repository.insertReport({
        commentId,
        reason: input.reason,
        detail: input.detail,
        reporterKeyHash: visitorKey,
      });
      if (!result.reportable) {
        throw new CommentNotFoundError();
      }

      return { accepted: true };
    },
  };
}

export const commentsService = createCommentsService();
