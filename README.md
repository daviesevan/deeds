# Deeds

Document intelligence for Kenyan regulated businesses: turn scans, PDFs and statements into structured, verifiable data, processed entirely in Kenya. Product requirements are in [PR.md](PR.md); the visual design system is in [DESIGN.md](DESIGN.md).

## Repository layout

```
apps/
  api/      Go API (Gin, pgx, goose migrations)
  web/      Customer dashboard (Next.js), port 3000
  admin/    Deeds staff back-office (Next.js), port 3001
packages/
  auth/     Shared Better Auth config, client and scripts
  ui/       Shared React components and design tokens
docker-compose.yml   Postgres and Mailpit for local development
```

The JavaScript side is a pnpm workspace. The Go API is its own Go module and is not part of the workspace.

## Prerequisites

- Node.js 24+ and pnpm 10
- Go 1.27+
- Docker (for Postgres and Mailpit)

## Getting started

```bash
cp .env.example .env              # then set BETTER_AUTH_SECRET: openssl rand -base64 32
pnpm install
docker compose up -d              # Postgres on 5432, Mailpit on 1025 (SMTP) and 8025 (UI)
pnpm db:migrate                   # Better Auth tables, then the Go migrations
pnpm dev                          # web on :3000, admin on :3001
pnpm dev:api                      # Go API on :8080 (separate terminal)
```

Then sign up at http://localhost:3000. The verification email arrives in Mailpit at http://localhost:8025.

To use the admin app, give your account staff access and sign in at http://localhost:3001:

```bash
pnpm staff:grant you@example.com
```

All apps read the root `.env`. Variables already set in the environment (for example by `doppler run`) take precedence.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run both Next.js apps |
| `pnpm dev:web` / `pnpm dev:admin` | Run one Next.js app |
| `pnpm dev:api` | Run the Go API |
| `pnpm db:migrate` | Apply Better Auth and Go migrations, in that order |
| `pnpm staff:grant <email>` | Make an existing user Deeds staff |
| `pnpm build` | Production build of both Next.js apps |
| `pnpm typecheck` | Typecheck all TypeScript packages |

Go commands run from `apps/api`:

```bash
go test ./...                     # database tests need DATABASE_URL and a migrated database
go run ./cmd/migrate status       # also: up, down
```

## How it fits together

- **Tenancy.** A tenant is a Better Auth organisation. Users belong to organisations through memberships with `owner`, `admin` or `member` roles.
- **Dashboard auth.** Better Auth runs inside both Next.js apps and stores users, sessions and organisations in Postgres. Each app proxies `/api/v1/*` to the Go API, so the session cookie reaches it without CORS. The API verifies the cookie signature with `BETTER_AUTH_SECRET` and looks up the session and the active organisation.
- **Integrator auth.** API keys are project-scoped and sent as `Authorization: Bearer dk_...`. Only a SHA-256 hash is stored; the plaintext is shown once, at creation.
- **Isolation.** Every Go-owned table carries `organization_id` and is protected by Postgres row-level security. Tenant queries run in a transaction that switches to the restricted `deeds_app` role and sets the organisation, so a query can only see that organisation's rows.
- **Audit.** Project and API key changes are written to `audit_log`.
- **Errors.** API errors share one shape, `{ "error": { "code", "message", "request_id" } }`, and every response carries an `X-Request-ID` header.

## API

| Method and path | Auth | Purpose |
| --- | --- | --- |
| `GET /ping` | none | Health check |
| `GET /v1/whoami` | API key | Organisation and project the key belongs to |
| `GET /v1/projects` | session | List projects |
| `POST /v1/projects` | session, owner or admin | Create a project: `{ "name": "..." }` |
| `GET /v1/projects/:id/api-keys` | session | List a project's keys |
| `POST /v1/projects/:id/api-keys` | session, owner or admin | Create a key; the response includes the plaintext key once |
| `DELETE /v1/api-keys/:id` | session, owner or admin | Revoke a key |
| `GET /v1/notifications` | session | List recent audit events for the active organisation |
| `GET /v1/admin/organizations` | session, staff | List all organisations |
| `GET /v1/admin/notifications` | session, staff | List recent cross-tenant audit events |

```bash
curl -H "Authorization: Bearer dk_..." http://localhost:8080/v1/whoami
```

## Docker

The API image builds from its own folder:

```bash
docker build -t deeds-api apps/api
```
