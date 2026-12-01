import { describe, expect, it } from "vitest";
import {
  validateCreateCommentInput,
  validateReportInput,
} from "@/lib/comments/validation";

const valid = {
  programCode: "IT-E7",
  displayName: "  Bình  ",
  bodyMarkdown: "  **Một nhận xét có ích.**\r\n",
  honeypot: "",
  formStartedAt: Date.now() - 4_000,
};

describe("validateCreateCommentInput", () => {
  it("normalizes a valid payload", () => {
    expect(validateCreateCommentInput(valid)).toMatchObject({
      programCode: "IT-E7",
      displayName: "Bình",
      bodyMarkdown: "**Một nhận xét có ích.**",
    });
  });

  it("stores a blank name as null", () => {
    expect(validateCreateCommentInput({ ...valid, displayName: "   " }).displayName).toBeNull();
  });

  it("stores an omitted name as null", () => {
    expect(
      validateCreateCommentInput({
        programCode: valid.programCode,
        bodyMarkdown: valid.bodyMarkdown,
        honeypot: valid.honeypot,
        formStartedAt: valid.formStartedAt,
      }).displayName,
    ).toBeNull();
  });

  it("stores a null name as null", () => {
    expect(validateCreateCommentInput({ ...valid, displayName: null }).displayName).toBeNull();
  });

  it.each(["a", "ab"])("rejects content shorter than 3 Unicode code points: %s", (bodyMarkdown) => {
    expect(() => validateCreateCommentInput({ ...valid, bodyMarkdown })).toThrowError(/3/i);
  });

  it.each(["**  **", "___", "` `"])(
    "rejects content without meaningful text: %s",
    (bodyMarkdown) => {
      expect(() => validateCreateCommentInput({ ...valid, bodyMarkdown })).toThrowError(
        /nội dung/i,
      );
    },
  );

  it("rejects an unknown program", () => {
    expect(() => validateCreateCommentInput({ ...valid, programCode: "UNKNOWN" })).toThrowError(
      /chương trình/i,
    );
  });

  it("rejects names over 60 Unicode code points", () => {
    expect(() => validateCreateCommentInput({ ...valid, displayName: "ạ".repeat(61) })).toThrowError(
      /60/i,
    );
  });

  it("rejects bodies over 10,000 Unicode code points", () => {
    expect(() => validateCreateCommentInput({ ...valid, bodyMarkdown: "a".repeat(10_001) })).toThrowError(
      /10.000/i,
    );
  });
});

describe("validateReportInput", () => {
  it("accepts a supported reason and trims detail", () => {
    expect(validateReportInput({ reason: "spam", detail: "  lặp lại  ", honeypot: "" })).toEqual({
      reason: "spam",
      detail: "lặp lại",
      honeypot: "",
    });
  });

  it("normalizes an omitted detail to null for a standard reason", () => {
    expect(validateReportInput({ reason: "spam", honeypot: "" })).toEqual({
      reason: "spam",
      detail: null,
      honeypot: "",
    });
  });

  it("normalizes an explicit null detail to null for a standard reason", () => {
    expect(validateReportInput({ reason: "harmful", detail: null, honeypot: "" })).toEqual({
      reason: "harmful",
      detail: null,
      honeypot: "",
    });
  });

  it("requires a nonempty detail when the reason is other", () => {
    expect(() => validateReportInput({ reason: "other", honeypot: "" })).toThrowError(
      /vui lòng nhập chi tiết/i,
    );
  });

  it("rejects an unsupported reason", () => {
    expect(() => validateReportInput({ reason: "dislike", detail: "", honeypot: "" })).toThrow();
  });
});
