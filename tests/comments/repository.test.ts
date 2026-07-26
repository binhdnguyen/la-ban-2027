import { expect, it } from "vitest";
import { mapCommentCursorRow, mapPublicCommentRow } from "@/lib/comments/repository";

it("maps a snake_case row to a public comment", () => {
  expect(
    mapPublicCommentRow({
      id: "11111111-1111-4111-8111-111111111111",
      program_code: "IT-E7",
      display_name: null,
      body_markdown: "Một nhận xét hữu ích.",
      created_at: new Date("2026-07-26T12:30:00.000Z"),
    }),
  ).toEqual({
    id: "11111111-1111-4111-8111-111111111111",
    programCode: "IT-E7",
    displayName: null,
    bodyMarkdown: "Một nhận xét hữu ích.",
    createdAt: "2026-07-26T12:30:00.000Z",
  });
});

it("preserves a database timestamp string for a pagination cursor", () => {
  expect(
    mapCommentCursorRow({
      id: "11111111-1111-4111-8111-111111111111",
      created_at: "2026-07-26T12:30:00.123456Z",
    }),
  ).toEqual({
    id: "11111111-1111-4111-8111-111111111111",
    createdAt: "2026-07-26T12:30:00.123456Z",
  });
});
