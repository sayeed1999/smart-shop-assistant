# Schema
- Engine: SQLite (modernc.org/sqlite)
- Target: prototype
- Migrations: golang-migrate, `api/migrations/` (embedded, run by `go run . migrate`)
- Seed: `go run . seed`, mode demo (`SEED_MODE`: demo | reference | off)
- Assumed shape: the client's own SQLite file is not in the repo yet. This schema assumes `products(name, quantity)`. If the client file replaces the demo data and its columns differ, only `api/queries/` and this file change (architecture section 13).

## products
- R-IDs: R-02, R-03, R-04
- Key: id text, UUIDv7 made in the app (SQLite has no uuid type). Not append-heavy, so no bigint identity.
- Columns:
  - id: text, pk
  - name: text, not null, 1-120 chars (check `products_name_length_check`)
  - quantity: integer, nullable, >= 0 (check `products_quantity_check`). NULL = no quantity recorded (R-02: never claimed out of stock; architecture: NULL is never listed).
  - created_at: text, not null, UTC ISO-8601 (`YYYY-MM-DDTHH:MM:SSZ`), default now
  - updated_at: text, not null, UTC ISO-8601, default now
- Indexes:
  - products_name_key: unique (name COLLATE NOCASE). Natural key for idempotent seed.
  - products_quantity_idx: (quantity). Serves the three lookups (= 0, > 0, > 0 and <= threshold).
- Serves: POST /v1/chat `products[]` (name, quantity). `low_stock_threshold` is config (`LOW_STOCK_THRESHOLD`), not stored. `kind` and `text` are computed by the backend.
- Deviation to note: `id`, `created_at`, `updated_at` are not in any contract field. They are kept per the db-schema rules (every table has a key and timestamps). A client file without them can be read with `name, quantity` only.

## Seed facts
- products: 10 rows in demo mode, inserted only when the table is empty. `reference` and `off` insert nothing.
- Quantities: Basmati Rice 5kg = 0; Sunflower Oil 1L = 0 (two out of stock); Sugar 1kg = 5; Red Lentils 1kg = 7; Whole Milk 1L = 9; Black Tea 250g = 10 (exactly the threshold, low); Salt 1kg = 11 (just above threshold); Wheat Flour 2kg = 30; Eggs (tray of 30) = 48; Green Chilli Powder 200g = NULL (no quantity).
- With threshold 10: out of stock 2, in stock 7 (5, 7, 9, 10, 11, 30, 48), low stock 4 (5, 7, 9, 10). The NULL row is in none.
