# web/ AGENTS.md
Purpose: mobile-friendly chat page where the shop owner asks inventory questions. Rules: ../docs/architecture.md, ../AGENTS.md.

## Stack
Next.js (App Router), React, TypeScript, Tailwind CSS, pnpm.

## Structure
- src/app/: routes (one: /, launch overlay then chat); globals.css: theme colours, keyframes, reduced-motion rule
- src/components/: LaunchScreen, Header, Welcome, MessageList, ThinkingBubble, ErrorBubble, ProductListCard, CapabilitiesCard, Composer
- src/lib/api/: one client function per endpoint; types.ts mirrors the contract
- src/lib/config.ts: only place that reads env
- src/lib/logger.ts: only place that logs

## Run (from web/)
- Install `pnpm install`; run `pnpm dev`; lint `pnpm lint`
- Types `pnpm exec tsc --noEmit`; build `pnpm build`

## Config
`NEXT_PUBLIC_API_URL` in `.env.example`, read in src/lib/config.ts.

## Conventions
- Server components by default; `"use client"` only for the chat page state.
- No AI provider calls from the browser. No login. Conversation lives in state only.
- Animations are CSS only and respect prefers-reduced-motion. Product lists page 10 at a time on the client.
- Screens follow ../design/app/.

## Contracts
Read first: ../contracts/api.md. Task specs: ../docs/tasks/T-NN.md.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
