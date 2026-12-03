# AI Contract
- Provider: OpenRouter (OpenAI-compatible API, base URL from `OPENROUTER_BASE_URL`)
- Model: meta-llama/llama-3.3-70b-instruct:free (`OPENROUTER_MODEL`)
- Runtime: direct - default, no workflow signal in R-01 to R-04
- Backend module: api/ai/ (SDK: github.com/openai/openai-go, pointed at OpenRouter)
- MCP: none
- Chat endpoint: POST /v1/chat
- Auth: none

## Capability map
- R-01: routing of any question to one tool, or to none (unsupported)
- R-02: tool-call (get_out_of_stock_products)
- R-03: tool-call (get_in_stock_products)
- R-04: tool-call (get_low_stock_products)
- R-08: no AI. Help phrases ("what can you do?", "help") are matched in `api/chat/` before `ProcessChat` and answered with kind `capabilities` (contracts/api.md). Other wordings reach the model and get `unsupported`, whose text also says what the assistant can answer.
- R-05, R-06, R-07, R-09: no AI (web only).

## Memory
- Mode: stateless
- Max turns: n/a
- Source: only the current message is sent; the UI keeps the visible conversation

## Backend integration interface
- Entrypoint: api/ai/service.go
- Callable: `func (s *Service) ProcessChat(ctx context.Context, message string) (Result, error)`
- `Service` is built with `ai.New(cfg ai.Config, log *slog.Logger, inv Inventory)`. `Inventory` is an interface: `OutOfStock(ctx) ([]Product, error)`, `InStock(ctx) ([]Product, error)`, `LowStock(ctx) ([]Product, error)`, `Count(ctx) (int, error)`, plus `Threshold() int`; wiring passes the inventory service.
- `Result` is `{Kind string, Text string, Products []Product, LowStockThreshold int, PredictionRequested bool}` matching the POST /v1/chat response (`low_stock_threshold` and `prediction_requested` omitted when zero). `LowStockThreshold` is set for `in_stock` and `low_stock`. `PredictionRequested` is true only for `low_stock` with `asks_prediction`.
- Changed: 2026-12-03 R-09 and design 05, 07, 11: `PredictionRequested` added, `LowStockThreshold` also on `in_stock`, reply texts for unsupported, low-stock none, and prediction updated to contracts/api.md. Built by backend-engineer in T-11 (user asked for no ai-engineer task this round). Tools, prompt, and routing are unchanged.
- Flow: one provider call with the three tools. If the model returns a tool call, run it once and build the reply text in Go from the rows (texts are in contracts/api.md). No second provider call. If it returns no tool call, return `unsupported`. If `Count` is 0, return `no_data`. Only the first tool call is used.
- Provider errors map to `ErrTimeout` and `ErrProvider`, which the chat handler turns into 503 and 502.

## System prompt
You route questions for a shop inventory assistant. You can call exactly one tool.
- Questions about products that are out of stock: call get_out_of_stock_products.
- Questions about products that are in stock or available: call get_in_stock_products.
- Questions about low quantities, products running low, or running out soon: call get_low_stock_products. If the user asks WHEN a product will run out, set asks_prediction to true.
- Any other question: do not call a tool and reply with the single word UNSUPPORTED.
Never invent products or quantities. Never change inventory.

## Error format (AI errors)
- Provider timeout: 503 AI_PROVIDER_TIMEOUT
- Provider error: 502 AI_PROVIDER_ERROR
- Unknown tool name from the model: treated as unsupported (no 400, because the user did not cause it)
- Timeout: `OPENROUTER_TIMEOUT_SECONDS`. Retry limit: `OPENROUTER_MAX_RETRIES` (1), on timeout or 5xx only.

### Tool: get_out_of_stock_products
- R-IDs: R-02
- Execution: calls `inventory` service OutOfStock (SELECT written by backend-engineer in `queries/`, task T-06)
- Description: Products whose quantity is exactly 0
- Parameters: none
- Returns: { "products": [{ "name": "string", "quantity": 0 }] }
- Errors: none

### Tool: get_in_stock_products
- R-IDs: R-03
- Execution: calls `inventory` service InStock (T-06)
- Description: Products whose quantity is above 0, with quantities
- Parameters: none
- Returns: { "products": [{ "name": "string", "quantity": 0 }] }
- Errors: none

### Tool: get_low_stock_products
- R-IDs: R-04
- Execution: calls `inventory` service LowStock (T-06)
- Description: Products with quantity above 0 and at or below the low-stock level
- Parameters:
  - asks_prediction: boolean, optional, default false; true when the user asks when a product will run out
- Returns: { "products": [{ "name": "string", "quantity": 0 }] }
- Errors: none
