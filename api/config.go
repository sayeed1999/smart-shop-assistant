package main

import (
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"
)

// DatabaseConfig holds the SQLite settings.
type DatabaseConfig struct {
	Path string // DATABASE_URL: path to the SQLite file
}

// OpenRouterConfig holds the AI provider settings.
type OpenRouterConfig struct {
	APIKey     string
	BaseURL    string
	Model      string
	Timeout    time.Duration
	MaxRetries int
}

// Config is the only place that reads env. Loaded once at startup.
type Config struct {
	Port              string
	CORSOrigins       []string
	SeedMode          string // demo | reference | off
	LowStockThreshold int
	LogLevel          string
	Database          DatabaseConfig
	OpenRouter        OpenRouterConfig
}

// LoadConfig reads env and fails fast on a missing required variable.
func LoadConfig() (Config, error) {
	c := Config{
		Port:              get("PORT", "8000"),
		CORSOrigins:       strings.Split(get("CORS_ORIGINS", "http://localhost:3000"), ","),
		SeedMode:          get("SEED_MODE", "demo"),
		LowStockThreshold: atoi(get("LOW_STOCK_THRESHOLD", "10"), 10),
		LogLevel:          get("LOG_LEVEL", "info"),
		Database:          DatabaseConfig{Path: get("DATABASE_URL", "/data/inventory.db")},
		OpenRouter: OpenRouterConfig{
			APIKey:     os.Getenv("OPENROUTER_API_KEY"),
			BaseURL:    get("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1"),
			Model:      get("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free"),
			Timeout:    time.Duration(atoi(get("OPENROUTER_TIMEOUT_SECONDS", "20"), 20)) * time.Second,
			MaxRetries: atoi(get("OPENROUTER_MAX_RETRIES", "1"), 1),
		},
	}
	if c.OpenRouter.APIKey == "" {
		return c, fmt.Errorf("OPENROUTER_API_KEY is required")
	}
	return c, nil
}

func get(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func atoi(s string, def int) int {
	n, err := strconv.Atoi(s)
	if err != nil {
		return def
	}
	return n
}
