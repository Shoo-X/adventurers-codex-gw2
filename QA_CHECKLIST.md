# QA Checklist

Use this checklist before treating the Returner Mode MVP as stable.

## Safety

- Confirm no Guild Wars 2 API key is printed in the browser console.
- Confirm the full API key is not shown after validation.
- Confirm any displayed key text is masked like `abcd...wxyz`.
- Confirm `.env`, screenshots, logs, and commits do not contain API keys.
- Confirm the app does not automate gameplay, read game memory, inspect packets, use overlays, or create macros.

## Route Smoke Test

- `/` loads without errors.
- `/setup` loads without errors.
- `/dashboard` loads without errors.
- `/report` loads without errors.
- `/planner` loads without errors.
- `/settings` loads without errors.

## Demo Mode

- Open `/setup`.
- Leave the API key blank.
- Choose a returner profile.
- Choose a playtime option.
- Continue in mock/demo mode.
- Confirm the dashboard shows a `Demo mode` badge.
- Confirm account snapshot, characters, inventory decoder, priorities, session plan, and missing permissions sections render.

## Real API Mode

- Create a read-only Guild Wars 2 API key.
- Recommended permissions: `account`, `characters`, `inventories`, `progression`, `wallet`.
- Optional permissions: `unlocks`, `builds`.
- Paste the key on `/setup`.
- Validate the key.
- Confirm key name and permissions display.
- Confirm missing recommended permissions display if any are absent.
- Confirm the dashboard shows a `Real account data` badge.
- Confirm missing permissions do not crash the dashboard.

## Partial Data

- Test with a key missing `inventories`.
- Test with a key missing `wallet`.
- Test with a key missing `progression`.
- Confirm friendly missing-permission warnings appear.
- Confirm empty inventory, bank, wallet, achievements, or character data does not crash the app.

## Dashboard Actions

- Click `Refresh Data`.
- Confirm loading state appears and the dashboard remains readable.
- Confirm repeated refreshes do not duplicate stale items or warnings.
- Click `Clear API Key`.
- Confirm the saved key is cleared and the dashboard returns to demo-safe state.
- Click `Copy Report`.
- Paste into a text editor and confirm the report is readable plain text.

## Session Plan

- Change playtime to 30, 60, 90, 120 minutes, and weekend.
- Confirm the visible plan regenerates.
- Check one or more task checkboxes.
- Reload the page.
- Confirm completed task IDs persist.

## Build Checks

- Run `npm run lint`.
- Run `npm run build`.
- Both commands should pass.
