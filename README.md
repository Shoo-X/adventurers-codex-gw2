# Adventurer's Codex for Guild Wars 2: Returner Mode

Adventurer's Codex is a read-only companion dashboard for returning Guild Wars 2 players who feel overwhelmed by old characters, inventory, currencies, achievements, and unfinished progression.

> Know what you have. Know what it means. Know what to do next.

Live demo placeholder: `https://adventurers-codex-gw2.vercel.app`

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

## Public Demo

Public visitors can use **Demo Mode** without entering a real API key. Demo Mode uses mock Guild Wars 2 account data so the dashboard, inventory decoder, character recommendations, and session plan are explorable immediately.

Real account mode validates a user-provided Guild Wars 2 API key with `/v2/tokeninfo`, then fetches only official API data that the key permits. Missing permissions narrow the dashboard instead of crashing it.

## Tech Stack

- Next.js App Router
- TypeScript
- React components
- Tailwind CSS
- Browser local storage for MVP state
- Mock GW2 data fallback
- No database

## Local Development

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

On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`:

```bash
npm.cmd run lint
npm.cmd run build
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full Vercel checklist.

Vercel settings:

- Framework preset: Next.js
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: Vercel-managed Next.js output
- Environment variables: none required for the MVP

## Environment Variables

No environment variables are required for the current MVP.

The browser sends Guild Wars 2 API requests to the app's local `/api/gw2` route. That server-side route then calls the official Guild Wars 2 API. Mock mode works without any key.

## Recommended GW2 API Permissions

Create a read-only Guild Wars 2 API key with:

- `account`
- `characters`
- `inventories`
- `progression`
- `wallet`
- `unlocks` optional
- `builds` optional

The app can still run with missing permissions. It will display warnings and keep affected sections conservative.

## API Key Storage Warning

For the MVP, users may optionally save a Guild Wars 2 API key in browser local storage after a warning.

Local storage is convenient for demos, but it is not encrypted. Future versions should offer encrypted local storage or server-side encrypted key handling with explicit consent.

Security notes:

- The full API key is not displayed after entry.
- The UI masks keys when it references them.
- API keys are not logged by the application code.
- Browser requests send keys only to this app's local GW2 API route, not as query strings.
- Do not commit API keys.
- Do not paste API keys into GitHub issues.
- Do not include API keys in screenshots, videos, console logs, or public bug reports.

## Report Issues

Report public-demo issues here:

https://github.com/Shoo-X/adventurers-codex-gw2/issues

Do not include API keys, screenshots that reveal API keys, or private account details in reports.

## Current MVP Limitations

- Returner analysis uses lightweight conservative heuristics.
- Inventory decoding groups and explains items but does not perform in-game actions.
- Wallet, achievement, material, equipment, and inventory data are partially analyzed when permissions allow.
- World names, currency names, mastery names, build templates, and story journal analysis are not complete yet.
- "What changed since you last played?" is static placeholder copy.
- No database or multi-device sync.
- No account history or long-term progress tracking.
- No production authentication.
- Notes, checklist state, and optional API key storage are browser-local only.

## Future Roadmap

- Deeper GW2 API ingestion for wallet, materials, achievements, masteries, mounts, equipment, and builds.
- More detailed inventory classification with clear keep/review/use/defer guidance.
- Personalized returner paths for casual exploration, account progression, and endgame preparation.
- Session planner that adapts to goals, expansions owned, story state, and available time.
- Encrypted key storage options.
- Exportable play plans.
- Optional AI summarization layer for account state and next-step recommendations.
- Accessibility and mobile QA pass.
