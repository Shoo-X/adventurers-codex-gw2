# Adventurer's Codex for Guild Wars 2: Returner Mode

Adventurer's Codex is a production-quality MVP companion dashboard for returning Guild Wars 2 players who feel overwhelmed by old characters, inventory, currencies, achievements, and unfinished progression.

The promise is simple:

> Know what you have. Know what it means. Know what to do next.

## Safety Boundaries

This project is intentionally not a bot, cheat, overlay, macro, or automation tool.

- Uses only the official Guild Wars 2 API.
- Uses user-provided API keys.
- Does not read game memory.
- Does not inspect packets.
- Does not interact with the Guild Wars 2 game client.
- Does not automate gameplay, inventory actions, combat, movement, trading, chat, or UI input.
- Treats API keys as sensitive even when read-only.
- Does not log API keys or display stored keys.

## Tech Stack

- Next.js App Router
- TypeScript
- React components
- Tailwind CSS
- Browser local storage for MVP state
- Mock GW2 data fallback
- No database

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

Run quality checks:

```bash
npm run lint
npm run build
```

## Environment Variables

No environment variables are required for the current MVP.

The app calls the public Guild Wars 2 API directly from the browser when the user enters a key. Mock mode works without any key.

## Recommended GW2 API Permissions

Create a read-only Guild Wars 2 API key with:

- `account`
- `characters`
- `inventories`
- `progression`
- `wallet`
- `unlocks`

The current MVP can validate a key, show permissions, load account and character data when available, and fall back to mock mode.

## API Key Storage

For the MVP, the user can optionally save an API key in browser local storage after a clear warning.

Future versions should offer safer storage options, such as encrypted local storage or server-side encrypted key storage with explicit user consent.

## Current MVP Limitations

- Returner analysis uses lightweight heuristics and mock-friendly logic.
- Inventory decoding only previews a small set of items.
- Wallet, achievement, mastery, build, equipment, and story analysis are not complete yet.
- No database or multi-device sync.
- No account history or long-term progress tracking.
- No production authentication.

## Future Roadmap

- Deeper GW2 API ingestion for wallet, materials, achievements, masteries, mounts, equipment, and builds.
- Inventory classification with clear keep/sell/use/defer guidance.
- Personalized returner reports with confidence levels and explanations.
- Session planner that adapts to goals, expansions owned, story state, and available time.
- Encrypted key storage options.
- Exportable play plans.
- Optional AI summarization layer for account state and next-step recommendations.
- Accessibility and mobile QA pass.
