package chat

import (
	"encoding/json"
	"testing"

	"smart-shop/api/ai"
)

func TestHelpPhrases(t *testing.T) {
	want := `{"kind":"capabilities","text":"Here's what I can do for you:","products":[],"capabilities":["Show which products are out of stock","List all products in stock, with how many you have","Show which products are low on stock","Show which products are running out soon"],"note":"I only read your inventory. I can't add, change, or delete anything."}`
	for _, m := range []string{"What can I do?", "  HELP! ", "what can you do?", "What  can I   ask.", "what do you do"} {
		s := &stub{res: ai.Result{Kind: "unsupported"}}
		body, _ := json.Marshal(map[string]string{"message": m})
		rec := do(s, string(body))
		if rec.Code != 200 || jsonEq(t, rec.Body.String()) != jsonEq(t, want) || s.calls != 0 {
			t.Errorf("%q: got %d %s calls=%d", m, rec.Code, rec.Body.String(), s.calls)
		}
	}
	s := &stub{res: ai.Result{Kind: "unsupported", Text: "x"}}
	rec := do(s, `{"message":"what can you do for sugar"}`)
	if s.calls != 1 || rec.Code != 200 {
		t.Errorf("non-help phrase must reach ProcessChat: calls=%d %s", s.calls, rec.Body.String())
	}
}

func TestResponseOmitsEmpty(t *testing.T) {
	s := &stub{res: ai.Result{Kind: "out_of_stock", Text: "Nothing is out of stock."}}
	got := do(s, `{"message":"x"}`).Body.String()
	want := `{"kind":"out_of_stock","text":"Nothing is out of stock.","products":[]}`
	if jsonEq(t, got) != jsonEq(t, want) {
		t.Errorf("got %s", got)
	}
}

func jsonEq(t *testing.T, s string) string {
	t.Helper()
	var v any
	if err := json.Unmarshal([]byte(s), &v); err != nil {
		t.Fatalf("bad json %q: %v", s, err)
	}
	b, _ := json.Marshal(v)
	return string(b)
}
