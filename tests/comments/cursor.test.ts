import { expect, it } from "vitest";
import { decodeCommentCursor, encodeCommentCursor } from "@/lib/comments/cursor";

it("round-trips an opaque cursor", () => {
  const cursor = { createdAt: "2026-07-26T12:30:00.000Z", id: "11111111-1111-4111-8111-111111111111" };
  expect(decodeCommentCursor(encodeCommentCursor(cursor))).toEqual(cursor);
});

it("rejects malformed cursor input", () => {
  expect(() => decodeCommentCursor("not-base64-json")).toThrowError(/cursor/i);
});
