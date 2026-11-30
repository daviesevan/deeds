-- Requires Better Auth's tables (organization, member, session, user); run its migration first.

-- +goose Up
-- +goose StatementBegin
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'deeds_app') THEN
    CREATE ROLE deeds_app NOLOGIN;
  END IF;
END
$$;
-- +goose StatementEnd

-- The API connects as the migration user and drops to deeds_app per tenant transaction (SET LOCAL ROLE),
-- so RLS applies even when the connecting user is a superuser or the table owner.
GRANT deeds_app TO CURRENT_USER;

CREATE TABLE project (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  organization_id text NOT NULL REFERENCES organization (id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, id)
);

CREATE TABLE api_key (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  organization_id text NOT NULL,
  project_id text NOT NULL,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  prefix text NOT NULL,
  hash bytea NOT NULL UNIQUE,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz,
  revoked_at timestamptz,
  -- A key can only point at a project in its own organisation.
  FOREIGN KEY (organization_id, project_id) REFERENCES project (organization_id, id) ON DELETE CASCADE
);
CREATE INDEX api_key_project_idx ON api_key (project_id);

-- No FK to organization: audit history must outlive the tenant row.
CREATE TABLE audit_log (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  organization_id text NOT NULL,
  actor_type text NOT NULL CHECK (actor_type IN ('user', 'api_key', 'staff', 'system')),
  actor_id text,
  action text NOT NULL,
  target_type text,
  target_id text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_org_created_idx ON audit_log (organization_id, created_at DESC);

ALTER TABLE project ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_key ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON project
  USING (organization_id = current_setting('app.org_id', true))
  WITH CHECK (organization_id = current_setting('app.org_id', true));
CREATE POLICY tenant_isolation ON api_key
  USING (organization_id = current_setting('app.org_id', true))
  WITH CHECK (organization_id = current_setting('app.org_id', true));
CREATE POLICY tenant_isolation ON audit_log
  USING (organization_id = current_setting('app.org_id', true))
  WITH CHECK (organization_id = current_setting('app.org_id', true));

GRANT SELECT, INSERT, UPDATE, DELETE ON project, api_key TO deeds_app;
-- Append-only from the app's point of view.
GRANT SELECT, INSERT ON audit_log TO deeds_app;

-- The one lookup that must run before the tenant is known. Runs as the table owner, which RLS does not
-- apply to (no FORCE), and only ever returns the row matching the presented key's hash.
-- +goose StatementBegin
CREATE FUNCTION resolve_api_key(key_hash bytea)
RETURNS TABLE (api_key_id text, organization_id text, project_id text)
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public AS $$
  UPDATE api_key SET last_used_at = now()
  WHERE hash = key_hash AND revoked_at IS NULL
  RETURNING id, api_key.organization_id, api_key.project_id;
$$;
-- +goose StatementEnd
REVOKE ALL ON FUNCTION resolve_api_key(bytea) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION resolve_api_key(bytea) TO deeds_app;

-- +goose Down
DROP FUNCTION IF EXISTS resolve_api_key(bytea);
DROP TABLE IF EXISTS audit_log;
DROP TABLE IF EXISTS api_key;
DROP TABLE IF EXISTS project;
