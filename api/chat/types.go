// Package chat holds the POST /v1/chat handler.
package chat

import (
	"context"

	"smart-shop/api/ai"
)

// Processor answers one chat message. *ai.Service implements it.
type Processor interface {
	ProcessChat(ctx context.Context, message string) (ai.Result, error)
}

// Request is the POST /v1/chat body.
type Request struct {
	Message *string `json:"message"`
}

const maxMessageLen = 500
