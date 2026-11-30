# Coy Discover

A standalone, privacy-first swipe discovery feature for Coy built with **React**, **TypeScript**, **Node.js / Express**, and **PostgreSQL**.

## Features

- **Two-Tab Navigation**: Intentionally blank `Home` tab (`"Your Coy experience starts here."`) and full `Discover` experience.
- **Swipe Deck**: Smooth Framer Motion drag & touch gestures, mouse drag, Pass/Like buttons, and Left/Right keyboard navigation.
- **Privacy-First Matching**: Unilateral likes are never exposed in feed, match, or stats APIs. A match is created and revealed only when both users like each other.
- **Persistent State**: Swipes and mutual matches persist in PostgreSQL across page reloads and server restarts. Swiped profiles never reappear.
- **Matches View & Modal**: Instant `"It's a match!"` modal on mutual likes and a responsive `Matches` grid.
- **Seed Data**: 36 realistic profiles with 8 pre-seeded incoming likes (hidden from the client) for immediate demo matching.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack Query, Axios, React Router, Lucide React
- **Backend**: Node.js, Express, TypeScript, PostgreSQL (`pg`), Zod, Helmet, CORS
- **Testing**: Vitest, Supertest, `pg-mem`

## Project Structure

```
coy/
├── frontend/        # React + Vite frontend
├── backend/         # Express + TypeScript + PostgreSQL backend
├── docs/            # API and Privacy documentation
├── docker-compose.yml
└── package.json     # npm workspaces & root scripts
```

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Start the complete stack with Docker

```bash
docker compose up --build
```

This starts PostgreSQL, the Express API, and the production React frontend together. Open
`http://localhost:5173`; the API is available at `http://localhost:4000/api/v1`.
The backend automatically seeds the demo data when the database is empty.

To stop the stack, run `docker compose down`. Add `-v` only when you intentionally want to
remove the persisted demo database.

### 3. Run services locally instead

Using Docker Compose:

```bash
docker compose up -d postgres
```

Or point `DATABASE_URL` in `backend/.env` to your local PostgreSQL instance.

### 4. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 5. Seed the database (36 profiles)

```bash
npm run seed
```

### 6. Run locally

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api/v1

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run frontend and backend concurrently |
| `npm run seed` | Reset & seed 36 profiles + 8 incoming likes |
| `npm run test` | Run backend unit & integration tests + frontend tests |
| `npm run typecheck` | Run TypeScript checks across workspaces |
| `npm run lint` | Run ESLint across workspaces |
| `npm run build` | Build backend and frontend for production |

## Documentation

- [API Documentation](docs/API.md)
- [Privacy Architecture](docs/PRIVACY.md)
- [Project Architecture](docs/ARCHITECTURE.md)

