# PRD: AI Inventory Assistant

## 1. Overview
- Problem: Shop owners must navigate several screens or filter products by hand to understand their inventory.
- Target user: Shop owners
- Platform: web (mobile-friendly, used from phones)
- Pitch: Ask plain-language questions about your inventory and get clear answers.

## 2. Goals and non-goals
- Goals (max 3): Answer four common inventory questions in conversation; work well on a phone; use the client's existing sample inventory data
- Non-goals: Product management; sales; purchases; stock adjustment; user management; login or registration; forecasting

## 3. Roles
- User (shop owner): asks questions and reads answers. No login; everyone has the same access. Inventory is read-only.

## 4. User stories
- R-01 Ask inventory questions in plain language [MVP] [MUST] [APPROVED]
- R-02 See out-of-stock products [MVP] [MUST] [APPROVED]
- R-03 See products currently in stock [MVP] [MUST] [APPROVED]
- R-04 See low-stock and soon-to-run-out products [MVP] [MUST] [APPROVED]

## 5. Key journeys
- J-01 Understand my inventory: R-01 -> R-02 -> R-03 -> R-04

## 6. Out of scope
- Adding, editing, or deleting products
- Updating stock, recording sales, managing purchases
- User management, login, registration
- Advanced forecasting of when stock will run out
- Any change to inventory data (read-only)

## 7. Open questions
- Client to confirm the low-stock level. Working value: 10 units (low stock means quantity above 0 and at or below 10).

Decisions recorded: "in stock" means quantity above 0 (includes low stock); "out of stock" means quantity exactly 0; unsupported questions get a polite statement of what the assistant can answer; the client sends the sample data now; the conversation stays visible during one visit only.
