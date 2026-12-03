package chat

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/labstack/echo/v5"

	"smart-shop/api/ai"
	"smart-shop/api/httpx"
	"smart-shop/api/inventory"
)

type stub struct {
	res   ai.Result
	err   error
	calls int
}

func (s *stub) ProcessChat(context.Context, string) (ai.Result, error) {
	s.calls++
	return s.res, s.err
}

func do(s *stub, body string) *httptest.ResponseRecorder {
	e := echo.New()
	e.HTTPErrorHandler = httpx.NewErrorHandler(slog.New(slog.NewTextHandler(io.Discard, nil)))
	New(s).Register(e)
	req := httptest.NewRequest(http.MethodPost, "/v1/chat", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, req)
	return rec
}

func TestChat(t *testing.T) {
	ok := &stub{res: ai.Result{Kind: "out_of_stock", Text: "Out of stock (1):", Products: []ai.Product{{Name: "A", Quantity: 0}}}}
	cases := []struct {
		name string
		s    *stub
		body string
		code int
		has  string
	}{
		{"ok", ok, `{"message":"Which products are out of stock?"}`, 200, `"name":"A","quantity":0`},
		{"blank", ok, `{"message":"   "}`, 400, "VALIDATION_ERROR"},
		{"missing", ok, `{}`, 400, "VALIDATION_ERROR"},
		{"long", ok, `{"message":"` + strings.Repeat("a", 501) + `"}`, 400, "VALIDATION_ERROR"},
		{"timeout", &stub{err: ai.ErrTimeout}, `{"message":"x"}`, 503, "AI_PROVIDER_TIMEOUT"},
		{"provider", &stub{err: ai.ErrProvider}, `{"message":"x"}`, 502, "AI_PROVIDER_ERROR"},
	}
	for _, c := range cases {
		rec := do(c.s, c.body)
		if rec.Code != c.code || !strings.Contains(rec.Body.String(), c.has) {
			t.Errorf("%s: got %d %s", c.name, rec.Code, rec.Body.String())
		}
	}
	_ = inventory.Product{}
}
