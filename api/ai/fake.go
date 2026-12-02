package ai

import "context"

// Fake is an in-memory Completer for tests. No network.
type Fake struct {
	ToolCall *ToolCall
	Text     string
	Err      error
	Calls    int
}

// Complete returns the canned answer.
func (f *Fake) Complete(_ context.Context, _, _ string, _ []Tool) (*ToolCall, string, error) {
	f.Calls++
	if f.Err != nil {
		return nil, "", f.Err
	}
	return f.ToolCall, f.Text, nil
}
