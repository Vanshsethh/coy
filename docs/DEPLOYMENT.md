# Deployment

Deploy the API and database on Render, then deploy the React frontend on Vercel. Deploy the backend first: the Vercel production build needs its public API URL.

## 1. Render: PostgreSQL

1. In Render, create a PostgreSQL database.
2. Copy its **Internal Database URL**. It is used only by the Render API service and should never be committed.

## 2. Render: backend API

1. Create a new **Blueprint** or **Web Service** from this repository.
   - With a Blueprint, Render reads `render.yaml`.
   - With a Web Service, use the same root-level commands from that file.
2. Set the following environment variables in Render:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Your Render PostgreSQL Internal Database URL |
| `CLIENT_URL` | Your Vercel production URL, for example `https://coy.vercel.app` |
| `NODE_ENV` | `production` |
| `DEMO_USER_ID` | `demo-user` |

Render provides `PORT` automatically—do not override it. The API health check is:

```text
/api/v1/health
```

The backend runs `npm ci && npm run build --workspace=backend`, then `npm --workspace=backend run start`. When the connected database is empty, it automatically seeds the 36 demo profiles and 8 hidden incoming likes.

> The API intentionally refuses to start in production if `DATABASE_URL` or `CLIENT_URL` is missing. This prevents accidental deployment with local development defaults.

## 3. Vercel: frontend

1. Import the same GitHub repository into Vercel.
2. Keep the project root at the repository root; `vercel.json` installs and builds the `frontend` workspace and publishes `frontend/dist`.
3. Add this Vercel environment variable for **Production**, **Preview**, and **Development** as applicable:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | `https://<your-render-service>.onrender.com/api/v1` |

4. Deploy. Vercel reads `VITE_API_URL` at build time, so redeploy after changing it.

The SPA rewrite in `vercel.json` keeps routes such as `/discover` working on direct visits and refreshes.

## 4. Connect the two deployments

After Vercel gives you its final production URL, set it as Render's `CLIENT_URL` and redeploy the Render service. This permits browser requests through CORS.

## Production checklist

- [ ] `GET https://<render-service>.onrender.com/api/v1/health` returns `200`.
- [ ] Vercel `VITE_API_URL` includes `/api/v1` and uses `https`.
- [ ] Render `CLIENT_URL` exactly matches the Vercel URL (no trailing slash).
- [ ] The Discover feed displays seeded profiles.
- [ ] Like a reciprocal demo profile to confirm the match modal and Matches tab.
- [ ] No `.env` file or database URL has been committed.
