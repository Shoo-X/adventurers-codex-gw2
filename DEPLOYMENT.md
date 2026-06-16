# Deployment Guide

Adventurer's Codex for Guild Wars 2: Returner Mode is a Next.js App Router MVP that can be deployed directly to Vercel.

## Vercel Setup

1. Push the repository to GitHub.
2. In Vercel, choose **Add New Project**.
3. Import `Shoo-X/adventurers-codex-gw2`.
4. Keep the framework preset as **Next.js**.
5. Deploy.

## Commands

Install command:

```bash
npm install
```

Build command:

```bash
npm run build
```

Development command:

```bash
npm run dev
```

## Output Behavior

Vercel detects the Next.js app and serves the App Router pages normally. The `/api/gw2` route is server-rendered on demand and acts as a narrow bridge to the official Guild Wars 2 API.

## Environment Variables

No environment variables are required for the current MVP.

The app does not use a database, server-side account system, or production secrets yet.

## API Key Security

For the MVP, a user can optionally store a Guild Wars 2 API key in browser local storage. This is convenient for testing, but it is not encrypted and should be treated as a public-demo limitation.

Important:

- Do not commit API keys.
- Do not paste API keys into GitHub issues.
- Do not include API keys in screenshots, videos, logs, or bug reports.
- The app must never log full API keys.
- The app must never send API keys as query strings.

Future versions should offer encrypted local storage or server-side encrypted key handling with explicit consent.

## Safety Boundaries

This project is read-only. It does not automate gameplay, read game memory, inspect packets, use overlays, create macros, or interact with the Guild Wars 2 client.

## Current MVP Limitations

- Returner analysis uses conservative heuristics.
- Inventory classification explains and groups items but does not perform actions.
- Mock mode is intentionally available for public demos.
- Real account mode depends on Guild Wars 2 API availability and user-granted API permissions.
- Some sections may show limited data when permissions are missing.
- Notes, checklist state, and optional API key storage are browser-local only.
