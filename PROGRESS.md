# Project Progress

## Stages done
- Stage 0 — Created project setup notes.
- Stage 1 — Created the public and admin Vite entries, Firebase connection test, Firebase config, and single-user database rules.
- Stage 2 — Added persistent admin sign-in, friendly errors, password reset, and a placeholder dashboard.
- Stage 3 — Added a signed-in admin dashboard shell with hash navigation, active page state, count badges, logout controls, and a mobile sidebar menu.
- Stage 4 — Added reusable dashboard controls, compressed image selection, friendly database helpers, and a temporary component demo route. No new database data is written; a JSX import bug was fixed and an admin error boundary was added.

## Files
- `index.html` — Public site HTML entry.
- `admin.html` — Admin login and dashboard HTML entry.
- `package.json` — React, Firebase, and Vite dependencies and scripts.
- `src/main.jsx` — Minimal public React placeholder page.
- `src/admin.jsx` — Admin login and authenticated hash-routed dashboard shell.
- `src/admin/DemoPage.jsx` — Temporary `#/demo` route to exercise shared controls without database writes.
- `src/admin/components/Modal.jsx` — Accessible overlay dialog with Escape, backdrop close, body scroll lock, and internal scrolling.
- `src/admin/components/ConfirmDialog.jsx` — Reusable red Delete and Cancel confirmation dialog.
- `src/admin/components/Toast.jsx` — Auto-hiding success/error toast messages.
- `src/admin/components/TextField.jsx` — Labeled input with optional hint and error.
- `src/admin/components/TextArea.jsx` — Labeled multiline input with optional hint, error, and word count.
- `src/admin/components/Toggle.jsx` — Labeled accessible on/off switch with hint and error.
- `src/admin/components/ImagePicker.jsx` — Image validation, JPEG compression, thumbnail generation, preview, replacement, and removal.
- `src/shared/db.js` — Friendly-error wrappers for Realtime Database read, write, push, and remove operations.
- `src/shared/styles.css` — Central CSS variables and login, dashboard, demo, component, and responsive styling.
- `src/shared/firebase-config.js` — Firebase web app configuration.
- `src/shared/firebase.js` — Exports initialized `app`, `auth`, and `database`.
- `database.rules.json` — Public read and write restricted to the provided user UID.
- `PROGRESS.md` — Tracks stages, files, and database paths.

- `vite.config.js` — Configures Vite with the React plugin and automatic JSX runtime.

## Rules
- JSX uses the automatic runtime, so no React import is needed in each file.

## Database paths in use
- `/test` — Stage 1 connection test value; no longer written by the admin page.


