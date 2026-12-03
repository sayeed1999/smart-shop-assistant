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

// Response is the POST /v1/chat 200 body (contracts/api.md).
type Response struct {
	Kind                string       `json:"kind"`
	Text                string       `json:"text"`
	Products            []ai.Product `json:"products"`
	LowStockThreshold   int          `json:"low_stock_threshold,omitempty"`
	PredictionRequested bool         `json:"prediction_requested,omitempty"`
	Capabilities        []string     `json:"capabilities,omitempty"`
	Note                string       `json:"note,omitempty"`
}

func fromResult(r ai.Result) Response {
	p := r.Products
	if p == nil {
		p = []ai.Product{}
	}
	return Response{
		Kind:                r.Kind,
		Text:                r.Text,
		Products:            p,
		LowStockThreshold:   r.LowStockThreshold,
		PredictionRequested: r.PredictionRequested,
	}
}
