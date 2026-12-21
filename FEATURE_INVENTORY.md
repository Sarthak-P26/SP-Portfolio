# Feature inventory

Stage 0 inventory of the current admin. Preserve these controls and behaviors during visual stages. This checklist groups repeated per-record controls; record-specific labels and fields remain included.

## Dashboard (`#/dashboard`)
- [ ] Profile greeting, photo, current time/status and profile retry feedback.
- [ ] KPI links: Visitors last 7 days, Unread messages / Open inbox, Published projects, Portfolio readiness.
- [ ] Visitors chart: 7 days / 30 days / Year range selector; previous/next year controls; summary totals, comparison and best day; pointer and keyboard chart inspection; retry.
- [ ] Next steps checklist, progress/readiness, section links and retry.
- [ ] Content overview links and per-content counts/statuses.
- [ ] Inbox pulse: recent messages, unread markers, open message, retry.
- [ ] Dashboard header actions: Open site and Add actions.

## Projects (`#/projects`, `#/add-project`)
- [ ] Add project; search by name or technology; visibility filters; arrange projects; drag, position selector, move up/down, save order, cancel.
- [ ] Project cards/details: open/view details; edit; publish/hide; feature/unfeature; source and live demo links; delete with confirmation.
- [ ] Project form: project name, short summary, description, problem, solution, key features, technologies, live demo URL, GitHub URL, demo video URL or retained legacy video handling, logo.
- [ ] Project media: choose single/multiple images, captions, positions, move earlier/later, remove; video/media controls where available.
- [ ] Visibility choices, save project, cancel, clear form.

## Skills and Technology library (`#/skills`, `#/add-skill`)
- [ ] Add/edit skill; name, note, custom icon, order, optional group, publish toggle; save/cancel.
- [ ] Add/rename group; group publish state; move group up/down; add skill to group; edit skill; move skill up/down; delete with confirmation.
- [ ] Technology picker/library: browse/search/select technologies, add/customize technology as supported by the picker, and close/cancel actions.

## Education (`#/education`)
- [ ] Add/edit education; college, university, degree, branch, status, semester, start/completion dates, result type/value, description.
- [ ] College logo and degree certificate image; show degree image toggle; publish toggle; review information; save/cancel/discard confirmation.
- [ ] Edit, publish/unpublish, move up/down, delete; retry on load error.

## Certificates (`#/certificates`, `#/add-certificate`)
- [ ] Add/edit certificate; name, issuer, issue date month/year, expiry date month/year, no-expiry toggle, credential ID, verification URL, short description.
- [ ] Certificate image, organization logo, publish toggle; save, cancel/back, preview/zoom controls as present; delete and confirmation; retry and dirty-editor leave protection.

## Messages (`#/messages`)
- [ ] Search messages; read/unread filter; message list and detail; mark read/unread; delete with confirmation; copy relevant message details; open/focus message from notifications; retry/empty/error states.

## About & Links (`#/about-links`)
- [ ] Tabs: Profile, Photos, Resume, Links.
- [ ] Profile fields: name, role/headline, tagline, public email, location, phone, open-to-work enabled and text; save/discard changes and validation.
- [ ] Photos: profile/hero photos, select/upload/replace/remove, focal positioning and previews as present.
- [ ] Resume: PDF/link mode, download filename, choose PDF, resume URL, save; preview, download, make active, remove each source; confirmation.
- [ ] Links: add/edit/delete/reorder links; platform, custom label, email/URL, published toggle; save/cancel.

## Global shell and routes
- [ ] Sidebar routes: Dashboard, Projects (count), Add Project, Skills, Education, Certificates (count), Messages (unread count), About & Links; active state; mobile drawer open/close, backdrop, Escape and swipe close; sidebar Logout.
- [ ] Top bar: email, message bell/count and open messages, Log out; new message notice opens/dismisses.
- [ ] Hash routes include dashboard, projects, add-project, skills/add-skill, education, certificates/add-certificate, messages, about-links and demo.
- [ ] Guarded unsaved edits: keep editing or discard and leave; session reminder stay signed in/log out; authentication/login and password reset remain outside redesign scope.
- [ ] Component demo route (`#/demo`) remains available.
