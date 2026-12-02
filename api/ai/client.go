package ai

import (
	"context"
	"errors"
	"log/slog"
	"net"
	"net/http"

	"github.com/openai/openai-go"
	"github.com/openai/openai-go/option"
	"github.com/openai/openai-go/shared"
)

// Tool is one tool offered to the model. Parameters is a JSON Schema object.
type Tool struct {
	Name        string
	Description string
	Parameters  map[string]any
}

// ToolCall is the first tool call the model returned. Arguments is raw JSON.
type ToolCall struct {
	Name      string
	Arguments string
}

// Completer sends one tool-enabled chat request. Client and Fake implement it.
type Completer interface {
	Complete(ctx context.Context, system, user string, tools []Tool) (toolCall *ToolCall, text string, err error)
}

// Client wraps the OpenAI-compatible SDK pointed at OpenRouter.
type Client struct {
	cfg Config
	sdk openai.Client
	log *slog.Logger
}

// NewClient builds the provider client. SDK retries are off; Complete retries itself.
func NewClient(cfg Config, log *slog.Logger) *Client {
	sdk := openai.NewClient(
		option.WithAPIKey(cfg.APIKey),
		option.WithBaseURL(cfg.BaseURL),
		option.WithMaxRetries(0),
	)
	return &Client{cfg: cfg, sdk: sdk, log: log}
}

// Complete makes one provider call, retrying on timeout or 5xx up to MaxRetries.
// It never logs prompts, replies, or the key.
func (c *Client) Complete(ctx context.Context, system, user string, tools []Tool) (*ToolCall, string, error) {
	var lastErr error
	for attempt := 0; attempt <= c.cfg.MaxRetries; attempt++ {
		tc, text, err, retry := c.once(ctx, system, user, tools)
		if err == nil {
			return tc, text, nil
		}
		lastErr = err
		if !retry || ctx.Err() != nil {
			break
		}
		c.log.Warn("ai provider attempt failed, retrying", "attempt", attempt+1, "error_kind", err.Error())
	}
	return nil, "", lastErr
}

func (c *Client) once(ctx context.Context, system, user string, tools []Tool) (*ToolCall, string, error, bool) {
	actx, cancel := context.WithTimeout(ctx, c.cfg.Timeout)
	defer cancel()

	params := openai.ChatCompletionNewParams{
		Model: c.cfg.Model,
		Messages: []openai.ChatCompletionMessageParamUnion{
			openai.SystemMessage(system),
			openai.UserMessage(user),
		},
	}
	for _, t := range tools {
		params.Tools = append(params.Tools, openai.ChatCompletionToolParam{
			Function: shared.FunctionDefinitionParam{
				Name:        t.Name,
				Description: openai.String(t.Description),
				Parameters:  shared.FunctionParameters(t.Parameters),
			},
		})
	}

	resp, err := c.sdk.Chat.Completions.New(actx, params)
	if err != nil {
		return nil, "", mapErr(ctx, err), retryable(ctx, err)
	}
	if len(resp.Choices) == 0 {
		return nil, "", ErrProvider, false
	}
	msg := resp.Choices[0].Message
	if len(msg.ToolCalls) > 0 {
		f := msg.ToolCalls[0].Function
		return &ToolCall{Name: f.Name, Arguments: f.Arguments}, msg.Content, nil, false
	}
	return nil, msg.Content, nil, false
}

func isTimeout(err error) bool {
	var ne net.Error
	return errors.Is(err, context.DeadlineExceeded) || (errors.As(err, &ne) && ne.Timeout())
}

func mapErr(parent context.Context, err error) error {
	if parent.Err() == nil && isTimeout(err) {
		return ErrTimeout
	}
	return ErrProvider
}

func retryable(parent context.Context, err error) bool {
	if parent.Err() != nil {
		return false
	}
	if isTimeout(err) {
		return true
	}
	var ae *openai.Error
	return errors.As(err, &ae) && ae.StatusCode >= http.StatusInternalServerError
}
