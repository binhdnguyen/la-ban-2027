import type { CommentCursor } from "@/lib/comments/types";
import { ValidationError } from "@/lib/comments/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function invalidCursor(): never {
  throw new ValidationError("Cursor không hợp lệ.", "cursor");
}

export function encodeCommentCursor(cursor: CommentCursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

export function decodeCommentCursor(value: string | null): CommentCursor | null {
  if (value === null) {
    return null;
  }

  try {
    const cursor: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      !cursor ||
      typeof cursor !== "object" ||
      Array.isArray(cursor) ||
      !("createdAt" in cursor) ||
      !("id" in cursor) ||
      typeof cursor.createdAt !== "string" ||
      typeof cursor.id !== "string" ||
      !Number.isFinite(Date.parse(cursor.createdAt)) ||
      !UUID_PATTERN.test(cursor.id)
    ) {
      return invalidCursor();
    }

    return { createdAt: cursor.createdAt, id: cursor.id };
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }
    return invalidCursor();
  }
}
