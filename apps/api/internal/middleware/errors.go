package middleware

import (
	"crypto/rand"
	"encoding/hex"

	"github.com/gin-gonic/gin"
)

const requestIDKey = "request_id"

// RequestID tags every request and response so errors can be traced without logging content.
func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		b := make([]byte, 12)
		_, _ = rand.Read(b)
		id := "req_" + hex.EncodeToString(b)
		c.Set(requestIDKey, id)
		c.Header("X-Request-ID", id)
		c.Next()
	}
}

// Error aborts with the API's single error shape.
func Error(c *gin.Context, status int, code, message string) {
	c.AbortWithStatusJSON(status, gin.H{"error": gin.H{
		"code":       code,
		"message":    message,
		"request_id": c.GetString(requestIDKey),
	}})
}
