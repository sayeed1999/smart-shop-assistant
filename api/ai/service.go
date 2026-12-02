package ai

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
)

// Result kinds from contracts/api.md.
const (
	KindOutOfStock  = "out_of_stock"
	KindInStock     = "in_stock"
	KindLowStock    = "low_stock"
	KindUnsupported = "unsupported"
	KindNoData      = "no_data"
)

const (
	textUnsupported = "I can only answer: which products are out of stock, which are in stock, and which are low or running out soon."
	textNoData      = "There is no inventory data."
)

// Result matches the POST /v1/chat response. LowStockThreshold is set only for low_stock.
type Result struct {
	Kind              string    `json:"kind"`
	Text              string    `json:"text"`
	Products          []Product `json:"products"`
	LowStockThreshold int       `json:"low_stock_threshold,omitempty"`
}

// Service routes a question to one tool and builds the reply in Go.
type Service struct {
	llm Completer
	log *slog.Logger
	inv Inventory
}

// New builds the service with the OpenRouter client.
func New(cfg Config, log *slog.Logger, inv Inventory) *Service {
	return &Service{llm: NewClient(cfg, log), log: log, inv: inv}
}

// NewWithCompleter builds the service with another Completer (tests use Fake).
func NewWithCompleter(c Completer, log *slog.Logger, inv Inventory) *Service {
	return &Service{llm: c, log: log, inv: inv}
}

// ProcessChat makes one provider call. Lookup rows never go back to the model.
// Errors are ErrTimeout or ErrProvider for the provider; lookup errors are wrapped.
func (s *Service) ProcessChat(ctx context.Context, message string) (Result, error) {
	tc, _, err := s.llm.Complete(ctx, systemPrompt, message, tools())
	if err != nil {
		return Result{}, err
	}
	if tc == nil {
		return unsupported(), nil
	}

	var kind string
	switch tc.Name {
	case toolOutOfStock:
		kind = KindOutOfStock
	case toolInStock:
		kind = KindInStock
	case toolLowStock:
		kind = KindLowStock
	default:
		s.log.Warn("ai unknown tool requested", "tool", tc.Name)
		return unsupported(), nil
	}

	n, err := s.inv.Count(ctx)
	if err != nil {
		return Result{}, fmt.Errorf("count products: %w", err)
	}
	if n == 0 {
		return Result{Kind: KindNoData, Text: textNoData, Products: []Product{}}, nil
	}

	var rows []Product
	switch kind {
	case KindOutOfStock:
		rows, err = s.inv.OutOfStock(ctx)
	case KindInStock:
		rows, err = s.inv.InStock(ctx)
	default:
		rows, err = s.inv.LowStock(ctx)
	}
	if err != nil {
		return Result{}, fmt.Errorf("run tool %s: %w", tc.Name, err)
	}
	if rows == nil {
		rows = []Product{}
	}

	res := Result{Kind: kind, Products: rows}
	switch kind {
	case KindOutOfStock:
		res.Text = listText("Out of stock", "Nothing is out of stock.", len(rows))
	case KindInStock:
		res.Text = listText("In stock", "Nothing is in stock.", len(rows))
	default:
		th := s.inv.Threshold()
		res.LowStockThreshold = th
		if asksPrediction(tc.Arguments) {
			if len(rows) == 0 {
				res.Text = "Predictions are not available. No products are low on stock right now."
			} else {
				res.Text = "Predictions are not available. Here are the products that are low now:"
			}
		} else if len(rows) == 0 {
			res.Text = "No products are low on stock."
		} else {
			res.Text = fmt.Sprintf("Low stock (%d units or fewer):", th)
		}
	}
	return res, nil
}

func unsupported() Result {
	return Result{Kind: KindUnsupported, Text: textUnsupported, Products: []Product{}}
}

func listText(label, empty string, n int) string {
	if n == 0 {
		return empty
	}
	return fmt.Sprintf("%s (%d):", label, n)
}

func asksPrediction(args string) bool {
	var a struct {
		AsksPrediction bool `json:"asks_prediction"`
	}
	if args == "" || json.Unmarshal([]byte(args), &a) != nil {
		return false
	}
	return a.AsksPrediction
}
