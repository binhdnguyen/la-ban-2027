"use client";

import { CheckCircle2, CircleAlert, Flag } from "lucide-react";
import { useState, type FormEvent } from "react";

import {
  CommentClientError,
  reportComment,
  type BrowserReportInput,
} from "@/components/program-comments/client";
import { MarkdownContent } from "@/components/program-comments/markdown-content";
import type { PublicComment, ReportReason } from "@/lib/comments/types";

const reportReasons: Array<{ value: ReportReason; label: string }> = [
  { value: "spam", label: "Rác hoặc quảng cáo" },
  { value: "harmful", label: "Gây hại hoặc quấy rối" },
  { value: "personal_data", label: "Tiết lộ dữ liệu cá nhân" },
  { value: "other", label: "Lý do khác" },
];

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

type CommentListProps = {
  comments: PublicComment[];
  nextCursor: string | null;
  isLoadingMore: boolean;
  loadMoreError: string;
  onLoadMore(): void;
  onStatusChange(message: string): void;
};

function reportErrorMessage(error: unknown): string {
  if (!(error instanceof CommentClientError)) {
    return "Không thể gửi báo cáo lúc này. Vui lòng thử lại.";
  }

  return error.retryAfterSeconds === undefined
    ? error.message
    : `${error.message} Thử lại sau ${error.retryAfterSeconds} giây.`;
}

function ReportControl({ commentId, onStatusChange }: { commentId: string; onStatusChange(message: string): void }) {
  const [reason, setReason] = useState<ReportReason>("spam");
  const [detail, setDetail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (accepted) return;
    if ([...detail].length > 500) {
      const message = "Chi tiết báo cáo không được quá 500 ký tự Unicode.";
      setError(message);
      onStatusChange(message);
      return;
    }

    const input: BrowserReportInput = { reason, detail, honeypot };
    setIsSubmitting(true);
    setError("");
    onStatusChange("Đang gửi báo cáo bình luận…");

    try {
      await reportComment(commentId, input);
      setAccepted(true);
      onStatusChange("Báo cáo đã được tiếp nhận. Bình luận vẫn hiển thị trong khi chờ xem xét.");
    } catch (reportError) {
      const message = reportErrorMessage(reportError);
      setError(message);
      onStatusChange(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <details className="comment-report">
      <summary>
        <Flag aria-hidden="true" />
        Báo cáo
      </summary>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={accepted || isSubmitting}>
          <legend>Lý do báo cáo</legend>
          <div className="comment-report__reasons">
            {reportReasons.map((option) => (
              <label key={option.value}>
                <input
                  type="radio"
                  name={`report-reason-${commentId}`}
                  value={option.value}
                  checked={reason === option.value}
                  onChange={() => setReason(option.value)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <label className="comment-report__detail">
            <span>Chi tiết <small>{reason === "other" ? "bắt buộc cho lý do khác" : "không bắt buộc"}</small></span>
            <textarea
              rows={3}
              required={reason === "other"}
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
            />
            <small>{[...detail].length}/500</small>
          </label>
          <label className="comment-honeypot" aria-hidden="true">
            Không điền trường này
            <input
              type="text"
              autoComplete="off"
              tabIndex={-1}
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </label>
          <button type="submit" disabled={accepted || isSubmitting}>
            {accepted ? "Đã gửi báo cáo" : isSubmitting ? "Đang gửi…" : "Gửi báo cáo"}
          </button>
        </fieldset>
        {accepted ? (
          <p className="comment-report__accepted">
            <CheckCircle2 aria-hidden="true" />
            <span>Đã tiếp nhận. Bình luận không bị ẩn tự động.</span>
          </p>
        ) : null}
        {error ? (
          <p className="comment-report__error" role="alert">
            <CircleAlert aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}
      </form>
    </details>
  );
}

export function CommentList({
  comments,
  nextCursor,
  isLoadingMore,
  loadMoreError,
  onLoadMore,
  onStatusChange,
}: CommentListProps) {
  return (
    <section className="comment-list" aria-label="Danh sách bình luận">
      <ol>
        {comments.map((comment) => (
          <li className="comment-item" key={comment.id}>
            <article>
              <header className="comment-item__meta">
                <strong className="comment-item__author">{comment.displayName ?? "Ẩn danh"}</strong>
                <time dateTime={comment.createdAt}>{dateFormatter.format(new Date(comment.createdAt))}</time>
              </header>
              <MarkdownContent markdown={comment.bodyMarkdown} />
              <ReportControl commentId={comment.id} onStatusChange={onStatusChange} />
            </article>
          </li>
        ))}
      </ol>

      {loadMoreError ? (
        <p className="comment-list__page-error" role="alert">
          <CircleAlert aria-hidden="true" />
          <span>{loadMoreError}</span>
        </p>
      ) : null}
      {nextCursor !== null ? (
        <button className="comment-list__more" type="button" disabled={isLoadingMore} onClick={onLoadMore}>
          {isLoadingMore ? "Đang tải…" : loadMoreError ? "Thử lại" : "Xem thêm"}
        </button>
      ) : null}
    </section>
  );
}
