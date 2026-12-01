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
