"use client";

import { Eye, EyeOff, LogOut, RefreshCw, RotateCcw, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  type AdminComment,
  type AdminCommentFilter,
  type AdminCommentStatus,
  AdminClientError,
  fetchAdminComments,
  isAdminRequestAbort,
  logoutAdmin,
  updateAdminCommentStatus,
} from "@/components/program-comments/admin-client";
import { MarkdownContent } from "@/components/program-comments/markdown-content";

const REPORT_REASON_LABELS = {
  spam: "Spam",
  harmful: "Nội dung gây hại",
  personal_data: "Dữ liệu cá nhân",
  other: "Lý do khác",
} as const;

type ModerationClientProps = {
  programCodes: string[];
};

type ActionError = { id: string; message: string } | null;
type ActiveFilters = {
  status: AdminCommentFilter;
  programCode: string | null;
  generation: number;
};

function mergeComments(current: AdminComment[], incoming: AdminComment[]): AdminComment[] {
  const commentsById = new Map(current.map((comment) => [comment.id, comment]));
  for (const comment of incoming) commentsById.set(comment.id, comment);
  return [...commentsById.values()];
}

function timeLabel(value: string | null): string {
  if (!value) return "Không rõ thời điểm";
  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) return "Không rõ thời điểm";

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(timestamp);
}

function unavailableMessage(error: unknown): string {
  if (error instanceof AdminClientError && error.code === "RATE_LIMITED") {
    return error.retryAfterSeconds === undefined
      ? "Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ rồi thử lại."
      : `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${error.retryAfterSeconds} giây.`;
  }
  return "Dịch vụ bình luận hiện không khả dụng. Vui lòng thử lại sau.";
}

export function ModerationClient({ programCodes }: ModerationClientProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<AdminCommentFilter>("all");
  const [programFilter, setProgramFilter] = useState<string | null>(null);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [hideReasons, setHideReasons] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState<ActionError>(null);
  const activeActionIdsRef = useRef(new Set<string>());
  const [activeActionIds, setActiveActionIds] = useState<ReadonlySet<string>>(() => new Set());
  const [restoreConfirmationId, setRestoreConfirmationId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const requestIdRef = useRef(0);
  const requestControllerRef = useRef<AbortController | null>(null);
  const filtersRef = useRef<ActiveFilters>({ status: "all", programCode: null, generation: 0 });

  const loadPage = useCallback(
    async (filters: ActiveFilters, cursor: string | null, append: boolean) => {
      requestControllerRef.current?.abort();
      const controller = new AbortController();
      requestControllerRef.current = controller;
      const requestId = ++requestIdRef.current;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setComments([]);
        setNextCursor(null);
      }
      setPageError(null);

      try {
        const page = await fetchAdminComments(filters.status, filters.programCode, cursor, controller.signal);
        if (requestId !== requestIdRef.current || filters.generation !== filtersRef.current.generation) return;

        setComments((current) => (append ? mergeComments(current, page.comments) : page.comments));
        setNextCursor(page.nextCursor);
      } catch (error) {
        if (
          isAdminRequestAbort(error) ||
          requestId !== requestIdRef.current ||
          filters.generation !== filtersRef.current.generation
        ) return;
        if (error instanceof AdminClientError && error.code === "UNAUTHORIZED") {
          router.refresh();
          return;
        }
        setPageError(unavailableMessage(error));
      } finally {
        if (requestId === requestIdRef.current && filters.generation === filtersRef.current.generation) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [router],
  );

  function startReplacementLoad(status: AdminCommentFilter, programCode: string | null) {
    requestControllerRef.current?.abort();
    ++requestIdRef.current;
    const filters: ActiveFilters = {
      status,
      programCode,
      generation: filtersRef.current.generation + 1,
    };
    filtersRef.current = filters;
    setComments([]);
    setNextCursor(null);
    setLoadingMore(false);
    setLoading(true);
    setPageError(null);
    setActionError(null);
    setRestoreConfirmationId(null);
    setStatusFilter(status);
    setProgramFilter(programCode);
    void loadPage(filters, null, false);
  }

  function reloadCurrentFilter() {
    const filters = filtersRef.current;
    void loadPage(filters, null, false);
  }

  useEffect(() => {
    const initialFilters = filtersRef.current;
    queueMicrotask(() => {
      if (filtersRef.current === initialFilters) void loadPage(initialFilters, null, false);
    });
    return () => requestControllerRef.current?.abort();
  }, [loadPage]);

  async function changeStatus(comment: AdminComment, status: AdminCommentStatus, reason?: string) {
    if (activeActionIdsRef.current.has(comment.id)) return;
    activeActionIdsRef.current.add(comment.id);
    setActiveActionIds(new Set(activeActionIdsRef.current));
    setActionError(null);

    try {
      await updateAdminCommentStatus(comment.id, status, reason);
      setHideReasons((current) => ({ ...current, [comment.id]: "" }));
      setRestoreConfirmationId(null);
      // Re-read the current filter after server confirmation. This avoids both optimistic
      // moderation and applying a completed mutation through a stale filter closure.
      reloadCurrentFilter();
    } catch (error) {
      if (error instanceof AdminClientError && error.code === "UNAUTHORIZED") {
        router.refresh();
        return;
      }
      if (error instanceof AdminClientError && error.code === "VALIDATION_ERROR") {
        setActionError({ id: comment.id, message: error.message || "Kiểm tra lại thông tin kiểm duyệt." });
      } else {
        setActionError({ id: comment.id, message: unavailableMessage(error) });
      }
    } finally {
      activeActionIdsRef.current.delete(comment.id);
      setActiveActionIds(new Set(activeActionIdsRef.current));
    }
  }

  function handleHide(event: FormEvent<HTMLFormElement>, comment: AdminComment) {
    event.preventDefault();
    const reason = hideReasons[comment.id]?.trim() ?? "";
    if (!reason) {
      setActionError({ id: comment.id, message: "Nhập lý do trước khi ẩn bình luận." });
      return;
    }
    void changeStatus(comment, "hidden", reason);
  }

  async function handleLogout() {
    setLoggingOut(true);
    setPageError(null);
    try {
      await logoutAdmin();
      router.refresh();
    } catch (error) {
      setPageError(unavailableMessage(error));
      setLoggingOut(false);
    }
  }

  return (
    <section className="moderation-console" aria-labelledby="moderation-title">
      <div className="moderation-toolbar">
        <div>
          <p className="eyebrow">Hàng đợi kiểm duyệt</p>
          <h2 id="moderation-title">Bình luận theo chương trình</h2>
        </div>
        <div className="moderation-toolbar__controls">
          <label>
            <span>Trạng thái</span>
            <select
              value={statusFilter}
              onChange={(event) => startReplacementLoad(event.target.value as AdminCommentFilter, filtersRef.current.programCode)}
            >
              <option value="all">Tất cả</option>
              <option value="visible">Đang hiển thị</option>
              <option value="hidden">Đã ẩn</option>
              <option value="reported">Có báo cáo</option>
            </select>
          </label>
          <label>
            <span>Chương trình</span>
            <select
              value={programFilter ?? ""}
              onChange={(event) => startReplacementLoad(filtersRef.current.status, event.target.value || null)}
            >
              <option value="">Tất cả chương trình</option>
              {programCodes.map((programCode) => (
                <option key={programCode} value={programCode}>
                  {programCode}
                </option>
              ))}
            </select>
          </label>
          <button className="button button--ghost moderation-toolbar__logout" type="button" onClick={handleLogout} disabled={loggingOut}>
            <LogOut aria-hidden="true" />
            {loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}
          </button>
        </div>
      </div>

      {pageError ? (
        <div className="moderation-feedback moderation-feedback--error" role="alert">
          <ShieldAlert aria-hidden="true" />
          <p>{pageError}</p>
          <button type="button" onClick={reloadCurrentFilter} disabled={loading}>
            Thử lại
          </button>
        </div>
      ) : null}

      <div className="moderation-list" aria-live="polite" aria-busy={loading}>
        {loading ? <p className="moderation-state">Đang tải bình luận…</p> : null}
        {!loading && !pageError && comments.length === 0 ? (
          <p className="moderation-state">Không có bình luận phù hợp với bộ lọc hiện tại.</p>
        ) : null}
        {comments.map((comment) => {
          const actionErrorForComment = actionError?.id === comment.id ? actionError.message : null;
          const isActing = activeActionIds.has(comment.id);
          const showingRestoreConfirmation = restoreConfirmationId === comment.id;
          return (
            <article className="moderation-card" key={comment.id}>
              <header className="moderation-card__header">
                <div className="moderation-card__identity">
                  <p className="eyebrow">{comment.programCode}</p>
                  <h3>{comment.displayName?.trim() || "Người dùng ẩn danh"}</h3>
                  <time dateTime={comment.createdAt}>Đăng lúc {timeLabel(comment.createdAt)}</time>
                </div>
                <span className={`moderation-status moderation-status--${comment.status}`}>
                  {comment.status === "visible" ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
                  {comment.status === "visible" ? "Đang hiển thị" : "Đã ẩn"}
                </span>
              </header>

              <MarkdownContent markdown={comment.bodyMarkdown} />
              <details className="moderation-raw-markdown">
                <summary>Markdown gốc</summary>
                <pre>{comment.bodyMarkdown}</pre>
              </details>

              {comment.status === "hidden" && (comment.hiddenAt || comment.hiddenReason) ? (
                <dl className="moderation-hidden-meta">
                  {comment.hiddenAt ? (
                    <div>
                      <dt>Ẩn lúc</dt>
                      <dd><time dateTime={comment.hiddenAt}>{timeLabel(comment.hiddenAt)}</time></dd>
                    </div>
                  ) : null}
                  {comment.hiddenReason ? (
                    <div>
                      <dt>Lý do ẩn</dt>
                      <dd>{comment.hiddenReason}</dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}

              <section className="moderation-reports" aria-label="Thông tin báo cáo">
                <strong>{comment.reportCount} báo cáo</strong>
                {comment.reportReasons.length > 0 ? (
                  <ul>
                    {comment.reportReasons.map((reason) => <li key={reason}>{REPORT_REASON_LABELS[reason]}</li>)}
                  </ul>
                ) : (
                  <p>Chưa có lý do báo cáo.</p>
                )}
              </section>

              <section className="moderation-actions" aria-label={`Thao tác với bình luận của ${comment.displayName?.trim() || "người dùng ẩn danh"}`}>
                {comment.status === "visible" ? (
                  <form onSubmit={(event) => handleHide(event, comment)}>
                    <label htmlFor={`hide-reason-${comment.id}`}>Lý do ẩn bình luận</label>
                    <input
                      id={`hide-reason-${comment.id}`}
                      value={hideReasons[comment.id] ?? ""}
                      onChange={(event) => setHideReasons((current) => ({ ...current, [comment.id]: event.target.value }))}
                      maxLength={500}
                      required
                      disabled={isActing}
                      aria-invalid={Boolean(actionErrorForComment)}
                    />
                    <button type="submit" disabled={isActing}>
                      <EyeOff aria-hidden="true" />
                      {isActing ? "Đang ẩn…" : "Ẩn bình luận"}
                    </button>
                  </form>
                ) : showingRestoreConfirmation ? (
                  <div className="moderation-restore-confirmation" role="status">
                    <p>Khôi phục bình luận này để hiển thị công khai?</p>
                    <div>
                      <button type="button" onClick={() => void changeStatus(comment, "visible")} disabled={isActing}>
                        <RotateCcw aria-hidden="true" />
                        {isActing ? "Đang khôi phục…" : "Xác nhận khôi phục"}
                      </button>
                      <button type="button" onClick={() => setRestoreConfirmationId(null)} disabled={isActing}>Hủy</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setRestoreConfirmationId(comment.id)} disabled={isActing}>
                    <RotateCcw aria-hidden="true" />
                    Khôi phục bình luận
                  </button>
                )}
                {actionErrorForComment ? <p className="moderation-action-error" role="alert">{actionErrorForComment}</p> : null}
              </section>
            </article>
          );
        })}
      </div>

      {nextCursor ? (
        <button
          className="moderation-more"
          type="button"
          onClick={() => void loadPage(filtersRef.current, nextCursor, true)}
          disabled={loadingMore}
        >
          <RefreshCw aria-hidden="true" />
          {loadingMore ? "Đang tải thêm…" : "Tải thêm bình luận"}
        </button>
      ) : null}
    </section>
  );
}
