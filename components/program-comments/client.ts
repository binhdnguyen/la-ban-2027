import type {
  CommentCounts,
  CommentPage,
  PublicComment,
  ReportReason,
} from "@/lib/comments/types";

export type BrowserCreateCommentInput = {
  programCode: string;
  displayName: string;
  bodyMarkdown: string;
  honeypot: string;
  formStartedAt: number;
};

export type BrowserReportInput = {
  reason: ReportReason;
  detail: string;
  honeypot: string;
};

type ApiErrorPayload = {
  error?: {
    code?: unknown;
    message?: unknown;
    field?: unknown;
  };
};

export class CommentClientError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly field: string | null,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "CommentClientError";
  }
}

function retryAfterSeconds(response: Response): number | undefined {
  const value = response.headers.get("Retry-After");
  if (!value) return undefined;

  const seconds = Number.parseInt(value, 10);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

export function isCommentRequestAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

async function requestJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(input, init);
  } catch (error) {
    if (isCommentRequestAbort(error)) throw error;

    throw new CommentClientError(
      "Dịch vụ bình luận hiện không khả dụng. Vui lòng thử lại sau.",
      "COMMENTS_UNAVAILABLE",
      null,
    );
  }

  let payload: T | ApiErrorPayload | null;
  try {
    payload = (await response.json()) as T | ApiErrorPayload;
  } catch (error) {
    if (isCommentRequestAbort(error)) throw error;
    payload = null;
  }

  if (!response.ok) {
    const apiError = payload && typeof payload === "object" ? (payload as ApiErrorPayload).error : undefined;
    const code = typeof apiError?.code === "string" ? apiError.code : "COMMENTS_UNAVAILABLE";
    const message =
      typeof apiError?.message === "string"
        ? apiError.message
        : "Dịch vụ bình luận hiện không khả dụng. Vui lòng thử lại sau.";
    const field = typeof apiError?.field === "string" ? apiError.field : null;

    throw new CommentClientError(message, code, field, retryAfterSeconds(response));
  }

  if (payload === null) {
    throw new CommentClientError(
      "Phản hồi từ dịch vụ bình luận không hợp lệ.",
      "INVALID_RESPONSE",
      null,
    );
  }

  return payload as T;
}

export async function fetchCommentCounts(signal?: AbortSignal): Promise<CommentCounts> {
  const result = await requestJson<{ counts: CommentCounts }>("/api/comments/counts", {
    cache: "no-store",
    signal,
  });
  return result.counts;
}

export async function fetchComments(
  programCode: string,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<CommentPage> {
  const searchParams = new URLSearchParams({ program: programCode });
  if (cursor) searchParams.set("cursor", cursor);

  return requestJson<CommentPage>(`/api/comments?${searchParams.toString()}`, {
    cache: "no-store",
    signal,
  });
}

export async function publishComment(
  input: BrowserCreateCommentInput,
): Promise<{ comment: PublicComment; visibleCount: number }> {
  return requestJson<{ comment: PublicComment; visibleCount: number }>("/api/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function reportComment(id: string, input: BrowserReportInput): Promise<void> {
  await requestJson<{ accepted: true }>(`/api/comments/${encodeURIComponent(id)}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}
