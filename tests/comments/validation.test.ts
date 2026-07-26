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

  it("rejects an unsupported reason", () => {
    expect(() => validateReportInput({ reason: "dislike", detail: "", honeypot: "" })).toThrow();
  });
});
