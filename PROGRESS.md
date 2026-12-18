# Project Progress

Every screen must work at 320 px width with no overlapping elements and no sideways scrolling.

## Stages done
- Stage 0 — Created project setup notes.
- Stage 1 — Created the public and admin Vite entries, Firebase connection test, Firebase config, and single-user database rules.
- Stage 2 — Added persistent admin sign-in, friendly errors, password reset, and a placeholder dashboard.
- Stage 3 — Added a signed-in admin dashboard shell with hash navigation, active page state, count badges, logout controls, and a mobile sidebar menu.
- Stage 4 — Added reusable dashboard controls, compressed image selection, friendly database helpers, and a temporary component demo route. No new database data is written; a JSX import bug was fixed and an admin error boundary was added.
- Stage 5 — Added editable About & Links profile text fields at `/profile`, with loading, validation, save feedback, and unsaved-change warnings.
- Stage 6 — Added profile photo and ordered social links with CRUD actions and validation.
- Stage 6b — Added transparent WebP image processing, correct stored image metadata, a hero cutout, and expanded social link types.
- Stage 6c — Added optional per-link custom icon uploads with PNG/WebP resizing and SVG image previews, stored at each link's `iconData`; added custom, built-in, and first-letter icon fallback across the public and admin link lists.
- Stage 8 — Added a Skills page to manage published skill groups and nested skill items with validation, ordering, icons, edit, and delete actions.

## Files
- `index.html` — Public site HTML entry.
- `admin.html` — Admin login and dashboard HTML entry.
- `package.json` — React, Firebase, and Vite dependencies and scripts.
- `vite.config.js` — Vite configuration with the React plugin and automatic JSX runtime.
- `src/main.jsx` — Public site entry with published social links and icon priority.
- `src/admin.jsx` — Admin login and authenticated hash-routed dashboard shell.
- `src/admin/AboutPage.jsx` — Profile fields, photo, hero cutout, and social link editor with custom icons.
- `src/admin/SkillsPage.jsx` — Manages skill groups and their nested skill items, publication state, ordering, and custom icons.
- `src/admin/DemoPage.jsx` — Temporary `#/demo` route to exercise shared controls without database writes.
- `src/admin/components/Modal.jsx` — Accessible overlay dialog.
- `src/admin/components/ConfirmDialog.jsx` — Reusable delete confirmation.
- `src/admin/components/Toast.jsx` — Auto-hiding success/error toast messages.
- `src/admin/components/TextField.jsx` — Labeled input with optional hint and error.
- `src/admin/components/TextArea.jsx` — Labeled multiline input with optional hint, error, and word count.
- `src/admin/components/Toggle.jsx` — Labeled on/off switch.
- `src/admin/components/ImagePicker.jsx` — Validates and processes transparent WebP images with PNG fallback.
- `src/admin/components/CustomIconPicker.jsx` — Validates custom icon formats and previews/replaces/removes data URL icons.
- `src/admin/components/LinkIcon.jsx` — Selects uploaded icon, imported react-icons brand mark, or first-letter fallback; uploaded SVGs render only as image sources.
- `src/admin/components/FileChooser.jsx` — Reusable PDF chooser showing the selected or saved filename and size.
- `src/shared/db.js` — Friendly-error wrappers for Realtime Database actions.
- `src/shared/styles.css` — Central CSS variables and shared styling, including checkerboard image previews.
- `src/shared/firebase-config.js` — Firebase web app configuration.
- `src/shared/firebase.js` — Exports initialized `app`, `auth`, and `database`.
- `database.rules.json` — Public read and write restricted to the provided user UID.
- `PROGRESS.md` — Tracks stages, files, and database paths.

## Rules
- JSX uses the automatic runtime, so no React import is needed in each file.
- Custom SVG icons are displayed only through `<img>` elements.

## Database paths in use
- `/test` — Stage 1 connection test value; no longer written by the admin page.
- `/profile` — Profile text fields plus `photoThumb`.
- `/links` — Ordered social link records with `type`, `label`, `URL`, `published`, and per-link `iconData`.
- `/media/profilePhoto` — Compressed profile photo.
- `/media/heroCutout` — Optional transparent hero image.
- `/links/<id>/iconData` — Custom icon data URL stored with each link.
- `/skills` — Skill groups keyed by database ID; each group contains `name`, `order`, `published`, and its `items` object. Items contain `name`, `note`, `iconData`, `order`, and `published`.
# Stage 6c custom link icons
- `src/admin/components/CustomIconPicker.jsx` — Validates PNG/WebP/SVG icons up to 200 KB, resizes PNG/WebP to 128 px WebP, preserves SVG as a data URL, and provides checkerboard preview/replace/remove controls.
- `src/admin/components/LinkIcon.jsx` — Renders custom link icon through `<img>`, otherwise built-in type mark, otherwise the first label letter.
- `src/main.jsx` — Displays published social links with icon priority on the public page.
- Custom icons are stored at `/links/<id>/iconData`.
- Uploaded SVGs are used only in `<img>` tags and are never inserted inline.
# Stage 6c custom link icons
- `src/admin/components/CustomIconPicker.jsx` — Accepts JPEG/JPG, PNG, WebP, GIF, or SVG icons; raster inputs up to 5 MB resize to 128 px WebP with PNG fallback, SVGs remain up to 200 KB, preserves SVG as a data URL, and provides checkerboard preview/replace/remove controls.
- `src/admin/components/LinkIcon.jsx` — Renders custom link icon through `<img>`, otherwise built-in type mark, otherwise the first label letter.
- `src/main.jsx` — Displays published social links with icon priority on the public page.
- Custom icons are stored at `/links/<id>/iconData`.
- Uploaded SVGs are used only in `<img>` tags and are never inserted inline.

# Image presets
- `ImagePicker` supports `photo`, `screenshot`, and `logo` kinds, never enlarges small images, and shows full and thumbnail dimensions and file sizes.
- Profile photo — `photo` preset.
- Hero cutout — `logo` preset, constrained to 1400 px tall.
- Demo project image — `screenshot` preset.
- Custom social icons — `logo` preset (256 px, WebP quality 0.95; SVG stays unchanged).


# Cleanup notes
- Social link custom icons in the public and admin lists use a plain light background; upload previews retain the checkerboard.
- Hero cutout stores/displays only its full image at `/media/heroCutout`; no thumbnail is generated.
- `LinkIcon.jsx` imports only the named brand icons it uses.

# Stage 7 resume
- `src/admin/ResumeSection.jsx` — Uploads a verified PDF or saves an HTTPS resume link, previews/removes the current resume, and reports status with toasts.
- `src/admin/AboutPage.jsx` — Embeds the resume section and permits at most one Resume social link, which uses the saved resume.
- `/media/resume` — Base64 PDF data for uploaded resumes.
- `/profile/resume` — Resume mode, link, file name, byte size, and update timestamp.
- Resume source switching only changes the visible form until Save resume is clicked; saved PDF and link sources are retained independently, removed independently with confirmation, and the active public source is shown.
- Resume section uses persistent PDF and link cards, each with its own Preview and Remove actions; the inactive saved source can be made active immediately.
- Resume download filename is stored at `/profile/resume/downloadName` and used by the PDF card's Download action; the default is the sanitized profile name plus `-Resume.pdf`.
- Resume card actions are ordered Preview, Download when available, Make active when inactive, then Remove; the Choose PDF button stays on one line.

# Skills usability
- Skills can be added directly without creating a group first. A default Skills group is created when needed.
- Skill cards stack their actions below the name on narrow screens. Visibility controls name the group or skill action and show when a skill is hidden by its group.
- Skill icons are decorative in the list. Custom icon upload is available under the optional icon section in the skill editor.

# Skills layout cleanup
- `src/admin/components/SkillActions.jsx` — Compact, dismissible menus for group and skill actions.
- Skills use compact rows with Edit and a menu for visibility, ordering, and deletion. Icons remain decorative, and hidden skills retain a status label.
