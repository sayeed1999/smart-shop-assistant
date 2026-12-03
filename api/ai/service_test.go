package ai

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"strings"
	"testing"
)

type fakeInv struct {
	rows  []Product
	count int
}

func (f fakeInv) OutOfStock(context.Context) ([]Product, error) { return f.rows, nil }
func (f fakeInv) InStock(context.Context) ([]Product, error)    { return f.rows, nil }
func (f fakeInv) LowStock(context.Context) ([]Product, error)   { return f.rows, nil }
func (f fakeInv) Count(context.Context) (int, error)            { return f.count, nil }
func (f fakeInv) Threshold() int                                { return 10 }

func run(t *testing.T, tc *ToolCall, inv fakeInv) (Result, string) {
	t.Helper()
	svc := NewWithCompleter(&Fake{ToolCall: tc}, slog.New(slog.NewTextHandler(io.Discard, nil)), inv)
	res, err := svc.ProcessChat(context.Background(), "q")
	if err != nil {
		t.Fatal(err)
	}
	b, _ := json.Marshal(res)
	return res, string(b)
}

func TestProcessChatReplies(t *testing.T) {
	two := fakeInv{rows: []Product{{Name: "a", Quantity: 1}, {Name: "b", Quantity: 2}}, count: 5}
	none := fakeInv{count: 5}
	pred := &ToolCall{Name: toolLowStock, Arguments: `{"asks_prediction":true}`}

	res, js := run(t, pred, two)
	if !res.PredictionRequested || res.Text != "I can't predict when a product will run out. These products are low right now:" || !strings.Contains(js, `"prediction_requested":true`) {
		t.Errorf("prediction rows: %s", js)
	}
	res, _ = run(t, pred, none)
	if res.Text != "I can't predict when a product will run out. No products are low right now." {
		t.Errorf("prediction none: %q", res.Text)
	}
	res, js = run(t, &ToolCall{Name: toolLowStock}, none)
	if res.Text != "No products are low." || strings.Contains(js, "prediction_requested") {
		t.Errorf("low none: %s", js)
	}
	_, js = run(t, &ToolCall{Name: toolInStock}, two)
	if !strings.Contains(js, `"low_stock_threshold":10`) {
		t.Errorf("in stock threshold: %s", js)
	}
	_, js = run(t, &ToolCall{Name: toolOutOfStock}, two)
	if strings.Contains(js, "low_stock_threshold") {
		t.Errorf("out of stock threshold: %s", js)
	}
	res, _ = run(t, nil, two)
	if res.Kind != KindUnsupported || res.Text != "Sorry, I can only help with your stock: what is out of stock, what is in stock, and what is low or running out soon." {
		t.Errorf("unsupported: %+v", res)
	}
}
