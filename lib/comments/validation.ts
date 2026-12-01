import { isValidProgramCode } from "@/lib/comments/programs";
import {
  ValidationError,
  type CreateCommentInput,
  type ReportCommentInput,
  type ReportReason,
} from "@/lib/comments/types";

const MAX_DISPLAY_NAME_LENGTH = 60;
const MIN_BODY_LENGTH = 3;
const MAX_BODY_LENGTH = 10_000;
const MAX_REPORT_DETAIL_LENGTH = 500;
const MIN_FORM_AGE_MS = 1_500;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1_000;
const REPORT_REASONS: readonly ReportReason[] = ["spam", "harmful", "personal_data", "other"];

function unicodeLength(value: string): number {
  return [...value].length;
}

function normalizeText(value: string): string {
  return value.replaceAll("\r\n", "\n").trim();
}

function meaningfulText(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/g, "")
    .trim();
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ValidationError("Dữ liệu gửi lên không hợp lệ.");
  }

  return value as Record<string, unknown>;
}

function requiredString(value: unknown, field: string, label: string): string {
  if (typeof value !== "string") {
    throw new ValidationError(`${label} không hợp lệ.`, field);
  }

  return value;
}

function validateHoneypot(value: unknown): string {
  const honeypot = requiredString(value, "honeypot", "Trường chống spam");
  if (honeypot !== "") {
    throw new ValidationError("Yêu cầu bị từ chối.", "honeypot");
  }

  return honeypot;
}

export function validateCreateCommentInput(value: unknown): CreateCommentInput {
  const input = asRecord(value);
  const programCode = requiredString(input.programCode, "programCode", "Chương trình");
  if (!isValidProgramCode(programCode)) {
    throw new ValidationError("Chương trình không hợp lệ.", "programCode");
  }

  const displayName =
    input.displayName === undefined || input.displayName === null
      ? null
      : normalizeText(requiredString(input.displayName, "displayName", "Tên hiển thị"));
  if (displayName && unicodeLength(displayName) > MAX_DISPLAY_NAME_LENGTH) {
    throw new ValidationError("Tên hiển thị không được quá 60 ký tự Unicode.", "displayName");
  }

  const bodyMarkdown = normalizeText(requiredString(input.bodyMarkdown, "bodyMarkdown", "Nội dung"));
  if (unicodeLength(bodyMarkdown) < MIN_BODY_LENGTH) {
    throw new ValidationError("Nội dung phải có ít nhất 3 ký tự Unicode.", "bodyMarkdown");
  }
  if (unicodeLength(bodyMarkdown) > MAX_BODY_LENGTH) {
    throw new ValidationError("Nội dung không được vượt quá 10.000 ký tự Unicode.", "bodyMarkdown");
  }
  if (!meaningfulText(bodyMarkdown)) {
    throw new ValidationError("Nội dung phải có văn bản có ý nghĩa.", "bodyMarkdown");
  }

  const honeypot = validateHoneypot(input.honeypot);
  if (typeof input.formStartedAt !== "number" || !Number.isFinite(input.formStartedAt)) {
    throw new ValidationError("Thời điểm bắt đầu biểu mẫu không hợp lệ.", "formStartedAt");
  }

  const formAge = Date.now() - input.formStartedAt;
  if (formAge < MIN_FORM_AGE_MS || formAge > MAX_FORM_AGE_MS) {
    throw new ValidationError("Biểu mẫu được gửi vào thời điểm không hợp lệ.", "formStartedAt");
  }

  return {
    programCode,
    displayName: displayName || null,
    bodyMarkdown,
    honeypot,
    formStartedAt: input.formStartedAt,
  };
}

export function validateReportInput(value: unknown): ReportCommentInput {
  const input = asRecord(value);
  const reason = requiredString(input.reason, "reason", "Lý do báo cáo");
  if (!REPORT_REASONS.includes(reason as ReportReason)) {
    throw new ValidationError("Lý do báo cáo không hợp lệ.", "reason");
  }

  if (input.detail !== undefined && input.detail !== null && typeof input.detail !== "string") {
    throw new ValidationError("Chi tiết báo cáo không hợp lệ.", "detail");
  }
  const detail = input.detail === undefined || input.detail === null ? null : normalizeText(input.detail);
  if (detail && unicodeLength(detail) > MAX_REPORT_DETAIL_LENGTH) {
    throw new ValidationError("Chi tiết báo cáo không được quá 500 ký tự Unicode.", "detail");
  }
  if (reason === "other" && !detail) {
    throw new ValidationError("Vui lòng nhập chi tiết cho lý do khác.", "detail");
  }

  return {
    reason: reason as ReportReason,
    detail: detail || null,
    honeypot: validateHoneypot(input.honeypot),
  };
}
