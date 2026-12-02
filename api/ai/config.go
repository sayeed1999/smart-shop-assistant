// Package ai is the only code that imports the provider SDK.
package ai

import "time"

// Config holds the provider settings. The package never reads env;
// main wiring maps OpenRouterConfig to it.
type Config struct {
	APIKey     string
	BaseURL    string
	Model      string
	Timeout    time.Duration // per attempt
	MaxRetries int           // retries after the first attempt, on timeout or 5xx
}
