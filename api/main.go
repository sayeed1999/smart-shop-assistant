package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"github.com/labstack/echo/v5"

	"smart-shop/api/ai"
	"smart-shop/api/chat"
	"smart-shop/api/httpx"
	"smart-shop/api/inventory"
	"smart-shop/api/seed"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	cmd := "serve"
	if len(args) > 0 {
		cmd = args[0]
	}
	if cmd != "serve" && cmd != "migrate" && cmd != "seed" {
		return fmt.Errorf("unknown command %q (use serve | migrate | seed)", cmd)
	}

	cfg, err := LoadConfig()
	if err != nil {
		return err
	}
	log := NewLogger(cfg.LogLevel)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	db, err := OpenDB(cfg.Database.Path)
	if err != nil {
		return fmt.Errorf("open database: %w", err)
	}
	defer func() { _ = db.Close() }()

	switch cmd {
	case "migrate":
		if err := Migrate(db); err != nil {
			return fmt.Errorf("migrate: %w", err)
		}
		log.Info("migrate done")
		return nil
	case "seed":
		if err := seed.Run(ctx, db, cfg.SeedMode); err != nil {
			return fmt.Errorf("seed: %w", err)
		}
		log.Info("seed done", "mode", cfg.SeedMode)
		return nil
	}

	e := echo.New()
	e.HTTPErrorHandler = httpx.NewErrorHandler(log)
	e.Use(httpx.RequestID(), httpx.CORS(cfg.CORSOrigins), httpx.RequestLog(log))
	e.GET("/health", func(c *echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{"status": "ok"})
	})

	inv := inventory.New(db, cfg.LowStockThreshold)
	aiSvc := ai.New(ai.Config{
		APIKey:     cfg.OpenRouter.APIKey,
		BaseURL:    cfg.OpenRouter.BaseURL,
		Model:      cfg.OpenRouter.Model,
		Timeout:    cfg.OpenRouter.Timeout,
		MaxRetries: cfg.OpenRouter.MaxRetries,
	}, log, inv)
	chat.New(aiSvc).Register(e)

	log.Info("server starting", "port", cfg.Port)
	sc := echo.StartConfig{Address: ":" + strings.TrimPrefix(cfg.Port, ":")}
	if err := sc.Start(ctx, e); err != nil && !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	log.Info("server stopped")
	return nil
}
