package chat

import (
	"errors"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/labstack/echo/v5"

	"smart-shop/api/ai"
	"smart-shop/api/httpx"
)

// Handler serves POST /v1/chat.
type Handler struct {
	svc Processor
}

// New builds the handler.
func New(svc Processor) *Handler { return &Handler{svc: svc} }

// Register adds the route.
func (h *Handler) Register(e *echo.Echo) {
	e.POST("/v1/chat", h.post)
}

func (h *Handler) post(c *echo.Context) error {
	var req Request
	if err := c.Bind(&req); err != nil {
		return httpx.NewValidationError("Invalid request body")
	}
	if req.Message == nil {
		return httpx.NewValidationError("message is required")
	}
	msg := strings.TrimSpace(*req.Message)
	if n := utf8.RuneCountInString(msg); n < 1 || n > maxMessageLen {
		return httpx.NewValidationError("message must be 1 to 500 characters")
	}

	if isHelpPhrase(msg) {
		return c.JSON(http.StatusOK, capabilitiesResponse())
	}

	res, err := h.svc.ProcessChat(c.Request().Context(), msg)
	if err != nil {
		switch {
		case errors.Is(err, ai.ErrTimeout):
			return &httpx.AppError{Status: http.StatusServiceUnavailable, Code: "AI_PROVIDER_TIMEOUT", Message: "The AI provider did not answer in time"}
		case errors.Is(err, ai.ErrProvider):
			return &httpx.AppError{Status: http.StatusBadGateway, Code: "AI_PROVIDER_ERROR", Message: "The AI provider failed"}
		}
		return err // handled as 500 INTERNAL_ERROR
	}
	return c.JSON(http.StatusOK, fromResult(res))
}
