# SmartKids (`smartkids`) — Interactive Kids Learning & Live-Class Platform

Full-stack educational platform combining a **NestJS 11 + MongoDB** backend (`backend/`) and a **Next.js 16.5.3 + React 19** frontend (`frontend/`) for structured English courses, interactive quizzes, practice games, 1-on-1 LiveKit video classes, gamified achievements/pet shop, and parent/admin analytics.

## Architecture & Security Highlights

- **Backend (`backend/`)**:
  - **Authentication & RBAC**: Fail-closed JWT configuration (`src/auth/jwt-secret.util.ts`), global `ValidationPipe({ whitelist: true, transform: true })`, `JwtAuthGuard`, `RolesGuard`, and `PermissionsGuard` (supporting both role-name strings and `Role` `ObjectId` documents) across controllers; self-registration strictly assigns the `STUDENT` role.
  - **Transactional Scheduling & Overlap Protection**: Tutor/student booking validation serializes participant slots through `booking_participant_locks` revision documents inside a MongoDB transaction (requires a MongoDB replica set or Atlas; standalone deployments fail closed with HTTP `503`); recording updates enforce tutor ownership and non-admin listings omit user PII.
  - **Server-Priced Subscriptions & Atomic Economy**: Subscription transactions resolve authoritative `Package.price` values from MongoDB and initialize in `PENDING` status until confirmed; shop purchases (`ShopService.buyItem`), mystery boxes (`HandbookService.openMysteryBox`), and badge claims (`GamificationService.claimReward`) use atomic conditional updates to prevent negative balances or duplicate rewards.
  - **AI Tutor (`ChatService`)**: Integrates Google Gemini (`gemini-2.0-flash`) for the kid-friendly "Mr. Lion" tutor with graceful offline fallback when `GEMINI_API_KEY` is unset.
- **Frontend (`frontend/`)**:
  - Next.js 16.5.3 App Router with separate `(student)`, `(tutor)`, `(parent)`, and `admin` route groups, LiveKit WebRTC classrooms, Recharts progress dashboards, and rich-HTML sanitization (`utils/sanitize-html.ts`).

## Environment Variables

### Backend (`backend/.env` — copy from `backend/.env.example`)

| Variable | Example / Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | NestJS HTTP server port |
| `MONGO_URI` | `mongodb://localhost:27017/smartkids?replicaSet=rs0` | MongoDB URI (replica set or Atlas required for transactional booking & schedule writes) |
| `JWT_SECRET` | *(required)* | JWT signing secret (fail-closed if missing; no default fallback) |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated explicit allowed origins (`*` rejected) |
| `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | *(optional)* | LiveKit room token credentials for live video classes |
| `GEMINI_API_KEY` | *(optional)* | Google Gemini API key for Mr. Lion conversational practice |

### Frontend (`frontend/.env.local` — copy from `frontend/.env.example`)

| Variable | Example / Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_LIVEKIT_URL` | `wss://your-project.livekit.cloud` | LiveKit WebSocket server URL for live classrooms |

## Local Development

```bash
# Terminal 1 — Backend API
cd backend
npm ci
export JWT_SECRET="replace-with-strong-secret"
export MONGO_URI="mongodb://localhost:27017/smartkids?replicaSet=rs0"
npm run start:dev

# Terminal 2 — Frontend Web App
cd frontend
npm ci
npm run dev
```

## Build & Automated Verification

```bash
# Backend: strict TypeScript check, NestJS build, 90-test Jest suite (59/59 suites, 75.91% stmt / 76.53% line coverage >= 65% gate), and MongoDB 7 replica-set integration checks (2/2)
cd backend && npx tsc --noEmit --noUnusedLocals && npm run build && npm run test:cov -- --runInBand
bash test/run-mongo-integration.sh   # requires local mongod or Docker

# Frontend: strict TypeScript check and Next.js 16.5.3 production build
cd ../frontend && npx tsc --noEmit --noUnusedLocals && npm run build
```

Both `backend/` and `frontend/` report **0** production vulnerabilities under `npm audit --omit=dev` and are continuously verified via [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
