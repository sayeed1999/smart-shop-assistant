// Package httpx holds the contract error format, request_id, request log and CORS.
package httpx

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/labstack/echo/v5"
)

// Error codes from contracts/api.md.
const (
	CodeValidation = "VALIDATION_ERROR"
	CodeNotFound   = "NOT_FOUND"
	CodeInternal   = "INTERNAL_ERROR"
)

// AppError is an error that maps to the contract error shape.
type AppError struct {
	Status  int
	Code    string
	Message string
	Details []any
}

func (e *AppError) Error() string { return e.Code + ": " + e.Message }

// NewValidationError returns a 400 VALIDATION_ERROR.
func NewValidationError(message string, details ...any) *AppError {
	return &AppError{Status: http.StatusBadRequest, Code: CodeValidation, Message: message, Details: details}
}

type errorBody struct {
	Error errorPayload `json:"error"`
}

type errorPayload struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Details []any  `json:"details"`
}

// NewErrorHandler returns an Echo error handler that writes the contract error shape.
// It never exposes stack traces or internal error text.
func NewErrorHandler(log *slog.Logger) echo.HTTPErrorHandler {
	return func(c *echo.Context, err error) {
		if r, uerr := echo.UnwrapResponse(c.Response()); uerr == nil && r.Committed {
			return
		}
		status, code, msg, details := http.StatusInternalServerError, CodeInternal, "Internal server error", []any{}

		var app *AppError
		var sc interface{ StatusCode() int }
		switch {
		case errors.As(err, &app):
			status, code, msg = app.Status, app.Code, app.Message
			if app.Details != nil {
				details = app.Details
			}
		case errors.As(err, &sc):
			switch sc.StatusCode() {
			case http.StatusNotFound, http.StatusMethodNotAllowed:
				status, code, msg = http.StatusNotFound, CodeNotFound, "Not found"
			case http.StatusBadRequest, http.StatusRequestEntityTooLarge, http.StatusUnsupportedMediaType:
				status, code, msg = http.StatusBadRequest, CodeValidation, "Invalid request"
			}
		}
		if status >= 500 {
			log.Error("request failed", "request_id", c.Response().Header().Get(echo.HeaderXRequestID), "error", err.Error())
		}
		if werr := c.JSON(status, errorBody{Error: errorPayload{Code: code, Message: msg, Details: details}}); werr != nil {
			log.Error("write error response failed", "error", werr.Error())
		}
	}
}
