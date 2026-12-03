# Smart Shop Assistant

Shop owners ask plain-language questions about their inventory (out of stock, in stock, low stock) and read the answers in a chat, from a phone or a computer. Prototype: demo data, no login, read-only.

The project is developed using: [aidlc-agent-crew](https://github.com/sayeed1999/aidlc-agent-crew)

The prototype mockups are deployed in: [Smart-Shop-Assistant](https://sayeed1999.github.io/smart-shop-assistant/index.html)

## Run
1. Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY`.
2. `docker compose up --build -d` or `podman compose up --build -d` (Note: I use podman, not docker)
3. Open http://localhost:3000

## Core flow: ask a question (R-01 to R-09)
```mermaid
flowchart TD
  L[Launch screen, about 3 s] --> W[Welcome with suggested questions]
  W --> A[Owner taps a suggestion or types]
  A --> B{Empty?}
  B -- yes --> A
  B -- no --> C[POST /v1/chat, thinking bubble]
  C --> K{Help phrase?}
  K -- yes --> M[What I can do list, no AI call]
  K -- no --> D{Model picks a tool}
  D -- out of stock --> E[Query quantity = 0]
  D -- in stock --> F[Query quantity > 0]
  D -- low stock --> G[Query 0 < quantity <= 10]
  D -- none --> H[Say what can be answered]
  E --> I[Backend builds the reply]
  F --> I
  G --> I
  H --> I
  I --> P[Card shows 10 at a time, See more]
  C -.provider fails.-> J[Something went wrong, retry]
```
```mermaid
sequenceDiagram
  participant W as web
  participant A as api (chat, ai)
  participant O as OpenRouter
  participant D as SQLite
  W->>A: POST /v1/chat {message}
  A->>O: question + 3 tools
  O-->>A: tool call
  A->>D: fixed SELECT
  D-->>A: products
  A-->>W: kind, text, products
```

## Notes
- Go API, Next.js web, SQLite: the stack agreed in the client meeting.
- The AI only chooses which question type was asked. The answer text and lists come from the database through fixed queries.
- Data lives in the SQLite file in a Docker volume. Until the client's file arrives, a demo seed is used.
- No login, so do not expose it publicly with real data. The low-stock level (10) is unconfirmed.
- Limits: no predictions, no history across visits, free model may be slow. "What can I do?" understands a fixed set of help phrases only.
