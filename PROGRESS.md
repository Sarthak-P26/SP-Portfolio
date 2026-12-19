# Project Progress

## Current handoff

- Restored the two generated build/cache files to their committed versions. The project source remains unchanged. GitHub upload still requires a repository URL.

- Prepared the repository handoff for GitHub. The local `PROJECT_HANDOFF.md` is excluded through `.gitignore`; this progress file remains tracked.
- No Git remote was configured at preparation time. Add the intended GitHub repository as `origin` before pushing.

- Stage 10 is complete and committed as `a49c086` with message `Complete Stage 10 projects workspace and polish`. Stage 9 was committed as `95b7a6e`.
- Update this file and the local, Git-ignored `PROJECT_HANDOFF.md` throughout future work and before ending each meaningful task or stage. The handoff should explain current state and next steps to a new Codex account.
- Education management is the suggested next stage. Agree on scope before implementing. Admin design and public portfolio design follow the admin functionality.
- Verification at the Stage 10 commit passed 19 automated tests and built both entries.

## Project drafts and hosted demos

- Removed local video uploads from the project editor. Existing uploaded videos remain available until removed or replaced with a hosted link.
- YouTube, Vimeo and shared Google Drive links open in an inline player. Direct MP4 URLs use the browser player. Other hosts retain an external link. Playback controls and autoplay depend on the host and browser.
- Project text is saved locally while editing. Images are stored in IndexedDB on the same device. Reopening the same add or edit page restores the draft. Clear form removes it.
- Offline saves retain the draft. A stalled save releases the editor after 20 seconds. Retrying a new project uses the same ID to avoid creating duplicates. A timed-out save may still complete.
- Drafts are removed after a confirmed save or explicit discard. Browser storage must be available for recovery.
- Project drafts now restore silently. Navigation, cancellation and refresh do not show leave-page prompts. Clear form resets the editor and removes its local draft immediately.
- Demo playback now waits for the viewer to press Play. Project cards show View details and a labeled See code on GitHub link when a repository is provided.
- Reads time out after 30 seconds and project actions after 20 seconds, with guidance to check the result before retrying a timed-out action.
- Project previews explain publishing and featuring with labeled controls. The card menu offers the same actions for quick access, with View details on the left.
- Editing a project sends only changed fields, avoiding repeat uploads of unchanged media. Tests cover the fields included in an edit.
- The project preview groups edit, source and delete actions with responsive spacing. Visibility uses one section description and compact controls. The project editor header uses a single description and Clear form action.

## Stage 10 — Projects workspace complete

- Projects now has responsive cards with logos, status, direct Edit and Hide/Show actions, details, and a menu for featuring or deleting.
- Arrange projects lets you move items and save their order. Search, visibility filters, result counts, and sorting by custom order, name or last update are available.
- `/projects/<id>/order` stores the custom position. `updatedAt` records changes made through the updated editor and status controls. Older projects retain their data and receive an initial order in the workspace.
- `src/shared/projectOrder.js` and `tests/projectOrder.test.js` cover ordering and sorting. Public portfolio rendering remains a later stage.
- Project cards now open a preview dialog when clicked. Repository links open directly from the GitHub icon, and editing and visibility controls live in the corner menu. Larger logos and compact technology badges help identify projects.
- Admin previews and public project details share a presentation with architecture and workflow before screenshots. Public Projects and Featured projects use the saved order and show only published records.
- Arrange supports dragging and choosing a position. Visibility tabs distinguish all, admin-only, published and featured projects.
- The workspace uses custom order directly and removes the sort selector. Project menus dismiss on outside click or Escape. Architecture and workflow appear side by side on wider screens.
- Gallery captions show image numbers. The editor supports moving images directly to a chosen position.
- Project cards, technology stack tiles and diagram galleries have a final responsive styling pass. Diagram previews use larger, uncropped frames.
- Optional demo videos have a dedicated shared section in project details. Uploaded MP4s and YouTube/Vimeo players attempt muted autoplay with playback, seeking and volume controls. Uploaded videos also have a volume slider. Other hosted links open separately. Projects without videos omit the section.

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
- Stage 9 — Added project management with a project list, details, shared add/edit form, publication and featured controls, and confirmed deletion.

## Files
- `index.html` — Public site HTML entry.
- `admin.html` — Admin login and dashboard HTML entry.
- `package.json` — React, Firebase, and Vite dependencies and scripts.
- `vite.config.js` — Vite configuration with the React plugin and automatic JSX runtime.
- `src/main.jsx` — Public site entry with published social links and icon priority.
- `src/admin.jsx` — Admin login and authenticated hash-routed dashboard shell.
- `src/admin/AboutPage.jsx` — Profile fields, photo, hero cutout, and social link editor with custom icons.
- `src/admin/SkillsPage.jsx` — Manages skill groups and their nested skill items, publication state, ordering, and custom icons.
- `src/admin/ProjectsPage.jsx` — Lists projects, shows details, and handles saving, status changes and deletion.
- `src/admin/ProjectForm.jsx` — Shared add/edit form with field validation and unsaved-change warnings.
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
- `PROJECT_HANDOFF.md` — Summarizes the current direction and collaboration workflow for future chats.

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
- `/projects/<id>` — Project name, summary, description, technologies array, demo URL, source URL, featured and published flags, logo, screenshots with captions and IDs, architecture and workflow images, video URL and features.

# Stage 9 project management

- Open Projects to view saved records and select View details. Add Project opens the shared form.
- Edit from details to change individual fields. Cancel or navigation warns when there are unsaved changes.
- Required fields and the 250-word summary limit are checked. Optional URLs must be web URLs. Technologies are trimmed and empty entries removed.
- Details includes publish/hide, feature/unfeature and confirmed deletion. The navigation count follows the saved list.
- Test adding, refreshing, editing, changing status and deleting a project. Check the form and details at desktop and mobile widths including 320px.
- Project forms support a logo, multiple screenshots with captions and ordering, architecture and workflow diagrams, feature lists and a hosted demo video URL. Images are compressed using ImagePicker.
- Project writes are limited to 12 MB of serialized data to leave room below the Realtime Database SDK write limit. Local MP4 uploads share that budget with other project data. Hosted video URLs remain available for larger videos.
- Technologies can be selected from matching saved Skills. Custom skill icons are copied into `/projects/<id>/technologyIcons` when saving. Technologies without a matching icon can still be added by name.
- The add/edit form uses a full page with sections for overview, problem and solution, technologies and features, links, media, and portfolio visibility. Features can be added and removed individually. The repository URL is labeled GitHub.
- Screenshots, architecture diagrams and workflow diagrams each support multiple images with captions and move controls. The editor and details show images in saved order. Older single diagrams load into their respective galleries and are converted on save.
- Ordered diagrams are stored at `/projects/<id>/architectureImages` and `/projects/<id>/workflowImages`.
- Each gallery accepts multiple files at once and supports captions entered one per line. Images are processed in selection order.
- Key features use one line per feature. Technologies can be browsed from saved Skills and the built-in logo pack in `src/shared/technologies.jsx`. Custom skill icons take priority.
- Local video data is stored at `/projects/<id>/videoFile` with its name and size. The public portfolio can use the saved features, galleries, video and featured flag when its design is built.
- The full-page editor uses expandable sections. Bulk upload and caption entry are available for screenshots. Architecture and workflow diagrams use individual image and caption controls.
- Gallery editing now uses compact thumbnails with ordering and replacement controls. Project details use a shared compact gallery with full-size previews and previous/next navigation, ready for reuse in the public portfolio.
- Project visibility now has three explicit choices: Admin only, Portfolio projects, and Featured projects. New projects start as Admin only.
- Technologies can be selected from saved Skills or the built-in logo pack. Skill creation and icon uploads stay on the Skills page. The Projects list supports text search and visibility filtering.
- Selected technologies use compact badges in the project editor.
- `tests/projectMedia.test.js` checks ordering, boundary moves and caption cleanup with `node --test tests/projectMedia.test.js`.
- Optional `problem` and `solution` fields are stored with each project. Public visibility controls whether a project is intended for the portfolio. Featured marks it for a future highlighted section.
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
# Project navigation and artwork improvements

- Admin pages and public project presentation load in separate bundles.
- Projects and Skills reads are shared during navigation, with a 30-second refresh window. Successful writes invalidate the cache, and project changes immediately refresh the local list.
- The project editor compares immutable draft fields without serializing uploaded media on every keystroke.
- Project cards give uploaded logos a wider area and use a compact GitHub button.
- `src/shared/readCache.js` handles shared reads and invalidation. `tests/readCache.test.js` covers repeated reads, failures and invalidation.
- The first project read still downloads existing project records, including embedded media. No database migration was performed.

