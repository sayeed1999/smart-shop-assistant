package ai

import "errors"

var (
	// ErrTimeout: the provider did not answer within Config.Timeout (503 AI_PROVIDER_TIMEOUT).
	ErrTimeout = errors.New("ai: provider timeout")
	// ErrProvider: the provider failed or rejected the request (502 AI_PROVIDER_ERROR).
	ErrProvider = errors.New("ai: provider error")
)
