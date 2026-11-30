package database_test

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"os"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"deeds/internal/database"
	"deeds/internal/middleware"
	"deeds/internal/repository"
)

// Runs against the docker-compose Postgres after `pnpm db:migrate`; skipped when DATABASE_URL is unset.
func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		t.Skip("DATABASE_URL not set")
	}
	pool, err := database.Connect(context.Background(), url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	return pool
}

func testOrg(t *testing.T, pool *pgxpool.Pool) string {
	t.Helper()
	b := make([]byte, 6)
	_, _ = rand.Read(b)
	id := "test_org_" + hex.EncodeToString(b)
	ctx := context.Background()
	if _, err := pool.Exec(ctx, `INSERT INTO organization (id, name, slug, "createdAt") VALUES ($1, $1, $1, now())`, id); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = pool.Exec(ctx, `DELETE FROM organization WHERE id = $1`, id)
		_, _ = pool.Exec(ctx, `DELETE FROM audit_log WHERE organization_id = $1`, id)
	})
	return id
}

func TestRLSIsolatesTenants(t *testing.T) {
	ctx := context.Background()
	pool := testPool(t)
	orgA, orgB := testOrg(t, pool), testOrg(t, pool)

	for _, org := range []string{orgA, orgB} {
		err := database.WithTenant(ctx, pool, org, func(tx pgx.Tx) error {
			p, err := repository.CreateProject(ctx, tx, org, "project of "+org)
			if err != nil {
				return err
			}
			return repository.WriteAudit(ctx, tx, repository.AuditEntry{
				OrgID: org, ActorType: "user", ActorID: "u1",
				Action: "project.created", TargetType: "project", TargetID: p.ID,
				Metadata: map[string]any{"name": p.Name},
			})
		})
		if err != nil {
			t.Fatal(err)
		}
	}

	err := database.WithTenant(ctx, pool, orgA, func(tx pgx.Tx) error {
		projects, err := repository.ListProjects(ctx, tx)
		if err != nil {
			return err
		}
		if len(projects) != 1 || projects[0].Name != "project of "+orgA {
			t.Fatalf("org A sees %+v, want only its own project", projects)
		}
		events, err := repository.ListAuditEvents(ctx, tx, 10)
		if err != nil {
			return err
		}
		if len(events) != 1 || events[0].OrganizationID != orgA || events[0].Metadata["name"] != "project of "+orgA {
			t.Fatalf("org A sees audit events %+v, want only its own", events)
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}

	// Writing another tenant's organization_id from inside org A's transaction must be refused.
	err = database.WithTenant(ctx, pool, orgA, func(tx pgx.Tx) error {
		_, err := repository.CreateProject(ctx, tx, orgB, "smuggled")
		return err
	})
	if err == nil {
		t.Fatal("inserting a row for org B under org A succeeded, want RLS violation")
	}

	if err := database.WithTenant(ctx, pool, "", func(pgx.Tx) error { return nil }); err == nil {
		t.Fatal("tenant transaction without organisation succeeded")
	}
}

func TestResolveAPIKeyIgnoresRevokedKeys(t *testing.T) {
	ctx := context.Background()
	pool := testPool(t)
	org := testOrg(t, pool)
	plaintext := "dk_test_" + org
	hash := middleware.HashAPIKey(plaintext)

	var keyID string
	err := database.WithTenant(ctx, pool, org, func(tx pgx.Tx) error {
		project, err := repository.CreateProject(ctx, tx, org, "keys")
		if err != nil {
			return err
		}
		key, err := repository.CreateAPIKey(ctx, tx, org, project.ID, "test", plaintext[:10], hash, "")
		keyID = key.ID
		return err
	})
	if err != nil {
		t.Fatal(err)
	}

	resolve := func() (string, error) {
		var gotOrg string
		err := pool.QueryRow(ctx, `SELECT organization_id FROM resolve_api_key($1)`, hash).Scan(&gotOrg)
		return gotOrg, err
	}

	if gotOrg, err := resolve(); err != nil || gotOrg != org {
		t.Fatalf("active key resolved to %q, %v; want %q", gotOrg, err, org)
	}

	err = database.WithTenant(ctx, pool, org, func(tx pgx.Tx) error {
		_, err := repository.RevokeAPIKey(ctx, tx, keyID)
		return err
	})
	if err != nil {
		t.Fatal(err)
	}

	if _, err := resolve(); !errors.Is(err, pgx.ErrNoRows) {
		t.Fatalf("revoked key resolved (err = %v), want no rows", err)
	}
}
