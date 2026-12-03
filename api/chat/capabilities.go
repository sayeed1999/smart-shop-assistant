package chat

import (
	"strings"

	"smart-shop/api/ai"
)

// Fixed help-phrase reply from contracts/api.md (R-08). No AI call.
const (
	KindCapabilities = "capabilities"
	textCapabilities = "Here's what I can do for you:"
	capabilitiesNote = "I only read your inventory. I can't add, change, or delete anything."
)

var helpPhrases = map[string]struct{}{
	"what can i do":          {},
	"what can you do":        {},
	"what can i ask":         {},
	"what can you help with": {},
	"what do you do":         {},
	"help":                   {},
}

func capabilityItems() []string {
	return []string{
		"Show which products are out of stock",
		"List all products in stock, with how many you have",
		"Show which products are low on stock",
		"Show which products are running out soon",
	}
}

// normalize lowercases, trims, collapses inner whitespace, and strips trailing ?, !, and . characters.
func normalize(msg string) string {
	s := strings.Join(strings.Fields(strings.ToLower(msg)), " ")
	s = strings.TrimRight(s, "?!.")
	return strings.TrimSpace(s)
}

func isHelpPhrase(msg string) bool {
	_, ok := helpPhrases[normalize(msg)]
	return ok
}

func capabilitiesResponse() Response {
	return Response{
		Kind:         KindCapabilities,
		Text:         textCapabilities,
		Products:     []ai.Product{},
		Capabilities: capabilityItems(),
		Note:         capabilitiesNote,
	}
}
