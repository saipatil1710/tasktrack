# TaskTrack

Task and bug management for small software teams. React + Vite frontend, Supabase (PostgreSQL, Auth, REST, Row Level Security) backend, hosted on Vercel.

## Features
Register/log in with session persistence and protected routes; projects, tasks and bug reports with full create/edit/delete; task search, status/priority filters and due-date sorting with overdue highlighting; a three-column board; a dashboard whose numbers are computed from your database rows; profile settings. Responsive from phone to desktop.

## Run locally
1. `npm install`
2. Create a Supabase project at supabase.com.
3. In Supabase open **SQL Editor**, paste the contents of `database/schema.sql` and run it.
4. Copy `.env.example` to `.env` and fill in the **Project URL** and **anon public key** (Project Settings > API). Never use the `service_role` key in this app.
5. For quick local testing, turn off **Authentication > Providers > Email > Confirm email**, otherwise new accounts must confirm by email before logging in.
6. `npm run dev` and open the printed URL.

## Deploy
1. Push to GitHub (see workflow below).
2. In Vercel choose **Add New > Project**, import the repo (framework: Vite is detected).
3. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then deploy.
4. In Supabase **Authentication > URL Configuration** set Site URL to your Vercel URL.
5. `vercel.json` rewrites all paths to `index.html` so refreshing on `/tasks` works.

### Production checklist
- [ ] `schema.sql` executed, RLS shows "enabled" on all four tables (Table Editor)
- [ ] Env vars set in Vercel, no secrets committed (`.env` is git-ignored)
- [ ] Site URL set in Supabase; email confirmation decision made
- [ ] Two test accounts created; confirm account B cannot see account A's data
- [ ] Refresh on a deep link (e.g. `/tasks`) works on the live site

## Git workflow
```
git init && git add . && git commit -m "chore: scaffold Vite React app"
git branch -M main && git remote add origin <repo-url> && git push -u origin main
git checkout -b feature/tasks-filters
git commit -m "feat: add task search and filters"
git commit -m "fix: sort tasks without due date last"
```
Open a pull request per branch and merge into `main`; Vercel redeploys on every push to `main`.

## Structure
`src/services/api.js` holds all database calls; `src/hooks/useResource.js` loads and refreshes lists; `src/context` holds auth and toast state; `src/components` has shared UI and forms; `src/pages` has one file per route; `src/styles/index.css` has the design tokens.

## Verification status
Verified: production build succeeds. **Not yet verified** (needs your Supabase project): sign-up/log-in, CRUD against the live database, RLS isolation between two users, browser console, mobile layout, Vercel deployment. There is no automated test suite and no CI.
