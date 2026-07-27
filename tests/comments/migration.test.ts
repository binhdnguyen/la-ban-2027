import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

it("defines the idempotent program-comments schema", () => {
  const sql = readFileSync(resolve(process.cwd(), "db/migrations/001_program_comments.sql"), "utf8");

  expect(sql).toContain("CREATE EXTENSION IF NOT EXISTS pgcrypto");
  expect(sql).toContain("CREATE TABLE IF NOT EXISTS program_comments");
  expect(sql).toContain("CHECK (status IN ('visible', 'hidden'))");
  expect(sql).toContain("CREATE TABLE IF NOT EXISTS comment_reports");
  expect(sql).toContain("UNIQUE (comment_id, reporter_key_hash)");
  expect(sql).toContain("CREATE TABLE IF NOT EXISTS comment_rate_limit_buckets");
  expect(sql).toContain("PRIMARY KEY (visitor_key_hash, action, window_start)");
  expect(sql).toContain("program_code, status, created_at DESC, id DESC");
});
