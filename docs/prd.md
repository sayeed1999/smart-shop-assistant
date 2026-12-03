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
- R-05 Animated launch screen [MVP] [SHOULD] [APPROVED]
- R-06 Welcome message with suggested questions [MVP] [SHOULD] [APPROVED]
- R-07 Animated thinking indicator [MVP] [SHOULD] [APPROVED]
- R-08 See what the assistant can do [MVP] [SHOULD] [APPROVED]
- R-09 Show long product lists ten at a time [MVP] [SHOULD] [APPROVED]

Look and feel: the assistant follows the visual style of the MFS-Next reference design (colour gradients, soft glowing shapes, rounded cards and bubbles, short smooth entrance animations). Its exact complex animations are not required.

## 5. Key journeys
- J-01 Understand my inventory: R-01 -> R-02 -> R-03 -> R-04
- J-02 First visit with one tap: R-05 -> R-06 -> R-07 -> R-02
- J-03 Discover and browse stock: R-06 -> R-08 -> R-03 -> R-09

## 6. Out of scope
- Adding, editing, or deleting products
- Updating stock, recording sales, managing purchases
- User management, login, registration
- Advanced forecasting of when stock will run out
- Any change to inventory data (read-only)
- Later scope: quick-reply answers for confirmations. When the assistant needs the owner to confirm something, sample answers (for example Yes / No) appear above the typing box and tapping one sends it as the owner's message. No current story needs a confirmation.
- Copying the reference design's exact complex animations

## 7. Open questions
- None

Decisions recorded: any product list with more than 10 products shows 10 at a time, and each "See more" tap shows the next 10 (R-09); low stock means quantity above 0 and at or below 10 units; the three suggested questions in R-06 are "Which products are out of stock?", "Which products are in stock?", "Which products are running low?"; "in stock" means quantity above 0 (includes low stock); "out of stock" means quantity exactly 0; unsupported questions get a polite statement of what the assistant can answer; the client sends the sample data now; the conversation stays visible during one visit only; a new visit starts with no earlier questions or answers, only the assistant's welcome message (R-06).
