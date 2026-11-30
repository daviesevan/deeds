package main

import (
	"context"
	"log"

	"deeds/internal/config"
	"deeds/internal/database"
	"deeds/internal/router"
)

func main() {
	config.Load()
	if config.BetterAuthSecret() == "" {
		log.Fatal("BETTER_AUTH_SECRET is not set; it must match the Next apps' secret")
	}
	pool, err := database.Connect(context.Background(), config.DatabaseURL())
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()

	if err := router.New(pool, config.BetterAuthSecret()).Run(":" + config.Port()); err != nil {
		log.Fatal(err)
	}
}
