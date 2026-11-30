package router

import (
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"

	"deeds/internal/handler"
	"deeds/internal/middleware"
)

func New(pool *pgxpool.Pool, authSecret string) *gin.Engine {
	r := gin.Default()
	r.Use(middleware.RequestID())
	r.GET("/ping", handler.Ping)

	h := &handler.Handler{Pool: pool}
	v1 := r.Group("/v1")

	// Integrators: project-scoped API keys.
	v1.GET("/whoami", middleware.APIKeyAuth(pool), h.WhoAmI)

	// Dashboard users: Better Auth session cookie, scoped to the active organisation.
	session := v1.Group("", middleware.SessionAuth(pool, authSecret))
	tenant := session.Group("", middleware.RequireOrg())
	tenant.GET("/projects", h.ListProjects)
	tenant.POST("/projects", h.CreateProject)
	tenant.GET("/projects/:id/api-keys", h.ListAPIKeys)
	tenant.POST("/projects/:id/api-keys", h.CreateAPIKey)
	tenant.DELETE("/api-keys/:id", h.RevokeAPIKey)
	tenant.GET("/notifications", h.ListNotifications)

	// Deeds staff.
	session.GET("/admin/organizations", middleware.RequireStaff(), h.ListOrganizations)
	session.GET("/admin/notifications", middleware.RequireStaff(), h.ListAdminNotifications)

	return r
}
