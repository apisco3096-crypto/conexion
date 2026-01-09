Deployment notes

Goal: Supabase for Postgres DB, Render for backend, Vercel for frontend.

1) Supabase (DB)
- Create a new project on Supabase. Note the `DATABASE_URL` in the project settings.
- In your Render/CI settings, set environment variable `DATABASE_URL` to that value.
- Alternatively, set `DATABASE_URL` in a `.env` file locally.
- Run migration scripts locally or from CI:

```bash
# locally
node scripts/create_db.js    # only needed if creating DB on local postgres
node scripts/apply_schema.js # will apply Script-6.sql and migrations/*.sql
```

2) Backend (Render)
- Create a new Web Service on Render, connect your Git repo.
- Set the start command: `node src/server.js` and the environment to `Node 18+`.
- Add env var `DATABASE_URL` (from Supabase).
- Optional: set `PORT` to `10000` or let Render set it; code listens on 3000 by default - change in `src/server.js` if needed.

3) Frontend (Vercel)
- In the `frontend/` folder, connect the project to Vercel and deploy.
- Ensure frontend calls the backend API using the Render URL.

Notes:
- `src/db.js` will use `process.env.DATABASE_URL` when present (Supabase).
- Keep credentials secret. Use Render / Vercel environment settings to store them.

If you want, I can:
- Add CI steps (GitHub Actions) to run `node scripts/apply_schema.js` on merge.
- Create a simple frontend fetch example pointing to the Render backend.

CI: GitHub Actions
- Create a repository secret named `DATABASE_URL` (Supabase connection string).
- The workflow `.github/workflows/migrate.yml` will run on pushes and PRs to `main` and execute `node scripts/apply_schema.js` using that secret.

Push & CI
- To push your changes and trigger the workflow locally:

```bash
git add .
git commit -m "Add migrations and CI workflow for DB"
git push origin main
```

Then in GitHub: Settings → Secrets → Actions → New repository secret → Name: `DATABASE_URL`, Value: `<your supabase DATABASE_URL>`

Render / Vercel notes
- In Render (backend service) add environment variable `DATABASE_URL` with the Supabase value.
- In Vercel (frontend) set any runtime env vars you need for API base URL (e.g. `REACT_APP_API_URL`).
If you want, I can also create a GitHub Actions deploy job to automatically deploy the backend to Render via their API or via Render's GitHub integration.

Automated Deploy Workflow
-------------------------
I added a workflow `.github/workflows/deploy.yml` that runs on pushes to `main` and does the following:

- Installs dependencies and runs `node scripts/apply_schema.js` using `DATABASE_URL` from secrets.
- If `RENDER_SERVICE_ID` and `RENDER_API_KEY` are set, it triggers a Render deploy via the Render API.
- If `VERCEL_TOKEN` is set, it deploys the `frontend/` folder to Vercel using `npx vercel --prod`.

Required repository secrets (GitHub):
- `DATABASE_URL` — Supabase connection string (used to run migrations).
- `RENDER_API_KEY` — Render API key with permission to trigger deploys.
- `RENDER_SERVICE_ID` — Render service id (the `srv-xxxx` id shown in Render dashboard for your web service).
- `VERCEL_TOKEN` — Vercel token (create in Vercel settings > Tokens).

Notes and manual steps
- If you prefer Render's GitHub integration (recommended), you can connect the repo in Render instead of using API keys. In that case you can omit `RENDER_API_KEY`/`RENDER_SERVICE_ID` and Render will deploy from main automatically.
- For Vercel, you can also use the Vercel GitHub integration; the workflow fallback above is useful when you want to trigger an explicit CLI deploy.

