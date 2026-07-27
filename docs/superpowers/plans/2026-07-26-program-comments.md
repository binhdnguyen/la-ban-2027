# Program Comments Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an accessible, anonymous, Markdown-capable public comment board to every Chapter 02 program card, persisted in Neon Postgres with reporting, rate limiting, and protected hide/restore moderation.

**Architecture:** Keep `DecisionStudio` responsible only for choosing a dossier and opening comments. Public and admin Route Handlers call isolated comment services; services enforce validation, request security, rate limits, and moderation rules; a Neon repository is the only SQL boundary. Public Markdown rendering is shared by the composer preview, published list, and admin view so every surface applies one sanitization policy.

**Tech Stack:** Next.js 16 App Router, React 19, strict TypeScript, `@neondatabase/serverless`, `react-markdown`, `remark-gfm`, `rehype-sanitize`, Lucide React, Vitest, Vercel, Neon Postgres.

## Global Constraints

- Implement from a clean worktree created from `docs/program-comments-design`; do not edit in the current dirty worktree.
- The current worktree has unrelated changes in `app/globals.css`, `app/page.tsx`, `lib/site-data.ts`, and `components/university-shortlist.tsx`; never stage, commit, reset, or overwrite them.
- Use `decisionPrograms` as the server-side source of truth for valid program codes; do not duplicate the 12 codes in a database enum.
- Public comments are flat and newest-first; no replies, reactions, public accounts, public editing, or public deletion.
- A blank display name renders as `Ẩn danh`; display names are at most 60 Unicode characters.
- Markdown bodies are 3–10,000 Unicode characters after normalization.
- Store Markdown, never client-generated HTML; raw HTML, executable URL protocols, embedded content, custom styles, and remote image loading are forbidden.
- New valid comments publish immediately after server confirmation; do not optimistic-publish before the API succeeds.
- Report submission never hides a comment automatically.
- Moderation supports reversible hide/restore only; do not add hard-delete.
- Rate limits are 3 comments/10 minutes, 5 reports/10 minutes, and 5 admin login attempts/15 minutes per privacy-preserving visitor key.
- Never store or log raw IP addresses, comment bodies, display names, passwords, or session tokens.
- Preserve HUST/NEU/FTU identity colors; color must not encode rank.
- Preserve the existing tablist semantics and do not create nested interactive controls.
- Respect visible focus, Escape close, focus containment/restoration, reduced motion, and `390x844` responsive behavior.
- Page-level horizontal overflow is a failure; internal overflow in Markdown code blocks and tables is allowed.
- Keep site-wide `robots: noindex, nofollow` behavior unchanged.
- Preview verification is required before production. Production migration/deployment needs a separate explicit confirmation.
- Run npm commands only from `/home/binhdnguyen/Documents/Career/career-playbook-web` or the dedicated feature worktree.

## File Map

### Create

- `vitest.config.ts` — Vitest alias and Node test environment.
- `tests/comments/validation.test.ts` — field normalization and program-code validation.
- `tests/comments/cursor.test.ts` — opaque cursor round-trip and tamper rejection.
- `tests/comments/migration.test.ts` — migration structure and safety assertions.
- `tests/comments/repository.test.ts` — database-row mapping and repository contract tests.
- `tests/comments/request-security.test.ts` — origin, payload, visitor-key, and HMAC behavior.
- `tests/comments/rate-limit.test.ts` — bucket calculations and limit responses.
- `tests/comments/public-service.test.ts` — publish/list/count/report business rules with repository doubles.
- `tests/comments/markdown-content.test.tsx` — allowed Markdown and blocked HTML/URLs/images.
- `tests/comments/comment-trigger.test.tsx` — sibling control markup and accessible labels.
- `tests/comments/admin-auth.test.ts` — password comparison and signed-session lifecycle.
- `tests/comments/admin-service.test.ts` — moderation authorization and transitions.
- `db/migrations/001_program_comments.sql` — Neon tables, constraints, and indexes.
- `scripts/migrate-comments.mjs` — explicit, repeatable migration runner.
- `lib/comments/types.ts` — shared public/admin/API types.
- `lib/comments/programs.ts` — server validation against `decisionPrograms`.
- `lib/comments/validation.ts` — input normalization and typed validation errors.
- `lib/comments/cursor.ts` — opaque list cursor encoding/decoding.
- `lib/comments/env.ts` — lazy server-only environment validation.
- `lib/comments/db.ts` — lazy Neon client.
- `lib/comments/repository.ts` — all comment/report/rate-limit SQL.
- `lib/comments/request-security.ts` — same-origin, body-size, IP normalization, and visitor-key helpers.
- `lib/comments/rate-limit.ts` — action policies and atomic bucket consumption.
- `lib/comments/service.ts` — public list/count/publish/report use cases.
- `lib/comments/http.ts` — stable API success/error responses.
- `lib/comments/admin-auth.ts` — constant-time password check and HMAC session tokens.
- `lib/comments/admin-service.ts` — admin list/hide/restore use cases.
- `components/program-comments/comment-trigger.tsx` — corner `MessageCircle` control.
- `components/program-comments/markdown-content.tsx` — shared sanitized Markdown renderer.
- `components/program-comments/comment-form.tsx` — name/body composer and preview.
- `components/program-comments/comment-list.tsx` — public comment items, reports, and pagination control.
- `components/program-comments/comment-panel.tsx` — accessible native-dialog side panel and data state.
- `components/program-comments/client.ts` — typed browser fetch helpers.
- `components/program-comments/admin-login.tsx` — protected login form.
- `components/program-comments/moderation-client.tsx` — admin filters and hide/restore UI.
- `app/api/comments/counts/route.ts` — visible counts for all current programs.
- `app/api/comments/route.ts` — public list and create endpoints.
- `app/api/comments/[id]/report/route.ts` — public report endpoint.
- `app/api/admin/session/route.ts` — login/logout and admin cookie.
- `app/api/admin/comments/route.ts` — protected moderation list.
- `app/api/admin/comments/[id]/route.ts` — protected hide/restore mutation.
- `app/admin/comments/page.tsx` — dynamic noindex admin entry page.

### Modify

- `package.json` — dependencies plus `test`, `test:watch`, and `db:migrate:comments` scripts.
- `package-lock.json` — locked dependency graph.
- `components/decision-studio.tsx:3-4,60-108,260` — comment state, sibling trigger controls, and panel mount.
- `app/globals.css:384-398,819-910` — program-card wrapper, comment panel, Markdown, admin, mobile, focus, and reduced-motion styling.

### Deliberately Do Not Modify

- `app/page.tsx` — `DecisionStudio` is already mounted in Chapter 02.
- `lib/site-data.ts` — import `decisionPrograms`; do not mix the existing unrelated data edits into feature commits.
- `components/university-shortlist.tsx` — unrelated untracked work.
- `app/layout.tsx` and `app/robots.ts` — existing noindex policy remains authoritative.

---

### Task 1: Create an isolated worktree and install the test/runtime foundation

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `vitest.config.ts`
- Create: `lib/comments/types.ts`
- Create: `lib/comments/programs.ts`
- Create: `lib/comments/validation.ts`
- Create: `lib/comments/cursor.ts`
- Test: `tests/comments/validation.test.ts`
- Test: `tests/comments/cursor.test.ts`

**Interfaces:**
- Produces: `ProgramSummary`, `PublicComment`, `CommentPage`, `CommentCounts`, `CreateCommentInput`, `ReportCommentInput`, `ValidationError`.
- Produces: `isValidProgramCode(value: unknown): value is string` and `getProgramSummary(code: string): ProgramSummary | null`.
- Produces: `validateCreateCommentInput(value: unknown): CreateCommentInput` and `validateReportInput(value: unknown): ReportCommentInput`.
- Produces: `encodeCommentCursor(cursor: CommentCursor): string` and `decodeCommentCursor(value: string | null): CommentCursor | null`.

- [ ] **Step 1: Create the clean feature worktree**

Run from the parent workspace:

```bash
git -C /home/binhdnguyen/Documents/Career/career-playbook-web status --short
git -C /home/binhdnguyen/Documents/Career/career-playbook-web worktree add \
  /home/binhdnguyen/Documents/Career/career-playbook-web-program-comments \
  -b feat/program-comments docs/program-comments-design
```

Expected: the status command still shows the four unrelated paths only in the original worktree; the new worktree is on `feat/program-comments` and is clean.

- [ ] **Step 2: Install exact feature dependencies**

Run from the feature worktree:

```bash
npm install @neondatabase/serverless react-markdown remark-gfm rehype-sanitize
npm install --save-dev vitest
```

Expected: `package.json` and `package-lock.json` change; no other source file changes.

- [ ] **Step 3: Add test and migration scripts plus Vitest configuration**

Add these scripts to `package.json`:

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "db:migrate:comments": "node scripts/migrate-comments.mjs"
}
```

Create `vitest.config.ts`:

```ts
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    clearMocks: true,
  },
});
```

- [ ] **Step 4: Write failing validation and cursor tests**

Create `tests/comments/validation.test.ts` with cases that assert:

```ts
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
```

Create `tests/comments/cursor.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { decodeCommentCursor, encodeCommentCursor } from "@/lib/comments/cursor";

it("round-trips an opaque cursor", () => {
  const cursor = { createdAt: "2026-07-26T12:30:00.000Z", id: "11111111-1111-4111-8111-111111111111" };
  expect(decodeCommentCursor(encodeCommentCursor(cursor))).toEqual(cursor);
});

it("rejects malformed cursor input", () => {
  expect(() => decodeCommentCursor("not-base64-json")).toThrowError(/cursor/i);
});
```

- [ ] **Step 5: Run tests and verify the red state**

```bash
npm test -- tests/comments/validation.test.ts tests/comments/cursor.test.ts
```

Expected: FAIL because the `lib/comments/*` modules do not exist.

- [ ] **Step 6: Implement the domain types and validation boundary**

Create `lib/comments/types.ts` with the exact shared shapes:

```ts
export type CommentStatus = "visible" | "hidden";
export type ReportReason = "spam" | "harmful" | "personal_data" | "other";
export type RateLimitAction = "comment" | "report" | "admin_login";
export type ProgramSummary = {
  code: string;
  name: string;
  school: "HUST" | "NEU" | "FTU";
};

export type PublicComment = {
  id: string;
  programCode: string;
  displayName: string | null;
  bodyMarkdown: string;
  createdAt: string;
};

export type CommentCursor = { createdAt: string; id: string };
export type CommentPage = {
  comments: PublicComment[];
  nextCursor: string | null;
  visibleCount: number;
};
export type CommentCounts = Record<string, number>;

export type CreateCommentInput = {
  programCode: string;
  displayName: string | null;
  bodyMarkdown: string;
  honeypot: string;
  formStartedAt: number;
};

export type ReportCommentInput = {
  reason: ReportReason;
  detail: string | null;
  honeypot: string;
};

export class ValidationError extends Error {
  constructor(
    message: string,
    readonly field: string | null = null,
  ) {
    super(message);
    this.name = "ValidationError";
  }
}
```

Create `lib/comments/programs.ts`:

```ts
import "server-only";
import { decisionPrograms } from "@/lib/site-data";

const programsByCode = new Map(decisionPrograms.map((program) => [program.code, program]));

export function isValidProgramCode(value: unknown): value is string {
  return typeof value === "string" && programsByCode.has(value);
}

export function getProgramSummary(code: string) {
  const program = programsByCode.get(code);
  return program ? { code: program.code, name: program.name, school: program.school } : null;
}

export function getProgramCodes() {
  return [...programsByCode.keys()];
}
```

Create `lib/comments/validation.ts`. Implement `unicodeLength` with `[...value].length`, normalize CRLF to LF, trim outer whitespace, reject a non-empty honeypot, and remove Markdown punctuation plus HTML tags only for the meaningful-text check. Do not strip Markdown from the stored body.

Use these exported signatures:

```ts
export function validateCreateCommentInput(value: unknown): CreateCommentInput;
export function validateReportInput(value: unknown): ReportCommentInput;
```

The create validator must reject `formStartedAt` values less than 1,500 ms before `Date.now()` or more than 24 hours old. The report validator allows detail up to 500 Unicode code points and requires non-empty detail when `reason === "other"`.

Create `lib/comments/cursor.ts` using JSON plus base64url. Validate that `createdAt` parses to a finite date and `id` matches a UUID regex before returning it.

- [ ] **Step 7: Run focused and full tests**

```bash
npm test -- tests/comments/validation.test.ts tests/comments/cursor.test.ts
npm test
```

Expected: both commands PASS.

- [ ] **Step 8: Commit the foundation**

```bash
git add package.json package-lock.json vitest.config.ts lib/comments/types.ts lib/comments/programs.ts lib/comments/validation.ts lib/comments/cursor.ts tests/comments/validation.test.ts tests/comments/cursor.test.ts
git commit -m "test: add program comment domain foundation"
```

---

### Task 2: Add the Neon schema, migration runner, and SQL repository

**Files:**
- Create: `db/migrations/001_program_comments.sql`
- Create: `scripts/migrate-comments.mjs`
- Create: `lib/comments/env.ts`
- Create: `lib/comments/db.ts`
- Create: `lib/comments/repository.ts`
- Test: `tests/comments/migration.test.ts`
- Test: `tests/comments/repository.test.ts`

**Interfaces:**
- Consumes: `PublicComment`, `CommentCursor`, `CommentStatus`, `ReportReason`, `RateLimitAction` from Task 1.
- Produces: `commentsRepository` with `listVisible`, `countVisible`, `countAllVisible`, `insertVisible`, `insertReport`, `incrementRateLimit`, `deleteExpiredRateLimitBuckets`, `listForAdmin`, and `setStatus`.
- Produces: `getCommentsEnv()` and `getCommentsSql()`.

- [ ] **Step 1: Write failing migration and mapping tests**

Create `tests/comments/migration.test.ts` to read `db/migrations/001_program_comments.sql` and assert the file contains:

```ts
expect(sql).toContain("CREATE EXTENSION IF NOT EXISTS pgcrypto");
expect(sql).toContain("CREATE TABLE IF NOT EXISTS program_comments");
expect(sql).toContain("CHECK (status IN ('visible', 'hidden'))");
expect(sql).toContain("CREATE TABLE IF NOT EXISTS comment_reports");
expect(sql).toContain("UNIQUE (comment_id, reporter_key_hash)");
expect(sql).toContain("CREATE TABLE IF NOT EXISTS comment_rate_limit_buckets");
expect(sql).toContain("PRIMARY KEY (visitor_key_hash, action, window_start)");
expect(sql).toContain("program_code, status, created_at DESC, id DESC");
```

Create `tests/comments/repository.test.ts` to assert the exported pure mapper converts snake_case rows to `PublicComment`, preserves `display_name: null`, and converts a `Date` to ISO.

- [ ] **Step 2: Run tests and verify the red state**

```bash
npm test -- tests/comments/migration.test.ts tests/comments/repository.test.ts
```

Expected: FAIL because the migration and repository are absent.

- [ ] **Step 3: Create the idempotent SQL migration**

Create `db/migrations/001_program_comments.sql` with explicit `-- statement-breakpoint` separators and these statements:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
-- statement-breakpoint
CREATE TABLE IF NOT EXISTS program_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_code text NOT NULL,
  display_name varchar(60),
  body_markdown text NOT NULL,
  status text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_reason varchar(500),
  CHECK (char_length(body_markdown) BETWEEN 3 AND 10000),
  CHECK (
    (status = 'visible' AND hidden_at IS NULL AND hidden_reason IS NULL)
    OR (status = 'hidden' AND hidden_at IS NOT NULL)
  )
);
-- statement-breakpoint
CREATE INDEX IF NOT EXISTS program_comments_public_page_idx
  ON program_comments (program_code, status, created_at DESC, id DESC);
-- statement-breakpoint
CREATE TABLE IF NOT EXISTS comment_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id uuid NOT NULL REFERENCES program_comments(id) ON DELETE RESTRICT,
  reason text NOT NULL CHECK (reason IN ('spam', 'harmful', 'personal_data', 'other')),
  detail varchar(500),
  reporter_key_hash char(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (comment_id, reporter_key_hash)
);
-- statement-breakpoint
CREATE INDEX IF NOT EXISTS comment_reports_comment_created_idx
  ON comment_reports (comment_id, created_at DESC);
-- statement-breakpoint
CREATE TABLE IF NOT EXISTS comment_rate_limit_buckets (
  visitor_key_hash char(64) NOT NULL,
  action text NOT NULL CHECK (action IN ('comment', 'report', 'admin_login')),
  window_start timestamptz NOT NULL,
  count integer NOT NULL CHECK (count > 0),
  PRIMARY KEY (visitor_key_hash, action, window_start)
);
```

- [ ] **Step 4: Add lazy environment and database helpers**

Create `lib/comments/env.ts` with `import "server-only"` and lazy validation. It must throw a generic configuration error naming the missing variable but never its value. Return:

```ts
export type CommentsEnv = {
  databaseUrl: string;
  rateLimitSecret: string;
  adminPassword: string;
  adminSessionSecret: string;
};

export function getCommentsEnv(): CommentsEnv;
```

Map the four environment variables from the spec exactly.

Create `lib/comments/db.ts`:

```ts
import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { getCommentsEnv } from "@/lib/comments/env";

let sql: NeonQueryFunction<false, false> | null = null;

export function getCommentsSql() {
  sql ??= neon(getCommentsEnv().databaseUrl);
  return sql;
}
```

- [ ] **Step 5: Implement the repository and row mapper**

Create `lib/comments/repository.ts` with a public `mapPublicCommentRow` for unit testing and one default `commentsRepository` object.

Use keyset pagination ordered by `(created_at DESC, id DESC)`, fetch `limit + 1`, and generate the next cursor from the final returned item. Branch between SQL with and without a cursor rather than interpolating raw SQL fragments.

The atomic rate-limit query must use:

```sql
INSERT INTO comment_rate_limit_buckets (
  visitor_key_hash,
  action,
  window_start,
  count
)
VALUES (
  $visitorKey,
  $action,
  to_timestamp(floor(extract(epoch FROM now()) / $windowSeconds) * $windowSeconds),
  1
)
ON CONFLICT (visitor_key_hash, action, window_start)
DO UPDATE SET count = comment_rate_limit_buckets.count + 1
RETURNING count, window_start;
```

Implement reports with `ON CONFLICT (comment_id, reporter_key_hash) DO NOTHING RETURNING id`, returning `{ created: boolean }` so duplicate reports are idempotent.

Admin list rows must include report count and report reasons but never visitor hashes. `setStatus(id, "hidden", reason)` sets `hidden_at=now()` and requires a non-empty reason; `setStatus(id, "visible", null)` clears `hidden_at` and `hidden_reason`.

- [ ] **Step 6: Add the migration runner**

Create `scripts/migrate-comments.mjs` that:

1. Loads `.env.local` with Node's `process.loadEnvFile` when the file exists.
2. Requires `DATABASE_URL` without printing it.
3. Reads the migration relative to the script file.
4. Splits on `-- statement-breakpoint`.
5. Runs every non-empty statement sequentially with `sql.query(statement, [])`.
6. Prints only the statement count and success/failure.

Do not add automatic migration calls to application requests.

- [ ] **Step 7: Run focused tests, typecheck, and migration dry review**

```bash
npm test -- tests/comments/migration.test.ts tests/comments/repository.test.ts
npm run typecheck
node --check scripts/migrate-comments.mjs
```

Expected: all tests PASS, TypeScript exits 0, and Node syntax check exits 0. Do not run the migration until a Neon database is provisioned.

- [ ] **Step 8: Commit the persistence boundary**

```bash
git add db/migrations/001_program_comments.sql scripts/migrate-comments.mjs lib/comments/env.ts lib/comments/db.ts lib/comments/repository.ts tests/comments/migration.test.ts tests/comments/repository.test.ts
git commit -m "feat: add Neon comment persistence"
```

---

### Task 3: Implement request security and database-backed rate limiting

**Files:**
- Create: `lib/comments/request-security.ts`
- Create: `lib/comments/rate-limit.ts`
- Test: `tests/comments/request-security.test.ts`
- Test: `tests/comments/rate-limit.test.ts`

**Interfaces:**
- Consumes: `commentsRepository.incrementRateLimit`, `RateLimitAction`, and `COMMENTS_RATE_LIMIT_SECRET`.
- Produces: `readMutationJson(request: Request): Promise<unknown>`.
- Produces: `getVisitorKey(request: Request, now?: Date, secretOverride?: string): string`.
- Produces: `consumeRateLimit(action, visitorKey): Promise<{ retryAfterSeconds: number } | null>`.
- Produces: `RateLimitError` with `retryAfterSeconds`.

- [ ] **Step 1: Write failing request-security tests**

Cover these exact cases:

```ts
it("accepts same-origin JSON mutation requests", async () => {
  const request = new Request("https://example.test/api/comments", {
    method: "POST",
    headers: { origin: "https://example.test", "content-type": "application/json" },
    body: JSON.stringify({ body: "ok" }),
  });
  await expect(readMutationJson(request)).resolves.toEqual({ body: "ok" });
});

it("rejects a foreign origin", async () => {
  const request = new Request("https://example.test/api/comments", {
    method: "POST",
    headers: { origin: "https://attacker.test", "content-type": "application/json" },
    body: "{}",
  });
  await expect(readMutationJson(request)).rejects.toThrow(/origin/i);
});

it("does not expose the raw IP in the visitor key", () => {
  const request = new Request("https://example.test", {
    headers: { "x-forwarded-for": "203.0.113.8, 10.0.0.1" },
  });
  const key = getVisitorKey(request, new Date("2026-07-26T10:00:00Z"), "test-secret");
  expect(key).toMatch(/^[a-f0-9]{64}$/);
  expect(key).not.toContain("203.0.113.8");
});
```

Also test missing/wrong content type, invalid JSON, `content-length` over 32 KiB, body text over 32 KiB when the header is absent, and daily visitor-key rotation.

- [ ] **Step 2: Write failing rate-limit tests with a fake repository**

Test policy values exactly:

```ts
expect(RATE_LIMIT_POLICIES.comment).toEqual({ limit: 3, windowSeconds: 600 });
expect(RATE_LIMIT_POLICIES.report).toEqual({ limit: 5, windowSeconds: 600 });
expect(RATE_LIMIT_POLICIES.admin_login).toEqual({ limit: 5, windowSeconds: 900 });
```

Test that counts at or below the threshold pass and the next count throws `RateLimitError` with a positive `retryAfterSeconds`.

- [ ] **Step 3: Run tests and verify the red state**

```bash
npm test -- tests/comments/request-security.test.ts tests/comments/rate-limit.test.ts
```

Expected: FAIL because the modules are absent.

- [ ] **Step 4: Implement request security**

Create `lib/comments/request-security.ts` using `node:crypto` HMAC-SHA256.

Exports:

```ts
export class RequestSecurityError extends Error {
  constructor(readonly code: "BAD_ORIGIN" | "BAD_CONTENT_TYPE" | "PAYLOAD_TOO_LARGE" | "BAD_JSON") {
    super(code);
  }
}

export async function readMutationJson(request: Request): Promise<unknown>;
export function getVisitorKey(request: Request, now?: Date, secretOverride?: string): string;
```

`readMutationJson` must compare `request.headers.get("origin")` to `new URL(request.url).origin`, require `application/json`, cap header/body at 32 KiB, then parse JSON.

`getVisitorKey` must use the first normalized value from `x-forwarded-for`. When absent, use the literal `unknown-client`; hash `YYYY-MM-DD:normalizedAddress` using the secret. Never return or log the address.

- [ ] **Step 5: Implement rate-limit policies**

Create `lib/comments/rate-limit.ts` with injectable repository support for tests:

```ts
export const RATE_LIMIT_POLICIES = {
  comment: { limit: 3, windowSeconds: 600 },
  report: { limit: 5, windowSeconds: 600 },
  admin_login: { limit: 5, windowSeconds: 900 },
} as const;

export class RateLimitError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super("RATE_LIMITED");
  }
}

export async function consumeRateLimit(
  action: RateLimitAction,
  visitorKey: string,
  repository = commentsRepository,
): Promise<void>;
```

Calculate retry-after from `windowStart + windowSeconds`, minimum 1 second. Add a low-frequency cleanup call only when `crypto.randomInt(100) === 0`; repository cleanup deletes buckets older than 48 hours and failure must not fail the user request.

- [ ] **Step 6: Run focused and full tests**

```bash
npm test -- tests/comments/request-security.test.ts tests/comments/rate-limit.test.ts
npm test
npm run typecheck
```

Expected: PASS and exit 0.

- [ ] **Step 7: Commit request protection**

```bash
git add lib/comments/request-security.ts lib/comments/rate-limit.ts tests/comments/request-security.test.ts tests/comments/rate-limit.test.ts
git commit -m "feat: protect comment mutations"
```

---

### Task 4: Add public comment services and Route Handlers

**Files:**
- Create: `lib/comments/service.ts`
- Create: `lib/comments/http.ts`
- Create: `app/api/comments/counts/route.ts`
- Create: `app/api/comments/route.ts`
- Create: `app/api/comments/[id]/report/route.ts`
- Test: `tests/comments/public-service.test.ts`

**Interfaces:**
- Consumes: validation, cursor, repository, visitor keys, and rate-limit functions from Tasks 1–3.
- Produces: `createCommentsService(deps)` with `getCounts`, `list`, `publish`, and `report`.
- Produces public JSON contracts documented in the design spec.

- [ ] **Step 1: Write failing service tests using explicit dependency doubles**

Define a fake repository in `tests/comments/public-service.test.ts` and cover:

- `getCounts` returns a zero entry for every program missing from the database result.
- `list` rejects an invalid program and returns only the repository's visible page.
- `publish` validates first, consumes the `comment` limit, inserts `status=visible`, and returns the new visible count.
- `publish` never calls insert when rate limiting fails.
- `report` consumes the `report` limit and returns `{ accepted: true }` both for a new report and a duplicate.
- `report` rejects malformed UUID comment IDs before repository access.

Use a dependency object with exact keys:

```ts
const service = createCommentsService({
  repository,
  consumeRateLimit: vi.fn(),
  getVisitorKey: vi.fn(() => "a".repeat(64)),
});
```

- [ ] **Step 2: Run the service test and verify the red state**

```bash
npm test -- tests/comments/public-service.test.ts
```

Expected: FAIL because `service.ts` is absent.

- [ ] **Step 3: Implement the public service factory**

Create `lib/comments/service.ts` with dependency injection and default production dependencies. Public methods:

```ts
export function createCommentsService(deps = defaultDependencies) {
  return {
    getCounts(): Promise<CommentCounts>,
    list(programCode: string, cursorValue: string | null): Promise<CommentPage>,
    publish(request: Request, rawInput: unknown): Promise<{ comment: PublicComment; visibleCount: number }>,
    report(request: Request, commentId: string, rawInput: unknown): Promise<{ accepted: true }>,
  };
}

export const commentsService = createCommentsService();
```

For counts, initialize every current program code to `0`, then overlay repository rows. For report UUID validation, use the same strict UUID pattern as cursor validation. Do not reveal whether a hidden/nonexistent comment was reportable; return a generic not-found service error.

- [ ] **Step 4: Implement stable HTTP error mapping**

Create `lib/comments/http.ts` with:

```ts
export function jsonOk(data: unknown, init?: ResponseInit): Response;
export function jsonError(
  code: string,
  message: string,
  status: number,
  field?: string | null,
  headers?: HeadersInit,
): Response;
export function handleCommentsError(error: unknown): Response;
```

Map:

- `ValidationError` → 400 with field.
- `RequestSecurityError` → 400 or 403 depending on code.
- `RateLimitError` → 429 and `Retry-After`.
- Known not-found error → 404 with generic copy.
- Unknown/database/configuration errors → 503 with `COMMENTS_UNAVAILABLE` and no internal message.

Log only error name/code and request-independent diagnostic text; never log input payloads.

- [ ] **Step 5: Add thin public Route Handlers**

Implement:

```ts
// app/api/comments/counts/route.ts
export const dynamic = "force-dynamic";
export async function GET() {
  return jsonOk({ counts: await commentsService.getCounts() });
}
```

`app/api/comments/route.ts`:

- `GET` reads `program` and optional `cursor`, then returns the `CommentPage`.
- `POST` calls `readMutationJson(request)`, then `commentsService.publish`.
- Both wrap errors with `handleCommentsError`.

`app/api/comments/[id]/report/route.ts`:

- Read `params` using the Next.js 16 async params shape.
- Parse JSON with `readMutationJson`.
- Call `commentsService.report`.
- Return status 202 for accepted/duplicate reports.

All public route responses must include `Cache-Control: no-store`.

- [ ] **Step 6: Run tests and static checks**

```bash
npm test -- tests/comments/public-service.test.ts
npm test
npm run lint
npm run typecheck
```

Expected: all commands PASS.

- [ ] **Step 7: Commit the public API**

```bash
git add lib/comments/service.ts lib/comments/http.ts app/api/comments/counts/route.ts app/api/comments/route.ts 'app/api/comments/[id]/report/route.ts' tests/comments/public-service.test.ts
git commit -m "feat: add public comment API"
```

---

### Task 5: Build the shared sanitized Markdown renderer

**Files:**
- Create: `components/program-comments/markdown-content.tsx`
- Test: `tests/comments/markdown-content.test.tsx`

**Interfaces:**
- Consumes: `react-markdown`, `remark-gfm`, and `rehype-sanitize`.
- Produces: `MarkdownContent({ markdown, className? })` shared by preview, public list, and admin.

- [ ] **Step 1: Write failing server-render tests**

Use `renderToStaticMarkup` and assert:

```tsx
expect(render("## Tiêu đề\n\n- một\n- hai")).toContain("<h2>");
expect(render("| A | B |\n|---|---|\n| 1 | 2 |")).toContain("<table>");
expect(render("<script>alert(1)</script>")).not.toContain("<script");
expect(render("[x](javascript:alert(1))")).not.toContain("javascript:");
expect(render("![track](https://tracker.test/pixel.gif)")).not.toContain("<img");
expect(render("[Nguồn](https://example.com)")).toContain('rel="nofollow noreferrer noopener"');
```

Also assert external links have `target="_blank"`, code fences produce `<pre>`, and task-list checkboxes are disabled/non-interactive.

- [ ] **Step 2: Run the renderer test and verify the red state**

```bash
npm test -- tests/comments/markdown-content.test.tsx
```

Expected: FAIL because the renderer is absent.

- [ ] **Step 3: Implement the renderer with an explicit allowlist**

Create `components/program-comments/markdown-content.tsx`.

- Do not import or enable `rehype-raw`.
- Start from `defaultSchema`, remove `img` from `tagNames`, and restrict anchor protocols to `http`, `https`, and `mailto`.
- Supply an `urlTransform` that returns an empty string for other protocols and relative URLs.
- Override `a` to add `target="_blank"` and `rel="nofollow noreferrer noopener"`.
- Override `img` defensively to render `<span>[Hình ảnh đã bị chặn: {alt}]</span>` even though the sanitize schema removes images.
- Wrap output in `<div className={className ? `comment-markdown ${className}` : "comment-markdown"}>`.

- [ ] **Step 4: Run focused and full tests**

```bash
npm test -- tests/comments/markdown-content.test.tsx
npm test
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit the Markdown boundary**

```bash
git add components/program-comments/markdown-content.tsx tests/comments/markdown-content.test.tsx
git commit -m "feat: render safe comment Markdown"
```

---

### Task 6: Add the public comment trigger, panel, form, list, and responsive styles

**Files:**
- Create: `components/program-comments/client.ts`
- Create: `components/program-comments/comment-trigger.tsx`
- Create: `components/program-comments/comment-form.tsx`
- Create: `components/program-comments/comment-list.tsx`
- Create: `components/program-comments/comment-panel.tsx`
- Modify: `components/decision-studio.tsx:3-4,60-108,260`
- Modify: `app/globals.css:384-398,819-910`
- Test: `tests/comments/comment-trigger.test.tsx`

**Interfaces:**
- Consumes: public API contracts and `MarkdownContent`.
- Produces: `CommentTrigger`, `CommentPanel`, and typed browser API helpers.
- `CommentPanel` props: `{ program: ProgramSummary | null; opener: HTMLButtonElement | null; onClose(): void; onVisibleCountChange(code: string, count: number): void }`.

- [ ] **Step 1: Write a failing trigger markup test**

Render a minimal wrapper containing the dossier tab and `CommentTrigger`, then assert:

- Exactly two sibling `<button>` elements.
- The comment button contains an SVG but no nested button.
- Count `4` produces accessible label `Mở 4 bình luận về IT-E7`.
- Undefined count produces `Mở bình luận về IT-E7`.

- [ ] **Step 2: Run the trigger test and verify the red state**

```bash
npm test -- tests/comments/comment-trigger.test.tsx
```

Expected: FAIL because `CommentTrigger` is absent.

- [ ] **Step 3: Implement typed browser API helpers**

Create `components/program-comments/client.ts` with local browser input types and these exports:

```ts
export type BrowserCreateCommentInput = {
  programCode: string;
  displayName: string;
  bodyMarkdown: string;
  honeypot: string;
  formStartedAt: number;
};

export type BrowserReportInput = {
  reason: ReportReason;
  detail: string;
  honeypot: string;
};

export async function fetchCommentCounts(signal?: AbortSignal): Promise<CommentCounts>;
export async function fetchComments(programCode: string, cursor?: string | null, signal?: AbortSignal): Promise<CommentPage>;
export async function publishComment(input: BrowserCreateCommentInput): Promise<{ comment: PublicComment; visibleCount: number }>;
export async function reportComment(id: string, input: BrowserReportInput): Promise<void>;
```

Every helper must parse the stable API error shape and throw `CommentClientError` with `code`, `field`, and optional `retryAfterSeconds`. Use `cache: "no-store"` for GET requests.

- [ ] **Step 4: Implement the trigger**

Create `components/program-comments/comment-trigger.tsx`:

```tsx
"use client";

import { MessageCircle } from "lucide-react";
import { forwardRef } from "react";

export const CommentTrigger = forwardRef<HTMLButtonElement, {
  programCode: string;
  count?: number;
  onClick(event: React.MouseEvent<HTMLButtonElement>): void;
}>(function CommentTrigger({ programCode, count, onClick }, ref) {
  const label = count === undefined
    ? `Mở bình luận về ${programCode}`
    : `Mở ${count} bình luận về ${programCode}`;

  return (
    <button ref={ref} className="program-comment-trigger" type="button" aria-label={label} onClick={onClick}>
      <MessageCircle aria-hidden="true" />
      {count !== undefined ? <span aria-hidden="true">{count}</span> : null}
    </button>
  );
});
```

- [ ] **Step 5: Implement form and list components**

`CommentForm` must:

- Keep `displayName`, `bodyMarkdown`, honeypot, `formStartedAt`, preview mode, field errors, submit state, and submit error.
- Reset `formStartedAt` each time the program changes.
- Keep draft on failure.
- Reset the body only after successful publish.
- Render visible labels and character counters.
- Use a hidden honeypot excluded from normal keyboard navigation.
- Use `MarkdownContent` for preview.
- Use desktop side-by-side layout and mobile **Soạn / Xem trước** tabs through CSS.

`CommentList` must:

- Render `Ẩn danh` for `displayName === null`.
- Use `<time dateTime={comment.createdAt}>` and `Intl.DateTimeFormat("vi-VN", ...)`.
- Render each body with `MarkdownContent`.
- Provide a report disclosure with four reasons and optional 500-character detail.
- Disable further report submissions after accepted response.
- Render **Xem thêm** only when `nextCursor` is non-null.

- [ ] **Step 6: Implement the native-dialog panel**

`CommentPanel` must:

- Call `dialog.showModal()` when `program` becomes non-null.
- Close on native `cancel`, the close button, or after parent state clears.
- Store and restore `document.body.style.overflow` while open.
- Restore focus to the `opener` after close.
- Use an `AbortController` when loading/reloading comments.
- Show loading, empty, unavailable, retry, pagination, and submit states without unmounting the form draft.
- Prepend the server-confirmed comment after publish and call `onVisibleCountChange`.
- Keep previously loaded program data scoped by program code; never show one program's comments under another heading.

Use `role="dialog"` semantics supplied by native `<dialog>`, `aria-labelledby`, a visible `<h2>`, and an `aria-live="polite"` status region.

- [ ] **Step 7: Integrate sibling controls into `DecisionStudio`**

Add state:

```ts
const [commentCounts, setCommentCounts] = useState<CommentCounts>({});
const [commentProgram, setCommentProgram] = useState<ProgramSummary | null>(null);
const [commentOpener, setCommentOpener] = useState<HTMLButtonElement | null>(null);
```

Load `/api/comments/counts` once in an effect; on failure leave counts empty and keep triggers usable.

Replace each direct `.program-tab` button with:

```tsx
<div className={`program-tab-shell ${schoolClass[program.school]}`} key={program.code}>
  <button
    className="program-tab"
    type="button"
    role="tab"
    aria-selected={selected.code === program.code}
    aria-controls="program-dossier"
    onClick={() => setSelectedCode(program.code)}
  >
    <strong>{program.code}</strong>
    <small>{program.school} · {program.composite.toFixed(1).replace(".", ",")}</small>
  </button>
  <CommentTrigger
    programCode={program.code}
    count={commentCounts[program.code]}
    onClick={(event) => {
      setCommentOpener(event.currentTarget);
      setCommentProgram({ code: program.code, name: program.name, school: program.school });
    }}
  />
</div>
```

Mount one `CommentPanel` after the tablist. Closing it sets `commentProgram` and `commentOpener` to null after focus restoration.

- [ ] **Step 8: Add public comment styles without changing unrelated rules**

In the clean worktree, replace the existing `.program-tabs`/`.program-tab` block with wrapper-aware styles:

- `.program-tab-shell { position: relative; }`
- `.program-tab { width: 100%; min-height: 56px; padding-right: 3.2rem; }`
- `.program-comment-trigger { position: absolute; top: .35rem; right: .35rem; min-width: 36px; min-height: 36px; }`
- Selected tab styles must not erase trigger contrast.

Add blocks for:

- `.comment-dialog` and `::backdrop`.
- `.comment-panel`, header, close button, loading/error/empty states.
- `.comment-form`, fields, character counters, honeypot, compose/preview panes.
- `.comment-list`, item metadata, report form, load-more button.
- `.comment-markdown`, headings, lists, links, blockquotes, `pre`, `code`, and a local `.comment-markdown__table-wrap` or `overflow-x:auto` container.

At `max-width: 560px`, make the dialog fill the viewport, switch the composer to single-pane tabs, and ensure controls remain at least 44px high. Reuse the existing reduced-motion block; do not create competing motion overrides.

- [ ] **Step 9: Run focused tests and all static checks**

```bash
npm test -- tests/comments/comment-trigger.test.tsx
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all commands PASS. Build output must include dynamic comment API routes and `/admin/comments` may not exist yet until Task 8.

- [ ] **Step 10: Commit the public interface**

```bash
git add components/program-comments/client.ts components/program-comments/comment-trigger.tsx components/program-comments/comment-form.tsx components/program-comments/comment-list.tsx components/program-comments/comment-panel.tsx components/decision-studio.tsx app/globals.css tests/comments/comment-trigger.test.tsx
git commit -m "feat: add program comment panel"
```

---

### Task 7: Add protected admin authentication and moderation APIs

**Files:**
- Create: `lib/comments/admin-auth.ts`
- Create: `lib/comments/admin-service.ts`
- Create: `app/api/admin/session/route.ts`
- Create: `app/api/admin/comments/route.ts`
- Create: `app/api/admin/comments/[id]/route.ts`
- Test: `tests/comments/admin-auth.test.ts`
- Test: `tests/comments/admin-service.test.ts`

**Interfaces:**
- Consumes: comments environment, request security, rate limits, and repository.
- Produces: `verifyAdminPassword`, `createAdminSessionToken`, `verifyAdminSessionToken`, `requireAdminSession`.
- Produces: `adminCommentsService.list` and `adminCommentsService.setStatus`.
- Cookie name: `comments_admin_session`.

- [ ] **Step 1: Write failing authentication tests**

Test:

- Correct/incorrect password results without exposing the configured value.
- A session created at a fixed time verifies before 8 hours.
- Expired sessions fail.
- One-character token tampering fails.
- Invalid base64/JSON fails without throwing internal parse details.

Inject secrets and time into pure helpers so tests do not mutate process environment.

- [ ] **Step 2: Write failing admin-service tests**

Use a repository double to prove:

- List only accepts `all`, `visible`, `hidden`, or `reported` status filters.
- Unknown program filters are rejected.
- Hide requires a trimmed, non-empty reason up to 500 code points.
- Restore always sends `reason: null`.
- Only `hidden` and `visible` target states are accepted.

- [ ] **Step 3: Run tests and verify the red state**

```bash
npm test -- tests/comments/admin-auth.test.ts tests/comments/admin-service.test.ts
```

Expected: FAIL because admin modules do not exist.

- [ ] **Step 4: Implement signed admin sessions**

Create `lib/comments/admin-auth.ts` using `node:crypto`.

- Compare SHA-256 digests with `timingSafeEqual` so buffers are always equal length.
- Session payload is `{ sub: "comments-admin", exp: number }`.
- Encode payload as base64url JSON and append an HMAC-SHA256 base64url signature separated by `.`.
- Verify signature before parsing payload.
- Default expiry is 8 hours.
- `requireAdminSession(request)` reads `comments_admin_session` from the Cookie header and throws a typed authorization error on failure.

- [ ] **Step 5: Implement moderation business rules**

Create `lib/comments/admin-service.ts` with dependency injection for tests. Return admin rows containing comment fields, status, hidden metadata, report count, and an array of report reasons. Never return reporter hashes.

- [ ] **Step 6: Add login/logout Route Handler**

`POST /api/admin/session`:

1. Parse with `readMutationJson` and enforce same origin.
2. Validate `{ password: string }` with a maximum accepted payload length.
3. Generate visitor key and consume `admin_login` limit before password comparison.
4. On success, set `comments_admin_session` with `HttpOnly`, `SameSite=Strict`, `Path=/`, `Max-Age=28800`, and `Secure` when `new URL(request.url).protocol === "https:"`; this keeps local HTTP verification usable while every Vercel deployment remains secure.
5. Return `{ authenticated: true }` without returning the token.

`DELETE /api/admin/session` requires same origin and expires the same cookie.

Use the same generic 401 response for incorrect password and malformed session; do not reveal which check failed.

- [ ] **Step 7: Add protected moderation Route Handlers**

- `GET /api/admin/comments` requires session and supports `status`, `program`, and opaque `cursor`.
- `PATCH /api/admin/comments/[id]` requires session and same origin, accepts `{ status: "hidden" | "visible", reason?: string }`, and calls the admin service.
- Both return `Cache-Control: no-store`.
- Unauthorized responses are 401; invalid transitions are 400; database/configuration failures are generic 503.

- [ ] **Step 8: Run tests and static checks**

```bash
npm test -- tests/comments/admin-auth.test.ts tests/comments/admin-service.test.ts
npm test
npm run lint
npm run typecheck
```

Expected: PASS.

- [ ] **Step 9: Commit moderation APIs**

```bash
git add lib/comments/admin-auth.ts lib/comments/admin-service.ts app/api/admin/session/route.ts app/api/admin/comments/route.ts 'app/api/admin/comments/[id]/route.ts' tests/comments/admin-auth.test.ts tests/comments/admin-service.test.ts
git commit -m "feat: add comment moderation API"
```

---

### Task 8: Build the protected admin interface

**Files:**
- Create: `components/program-comments/admin-login.tsx`
- Create: `components/program-comments/moderation-client.tsx`
- Create: `app/admin/comments/page.tsx`
- Modify: `app/globals.css` after the comment styles added in Task 6

**Interfaces:**
- Consumes: admin APIs, `MarkdownContent`, `getProgramCodes`, and signed session verification.
- Produces: `/admin/comments` login and moderation page.

- [ ] **Step 1: Implement the login client**

Create `admin-login.tsx` with a labeled password field, submit state, generic invalid-credentials message, and `router.refresh()` after successful login. Do not store the password in local storage, session storage, URL state, or logs. Clear component password state after every response.

- [ ] **Step 2: Implement the moderation client**

Create `moderation-client.tsx` with:

- Filters for status and program code.
- Initial and subsequent cursor-based loading.
- Cards showing code, name/anonymous fallback, time, current status, safe Markdown, escaped raw Markdown, report count, and report reasons.
- Hide form requiring a reason.
- Restore button requiring confirmation inside the page UI, not a browser `confirm()` dialog.
- Optimistic UI is forbidden for moderation; update only after server success.
- Logout button calling `DELETE /api/admin/session`, then `router.refresh()`.

Do not display visitor hashes or any environment value.

- [ ] **Step 3: Implement the dynamic admin page**

Create `app/admin/comments/page.tsx`:

```tsx
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminLogin } from "@/components/program-comments/admin-login";
import { ModerationClient } from "@/components/program-comments/moderation-client";
import { verifyAdminSessionToken } from "@/lib/comments/admin-auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Quản trị bình luận | La Bàn 2027",
  robots: { index: false, follow: false },
};

export default async function AdminCommentsPage() {
  const token = (await cookies()).get("comments_admin_session")?.value;
  const authenticated = token ? verifyAdminSessionToken(token) : false;

  return (
    <main className="comments-admin">
      <header>
        <p className="eyebrow">La Bàn 2027 · quản trị</p>
        <h1>Bình luận chương trình</h1>
      </header>
      {authenticated ? <ModerationClient /> : <AdminLogin />}
    </main>
  );
}
```

If `verifyAdminSessionToken` requires server env, keep the helper server-only and return `false` for malformed/expired tokens.

- [ ] **Step 4: Add admin styles**

Add scoped `.comments-admin`, `.admin-login`, `.moderation-toolbar`, `.moderation-list`, `.moderation-card`, `.moderation-reports`, and `.moderation-actions` rules. Use existing typography, line, surface, focus, and school identity variables. At `max-width: 560px`, stack filters/actions and prevent raw Markdown from widening the viewport.

- [ ] **Step 5: Run the complete local static suite**

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: PASS. Build route output includes `/api/comments`, `/api/comments/counts`, `/api/comments/[id]/report`, `/api/admin/session`, `/api/admin/comments`, `/api/admin/comments/[id]`, and `/admin/comments` as dynamic routes.

- [ ] **Step 6: Commit the admin interface**

```bash
git add components/program-comments/admin-login.tsx components/program-comments/moderation-client.tsx app/admin/comments/page.tsx app/globals.css
git commit -m "feat: add comment moderation console"
```

---

### Task 9: Provision Neon, configure preview secrets, and run the migration

**Files:**
- Local ignored state only: `.env.local`, `.vercel/`
- No committed file changes expected

**Interfaces:**
- Consumes: Vercel project `la-ban-2027`, migration script, and four environment variables.
- Produces: migrated preview Neon database and locally pulled preview configuration.

- [ ] **Step 1: Confirm the feature worktree is clean and linked to the intended Vercel project**

```bash
git status --short
vercel project ls
```

Expected: clean Git output and project `la-ban-2027` visible. If the worktree lacks `.vercel/project.json`, run `vercel link` and choose the existing project; `.vercel/` remains ignored.

- [ ] **Step 2: Inspect existing Vercel resources before provisioning**

Use the Vercel dashboard or Vercel MCP project/resource tools to confirm whether a Neon resource already exists for `la-ban-2027`. Do not create a second database when a suitable linked Neon database already exists.

- [ ] **Step 3: Obtain purchase confirmation if provisioning has a charge**

Request a Vercel Marketplace quote for Neon. If the quote is non-zero or changes the user's plan, stop and obtain explicit confirmation before purchase. If a free resource is available, show the selected plan and obtain confirmation because provisioning is an external account mutation.

- [ ] **Step 4: Provision/link Neon and configure canonical environment names**

Provision Neon through Vercel Marketplace for the `la-ban-2027` project. Configure Preview scope first:

- `DATABASE_URL` points to the preview Neon database/branch.
- `COMMENTS_RATE_LIMIT_SECRET` is at least 32 random bytes.
- `COMMENTS_ADMIN_PASSWORD` is a unique high-entropy secret.
- `COMMENTS_ADMIN_SESSION_SECRET` is at least 32 random bytes and differs from the rate-limit secret.

Use `openssl rand -base64 48` locally to generate each secret, then enter values through Vercel's secret prompt. Never paste or print values into the conversation or Git.

- [ ] **Step 5: Pull preview environment locally without displaying it**

```bash
vercel env pull .env.local --environment=preview
```

Expected: `.env.local` updates and remains ignored. Verify names only without values:

```bash
node -e 'process.loadEnvFile(".env.local"); for (const key of ["DATABASE_URL","COMMENTS_RATE_LIMIT_SECRET","COMMENTS_ADMIN_PASSWORD","COMMENTS_ADMIN_SESSION_SECRET"]) { if (!process.env[key]) throw new Error(`Missing ${key}`); console.log(`${key}=configured`); }'
```

- [ ] **Step 6: Run the idempotent migration twice**

```bash
npm run db:migrate:comments
npm run db:migrate:comments
```

Expected: both runs succeed with the same statement count; the second run proves `IF NOT EXISTS` safety.

- [ ] **Step 7: Verify schema without exposing connection details**

Add a temporary one-line local Node query or use the Neon SQL console to confirm the three tables and public index exist. Do not commit the temporary query and do not print rows containing user content.

---

### Task 10: Verify the full feature locally and on a Vercel preview

**Files:**
- No source changes unless verification discovers a defect
- Representative artifacts may be written under `.playwright-mcp/`, which remains generated/ignored

**Interfaces:**
- Consumes: migrated preview database, configured secrets, complete application.
- Produces: passing automated checks, accessibility evidence, responsive evidence, and a preview URL.

- [ ] **Step 1: Run the complete pre-delivery suite**

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit 0. Record exact test counts and route output.

- [ ] **Step 2: Start the production build on an unused local port**

```bash
PORT=3101 npm run start
```

Run in the background using the harness-supported background mode. Expected: server ready at `http://127.0.0.1:3101`.

- [ ] **Step 3: Exercise all 12 public triggers**

With Playwright:

1. Navigate to `http://127.0.0.1:3101/?verify=program-comments-20260726`.
2. Scroll to Chapter 02.
3. Assert 12 dossier tab buttons and 12 comment trigger buttons.
4. Open at least HUST, NEU, and FTU comment panels and verify the header matches the clicked program.
5. Confirm no nested-button accessibility error appears in the snapshot.

- [ ] **Step 4: Exercise publish, Markdown, report, and moderation**

On the preview database:

1. Submit one named Markdown comment containing a heading, list, link, table, code fence, raw `<script>`, `javascript:` link, and remote image syntax.
2. Verify useful Markdown renders while script, executable URL, and `<img>` are absent.
3. Submit one anonymous comment and verify `Ẩn danh`.
4. Trigger the 4th comment attempt in 10 minutes and verify `429` UX preserves the draft.
5. Report the test comment and report it again; verify idempotent accepted UI.
6. Log in at `/admin/comments`, locate the report, hide the comment, then verify it disappears from the public list/count.
7. Restore it and verify it returns.
8. Log out and verify admin API/page access is no longer authenticated.

Use clearly labeled test content such as `[PREVIEW TEST]`; after verification, leave it hidden in the preview database so normal public lists stay clean.

- [ ] **Step 5: Verify keyboard, responsive layout, and console**

- Open a comment panel using only keyboard controls.
- Verify focus moves into the dialog, Tab remains within it, Escape closes it, and focus returns to its trigger.
- Resize to `390x844`.
- Check `document.documentElement.scrollWidth === window.innerWidth`.
- Confirm code/table overflow remains inside `.comment-markdown`.
- Capture an accessibility snapshot and one representative screenshot.
- Check browser console at warning level and require zero warnings/errors.

- [ ] **Step 6: Stop the local server**

```bash
fuser -k 3101/tcp
```

Expected: the server exits because verification intentionally stopped it; do not report that intentional signal as an application failure.

- [ ] **Step 7: Deploy a preview and verify it**

```bash
vercel deploy
```

Capture the preview URL, inspect it with `vercel inspect <preview-url>`, and repeat the core public submit/report/admin hide/restore smoke flow against the preview URL. If deployment protection returns 403, generate a temporary Vercel share URL and verify through it.

- [ ] **Step 8: Fix defects with narrow commits**

For each verified defect:

1. Add or strengthen the smallest automated test that reproduces it.
2. Run the test and observe failure.
3. Make the minimum code/style correction.
4. Re-run focused and full checks.
5. Commit only the defect-related files with `fix: ...`.

Do not amend earlier commits and do not touch the original dirty worktree.

---

### Task 11: Review commits, preserve unrelated work, and stop at the production gate

**Files:**
- No source files expected

**Interfaces:**
- Consumes: complete `feat/program-comments` branch and preview verification evidence.
- Produces: an integration-ready branch and explicit production decision request.

- [ ] **Step 1: Review branch-only changes**

```bash
git status --short
git log --oneline docs/program-comments-design..HEAD
git diff --stat docs/program-comments-design...HEAD
git diff --check docs/program-comments-design...HEAD
```

Expected: clean feature worktree, only comment-feature files in the diff, and no whitespace errors.

- [ ] **Step 2: Recheck the original worktree without modifying it**

```bash
git -C /home/binhdnguyen/Documents/Career/career-playbook-web status --short
```

Expected: the original unrelated changes remain exactly:

```text
 M app/globals.css
 M app/page.tsx
 M lib/site-data.ts
?? components/university-shortlist.tsx
```

If that list differs, stop and report the difference; do not reset or merge.

- [ ] **Step 3: Report preview delivery evidence**

Provide:

- Feature branch and commit list.
- Automated test counts.
- Lint/typecheck/build status.
- Local and preview browser verification results.
- Preview URL.
- Neon preview migration result.
- Any remaining accessibility, abuse, or operational risk.
- A reminder that the original worktree's unrelated changes were not folded into feature commits.

- [ ] **Step 4: Ask for production integration/deployment confirmation**

Stop and request explicit approval before all of the following outward-facing actions:

1. Reconciling/merging `feat/program-comments` with the original worktree that contains unrelated changes.
2. Creating or migrating the production Neon database/branch.
3. Adding production environment secrets.
4. Deploying with `vercel deploy --prod`.

Approval of this implementation plan is not production authorization.

- [ ] **Step 5: After separate production approval, perform the production runbook**

Only after explicit approval:

1. Ensure the unrelated original changes are committed separately or otherwise safely reconciled; never include them in a comment-feature commit.
2. Merge/cherry-pick the feature branch in a clean integration branch and resolve `app/globals.css` by preserving both sets of rules.
3. Re-run `npm test && npm run lint && npm run typecheck && npm run build` on the integrated tree.
4. Configure production `DATABASE_URL` and three distinct production secrets without printing them.
5. Run `npm run db:migrate:comments` against production twice.
6. Deploy with `vercel deploy --prod`.
7. Inspect the deployment, verify `https://la-ban-2027.vercel.app`, run a browser smoke test, and scan Vercel runtime errors.
8. Report deployment URL, READY status, commit SHA, migration result, smoke result, runtime-error scan, drains, and monitoring gaps.

## Plan Self-Review Results

- **Spec coverage:** UI trigger/panel, flat lists, optional name, immediate publish, Markdown safety, report flow, Neon persistence, rate limiting, privacy, admin hide/restore, accessibility, responsive layout, migration, preview, and production gate each map to explicit tasks.
- **Isolation:** The plan uses a dedicated worktree and explicitly prevents the existing dirty files from entering feature commits.
- **Type consistency:** Public types originate in `lib/comments/types.ts`; service, API, client, and UI tasks consume the same names. Admin session cookie and environment names are consistent across tasks.
- **No automatic destructive behavior:** Reports do not hide comments, moderation does not hard-delete, migrations are idempotent, and production actions remain behind explicit confirmation.
