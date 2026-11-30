# Coy Discover

> A privacy-first, swipe-based discovery experience where a like becomes visible only when it is mutual.

Coy Discover is a full-stack dating/discovery demo inspired by familiar swipe interactions. It is designed around one core product rule: **people never see who liked them unless they like that person back.**

## Live demo

Try the deployed app: **[coy-sable.vercel.app](https://coy-sable.vercel.app/)**

## What’s included

- A welcoming Home screen that takes people into Discover.
- One profile card at a time, with touch/mouse drag gestures, Like and Pass buttons, and keyboard controls.
- Smooth swipe, stack, and match animations using Framer Motion.
- Persistent `LIKE` / `PASS` decisions—swiped profiles never reappear.
- Mutual-match detection with an **“It’s a match!”** moment.
- A Matches view and match-only chat experience.
- Clear empty states and a demo reset action after the feed is exhausted.
- 36 seeded mock profiles, including 8 hidden reciprocal likes to make matching easy to demo.
- API integration tests that verify matching logic and prevent incoming-like data leaking to the client.

## Privacy model

Coy does not expose a “liked you” list. The feed provides public profile information only; it contains no incoming-like marker. A match is created inside a database transaction only after both people have recorded `LIKE`.

```text
Profile A likes You ─┐
                     ├─ both likes recorded ─→ Match is created and revealed
You like Profile A ──┘
```

Read the implementation details in [Privacy Architecture](docs/PRIVACY.md).

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, React Router |
| UI & motion | Tailwind CSS, Framer Motion, Lucide React |
| Client data | TanStack Query, Axios |
| Backend | Node.js, Express, TypeScript |
| Data | PostgreSQL with `pg` |
| Validation & security | Zod, Helmet, CORS, rate limiting |
| Testing | Vitest, Supertest, `pg-mem` |
| Local deployment | Docker Compose, Nginx |

## Architecture

```text
coy/
├── frontend/                    # React client
│   └── src/
│       ├── app/                 # Router, providers, application setup
│       ├── components/          # Shared layout and profile UI
│       ├── features/
│       │   ├── home/            # Landing / call-to-action screen
│       │   ├── discover/        # Feed, swipe deck, mutations
│       │   └── matches/         # Match modal, matches list, chat
│       ├── services/            # HTTP client and cache keys
│       └── types/               # Client-facing API DTOs
│
├── backend/                     # Express API
│   └── src/
│       ├── config/              # Environment and database setup
│       ├── middleware/          # Request context, validation, errors
│       ├── modules/
│       │   ├── discover/        # Routes, controller, service, schemas
│       │   ├── profiles/        # Profile repository and mapping
│       │   ├── swipes/          # Persistent swipe repository
│       │   ├── matches/         # Matches and messages repository
│       │   └── health/          # Health endpoint
│       ├── seed/                # Demo profile and incoming-like data
│       └── tests/               # Unit and integration tests
│
├── docs/                        # API, privacy, architecture documents
├── docker-compose.yml           # Frontend + backend + PostgreSQL stack
└── package.json                 # npm workspace scripts
```

For a deeper ownership and request-flow guide, see [Project Architecture](docs/ARCHITECTURE.md).

## Run with Docker (recommended)

Docker starts PostgreSQL, the Express API, and the production React frontend together. No local PostgreSQL setup or manual seed command is needed.

```bash
docker compose up --build
```

Open:

- App: `http://localhost:5173`
- API health check: `http://localhost:4000/api/v1/health`

On its first startup with an empty database, the backend automatically inserts the 36 demo profiles and 8 hidden incoming likes.

To reset the complete demo database (including swipes and matches):

```bash
docker compose down -v
docker compose up --build
```

> `-v` deletes the PostgreSQL volume, so use it only when a fresh demo is intended.

## Run locally

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d postgres
```

### 3. Configure local environment files

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 4. Seed and start

```bash
npm run seed
npm run dev
```

Visit `http://localhost:5173`. For development, `npm run dev` starts both the frontend and backend.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start frontend and backend in development mode |
| `npm run dev:frontend` | Start only the Vite frontend |
| `npm run dev:backend` | Start only the Express backend |
| `npm run seed` | Reset and seed 36 profiles plus 8 incoming likes |
| `npm run test` | Run backend unit/integration tests and frontend tests |
| `npm run typecheck` | Run TypeScript checks for both workspaces |
| `npm run lint` | Run ESLint for both workspaces |
| `npm run build` | Create production builds |

## API overview

All endpoints are namespaced under `/api/v1`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API/database health check |
| `GET` | `/discover/feed` | Unswiped profiles only; never includes incoming-like state |
| `POST` | `/discover/swipe` | Persist a `LIKE` or `PASS`; reports a match only when mutual |
| `GET` | `/discover/matches` | Mutual matches only |
| `GET/POST` | `/discover/matches/:matchId/messages` | Read or send a message for a confirmed match |

Full request/response examples are in [API Documentation](docs/API.md).

## Deploy

The project includes configuration for a Render backend and a Vercel frontend. Follow the step-by-step [Deployment Guide](docs/DEPLOYMENT.md) to connect Render PostgreSQL, the API, and the production frontend securely.

## Verification

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

The backend test suite covers feed privacy, reciprocal matching, pass behavior, idempotent swipes, invalid input, and self-swipe rejection.

## Environment and security

Real environment files are intentionally not tracked. Create them from the `.env.example` files above. The repository `.gitignore` excludes local `.env` files, certificates, private keys, local cloud credentials, dependencies, and build output.
