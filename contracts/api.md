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
- R-IDs: R-01, R-02, R-03, R-04, R-06, R-08, R-09
- Auth: none
- Request body:
  - message: string, required, trimmed length 1 to 500
- Success: 200
  {
    "kind": "out_of_stock | in_stock | low_stock | unsupported | no_data | capabilities",
    "text": "string",
    "products": [{ "name": "string", "quantity": 0 }],
    "low_stock_threshold": 10,
    "prediction_requested": true,
    "capabilities": ["string"],
    "note": "string"
  }
  - `text` is built by the backend. `products` is empty for `unsupported`, `no_data`, `capabilities`, and when nothing matches.
  - `products` is the full list, never paged, ordered alphabetically by name, case-insensitive (`ORDER BY name COLLATE NOCASE, name`). The web shows it 10 at a time (R-09).
  - `quantity` is present on every item.
  - `low_stock_threshold`: present only when `kind` is `in_stock` or `low_stock` (the web marks in-stock items at or below it as low).
  - `prediction_requested`: present and `true` only when `kind` is `low_stock` and the user asked when something will run out. Absent means false.
  - `capabilities` and `note`: present only when `kind` is `capabilities`.
  - `text` per case:
    - out_of_stock with rows: "Out of stock (N):"; none: "Nothing is out of stock."
    - in_stock with rows: "In stock (N):"; none: "Nothing is in stock."
    - low_stock with rows: "Low stock (<threshold> units or fewer):"; none: "No products are low."
    - low_stock with `prediction_requested`: "I can't predict when a product will run out. These products are low right now:" (none: "I can't predict when a product will run out. No products are low right now.")
    - no_data (products table empty): "There is no inventory data."
    - unsupported: "Sorry, I can only help with your stock: what is out of stock, what is in stock, and what is low or running out soon."
    - capabilities: "Here's what I can do for you:"
  - `capabilities` kind (R-08): returned without calling the AI provider when the normalized message is one of the help phrases below. Normalize: lowercase, trim, collapse inner whitespace, strip trailing `?`, `!`, `.`. Help phrases: "what can i do", "what can you do", "what can i ask", "what can you help with", "what do you do", "help".
    - `capabilities`, exactly, in this order: "Show which products are out of stock", "List all products in stock, with how many you have", "Show which products are low on stock", "Show which products are running out soon"
    - `note`: "I only read your inventory. I can't add, change, or delete anything."
  - The web shows its own card heading for list replies (design/app/04, 05, 07) and shows `text` as a sentence only for `prediction_requested`, empty lists, `unsupported`, `no_data`, and `capabilities`.
- Errors:
  - 400 VALIDATION_ERROR: message missing, blank, or over 500 chars
  - 503 AI_PROVIDER_TIMEOUT: provider did not answer in time
  - 502 AI_PROVIDER_ERROR: provider failed or returned an unusable response
- Changed: 2026-12-03 R-06 to R-09 and the revamped design: new kind `capabilities` with `capabilities` and `note` (R-08); `prediction_requested` (design 05); `low_stock_threshold` also on `in_stock` (design 07); case-insensitive name order (R-09); new texts for unsupported, low-stock none, and prediction replies (design 05, 11).
