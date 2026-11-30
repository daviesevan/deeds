package config

import (
	"os"

	"github.com/joho/godotenv"
)

func Load() {
	// Shared with docker-compose at the repo root; absent in containers, which use real env vars.
	_ = godotenv.Load("../../.env")
}

func Port() string {
	if p := os.Getenv("PORT"); p != "" {
		return p
	}
	return "8080"
}

func DatabaseURL() string {
	return os.Getenv("DATABASE_URL")
}

// BetterAuthSecret verifies session cookies issued by the Next apps; must match theirs.
func BetterAuthSecret() string {
	return os.Getenv("BETTER_AUTH_SECRET")
}

func SMTPHost() string {
	if h := os.Getenv("SMTP_HOST"); h != "" {
		return h
	}
	return "localhost"
}

func SMTPPort() string {
	if p := os.Getenv("SMTP_PORT"); p != "" {
		return p
	}
	return "1025"
}

func SMTPFrom() string {
	if f := os.Getenv("SMTP_FROM"); f != "" {
		return f
	}
	return "noreply@localhost"
}
