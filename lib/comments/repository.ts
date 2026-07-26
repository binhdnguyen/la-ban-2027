import "server-only";
import { encodeCommentCursor } from "@/lib/comments/cursor";
import { getCommentsSql } from "@/lib/comments/db";
import type {
  CommentCounts,
  CommentCursor,
  CommentStatus,
  CreateCommentInput,
  PublicComment,
  RateLimitAction,
  ReportReason,
} from "@/lib/comments/types";

type PublicCommentRow = {
  id: string;
  program_code: string;
  display_name: string | null;
  body_markdown: string;
  created_at: Date | string;
};

type CursorCommentRow = {
  id: string;
  cursor_created_at: string;
};

type AdminCommentRow = PublicCommentRow & CursorCommentRow & {
  status: CommentStatus;
  hidden_at: Date | string | null;
  hidden_reason: string | null;
  report_count: number | string;
  report_reasons: unknown;
};

export type AdminComment = PublicComment & {
  status: CommentStatus;
  hiddenAt: string | null;
  hiddenReason: string | null;
  reportCount: number;
  reportReasons: ReportReason[];
};

export type AdminCommentFilter = "all" | CommentStatus | "reported";

export type InsertReportInput = {
  commentId: string;
  reason: ReportReason;
  detail: string | null;
  reporterKeyHash: string;
};

export type RateLimitBucket = {
  count: number;
  windowStart: string;
};

function toIsoTimestamp(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toReportReasons(value: unknown): ReportReason[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(
    (reason): reason is ReportReason =>
      reason === "spam" || reason === "harmful" || reason === "personal_data" || reason === "other",
  );
}

export function mapPublicCommentRow(row: PublicCommentRow): PublicComment {
  return {
    id: row.id,
    programCode: row.program_code,
    displayName: row.display_name,
    bodyMarkdown: row.body_markdown,
    createdAt: toIsoTimestamp(row.created_at),
  };
}

export function mapCommentCursorRow(row: CursorCommentRow): CommentCursor {
  return {
    id: row.id,
    createdAt: row.cursor_created_at,
  };
}

function mapAdminCommentRow(row: AdminCommentRow): AdminComment {
  return {
    ...mapPublicCommentRow(row),
    status: row.status,
    hiddenAt: row.hidden_at === null ? null : toIsoTimestamp(row.hidden_at),
    hiddenReason: row.hidden_reason,
    reportCount: Number(row.report_count),
    reportReasons: toReportReasons(row.report_reasons),
  };
}

export const commentsRepository = {
  async listVisible(programCode: string, cursor: CommentCursor | null, limit = 20) {
    const sql = getCommentsSql();
    const rows = cursor
      ? await sql`
          SELECT
            id,
            program_code,
            display_name,
            body_markdown,
            created_at,
            created_at::text AS cursor_created_at
          FROM program_comments
          WHERE program_code = ${programCode}
            AND status = 'visible'
            AND (created_at, id) < (${cursor.createdAt}::timestamptz, ${cursor.id}::uuid)
          ORDER BY created_at DESC, id DESC
          LIMIT ${limit + 1};
        `
      : await sql`
          SELECT
            id,
            program_code,
            display_name,
            body_markdown,
            created_at,
            created_at::text AS cursor_created_at
          FROM program_comments
          WHERE program_code = ${programCode}
            AND status = 'visible'
          ORDER BY created_at DESC, id DESC
          LIMIT ${limit + 1};
        `;
    const visibleRows = rows.slice(0, limit) as Array<PublicCommentRow & CursorCommentRow>;
    const comments = visibleRows.map(mapPublicCommentRow);
    const lastRow = visibleRows[visibleRows.length - 1];

    return {
      comments,
      nextCursor: rows.length > limit && lastRow ? encodeCommentCursor(mapCommentCursorRow(lastRow)) : null,
    };
  },

  async countVisible(programCode: string): Promise<number> {
    const rows = await getCommentsSql()`
      SELECT COUNT(*)::integer AS count
      FROM program_comments
      WHERE program_code = ${programCode} AND status = 'visible';
    `;

    return Number(rows[0]?.count ?? 0);
  },

  async countAllVisible(): Promise<CommentCounts> {
    const rows = await getCommentsSql()`
      SELECT program_code, COUNT(*)::integer AS count
      FROM program_comments
      WHERE status = 'visible'
      GROUP BY program_code;
    `;

    return Object.fromEntries(rows.map((row) => [String(row.program_code), Number(row.count)]));
  },

  async insertVisible(
    input: Pick<CreateCommentInput, "programCode" | "displayName" | "bodyMarkdown">,
  ): Promise<PublicComment> {
    const rows = await getCommentsSql()`
      INSERT INTO program_comments (program_code, display_name, body_markdown, status)
      VALUES (${input.programCode}, ${input.displayName}, ${input.bodyMarkdown}, 'visible')
      RETURNING id, program_code, display_name, body_markdown, created_at;
    `;

    return mapPublicCommentRow(rows[0] as PublicCommentRow);
  },

  async insertReport(input: InsertReportInput): Promise<{ created: boolean; reportable: boolean }> {
    const rows = await getCommentsSql()`
      WITH reportable_comment AS (
        SELECT id
        FROM program_comments
        WHERE id = ${input.commentId}::uuid AND status = 'visible'
      ), inserted_report AS (
        INSERT INTO comment_reports (comment_id, reason, detail, reporter_key_hash)
        SELECT id, ${input.reason}, ${input.detail}, ${input.reporterKeyHash}
        FROM reportable_comment
        ON CONFLICT (comment_id, reporter_key_hash) DO NOTHING
        RETURNING id
      )
      SELECT
        EXISTS (SELECT 1 FROM reportable_comment) AS reportable,
        EXISTS (SELECT 1 FROM inserted_report) AS created;
    `;
    const row = rows[0] as { created: boolean; reportable: boolean } | undefined;

    return { created: Boolean(row?.created), reportable: Boolean(row?.reportable) };
  },

  async incrementRateLimit(
    visitorKey: string,
    action: RateLimitAction,
    windowSeconds: number,
  ): Promise<RateLimitBucket> {
    const rows = await getCommentsSql()`
      INSERT INTO comment_rate_limit_buckets (
        visitor_key_hash,
        action,
        window_start,
        count
      )
      VALUES (
        ${visitorKey},
        ${action},
        to_timestamp(floor(extract(epoch FROM now()) / ${windowSeconds}) * ${windowSeconds}),
        1
      )
      ON CONFLICT (visitor_key_hash, action, window_start)
      DO UPDATE SET count = comment_rate_limit_buckets.count + 1
      RETURNING count, window_start;
    `;
    const row = rows[0] as { count: number | string; window_start: Date | string };

    return { count: Number(row.count), windowStart: toIsoTimestamp(row.window_start) };
  },

  async deleteExpiredRateLimitBuckets(): Promise<void> {
    await getCommentsSql()`
      DELETE FROM comment_rate_limit_buckets
      WHERE window_start < now() - INTERVAL '48 hours';
    `;
  },

  async listForAdmin(
    status: AdminCommentFilter,
    programCode: string | null,
    cursor: CommentCursor | null,
    limit = 20,
  ) {
    const sql = getCommentsSql();
    const rows = cursor
      ? await sql`
          SELECT
            c.id,
            c.program_code,
            c.display_name,
            c.body_markdown,
            c.status,
            c.created_at,
            c.created_at::text AS cursor_created_at,
            c.hidden_at,
            c.hidden_reason,
            COUNT(r.id)::integer AS report_count,
            COALESCE(
              array_agg(DISTINCT r.reason) FILTER (WHERE r.reason IS NOT NULL),
              ARRAY[]::text[]
            ) AS report_reasons
          FROM program_comments AS c
          LEFT JOIN comment_reports AS r ON r.comment_id = c.id
          WHERE (${programCode}::text IS NULL OR c.program_code = ${programCode})
            AND (
              ${status} = 'all'
              OR c.status = ${status}
              OR (${status} = 'reported' AND EXISTS (
                SELECT 1 FROM comment_reports AS reported WHERE reported.comment_id = c.id
              ))
            )
            AND (c.created_at, c.id) < (${cursor.createdAt}::timestamptz, ${cursor.id}::uuid)
          GROUP BY c.id
          ORDER BY c.created_at DESC, c.id DESC
          LIMIT ${limit + 1};
        `
      : await sql`
          SELECT
            c.id,
            c.program_code,
            c.display_name,
            c.body_markdown,
            c.status,
            c.created_at,
            c.created_at::text AS cursor_created_at,
            c.hidden_at,
            c.hidden_reason,
            COUNT(r.id)::integer AS report_count,
            COALESCE(
              array_agg(DISTINCT r.reason) FILTER (WHERE r.reason IS NOT NULL),
              ARRAY[]::text[]
            ) AS report_reasons
          FROM program_comments AS c
          LEFT JOIN comment_reports AS r ON r.comment_id = c.id
          WHERE (${programCode}::text IS NULL OR c.program_code = ${programCode})
            AND (
              ${status} = 'all'
              OR c.status = ${status}
              OR (${status} = 'reported' AND EXISTS (
                SELECT 1 FROM comment_reports AS reported WHERE reported.comment_id = c.id
              ))
            )
          GROUP BY c.id
          ORDER BY c.created_at DESC, c.id DESC
          LIMIT ${limit + 1};
        `;
    const adminRows = rows.slice(0, limit) as AdminCommentRow[];
    const comments = adminRows.map(mapAdminCommentRow);
    const lastRow = adminRows[adminRows.length - 1];

    return {
      comments,
      nextCursor: rows.length > limit && lastRow ? encodeCommentCursor(mapCommentCursorRow(lastRow)) : null,
    };
  },

  async setStatus(id: string, status: CommentStatus, reason: string | null): Promise<void> {
    if (status === "hidden") {
      if (!reason?.trim()) {
        throw new Error("A hidden comment requires a reason.");
      }

      await getCommentsSql()`
        UPDATE program_comments
        SET status = 'hidden', hidden_at = now(), hidden_reason = ${reason}
        WHERE id = ${id}::uuid;
      `;
      return;
    }

    if (reason !== null) {
      throw new Error("A visible comment cannot have a hidden reason.");
    }

    await getCommentsSql()`
      UPDATE program_comments
      SET status = 'visible', hidden_at = NULL, hidden_reason = NULL
      WHERE id = ${id}::uuid;
    `;
  },
};
