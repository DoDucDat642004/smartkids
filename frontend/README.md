# SmartKids Frontend

Next.js 16.5.3 (App Router) and React 19 client for **SmartKids**, featuring student course/practice portals, LiveKit interactive classrooms, gamified shop and handbook views, and tutor/admin management dashboards.

## Development

```bash
npm ci
npm run dev     # http://localhost:3000
```

Configure `NEXT_PUBLIC_LIVEKIT_URL` in `.env.local` when testing live video classrooms.

## Typecheck & Production Build

```bash
npx tsc --noEmit --noUnusedLocals
npm run build
```

Rich blog and lesson HTML is sanitized via [`utils/sanitize-html.ts`](utils/sanitize-html.ts). Refer to the [root README](../README.md) for backend environment setup and architecture details.
