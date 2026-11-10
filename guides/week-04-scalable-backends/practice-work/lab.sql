-- Run in one disposable PostgreSQL session with ON_ERROR_STOP enabled.
BEGIN;
CREATE TEMP TABLE workspaces (
  id integer PRIMARY KEY,
  name text NOT NULL
);
CREATE TEMP TABLE reports (
  id integer PRIMARY KEY,
  workspace_id integer NOT NULL REFERENCES workspaces(id),
  title text NOT NULL,
  created_at timestamptz NOT NULL
);
CREATE INDEX ON reports (workspace_id, created_at DESC, id DESC);
CREATE TEMP TABLE export_jobs (
  id integer PRIMARY KEY,
  report_id integer NOT NULL REFERENCES reports(id),
  operation_id text NOT NULL UNIQUE,
  state text NOT NULL CHECK (state IN ('pending', 'running', 'completed')),
  revision integer NOT NULL DEFAULT 0
);
CREATE TEMP TABLE capacity (
  id integer PRIMARY KEY,
  remaining integer NOT NULL CHECK (remaining >= 0)
);
INSERT INTO workspaces VALUES (1, 'Example');
INSERT INTO reports VALUES
  (1, 1, 'Daily', '2026-01-01 09:00Z'),
  (2, 1, 'Weekly', '2026-01-01 09:00Z'),
  (3, 1, 'Monthly', '2026-01-02 09:00Z');
INSERT INTO export_jobs VALUES (1, 3, 'operation-1', 'pending', 0);
INSERT INTO capacity VALUES (1, 1);

-- The ID breaks ties when two reports have the same creation time.
EXPLAIN SELECT id, title FROM reports
WHERE workspace_id = 1
  AND (created_at, id) < ('2026-01-02 09:00Z'::timestamptz, 3)
ORDER BY created_at DESC, id DESC LIMIT 2;
SELECT id, title FROM reports
WHERE workspace_id = 1
  AND (created_at, id) < ('2026-01-02 09:00Z'::timestamptz, 3)
ORDER BY created_at DESC, id DESC LIMIT 2;

DO $$
DECLARE
  changed integer;
BEGIN
  UPDATE capacity SET remaining = remaining - 1
  WHERE id = 1 AND remaining > 0;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 1 THEN RAISE EXCEPTION 'First reservation failed'; END IF;
  UPDATE capacity SET remaining = remaining - 1
  WHERE id = 1 AND remaining > 0;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'Capacity invariant failed'; END IF;

  UPDATE export_jobs SET state = 'running', revision = revision + 1
  WHERE id = 1 AND state = 'pending' AND revision = 0;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 1 THEN RAISE EXCEPTION 'Claim failed'; END IF;
  UPDATE export_jobs SET state = 'running', revision = revision + 1
  WHERE id = 1 AND state = 'pending' AND revision = 0;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'Stale claim accepted'; END IF;
END $$;
ROLLBACK;
