# TaskTrack Learning Guide

## 1. How the frontend works
`index.html` loads `src/main.jsx`, which renders `<App />` into `#root`. Each page is a React component that fetches data, keeps it in state, and renders it.

## 2. How components communicate
Parents pass data down as props (`<TaskForm projects={...} onSave={...} />`). Children report back through callback props (`onSave`, `onClose`). Data shared by many components (the logged-in user, toasts) lives in Context (`AuthContext`, `ToastContext`).

## 3. Routing
React Router maps URLs to pages in `App.jsx`. `ProtectedRoute` checks `useAuth()`: no user means `<Navigate to="/login">`. Nested routes render inside `AppLayout` through `<Outlet />`. `/projects/:id` reads the id with `useParams()`.

## 4. Authentication
`supabase.auth.signUp` and `signInWithPassword` talk to Supabase Auth, which hashes passwords itself, so the app never stores them. The session is saved in the browser and restored with `getSession()`; `onAuthStateChange` keeps React in sync on login/logout (`AuthContext.jsx`).

## 5. How React connects to Supabase
`src/lib/supabase.js` creates one client from the URL and anon key in `.env`. The anon key is safe to expose because Row Level Security decides what it can do.

## 6. REST APIs
`supabase.from('tasks').select()` is sent as an HTTP request to Supabase's auto-generated REST API (PostgREST). `.insert`, `.update`, `.delete` map to POST, PATCH, DELETE.

## 7. How PostgreSQL stores data
Four tables (`profiles`, `projects`, `tasks`, `bug_reports`) with typed columns, defaults, and `check` constraints (for example priority must be Low, Medium or High). Triggers keep `updated_at` current and create a profile when a user registers.

## 8. Relationships
`projects.user_id` -> `profiles.id`; `tasks.project_id` -> `projects.id`; `bug_reports.project_id` -> `projects.id`. `on delete cascade` removes a project's tasks and bugs with it. `select('*, projects(name)')` joins the project name onto each task.

## 9. CRUD
`api.js` defines `list`, `create`, `update`, `remove` once for every table. `useResource` calls them and reloads the list so the screen matches the database.

## 10. Row Level Security
RLS is a database rule applied to every query. Policy `using (auth.uid() = user_id)` means a user can only see or change their own rows, even if someone calls the API directly. `with check` validates new and changed rows; for tasks it also confirms the chosen project belongs to the same user.

## 11. GitHub and Vercel
Git records history; GitHub stores it online. Vercel watches the repo, runs `npm run build`, and publishes `dist/`. Environment variables are set in Vercel, not in the code.

## 25 interview questions
1. **Why Supabase instead of Express?** It provides Postgres, auth and a REST API without running a server, which fits a free-tier portfolio project.
2. **What is the anon key and why is it safe in the browser?** It is a public identifier with limited rights; RLS restricts what it can access. The service-role key bypasses RLS and must stay server-side.
3. **What is RLS?** Per-row access rules enforced inside PostgreSQL.
4. **What is `auth.uid()`?** A function returning the id of the user making the request.
5. **Difference between `using` and `with check`?** `using` filters rows you can read/modify; `with check` validates rows being written.
6. **How do you stop one user reading another's tasks?** RLS policies on `user_id`, not frontend filtering.
7. **Why a `profiles` table?** `auth.users` is managed by Supabase; profiles hold app-level user data and can be referenced by foreign keys.
8. **What does the trigger on sign-up do?** Inserts a profile row for each new auth user.
9. **What is a foreign key?** A column that must match a primary key in another table, keeping data consistent.
10. **What does `on delete cascade` do?** Deleting a project automatically deletes its tasks and bugs.
11. **Why UUIDs?** Unguessable, unique without coordination, and safe to expose in URLs.
12. **How does session persistence work?** Supabase stores the session in browser storage and `getSession()` restores it on load.
13. **How do protected routes work?** A wrapper checks auth state and redirects to `/login` if there is no user.
14. **Why a `loading` flag in AuthContext?** To avoid redirecting to login before the saved session has been read.
15. **What is Context for?** Sharing state like the current user without passing props through every level.
16. **Why separate `api.js` from components?** UI stays simple and database logic is in one reusable place.
17. **What does `useResource` do?** Loads a list, tracks loading/error state, and reloads after changes.
18. **What is `useEffect` used for here?** Fetching data on mount and subscribing to auth changes (with cleanup).
19. **How is search/filter implemented?** In `Tasks.jsx` with `useMemo` over the loaded list; fine for small lists, move to server queries for large ones.
20. **How are overdue tasks found?** `isOverdue` compares `due_date` with today and ignores completed tasks.
21. **How are dashboard stats calculated?** By counting rows fetched from the database; nothing is hardcoded.
22. **How is validation done?** Client-side checks for friendly messages, plus `not null` and `check` constraints in the database as the real guarantee.
23. **Why does `vercel.json` rewrite to `index.html`?** Routing happens in the browser, so any path must serve the app.
24. **Why are env vars prefixed `VITE_`?** Vite only exposes variables with that prefix to client code, which signals they are public.
25. **What would you improve next?** Automated tests, server-side filtering and pagination, drag-and-drop on the board, and team sharing with role-based RLS.
