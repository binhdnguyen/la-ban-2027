"use client";

import { CircleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";

import { MarkdownContent } from "@/components/program-comments/markdown-content";
import {
  CommentClientError,
  publishComment,
  type BrowserCreateCommentInput,
} from "@/components/program-comments/client";
import type { PublicComment } from "@/lib/comments/types";

const MAX_DISPLAY_NAME_LENGTH = 60;
const MAX_BODY_LENGTH = 10_000;

type Draft = {
  displayName: string;
  bodyMarkdown: string;
};

type CommentFormProps = {
  programCode: string;
  onPublished(result: { comment: PublicComment; visibleCount: number }): void;
  onStatusChange(message: string): void;
};

function countCharacters(value: string): number {
  return [...value].length;
}

function describeError(error: unknown): string {
  if (!(error instanceof CommentClientError)) {
    return "Không thể đăng bình luận lúc này. Bản nháp vẫn được giữ lại.";
  }

  if (error.retryAfterSeconds !== undefined) {
    return `${error.message} Thử lại sau ${error.retryAfterSeconds} giây. Bản nháp vẫn được giữ lại.`;
  }

  return `${error.message} Bản nháp vẫn được giữ lại.`;
}

export function CommentForm({ programCode, onPublished, onStatusChange }: CommentFormProps) {
  const [draft, setDraft] = useState<Draft>({ displayName: "", bodyMarkdown: "" });
  const [honeypot, setHoneypot] = useState("");
  const [formStartedAt, setFormStartedAt] = useState(() => Date.now());
  const [mobilePane, setMobilePane] = useState<"compose" | "preview">("compose");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const displayNameCount = countCharacters(draft.displayName);
  const bodyCount = countCharacters(draft.bodyMarkdown);

  function updateDraft(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextFieldErrors: Record<string, string> = {};
    if (displayNameCount > MAX_DISPLAY_NAME_LENGTH) {
      nextFieldErrors.displayName = "Tên hiển thị không được quá 60 ký tự Unicode.";
    }
    if (bodyCount < 3) {
      nextFieldErrors.bodyMarkdown = "Nội dung phải có ít nhất 3 ký tự Unicode.";
    } else if (bodyCount > MAX_BODY_LENGTH) {
      nextFieldErrors.bodyMarkdown = "Nội dung không được vượt quá 10.000 ký tự Unicode.";
    }
    if (Object.keys(nextFieldErrors).length > 0) {
      const message = "Kiểm tra lại các trường được đánh dấu. Bản nháp vẫn được giữ lại.";
      setFieldErrors(nextFieldErrors);
      setSubmitError(message);
      onStatusChange(message);
      return;
    }

    const submittedProgramCode = programCode;
    const submittedBodyMarkdown = draft.bodyMarkdown;
    const input: BrowserCreateCommentInput = {
      programCode: submittedProgramCode,
      displayName: draft.displayName,
      bodyMarkdown: submittedBodyMarkdown,
      honeypot,
      formStartedAt,
    };

    setIsSubmitting(true);
    setFieldErrors({});
    setSubmitError("");
    onStatusChange("Đang đăng bình luận…");

    try {
      const result = await publishComment(input);
      setDraft((current) =>
        current.bodyMarkdown === submittedBodyMarkdown ? { ...current, bodyMarkdown: "" } : current,
      );
      setHoneypot("");
      setFormStartedAt(Date.now());
      setMobilePane("compose");
      onPublished(result);
      onStatusChange("Bình luận đã được đăng.");
    } catch (error) {
      let message = describeError(error);
      if (error instanceof CommentClientError && error.field === "formStartedAt") {
        setFormStartedAt(Date.now());
        message = `${error.message} Biểu mẫu đã được làm mới; vui lòng chờ một chút rồi thử lại. Bản nháp vẫn được giữ lại.`;
      } else if (error instanceof CommentClientError && error.field) {
        setFieldErrors({ [error.field]: error.message });
      }
      setSubmitError(message);
      onStatusChange(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const displayNameError = fieldErrors.displayName;
  const bodyError = fieldErrors.bodyMarkdown;

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <div className="comment-form__heading">
        <div>
          <p className="eyebrow">GÓC NGƯỜI ĐỌC</p>
          <h3>Viết bình luận</h3>
        </div>
        <p>Markdown được hỗ trợ và sẽ được lọc an toàn trước khi hiển thị.</p>
      </div>

      <div className="comment-form__mobile-tabs" role="tablist" aria-label="Chọn chế độ soạn bình luận">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "compose"}
          aria-controls="comment-compose-pane"
          onClick={() => setMobilePane("compose")}
        >
          Soạn
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "preview"}
          aria-controls="comment-preview-pane"
          onClick={() => setMobilePane("preview")}
        >
          Xem trước
        </button>
      </div>

      <div className="comment-form__workspace" data-mobile-pane={mobilePane}>
        <div className="comment-form__compose" id="comment-compose-pane" role="tabpanel">
          <label className="comment-field" htmlFor="comment-display-name">
            <span>Tên hiển thị <small>không bắt buộc</small></span>
            <input
              id="comment-display-name"
              name="displayName"
              type="text"
              autoComplete="name"
              value={draft.displayName}
              aria-invalid={Boolean(displayNameError)}
              aria-describedby={`comment-name-count${displayNameError ? " comment-name-error" : ""}`}
              onChange={(event) => {
                updateDraft({ displayName: event.target.value });
                setFieldErrors((current) => ({ ...current, displayName: "" }));
              }}
            />
            <small className="comment-field__counter" id="comment-name-count">
              {displayNameCount}/{MAX_DISPLAY_NAME_LENGTH}
            </small>
            {displayNameError ? <span className="comment-field__error" id="comment-name-error">{displayNameError}</span> : null}
          </label>

          <label className="comment-field" htmlFor="comment-body">
            <span>Nội dung</span>
            <textarea
              id="comment-body"
              name="bodyMarkdown"
              required
              rows={10}
              value={draft.bodyMarkdown}
              aria-invalid={Boolean(bodyError)}
              aria-describedby={`comment-body-count${bodyError ? " comment-body-error" : ""}`}
              onChange={(event) => {
                updateDraft({ bodyMarkdown: event.target.value });
                setFieldErrors((current) => ({ ...current, bodyMarkdown: "" }));
              }}
            />
            <small className="comment-field__counter" id="comment-body-count">
              {bodyCount.toLocaleString("vi-VN")}/{MAX_BODY_LENGTH.toLocaleString("vi-VN")}
            </small>
            {bodyError ? <span className="comment-field__error" id="comment-body-error">{bodyError}</span> : null}
          </label>
        </div>

        <section className="comment-form__preview" id="comment-preview-pane" role="tabpanel" aria-label="Bản xem trước bình luận">
          <span className="comment-form__preview-label">BẢN XEM TRƯỚC</span>
          {draft.bodyMarkdown.trim() ? (
            <MarkdownContent markdown={draft.bodyMarkdown} />
          ) : (
            <p className="comment-form__preview-empty">Nội dung xem trước sẽ xuất hiện ở đây.</p>
          )}
        </section>
      </div>

      <label className="comment-honeypot" aria-hidden="true">
        Không điền trường này
        <input
          name="website"
          type="text"
          autoComplete="off"
          tabIndex={-1}
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </label>

      <div className="comment-form__actions">
        <p>Không đăng dữ liệu cá nhân hoặc nội dung gây hại.</p>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Đang đăng…" : "Đăng bình luận"}
        </button>
      </div>
      {submitError ? (
        <p className="comment-form__error" role="alert">
          <CircleAlert aria-hidden="true" />
          <span>{submitError}</span>
        </p>
      ) : null}
    </form>
  );
}
