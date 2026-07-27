export type CommentStatus = "visible" | "hidden";
export type ReportReason = "spam" | "harmful" | "personal_data" | "other";
export type RateLimitAction = "comment" | "report" | "admin_login";
export type ProgramSummary = {
  code: string;
  name: string;
  school: "HUST" | "NEU" | "FTU";
};

export type PublicComment = {
  id: string;
  programCode: string;
  displayName: string | null;
  bodyMarkdown: string;
  createdAt: string;
};

export type CommentCursor = { createdAt: string; id: string };
export type CommentPage = {
  comments: PublicComment[];
  nextCursor: string | null;
  visibleCount: number;
};
export type CommentCounts = Record<string, number>;

export type CreateCommentInput = {
  programCode: string;
  displayName: string | null;
  bodyMarkdown: string;
  honeypot: string;
  formStartedAt: number;
};

export type ReportCommentInput = {
  reason: ReportReason;
  detail: string | null;
  honeypot: string;
};

export class ValidationError extends Error {
  constructor(
    message: string,
    readonly field: string | null = null,
  ) {
    super(message);
    this.name = "ValidationError";
  }
}
