// Package repository holds the SQL. Tenant-scoped functions take a pgx.Tx from database.WithTenant,
// so row-level security filters every query to the caller's organisation.
package repository

import (
	"context"
	"encoding/json"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"deeds/internal/models"
)

var ErrNotFound = errors.New("not found")

func ListProjects(ctx context.Context, tx pgx.Tx) ([]models.Project, error) {
	rows, err := tx.Query(ctx, `SELECT id, name, created_at FROM project ORDER BY created_at`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[models.Project])
}

func CreateProject(ctx context.Context, tx pgx.Tx, orgID, name string) (models.Project, error) {
	var p models.Project
	err := tx.QueryRow(ctx, `INSERT INTO project (organization_id, name) VALUES ($1, $2) RETURNING id, name, created_at`,
		orgID, name).Scan(&p.ID, &p.Name, &p.CreatedAt)
	return p, err
}

func ProjectExists(ctx context.Context, tx pgx.Tx, id string) (bool, error) {
	var exists bool
	err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM project WHERE id = $1)`, id).Scan(&exists)
	return exists, err
}

const apiKeyColumns = `id, project_id, name, prefix, created_at, last_used_at, revoked_at`

func ListAPIKeys(ctx context.Context, tx pgx.Tx, projectID string) ([]models.APIKey, error) {
	rows, err := tx.Query(ctx, `SELECT `+apiKeyColumns+` FROM api_key WHERE project_id = $1 ORDER BY created_at DESC`, projectID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[models.APIKey])
}

func CreateAPIKey(ctx context.Context, tx pgx.Tx, orgID, projectID, name, prefix string, hash []byte, createdBy string) (models.APIKey, error) {
	rows, err := tx.Query(ctx, `
		INSERT INTO api_key (organization_id, project_id, name, prefix, hash, created_by)
		VALUES ($1, $2, $3, $4, $5, $6) RETURNING `+apiKeyColumns,
		orgID, projectID, name, prefix, hash, createdBy)
	if err != nil {
		return models.APIKey{}, err
	}
	return pgx.CollectExactlyOneRow(rows, pgx.RowToStructByPos[models.APIKey])
}

func RevokeAPIKey(ctx context.Context, tx pgx.Tx, id string) (models.APIKey, error) {
	rows, err := tx.Query(ctx, `
		UPDATE api_key SET revoked_at = coalesce(revoked_at, now()) WHERE id = $1 RETURNING `+apiKeyColumns, id)
	if err != nil {
		return models.APIKey{}, err
	}
	key, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByPos[models.APIKey])
	if errors.Is(err, pgx.ErrNoRows) {
		return key, ErrNotFound
	}
	return key, err
}

type AuditEntry struct {
	OrgID      string
	ActorType  string
	ActorID    string
	Action     string
	TargetType string
	TargetID   string
	Metadata   map[string]any
}

func WriteAudit(ctx context.Context, tx pgx.Tx, e AuditEntry) error {
	if e.Metadata == nil {
		e.Metadata = map[string]any{}
	}
	meta, err := json.Marshal(e.Metadata)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO audit_log (organization_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1, $2, $3, $4, $5, $6, $7)`,
		e.OrgID, e.ActorType, e.ActorID, e.Action, e.TargetType, e.TargetID, meta)
	return err
}

func scanAuditEvents(rows pgx.Rows) ([]models.AuditEvent, error) {
	defer rows.Close()
	events := []models.AuditEvent{}
	for rows.Next() {
		var ev models.AuditEvent
		var rawMeta []byte
		if err := rows.Scan(&ev.ID, &ev.OrganizationID, &ev.OrganizationName, &ev.ActorType, &ev.Action, &ev.TargetType, &ev.TargetID, &rawMeta, &ev.CreatedAt); err != nil {
			return nil, err
		}
		ev.Metadata = map[string]any{}
		if len(rawMeta) > 0 {
			_ = json.Unmarshal(rawMeta, &ev.Metadata)
		}
		events = append(events, ev)
	}
	return events, rows.Err()
}

func ListAuditEvents(ctx context.Context, tx pgx.Tx, limit int) ([]models.AuditEvent, error) {
	rows, err := tx.Query(ctx, `
		SELECT id, organization_id, '', actor_type, action, target_type, target_id, metadata, created_at
		FROM audit_log ORDER BY created_at DESC LIMIT $1`, limit)
	if err != nil {
		return nil, err
	}
	return scanAuditEvents(rows)
}

func ListAdminAuditEvents(ctx context.Context, pool *pgxpool.Pool, limit int) ([]models.AuditEvent, error) {
	rows, err := pool.Query(ctx, `
		SELECT a.id, a.organization_id, coalesce(o.name, a.organization_id),
		       a.actor_type, a.action, a.target_type, a.target_id, a.metadata, a.created_at
		FROM audit_log a
		LEFT JOIN organization o ON o.id = a.organization_id
		ORDER BY a.created_at DESC LIMIT $1`, limit)
	if err != nil {
		return nil, err
	}
	return scanAuditEvents(rows)
}

// ListOrganizations is cross-tenant and staff-only; it reads Better Auth's tables plus project counts
// through the pool (not a tenant transaction).
func ListOrganizations(ctx context.Context, pool *pgxpool.Pool) ([]models.Organization, error) {
	rows, err := pool.Query(ctx, `
		SELECT o.id, o.name, o.slug,
		       (SELECT count(*) FROM member m WHERE m."organizationId" = o.id)::int,
		       (SELECT count(*) FROM project p WHERE p.organization_id = o.id)::int,
		       o."createdAt"
		FROM organization o ORDER BY o."createdAt" DESC`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[models.Organization])
}
