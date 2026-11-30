package middleware

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const principalKey = "principal"

// Principal is who is calling and which tenant the call is scoped to.
type Principal struct {
	ActorType string // "user" or "api_key"
	ActorID   string
	UserID    string
	OrgID     string
	OrgRole   string // owner, admin or member; empty for API keys
	ProjectID string // set for API keys
	Staff     bool
}

func (p Principal) CanManage() bool {
	return p.OrgRole == "owner" || p.OrgRole == "admin"
}

func GetPrincipal(c *gin.Context) Principal {
	p, _ := c.Get(principalKey)
	principal, _ := p.(Principal)
	return principal
}

var sessionCookieNames = []string{"__Secure-better-auth.session_token", "better-auth.session_token"}

// VerifySessionCookie checks a Better Auth signed cookie value ("token.base64(HMAC-SHA256(secret, token))")
// and returns the session token.
func VerifySessionCookie(value, secret string) (string, bool) {
	if secret == "" {
		return "", false
	}
	i := strings.LastIndex(value, ".")
	if i < 1 {
		return "", false
	}
	token, signature := value[:i], value[i+1:]
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(token))
	expected := base64.StdEncoding.EncodeToString(mac.Sum(nil))
	if !hmac.Equal([]byte(signature), []byte(expected)) {
		return "", false
	}
	return token, true
}

// SessionAuth authenticates dashboard users through the Better Auth session cookie.
func SessionAuth(pool *pgxpool.Pool, secret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		var raw string
		for _, name := range sessionCookieNames {
			if v, err := c.Cookie(name); err == nil && v != "" {
				raw = v
				break
			}
		}
		token, ok := VerifySessionCookie(raw, secret)
		if !ok {
			Error(c, http.StatusUnauthorized, "unauthenticated", "Sign in to continue.")
			return
		}

		var p Principal
		var activeOrg, role *string
		var banned *bool
		err := pool.QueryRow(c, `
			SELECT s."userId", s."activeOrganizationId", u.role, u.banned
			FROM session s JOIN "user" u ON u.id = s."userId"
			WHERE s.token = $1 AND s."expiresAt" > now()`, token).Scan(&p.UserID, &activeOrg, &role, &banned)
		if errors.Is(err, pgx.ErrNoRows) || (banned != nil && *banned) {
			Error(c, http.StatusUnauthorized, "unauthenticated", "Your session has expired. Sign in again.")
			return
		}
		if err != nil {
			Error(c, http.StatusInternalServerError, "internal", "Could not verify your session.")
			return
		}
		p.ActorType, p.ActorID = "user", p.UserID
		p.Staff = role != nil && hasRole(*role, "admin")

		// The active organisation only counts if the user is still a member of it.
		if activeOrg != nil && *activeOrg != "" {
			err := pool.QueryRow(c, `SELECT role FROM member WHERE "organizationId" = $1 AND "userId" = $2`,
				*activeOrg, p.UserID).Scan(&p.OrgRole)
			if err == nil {
				p.OrgID = *activeOrg
			} else if !errors.Is(err, pgx.ErrNoRows) {
				Error(c, http.StatusInternalServerError, "internal", "Could not verify your organisation.")
				return
			}
		}

		c.Set(principalKey, p)
		c.Next()
	}
}

// RequireOrg rejects session calls that have no active organisation.
func RequireOrg() gin.HandlerFunc {
	return func(c *gin.Context) {
		if GetPrincipal(c).OrgID == "" {
			Error(c, http.StatusForbidden, "no_active_organization", "Select an organisation first.")
			return
		}
		c.Next()
	}
}

// RequireStaff limits a route to Deeds staff (Better Auth admin role).
func RequireStaff() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !GetPrincipal(c).Staff {
			Error(c, http.StatusForbidden, "forbidden", "Staff access only.")
			return
		}
		c.Next()
	}
}

// HashAPIKey is how keys are stored and looked up; the plaintext is never persisted.
func HashAPIKey(key string) []byte {
	sum := sha256.Sum256([]byte(key))
	return sum[:]
}

// APIKeyAuth authenticates integrators with "Authorization: Bearer dk_...".
func APIKeyAuth(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		key, found := strings.CutPrefix(c.GetHeader("Authorization"), "Bearer ")
		if !found || !strings.HasPrefix(key, "dk_") {
			Error(c, http.StatusUnauthorized, "invalid_api_key", "Send your API key as \"Authorization: Bearer dk_...\".")
			return
		}

		var p Principal
		err := pool.QueryRow(c, `SELECT api_key_id, organization_id, project_id FROM resolve_api_key($1)`,
			HashAPIKey(key)).Scan(&p.ActorID, &p.OrgID, &p.ProjectID)
		if errors.Is(err, pgx.ErrNoRows) {
			Error(c, http.StatusUnauthorized, "invalid_api_key", "This API key is invalid or has been revoked.")
			return
		}
		if err != nil {
			Error(c, http.StatusInternalServerError, "internal", "Could not verify your API key.")
			return
		}
		p.ActorType = "api_key"

		c.Set(principalKey, p)
		c.Next()
	}
}

func hasRole(roles, want string) bool {
	for _, r := range strings.Split(roles, ",") {
		if strings.TrimSpace(r) == want {
			return true
		}
	}
	return false
}
