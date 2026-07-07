CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS workflow_runs (
  id text PRIMARY KEY,
  task_type text NOT NULL,
  title text NOT NULL,
  domain text NOT NULL,
  path text NOT NULL,
  status text NOT NULL,
  mode text NOT NULL,
  started_at timestamptz NOT NULL,
  ended_at timestamptz,
  worker_model text NOT NULL,
  auditor_model text,
  cost_usd numeric(12, 6) NOT NULL DEFAULT 0,
  active_rule_ids text[] NOT NULL DEFAULT '{}',
  recovered_by_rule_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS run_events (
  id text PRIMARY KEY,
  run_id text NOT NULL REFERENCES workflow_runs(id) ON DELETE CASCADE,
  step_id text,
  type text NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  ts timestamptz NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS trace_spans (
  id text PRIMARY KEY,
  run_id text NOT NULL REFERENCES workflow_runs(id) ON DELETE CASCADE,
  parent_id text,
  name text NOT NULL,
  status text NOT NULL,
  started_at timestamptz NOT NULL,
  ended_at timestamptz,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS validator_results (
  id text PRIMARY KEY,
  run_id text NOT NULL REFERENCES workflow_runs(id) ON DELETE CASCADE,
  step_id text NOT NULL,
  passed boolean NOT NULL,
  description text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  expected text,
  actual text
);

CREATE TABLE IF NOT EXISTS screenshot_metadata (
  id text PRIMARY KEY,
  run_id text NOT NULL REFERENCES workflow_runs(id) ON DELETE CASCADE,
  step_id text NOT NULL,
  label text NOT NULL,
  path text NOT NULL,
  width integer NOT NULL,
  height integer NOT NULL,
  captured_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS dom_snapshots (
  id text PRIMARY KEY,
  run_id text NOT NULL REFERENCES workflow_runs(id) ON DELETE CASCADE,
  step_id text NOT NULL,
  url text NOT NULL,
  title text NOT NULL,
  hash text NOT NULL,
  captured_at timestamptz NOT NULL,
  excerpt text NOT NULL
);

CREATE TABLE IF NOT EXISTS failure_patterns (
  id text PRIMARY KEY,
  failure_class text NOT NULL,
  domain text NOT NULL,
  path_pattern text NOT NULL,
  task_type text NOT NULL,
  signature text NOT NULL,
  summary text NOT NULL,
  last_seen_at timestamptz NOT NULL,
  recurrence_count integer NOT NULL DEFAULT 0,
  embedding vector(1536)
);

CREATE TABLE IF NOT EXISTS rulebook_rules (
  id text PRIMARY KEY,
  title text NOT NULL,
  status text NOT NULL,
  scope jsonb NOT NULL,
  trigger jsonb NOT NULL,
  remedy jsonb NOT NULL,
  validator jsonb NOT NULL,
  confidence numeric(5, 4) NOT NULL,
  provenance jsonb NOT NULL,
  risk_level text NOT NULL,
  expires_at timestamptz,
  promotion_candidate boolean NOT NULL DEFAULT false,
  quarantine_reason text,
  meta_tool_id text
);

CREATE TABLE IF NOT EXISTS replay_outcomes (
  id text PRIMARY KEY,
  run_id text NOT NULL REFERENCES workflow_runs(id) ON DELETE CASCADE,
  rule_id text NOT NULL REFERENCES rulebook_rules(id) ON DELETE CASCADE,
  passed boolean NOT NULL,
  reason text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  started_at timestamptz NOT NULL,
  ended_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS workflow_meta_tools (
  id text PRIMARY KEY,
  title text NOT NULL,
  source_rule_id text NOT NULL REFERENCES rulebook_rules(id),
  scope jsonb NOT NULL,
  created_at timestamptz NOT NULL,
  success_count integer NOT NULL DEFAULT 0,
  description text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_run_events_run_ts ON run_events(run_id, ts);
CREATE INDEX IF NOT EXISTS idx_trace_spans_run ON trace_spans(run_id);
CREATE INDEX IF NOT EXISTS idx_rulebook_rules_status ON rulebook_rules(status);
CREATE INDEX IF NOT EXISTS idx_rulebook_rules_scope ON rulebook_rules USING gin(scope);
CREATE INDEX IF NOT EXISTS idx_failure_patterns_scope ON failure_patterns(domain, task_type);
CREATE INDEX IF NOT EXISTS idx_failure_patterns_embedding ON failure_patterns USING hnsw (embedding vector_cosine_ops);
