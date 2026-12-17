# Project Progress

## Stages done
- Stage 0 — Created project setup notes.
- Stage 1 — Created the public and admin Vite entries, Firebase connection test, Firebase config, and single-user database rules.
- Stage 2 — Added persistent admin sign-in, friendly errors, password reset, and a placeholder dashboard.
- Stage 3 — Added a signed-in admin dashboard shell with hash navigation, active page state, count badges, logout controls, and a mobile sidebar menu.

## Files
- `index.html` — Public site HTML entry.
- `admin.html` — Admin login and dashboard HTML entry.
- `package.json` — React, Firebase, and Vite dependencies and scripts.
- `src/main.jsx` — Minimal public React placeholder page.
- `src/admin.jsx` — Admin login plus authenticated hash-routed dashboard shell.
- `src/shared/styles.css` — Central CSS variables, login styling, dashboard layout, and responsive navigation styling.
- `src/shared/firebase-config.js` — Firebase web app configuration.
- `src/shared/firebase.js` — Exports initialized `app`, `auth`, and `database`.
- `database.rules.json` — Public read and write restricted to the provided user UID.
- `PROGRESS.md` — Tracks stages, files, and database paths.

## Database paths in use
- `/test` — Stage 1 connection test value; no longer written by the admin page.
