# Architecture

Coy Discover is an npm-workspace monorepo. The frontend and backend are independently runnable packages that share an HTTP contract, rather than importing each other’s source code.

```text
coy/
├── frontend/                       # React + Vite frontend
│   └── src/
│       ├── app/                    # Application bootstrap, providers, and routing
│       ├── components/              # Reusable UI shared across features
│       │   ├── layout/              # App shell and navigation
│       │   └── profile/             # Profile image and card presentation
│       ├── features/
│       │   ├── home/                # Intentionally minimal Home tab
│       │   ├── discover/            # Feed, swipe deck, and swipe mutations
│       │   └── matches/             # Mutual matches, match modal, and chat
│       ├── services/                # HTTP client and React Query cache keys
│       ├── types/                   # API and domain DTOs
│       ├── utils/                   # Framework-neutral utilities and unit tests
│       └── styles/                  # Global Tailwind/base styles
│
├── backend/                        # Express + PostgreSQL backend
│   └── src/
│       ├── config/                 # Environment, database, and CORS configuration
│       ├── middleware/             # Request context, validation, errors, and 404s
│       ├── modules/
│       │   ├── discover/           # Public discover API orchestration and validation
│       │   ├── profiles/           # Profile query/data mapping
│       │   ├── swipes/             # Persistent swipe data access
│       │   ├── matches/            # Mutual-match and message data access
│       │   └── health/             # Health endpoint
│       ├── seed/                   # Demo profiles and hidden reciprocal-like seed data
│       ├── shared/                 # Errors, response envelope, and common constants
│       └── tests/                  # Unit and API integration/privacy tests
│
├── docs/                           # API, privacy, and architecture documentation
└── package.json                    # Workspace scripts
```

## Frontend responsibilities

- `app/` composes the app; it contains no product-specific API behavior.
- Each `features/<name>/` folder owns that user journey’s components and React Query hooks.
- `services/api.ts` owns the Axios client, error normalization, and base URL; feature services only describe endpoint calls.
- `types/` contains the client-facing DTOs. The UI never receives internal swipe state such as an incoming like.

## Backend responsibilities

- `app.ts` is the Express composition root. It registers cross-cutting middleware once and mounts feature routes.
- `modules/discover/` owns the `/api/v1/discover` HTTP contract and coordinates the focused repositories below it.
- Repository modules are the only layer that issues SQL. The service layer owns transactional matching decisions.
- `seed/` is restricted to demo initialization. `SEEDED_INCOMING_LIKER_IDS` is not included in public profile DTOs.

## Request flow

```text
React component → feature hook → feature service → API client
  → Express route → validation → controller → service → repository → PostgreSQL
```

For a like, the service writes the swipe and checks for a reciprocal `LIKE` within one transaction. Only then does it create a match. The feed query excludes already-swiped profiles, and no response serializes incoming-like metadata.

## Commands

Run these from the repository root:

```bash
npm run dev        # frontend + backend
npm run seed       # reset and seed demo data
npm run test       # backend and frontend tests
npm run typecheck  # TypeScript checks
npm run build      # production builds
```
