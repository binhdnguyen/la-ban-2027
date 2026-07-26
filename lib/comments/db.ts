import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { getCommentsEnv } from "@/lib/comments/env";

let sql: NeonQueryFunction<false, false> | null = null;

export function getCommentsSql() {
  sql ??= neon(getCommentsEnv().databaseUrl);
  return sql;
}
