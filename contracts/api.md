# API Contract
- Base URL: http://localhost:8000
- Auth: none
- Content type: application/json
- Naming: snake_case
- Version: v1

## Error format (all errors)
{ "error": { "code": "STRING_CODE", "message": "human text", "details": [] } }

## Common errors
- 400 VALIDATION_ERROR: request breaks the contract
- 404 NOT_FOUND
- 500 INTERNAL_ERROR

## GET /health
- Auth: none
- Success: 200 { "status": "ok" }

### POST /v1/chat
- R-IDs: R-01, R-02, R-03, R-04
- Auth: none
- Request body:
  - message: string, required, trimmed length 1 to 500
- Success: 200
  {
    "kind": "out_of_stock | in_stock | low_stock | unsupported | no_data",
    "text": "string",
    "products": [{ "name": "string", "quantity": 0 }],
    "low_stock_threshold": 10
  }
  - `text` is built by the backend. `products` is empty for `unsupported` and `no_data`, and when nothing matches.
  - `quantity` is present on every item, though the UI may omit it for `out_of_stock`.
  - `low_stock_threshold` is present only when `kind` is `low_stock`.
  - `text` per case:
    - out_of_stock with rows: "Out of stock (N):"; none: "Nothing is out of stock."
    - in_stock with rows: "In stock (N):"; none: "Nothing is in stock."
    - low_stock with rows: "Low stock (<threshold> units or fewer):"; none: "No products are low on stock."
    - low_stock after a prediction question: "Predictions are not available. Here are the products that are low now:" (or "Predictions are not available. No products are low on stock right now.")
    - no_data (products table empty): "There is no inventory data."
    - unsupported: "I can only answer: which products are out of stock, which are in stock, and which are low or running out soon."
- Errors:
  - 400 VALIDATION_ERROR: message missing, blank, or over 500 chars
  - 503 AI_PROVIDER_TIMEOUT: provider did not answer in time
  - 502 AI_PROVIDER_ERROR: provider failed or returned an unusable response
