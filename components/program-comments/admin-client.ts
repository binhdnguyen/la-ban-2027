export type AdminCommentStatus = "visible" | "hidden";
export type AdminCommentFilter = "all" | AdminCommentStatus | "reported";
export type AdminReportReason = "spam" | "harmful" | "personal_data" | "other";

export type AdminComment = {
  id: string;
  programCode: string;
  displayName: string | null;
  bodyMarkdown: string;
  createdAt: string;
  status: AdminCommentStatus;
  hiddenAt: string | null;
  hiddenReason: string | null;
  reportCount: number;
  reportReasons: AdminReportReason[];
};

export type AdminCommentPage = {
  comments: AdminComment[];
  nextCursor: string | null;
};

type ApiErrorPayload = {
  error?: {
    code?: unknown;
    message?: unknown;
    field?: unknown;
  };
};

export class AdminClientError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly field: string | null,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "AdminClientError";
  }
}

function retryAfterSeconds(response: Response): number | undefined {
  const value = response.headers.get("Retry-After");
  const seconds = value ? Number.parseInt(value, 10) : Number.NaN;
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

export function isAdminRequestAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

async function requestAdminJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(input, init);
  } catch (error) {
    if (isAdminRequestAbort(error)) throw error;
    throw new AdminClientError("", "COMMENTS_UNAVAILABLE", null);
  }

  let payload: T | ApiErrorPayload | null = null;
  try {
    payload = (await response.json()) as T | ApiErrorPayload;
  } catch {
    // A non-JSON response is treated as an unavailable service below.
  }

  if (!response.ok) {
    const apiError = payload && typeof payload === "object" ? (payload as ApiErrorPayload).error : undefined;
    throw new AdminClientError(
      typeof apiError?.message === "string" ? apiError.message : "",
      typeof apiError?.code === "string" ? apiError.code : "COMMENTS_UNAVAILABLE",
      typeof apiError?.field === "string" ? apiError.field : null,
      retryAfterSeconds(response),
    );
  }

  if (payload === null) {
    throw new AdminClientError("", "COMMENTS_UNAVAILABLE", null);
  }

  return payload as T;
}

export async function loginAdmin(password: string): Promise<void> {
  await requestAdminJson<{ authenticated: true }>("/api/admin/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

export async function logoutAdmin(): Promise<void> {
  await requestAdminJson<{ authenticated: false }>("/api/admin/session", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
}

export async function fetchAdminComments(
  status: AdminCommentFilter,
  programCode: string | null,
  cursor: string | null,
  signal?: AbortSignal,
): Promise<AdminCommentPage> {
  const searchParams = new URLSearchParams({ status });
  if (programCode) searchParams.set("program", programCode);
  if (cursor) searchParams.set("cursor", cursor);

  return requestAdminJson<AdminCommentPage>(`/api/admin/comments?${searchParams.toString()}`, {
    cache: "no-store",
    signal,
  });
}

export async function updateAdminCommentStatus(
  id: string,
  status: AdminCommentStatus,
  reason?: string,
): Promise<void> {
  await requestAdminJson<{ updated: true }>(`/api/admin/comments/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(status === "hidden" ? { status, reason } : { status }),
  });
}
