import { decodeCommentCursor } from "@/lib/comments/cursor";
import { beforeEach, expect, it, vi } from "vitest";

const { getCommentsSql, sql } = vi.hoisted(() => ({
  getCommentsSql: vi.fn(),
  sql: vi.fn(),
}));

vi.mock("@/lib/comments/db", () => ({ getCommentsSql }));

import {
  commentsRepository,
  mapCommentCursorRow,
  mapPublicCommentRow,
} from "@/lib/comments/repository";

const id = "11111111-1111-4111-8111-111111111111";
const preciseTimestamp = "2026-07-26 12:30:00.123456+00";
const publicCreatedAt = new Date("2026-07-26T12:30:00.123Z");

beforeEach(() => {
  sql.mockReset();
  getCommentsSql.mockReset();
  getCommentsSql.mockReturnValue(sql);
});

function mockSqlRows(rows: unknown[]) {
  const queries: string[] = [];
  sql.mockImplementation((strings: TemplateStringsArray) => {
    queries.push(strings.join("?"));
    return Promise.resolve(rows);
  });
  return queries;
}

it("maps a snake_case row to a public comment", () => {
  expect(
    mapPublicCommentRow({
      id,
      program_code: "IT-E7",
      display_name: null,
      body_markdown: "Một nhận xét hữu ích.",
      created_at: new Date("2026-07-26T12:30:00.000Z"),
    }),
  ).toEqual({
    id,
    programCode: "IT-E7",
    displayName: null,
    bodyMarkdown: "Một nhận xét hữu ích.",
    createdAt: "2026-07-26T12:30:00.000Z",
  });
});

it("preserves a database cursor timestamp string", () => {
  expect(
    mapCommentCursorRow({
      id,
      cursor_created_at: preciseTimestamp,
    }),
  ).toEqual({
    id,
    createdAt: preciseTimestamp,
  });
});

it("uses a text cursor projection without changing public comment dates", async () => {
  const queries = mockSqlRows([
    {
      id,
      program_code: "IT-E7",
      display_name: null,
      body_markdown: "Một nhận xét hữu ích.",
      created_at: publicCreatedAt,
      cursor_created_at: preciseTimestamp,
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      program_code: "IT-E7",
      display_name: null,
      body_markdown: "Một nhận xét khác.",
      created_at: publicCreatedAt,
      cursor_created_at: preciseTimestamp,
    },
  ]);

  const page = await commentsRepository.listVisible("IT-E7", null, 1);

  expect(queries[0]).toContain("created_at::text AS cursor_created_at");
  expect(page.comments[0]?.createdAt).toBe("2026-07-26T12:30:00.123Z");
  expect(decodeCommentCursor(page.nextCursor)).toEqual({ id, createdAt: preciseTimestamp });
});

it("lists public comments oldest first and pages forward from the cursor", async () => {
  const queries = mockSqlRows([]);
  const cursor = { id, createdAt: preciseTimestamp };

  await commentsRepository.listVisible("IT-E7", null, 20);
  await commentsRepository.listVisible("IT-E7", cursor, 20);

  expect(queries[0]).toContain("ORDER BY created_at ASC, id ASC");
  expect(queries[1]).toContain("AND (created_at, id) >");
  expect(queries[1]).toContain("ORDER BY created_at ASC, id ASC");
});

it("uses a text cursor projection for admin pagination", async () => {
  const queries = mockSqlRows([
    {
      id,
      program_code: "IT-E7",
      display_name: null,
      body_markdown: "Một nhận xét hữu ích.",
      status: "visible",
      created_at: publicCreatedAt,
      cursor_created_at: preciseTimestamp,
      hidden_at: null,
      hidden_reason: null,
      report_count: 0,
      report_reasons: [],
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      program_code: "IT-E7",
      display_name: null,
      body_markdown: "Một nhận xét khác.",
      status: "visible",
      created_at: publicCreatedAt,
      cursor_created_at: preciseTimestamp,
      hidden_at: null,
      hidden_reason: null,
      report_count: 0,
      report_reasons: [],
    },
  ]);

  const page = await commentsRepository.listForAdmin("all", null, null, 1);

  expect(queries[0]).toContain("c.created_at::text AS cursor_created_at");
  expect(decodeCommentCursor(page.nextCursor)).toEqual({ id, createdAt: preciseTimestamp });
});
