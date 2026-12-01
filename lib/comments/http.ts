import "server-only";
import { AdminAuthorizationError } from "@/lib/comments/admin-auth";
import { RateLimitError } from "@/lib/comments/rate-limit";
import { RequestSecurityError } from "@/lib/comments/request-security";
import { CommentNotFoundError } from "@/lib/comments/service";
import { ValidationError } from "@/lib/comments/types";

function noStoreHeaders(headers?: HeadersInit): Headers {
  const result = new Headers(headers);
  result.set("Cache-Control", "no-store");
  return result;
}

export function jsonOk(data: unknown, init: ResponseInit = {}): Response {
  return Response.json(data, { ...init, headers: noStoreHeaders(init.headers) });
}

export function jsonError(
  code: string,
  message: string,
  status: number,
  field: string | null = null,
  headers?: HeadersInit,
): Response {
  return Response.json(
    {
      error: {
        code,
        message,
        ...(field ? { field } : {}),
      },
    },
    { status, headers: noStoreHeaders(headers) },
  );
}

export function handleAdminError(error: unknown): Response {
  if (error instanceof AdminAuthorizationError) {
    return jsonError("UNAUTHORIZED", "Không được phép.", 401);
  }

  if (error instanceof ValidationError) {
    return jsonError("VALIDATION_ERROR", error.message, 400, error.field);
  }

  if (error instanceof RequestSecurityError) {
    return jsonError("BAD_REQUEST", "Yêu cầu không hợp lệ.", 400);
  }

  if (error instanceof RateLimitError) {
    return jsonError(
      "RATE_LIMITED",
      "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
      429,
      null,
      { "Retry-After": String(error.retryAfterSeconds) },
    );
  }

  return jsonError(
    "COMMENTS_UNAVAILABLE",
    "Dịch vụ bình luận hiện không khả dụng. Vui lòng thử lại sau.",
    503,
  );
}

export function handleCommentsError(error: unknown): Response {
  if (error instanceof ValidationError) {
    return jsonError("VALIDATION_ERROR", error.message, 400, error.field);
  }

  if (error instanceof RequestSecurityError) {
    if (error.code === "BAD_ORIGIN") {
      return jsonError("BAD_ORIGIN", "Yêu cầu không được phép.", 403);
    }

    return jsonError("BAD_REQUEST", "Yêu cầu không hợp lệ.", 400);
  }

  if (error instanceof RateLimitError) {
    return jsonError(
      "RATE_LIMITED",
      "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
      429,
      null,
      { "Retry-After": String(error.retryAfterSeconds) },
    );
  }

  if (error instanceof CommentNotFoundError) {
    return jsonError("COMMENT_NOT_FOUND", "Không tìm thấy bình luận.", 404);
  }

  return jsonError(
    "COMMENTS_UNAVAILABLE",
    "Dịch vụ bình luận hiện không khả dụng. Vui lòng thử lại sau.",
    503,
  );
}
