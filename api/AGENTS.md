# api/ AGENTS.md
Purpose: read-only Go API that routes a chat question to a fixed inventory lookup through OpenRouter. Rules: ../docs/architecture.md, ../AGENTS.md.

## Stack
Go, Echo v5, SQLite (modernc.org/sqlite), sqlc, golang-migrate, openai-go (OpenRouter).

## Structure
- main.go: wiring, subcommands serve | migrate | seed
- config.go: only place that reads env
- logger.go: only place that creates the logger
- database.go, migrations/, seed/: data layer (database-engineer)
- queries/: SELECT-only .sql files; gen/: sqlc output, never hand-edited
- httpx/: error format, request_id, request log, CORS
- inventory/: out-of-stock, in-stock, low-stock lookups
- chat/: POST /v1/chat handler and the fixed help-phrase ("What can I do?") reply
- ai/: only code that imports the provider SDK

## Run (from api/)
- Install `go mod download`; generate `sqlc generate`; run `go run . serve`
- Lint `golangci-lint run` and `gofmt -l .`; build `go build ./...`
- Migrate `go run . migrate`; seed `go run . seed`

## Config
Env is read in config.go only. See `.env.example`.

## Conventions
- Inventory is read-only: no INSERT, UPDATE, DELETE outside migrations and seed.
- Errors use the contract shape. Never log keys, questions, or replies.
- Feature folders do not import each other; wiring passes interfaces.

## Contracts
Read first: ../contracts/api.md, ../contracts/ai.md, ../docs/schema.md. Task specs: ../docs/tasks/T-NN.md.
