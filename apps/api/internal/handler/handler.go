package handler

import (
	"crypto/rand"
	"encoding/base64"
	"errors"
	"log"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"deeds/internal/database"
	"deeds/internal/middleware"
	"deeds/internal/models"
	"deeds/internal/repository"
)

type Handler struct {
	Pool *pgxpool.Pool
}

type nameBody struct {
	Name string `json:"name"`
}

// bindName reads {"name": "..."} and enforces the 1-100 character rule the tables also enforce.
func bindName(c *gin.Context) (string, bool) {
	var body nameBody
	if err := c.ShouldBindJSON(&body); err != nil {
		middleware.Error(c, http.StatusBadRequest, "invalid_body", "Send JSON like {\"name\": \"...\"}.")
		return "", false
	}
	name := strings.TrimSpace(body.Name)
	if name == "" || len([]rune(name)) > 100 {
		middleware.Error(c, http.StatusUnprocessableEntity, "invalid_name", "Name must be 1 to 100 characters.")
		return "", false
	}
	return name, true
}

func internalError(c *gin.Context, err error) {
	// PII-safe: log the error and request ID only, never request bodies.
	log.Printf("request_id=%s error=%v", c.GetString("request_id"), err)
	middleware.Error(c, http.StatusInternalServerError, "internal", "Something went wrong.")
}

func requireManager(c *gin.Context) bool {
	if !middleware.GetPrincipal(c).CanManage() {
		middleware.Error(c, http.StatusForbidden, "forbidden", "Only organisation owners and admins can do this.")
		return false
	}
	return true
}

func (h *Handler) ListProjects(c *gin.Context) {
	p := middleware.GetPrincipal(c)
	var projects []models.Project
	err := database.WithTenant(c, h.Pool, p.OrgID, func(tx pgx.Tx) (err error) {
		projects, err = repository.ListProjects(c, tx)
		return err
	})
	if err != nil {
		internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": projects})
}

func (h *Handler) CreateProject(c *gin.Context) {
	if !requireManager(c) {
		return
	}
	name, ok := bindName(c)
	if !ok {
		return
	}
	p := middleware.GetPrincipal(c)
	var project models.Project
	err := database.WithTenant(c, h.Pool, p.OrgID, func(tx pgx.Tx) (err error) {
		if project, err = repository.CreateProject(c, tx, p.OrgID, name); err != nil {
			return err
		}
		return repository.WriteAudit(c, tx, repository.AuditEntry{
			OrgID: p.OrgID, ActorType: p.ActorType, ActorID: p.ActorID,
			Action: "project.created", TargetType: "project", TargetID: project.ID,
			Metadata: map[string]any{"name": name},
		})
	})
	if err != nil {
		internalError(c, err)
		return
	}
	c.JSON(http.StatusCreated, project)
}

func (h *Handler) ListAPIKeys(c *gin.Context) {
	p := middleware.GetPrincipal(c)
	projectID := c.Param("id")
	var keys []models.APIKey
	err := database.WithTenant(c, h.Pool, p.OrgID, func(tx pgx.Tx) error {
		exists, err := repository.ProjectExists(c, tx, projectID)
		if err != nil {
			return err
		}
		if !exists {
			return repository.ErrNotFound
		}
		keys, err = repository.ListAPIKeys(c, tx, projectID)
		return err
	})
	if errors.Is(err, repository.ErrNotFound) {
		middleware.Error(c, http.StatusNotFound, "not_found", "Project not found.")
		return
	}
	if err != nil {
		internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": keys})
}

func (h *Handler) CreateAPIKey(c *gin.Context) {
	if !requireManager(c) {
		return
	}
	name, ok := bindName(c)
	if !ok {
		return
	}
	p := middleware.GetPrincipal(c)
	projectID := c.Param("id")

	secret := make([]byte, 32)
	if _, err := rand.Read(secret); err != nil {
		internalError(c, err)
		return
	}
	plaintext := "dk_" + base64.RawURLEncoding.EncodeToString(secret)
	prefix := plaintext[:10]

	var key models.APIKey
	err := database.WithTenant(c, h.Pool, p.OrgID, func(tx pgx.Tx) error {
		exists, err := repository.ProjectExists(c, tx, projectID)
		if err != nil {
			return err
		}
		if !exists {
			return repository.ErrNotFound
		}
		key, err = repository.CreateAPIKey(c, tx, p.OrgID, projectID, name, prefix, middleware.HashAPIKey(plaintext), p.UserID)
		if err != nil {
			return err
		}
		return repository.WriteAudit(c, tx, repository.AuditEntry{
			OrgID: p.OrgID, ActorType: p.ActorType, ActorID: p.ActorID,
			Action: "api_key.created", TargetType: "api_key", TargetID: key.ID,
			Metadata: map[string]any{"project_id": projectID, "prefix": prefix, "name": name},
		})
	})
	if errors.Is(err, repository.ErrNotFound) {
		middleware.Error(c, http.StatusNotFound, "not_found", "Project not found.")
		return
	}
	if err != nil {
		internalError(c, err)
		return
	}
	// The only time the plaintext key is ever returned.
	c.JSON(http.StatusCreated, gin.H{"api_key": key, "key": plaintext})
}

func (h *Handler) RevokeAPIKey(c *gin.Context) {
	if !requireManager(c) {
		return
	}
	p := middleware.GetPrincipal(c)
	var key models.APIKey
	err := database.WithTenant(c, h.Pool, p.OrgID, func(tx pgx.Tx) (err error) {
		if key, err = repository.RevokeAPIKey(c, tx, c.Param("id")); err != nil {
			return err
		}
		return repository.WriteAudit(c, tx, repository.AuditEntry{
			OrgID: p.OrgID, ActorType: p.ActorType, ActorID: p.ActorID,
			Action: "api_key.revoked", TargetType: "api_key", TargetID: key.ID,
			Metadata: map[string]any{"project_id": key.ProjectID, "prefix": key.Prefix, "name": key.Name},
		})
	})
	if errors.Is(err, repository.ErrNotFound) {
		middleware.Error(c, http.StatusNotFound, "not_found", "API key not found.")
		return
	}
	if err != nil {
		internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, key)
}

func (h *Handler) WhoAmI(c *gin.Context) {
	p := middleware.GetPrincipal(c)
	c.JSON(http.StatusOK, gin.H{"organization_id": p.OrgID, "project_id": p.ProjectID, "api_key_id": p.ActorID})
}

func (h *Handler) ListOrganizations(c *gin.Context) {
	orgs, err := repository.ListOrganizations(c, h.Pool)
	if err != nil {
		internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": orgs})
}

func (h *Handler) ListNotifications(c *gin.Context) {
	p := middleware.GetPrincipal(c)
	var events []models.AuditEvent
	err := database.WithTenant(c, h.Pool, p.OrgID, func(tx pgx.Tx) (err error) {
		events, err = repository.ListAuditEvents(c, tx, 25)
		return err
	})
	if err != nil {
		internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": events})
}

func (h *Handler) ListAdminNotifications(c *gin.Context) {
	events, err := repository.ListAdminAuditEvents(c, h.Pool, 30)
	if err != nil {
		internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": events})
}
