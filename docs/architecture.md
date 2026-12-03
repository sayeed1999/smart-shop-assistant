# Architecture: AI Inventory Assistant
Target: prototype

## 1. Decisions
- Target: prototype (user answer; meeting notes call it a prototype)
- Storage level: 4 (database). The client's existing SQLite file is the data source, read-only. Not lower: R-02 to R-04 read real stock data that lives server-side.
- User answers: target: prototype; backend: Go + Echo v5 + SQLite; AI: direct runtime, OpenRouter free tier, `meta-llama/llama-3.3-70b-instruct:free`; web: Next.js; data: client's SQLite as-is, demo seed until the file arrives; low-stock level: 10, configurable.
- Assumptions: table `products` with `name` and nullable integer `quantity` (client file may differ, see section 13). Out of stock = quantity 0. In stock = quantity > 0. Low stock = quantity > 0 and <= LOW_STOCK_THRESHOLD. NULL quantity is never listed anywhere. Conversation lives in browser memory for one visit. A visit is one page load: a reload shows the launch screen again and starts with only the welcome message (R-05, R-06).
- 2026-12-03 revamp (R-05 to R-09): web-only look and feel, launch, welcome, thinking, and paging; the backend adds the `capabilities` reply, a prediction flag, and case-insensitive name order. No new service, table, env var, or AI tool. Target, stack, and auth unchanged.

## 2. Stack
- Backend: Go, Echo v5 - named by the user (meeting notes); no go load signal, it is a small read-only API.
- Web: Next.js (App Router), TypeScript, Tailwind, pnpm - R-01 mobile web; React per meeting notes.
- Mobile: none (PRD platform is web).
- Database: SQLite via modernc.org/sqlite, file in a Docker named volume. Queries by `sqlc`, migrations by `golang-migrate`.
- Auth: none (PRD section 3, meeting notes).
- AI provider: OpenRouter, model `meta-llama/llama-3.3-70b-instruct:free`
- AI runtime: direct - one question in, one tool call, one answer out. No workflow signal (R-01 to R-09).
- Animation: CSS keyframes in `web/src/app/globals.css` and Tailwind classes; no animation library (PRD: exact complex animations not required).
- Containers and hosting: Docker Compose, local only.

## 3. Repo layout
- Mode: one service
- Backend root: api/
- Shared code: none
- External services: none (OpenRouter is called through the AI provider SDK inside `api/ai/`, per contracts/ai.md)
- MCP: none
- Web root: web/
- Mobile root: none
- Dockerfiles: api/Dockerfile, web/Dockerfile (devops-engineer, Compose task)
```
api/
  main.go          # wiring, subcommands serve | migrate | seed, graceful shutdown
  config.go        # only place that reads env
  logger.go        # only place that creates the logger
  database.go      # data layer: SQLite connection and migrate runner
  httpx/           # contract error format, error handler, request_id middleware
  inventory/       # service.go, types.go: out-of-stock, in-stock, low-stock lookups
  chat/            # handler.go, types.go, capabilities.go: POST /v1/chat, help-phrase reply
  ai/              # only code that imports the provider SDK
  queries/         # .sql files (backend-engineer)
  gen/             # sqlc output, not hand-edited
  migrations/      # data layer
  seed/            # data layer
  sqlc.yaml, go.mod, Dockerfile, .env.example, AGENTS.md
web/
  src/app/         # one route: / (launch overlay, then chat); globals.css holds theme colours and keyframes
  src/components/  # LaunchScreen, Header, Welcome, MessageList, ThinkingBubble, ErrorBubble, ProductListCard, CapabilitiesCard, Composer
  src/lib/api/     # one client function per contract endpoint, types.ts mirrors the contract
  src/lib/config.ts, src/lib/logger.ts
  next.config.ts (output: "standalone"), package.json, Dockerfile, .env.example, AGENTS.md
```
- Feature folders do not import each other. `chat` calls `ai`; `ai` tools call `inventory` through an interface passed in by wiring.

## 4. Commands
- api (run in `api/`): install `go mod download`; generate `sqlc generate`; run `go run . serve`; lint `golangci-lint run` and `gofmt -l .`; build `go build ./...`; migrate `go run . migrate`; seed `go run . seed`. Prototype: no test files requested.
- web (run in `web/`): install `pnpm install`; run `pnpm dev`; lint `pnpm lint`; types `pnpm exec tsc --noEmit`; build `pnpm build`.
- whole stack (repo root): `docker compose up --build -d`; stop `docker compose down`.

## 5. Data model
- Storage level 4. Columns, keys, indexes: `docs/schema.md` (database-engineer).
- Product: one stock item with a name and a nullable quantity - R-02, R-03, R-04 - no relations.
- Owner of user data: none (no users). Chat messages are not stored.

## 6. Auth
- None. No login, no accounts, no roles. Everyone has the same access (PRD section 3).
- Inventory is read-only: the API exposes no write endpoint and the SQL in `queries/` is SELECT only (R-01).

## 7. API conventions
- Base path and version: `/v1`; `/health` unversioned.
- Error format: `{ "error": { "code", "message", "details" } }`
- Pagination: none (small inventory; the whole list is returned).
- Contract file: contracts/api.md
- AI contract file: contracts/ai.md

## 8. Data flow
- Question: the web sends the text to `POST /v1/chat`. The model only picks one of three tools (or none). The backend runs a fixed SELECT and builds the reply text itself from the rows. The model never writes the product list and never gets more than the tool result.
- Low-stock level: `LOW_STOCK_THRESHOLD` (default 10), read once by config.
- Worked example, threshold 10: quantities 0, 5, 10, 11, NULL. Out of stock -> the 0 row. In stock -> 5, 10, 11. Low stock -> 5, 10. The NULL row appears in none. No rows -> `no_data` when the table is empty, else the "nothing is ..." message.
- "When will sugar run out?": the model calls the low-stock tool with `asks_prediction: true`; the reply says predictions are not available and shows the low list.
- Help (R-08): `chat` normalizes the message and matches the help phrases in contracts/api.md before calling `ai`; a match returns kind `capabilities` with no provider call. The "What can I do?" link sends the text "What can I do?" through the same endpoint.
- Long lists (R-09): the API always returns the whole list, ordered by name case-insensitively. The web shows 10, then 10 more per "See more" tap, with no new request. Each answer keeps its own shown count in browser state. Example: 27 in-stock rows -> "Showing 10 of 27", then 20 of 27, then "All 27 shown"; 10 rows -> all shown, no "See more".
- Reset: the conversation is held in browser state, so a new visit starts with only the welcome message (R-01, R-06). The launch screen shows once per page load (R-05).

## 9. Logging
- Structured JSON, one line per entry (`log/slog`).
- Levels: debug, info, warn, error.
- Every request log has: request_id, method, path, status, duration_ms.
- Never log passwords, tokens, secrets, API keys, or question and reply text.

## 10. Config
- Source: environment variables, loaded and validated once at startup in `api/config.go` and `web/src/lib/config.ts`. Fail fast if a required one is missing (`OPENROUTER_API_KEY`).
- Required variables: listed in `api/.env.example` and `web/.env.example`.
- Secrets are never committed.

## 11. Runtime services
- One `docker-compose.yml` at the repo root starts every service below.
- api: build api/ - port 8000 - env: DATABASE_URL, CORS_ORIGINS, SEED_MODE, LOW_STOCK_THRESHOLD, OPENROUTER_API_KEY, OPENROUTER_MODEL - health: GET /health - start: migrate, seed, serve. This one service runs migrations and seed.
- web: build web/ - port 3000 - env: NEXT_PUBLIC_API_URL - health: GET /
- No `db` service: a named volume `inventory-data` holds the SQLite file at `/data/inventory.db`.
- Local: `docker compose up --build`
- Host: local only
- Steps: none for prototype

## 12. Limits
- Demo data only until the client's SQLite file is supplied. The 10-unit low-stock level is unconfirmed.
- The free model can be slow or rate-limited; then the user sees "Something went wrong" and can retry.
- "What can I do?" answers only a fixed set of help phrases; other wordings such as "what are you able to do" get the polite "I can only help with your stock" reply.
- No predictions of when stock runs out. No history across visits. No login, so do not expose it publicly with real data.
- The free OpenRouter tier may send questions to third-party providers.

## 13. Upgrade path
- mvp: add auth, PostgreSQL (rewrite migrations and sqlc queries), HTTPS hosting, backup steps.
- If the client's SQLite columns differ from the assumed `products(name, quantity)`, only `queries/` and the schema doc change.
