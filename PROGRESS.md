# Project Progress

## About & Links master polish
- Refined tab, button, switch and option states; centered the wider layout and added dirty footers and responsive drop zones.
- Resume Save now requires a valid changed link or PDF edit. Existing save and processing paths remain unchanged.
- All 109 tests and the build pass with the known chunk warning. Visual contrast and phone interactions remain unverified.

## About & Links layout fix
- Mounted accessible tab panels with session selection; removed the summary and refined field, photo, resume and link spacing.
- Scoped button styles and confirmation controls to this page. All 109 tests and the build pass with the known chunk warning.
- Phone layout, keyboard interaction and live saves remain visually unverified. No commit made.

## About & Links presentation redesign

- Replaced the sidebar preview and status controls with a centered layout, sticky tabs, saved-value summary and simplified Profile, Photos, Resume and Links cards. Links use a phone sheet and inline row actions.
- Existing data paths and image processing remain in place. Loading shows a skeleton and failed page reads offer Retry. All 109 tests and the build pass with the known chunk warning. Responsive appearance, keyboard behavior and live saves remain unverified.

## About & Links follow-up

- Links now show Saving during writes and Error on failure. Hero processing tries WebP quality 1 then 0.95, steps down to fit 3 MB, and uses PNG when WebP is unavailable. The helper reports the stored dimensions, format and size.
- Fake-encoder tests cover selection and step-down. All 109 tests and the build pass with the known large-chunk warning. Real browser encoding and live saves remain unverified.

## About & Links final test

- Compared the inventory against the implementation and restored photo filename and thumbnail-stat display. Added tests for word counts, dirty comparisons and validation boundaries. All 107 tests and the build pass with the known large-chunk warning.
- Links save immediately in their editor or on reorder. Their section chip does not show a saving transition. Resized hero output remains lossless PNG instead of lossless WebP. Live Firebase, real images and visual checks remain unverified.

## About & Links part 4

- Resume uses a segmented source selector, PDF drop zone, active-source actions and link testing. Google Drive links show sharing guidance and can store a derived download URL. Existing PDF and link status actions remain available.
- Links now use compact rows, publish switches and action menus. The editor detects pasted platforms, checks URL domains, normalizes email links and supports testing. Existing platforms and custom icons remain available.
- All 102 tests and the build pass with the known large-chunk warning. Live saves, Drive access and responsive layout remain unverified.

## About & Links part 3

- Added photo and hero slots with drop, replace, confirmed remove, full-size inspection, quality reports, crop previews, focal point controls and hero background checks. Profile focal points also position the dashboard avatar.
- New uploads retain eligible original bytes and generate 480px thumbnails. Browser image decoding handles EXIF orientation. Oversized hero images use lossless PNG to preserve alpha because canvas cannot guarantee lossless WebP encoding. Existing images are untouched until replaced.
- All 100 tests and the build pass with the known large-chunk warning. Real image quality, EXIF, transparency and live Firebase saves remain unverified.

## About & Links part 2

- Profile now groups Basics, About, Contact and Availability. About grows with a word count; contact errors appear on blur and are checked again on save. Availability retains its text when off and supports up to five optional roles under `profile/desiredRoles`.
- All 97 tests and the build pass with the known large-chunk warning. Switch appearance, responsive layout and live Firebase saves remain unverified.

## About & Links part 1

- Added section cards, sticky navigation, a desktop data preview and readiness checklist. Profile and resume edits have Save/Discard controls and a phone bottom bar. Photos save immediately and links save in their editor or on reorder. Their section footer controls remain disabled because there is no staged change to save.
- Route and unload guards cover About edits and resume drafts. All 95 tests and the build pass with the known large-chunk warning. Visual layout and live Firebase saves remain unverified.

## About & Links inventory

# About & Links capability inventory

## Profile

- Name and headline are required. Tagline has a 40-word limit. About paragraph, location, public email (validated when present), optional phone, open-to-work text and its visibility toggle are editable.
- Save validates and writes changed profile fields only. Loading, saving, success/error toasts and unsaved-change navigation and unload warnings are present.

## Images

- Profile photo supports choose, replace, preview and remove. Original and generated thumbnail are saved separately. Preview includes dimensions, size, name and format. Image validation limits files to 10 MB.
- Optional transparent hero cutout supports choose, replace, preview and remove, saved separately without a thumbnail. Processing and errors are displayed.

## Resume

- Choose PDF upload or HTTPS link to edit. Download filename has a profile-based default. PDF selection validates MIME, signature and 2 MB size.
- Save activates the selected source while retaining the other source. Saved PDF and link cards show active status and metadata. PDF supports preview and download; link supports preview. Both support make active and confirmed removal.
- Errors, busy state and unsaved-work warnings remain available.

## Social links

- Add and edit type, label, URL, optional custom icon, publication status and order. Supported types include GitHub, LinkedIn, X, Instagram, YouTube, LeetCode, Kaggle, HackerRank, Medium, Telegram, WhatsApp, Email, Website, Resume and Other.
- Known hosts infer type. Other requires a label. Email requires mailto, other URLs require HTTPS, and Resume requires a saved resume and allows only one link. Custom icons support preview, replace and remove, with SVG and raster validation and size limits.
- List shows icon, label, type, publication status and order. Move up/down, edit and confirmed delete are available. Editor supports save and cancel. Empty state and success/error feedback are present.

## Compatibility

Preserve existing profile, media and links paths and metadata, including separately stored images and resume. Public rendering and Firebase rules remain unchanged.


### Save paths

Profile edits write changed fields under /profile. Photo writes /profile/photoThumb and /media/profilePhoto; hero writes /media/heroCutout. Resume writes /profile/resume and /media/resume. Links write /links/{id}, iconData and order fields; new links use push. Photo changes and link reordering save immediately.

## Current state

- About & Links inventory recorded in `ABOUT_LINKS_INVENTORY.md`. No runtime changes made. All 95 tests and the build pass with the known large-chunk warning. Visual layout remains unverified.

- Final dashboard and navigation verification passed all 95 tests and the production build. Rules JSON parses, dashboard static searches found no inline hex colors or console logs, and visitor demo code is absent from the build. Browser permission blocked a fresh local visual check. Live Firebase and physical phone checks remain unverified. The build retains the known large-chunk warning.

- Mobile menu open and close buttons now have a stronger neutral border and a subtle pressed state. All 95 tests and the build pass with the known large-chunk warning. Verify the touch appearance on a physical phone.

- Mobile drawer open and close buttons now retain neutral styling during touch hover and press, with native tap highlighting suppressed on navigation controls. All 95 tests and the build pass. Physical splash behavior remains unverified.

- Mobile navigation highlight no longer slides during drawer dismissal. Skills cards now group their 44px arrow and action buttons consistently. Chrome simulated-data checks at 320 and 390px found no document overflow. All 95 tests and the build pass with the known warning. Physical phone appearance remains unverified.

- Fixed the mobile menu requiring a second tap after a swipe. Chrome touch emulation confirmed one-tap reopening. All 95 tests and the build pass with the known warning. Physical phone behavior remains unverified.

- Dashboard review fixed chart tooltips being cleared by unrelated updates. Chrome simulated-data checks passed across five widths, section taps, drag transforms, Back and drawer unlock. Full-page screenshot dimensions matched the document. All 95 tests and the build pass with the known warning. Physical phone and live Firebase remain unverified.

- Mobile drawer dragging now follows the finger, fades the backdrop proportionally and settles by distance or flick speed. The active section highlight shares the drawer's motion timing. Chrome touch emulation verified intermediate transforms, section taps, dismissal and Back. All 95 tests and the build pass with the known warning. Physical phone feel remains unverified.

- Fixed mobile section selection. Closing the drawer after a link tap previously ran history cleanup and returned to the old route. Selection now replaces the temporary drawer entry. Chrome touch emulation verified all sections, swipe dismissal and Back. All 94 tests and the build pass with the known large-chunk warning. Physical phone behavior remains unverified.

- The phone navigation drawer closes on a deliberate left swipe. Vertical scrolling remains available inside it. All 93 tests and the build pass with the known large-chunk warning. Physical Android swipe behavior remains unverified.

- Admin layout now scrolls the document. Desktop navigation and the top bar are sticky, and mobile drawers and dialogs share a reference-counted scroll lock. Route changes reset window scroll.
- Clipboard and crypto fallbacks were hardened. Chrome with simulated data checked all eight admin sections and the public page at 320, 390, 768, 1024 and 1440px without document-width overflow or runtime exceptions. Full-document screenshots matched document height for Dashboard, Projects and Messages. An HTTP mock login passed without clipboard, UUID or Web Locks APIs.
- All 92 tests and the build pass with the known large-chunk warning. Real Android pull-to-refresh, DevTools menu capture, live Firebase and visual polish remain unverified.

- Stage 13 Admin Dashboard is complete. The stage includes dashboard widgets, live visitor analytics, shared inbox retry, responsive chart labels and the pending admin session and draft safeguards. All 88 tests and the production build pass with the known large-chunk warning.

- Phone Year chart labels are now Jan, Mar, Jun, Sep and Dec. Desktop remains unchanged. All 88 tests and the build pass with the known large-chunk warning.

- Phone Year charts now label Mar, Jun, Sep and Dec at equal three-month intervals. Desktop retains all labels. All 88 tests and the build pass with the known large-chunk warning. Phone appearance remains unverified.

- Mobile Year charts now show all 12 month labels on alternating rows, including December. Desktop labels remain on one row. All 88 tests and the build pass with the known large-chunk warning. Phone appearance remains unverified.

- Dashboard chart bands, integer ticks and labels now follow a shared rule. Future months have muted labels and no bars. Visitor daily and total values subscribe only while Dashboard is active.
- Inbox retry restarts the shell's shared listener, which updates the card, unread badge and notifications. Project and certificate reads are unchanged.
- All 88 tests and the production build pass with the known large-chunk warning. Subscription lifecycle tests pass. Live Firebase updates, retry and chart appearance remain unverified.

- Dashboard and session verification passed 84 tests and the production build. The known large-chunk warning remains. Added explicit tests for long editing and sleep under the current reminder-only policy.
- The requested forced idle logout and busy-state guard are absent under the current open-tab policy. No session behavior was changed. Live login, drafts, uploads, responsive layout and LAN counting remain manual checks.

- Dashboard polish updates avatar sizing and framing, chart height, labels and tooltips, year navigation, KPI action cues and safe-area spacing. Widget data sources are unchanged.
- All 82 tests and the production build pass with the known large-chunk warning. Independent failure rendering is covered by tests. Screen appearance, touch interactions and keyboard behavior remain unverified.

- Admin sessions now remain open while an admin tab is open. After an hour without activity, a non-blocking reminder offers Stay signed in and Log out now. There is no idle-triggered sign-out.
- Open tabs share a browser lock where supported. A normal reload retains the section. Opening admin after the last admin tab closes requires sign-in on the next visit. Browser session restoration and unavailable locks can limit detection. Unsaved forms warn on close where supported.

- Admin session stage replaces the absolute cap with a 60-minute idle limit and a two-minute warning. Activity is shared across tabs with 15-second write throttling. Fresh sign-in replaces the route with Dashboard; logout clears it. Reload preserves the route while the session remains valid.
- Database writes, image processing and project draft writes are tracked as busy. Project drafts use local storage/IndexedDB. Certificates, Education, Skills and About/Resume edits are memory-only and now show an unsaved-changes warning before forced logout. Those edits can still be lost after dismissal.
- All 83 tests and the build pass with the known large-chunk warning. Sleep detection uses a three-minute heartbeat gap and browser session cookies. Browsers cannot reliably distinguish short sleep, shutdown with session restoration, or timer suspension. Verify live sign-in, multi-tab activity, slow saves and sleep manually. No commit or deployment was made.

- Checkpoint reviewed. Existing dashboard changes are preserved. No additional implementation was requested or made. All 80 tests and the production build pass with the known large-chunk warning. Responsive appearance and live widget retries remain unverified.

- Dashboard visual polish adds all seven weekday labels and integer axis endpoints, aligned KPI sub-lines, a chevron and count chip for completed steps, three-line inbox rows and tinted overview icons. The grid aligns cards to the start.
- All 80 tests and the production build pass with the known large-chunk warning. Chart label selection has test coverage. No data sources or reads changed. Visual checks remain manual.

- Dashboard test pass expanded rolling-range, year, timezone, threshold, relative-time and first-name coverage. First-name extraction now uses a tested helper without changing the greeting behavior.
- All 79 tests and the production build pass. The known large-chunk warning remains. Static searches found no dashboard hex colors outside tokens, console.log calls, dependency changes or visitor demo markers in dist. The existing project count read was moved into the shared dashboard loader. Visitor analytics refresh on dashboard reload. Browser and live LAN checks remain manual.

- Dashboard polish adds independent loading/error feedback and widget-specific retries, formatted figures, compact phone spacing, safe-area sheet padding and improved text contrast. Removed obsolete dashboard components and helpers. The menu and chart retain keyboard controls.
- Simulated loading, errors and empty data in a server-rendered dashboard test. Token contrast checks pass. All 73 tests and the production build pass with the known large-chunk warning. No screen inspection was performed. Phone layout, touch behavior and live retries remain for manual verification.

- Inbox now shows the three latest messages, unread status, relative times and a weekly summary. Rows use the existing message focus behavior. Content overview links to the four sections and uses cached counts. The admin shell passes its existing message opener to the dashboard.
- All 69 tests and the production build pass. The known large-chunk warning remains. Live message focus, counts and responsive appearance need manual verification. No new reads, deployment or commit were made.

- Next steps now contains the ordered ten-check readiness list, progress, four-item preview, expansion and collapsed completed rows. Profile details and about/contact are separate checks. The readiness KPI uses the same pure checks. Source-link gaps are included; unread messages remain in Inbox.
- Counts now say “2 of 3 needed” or “Done”. All 66 tests and the production build pass. Check the list, actions and compact layout manually.

- Visitors card rebuilt with 7-day, 30-day and year views, comparison chips, best-day metrics, interactive SVG bars and an empty state. The hook reads daily counts once and the all-time total separately. Year comparisons use the preceding calendar year.
- All 63 tests and the production build pass. The known large-chunk warning remains.
- Development-only `?demo=empty|data|error|loading` supplies visitor states without Firebase writes. Production output was checked for the demo module and contained no matching code. Live values and visual interactions remain for manual review.

- Dashboard layout rebuilt with the shared primitives. The header has a responsive Add menu, four linked KPIs, and skeleton slots for Next steps, Visitors, Inbox and Content overview. Desktop uses a 2:1 content grid; smaller screens use the requested order.
- All 59 tests and the production build pass. The Education menu link opens the existing Education section. Layout, menu focus and live values remain for manual verification.

- Added dashboard design tokens in `src/admin/dashboard/tokens.css` and reusable primitives in `primitives.jsx` with `primitives.css`. The inline icon set is in `Icon.jsx`. Existing dashboard layout remains in place. Tokens include focus, semantic colors, type, spacing, radius and reduced-motion styling.
- All 59 tests and the production build pass. Primitive appearance and focus behavior remain for manual review.

- Dashboard rules applied. Dashboard styles are scoped to `src/admin/dashboard/dashboard.css` and use shared tokens in `src/shared/styles.css`. Widgets have retry controls, and icons use the inline SVG component. Existing sidebar reads supply project and certificate summaries.
- All 59 tests and the production build pass. No screen inspection was performed. Layout, touch targets, chart labels and retry behavior need manual verification at 320, 360, 390, 768, 1024 and 1440px. No commit or deployment was made.

- Dashboard readiness, Needs attention and Quick actions are implemented. Readiness targets live in `src/admin/dashboard/readiness.js`. Checks use existing project/certificate summaries and lightweight metadata reads for profile, links, skills and education. Quick actions open the existing add forms. Screenshot checks remain deferred to image storage.
- All 59 tests and the production build pass. Live Firebase values and the add flows still require manual review. No deployment or rules publication was performed.

- Admin Dashboard core is implemented. It includes the profile thumbnail and date, linked statistics, month/year visitor chart, Kolkata date metrics and inbox pulse. Shared sidebar reads supply project and certificate summaries, and the existing live listener supplies messages. Skill and education counts use shallow reads.
- Dashboard helper tests cover Kolkata dates, monthly sums, seven-day totals and inbox counts. All 55 tests and the production build pass. Browser access was declined, so visual checks at laptop and 320px and live Firebase reads remain unverified. No deployment or rules publication was performed.

- Desktop Projects card footers now keep View details and the compact GitHub button on one row, with GitHub aligned right. Phone styles are unchanged.

- Health check found and fixed an unhandled sign-out rejection during auth checks and guarded storage cleanup and activity writes when browser storage is blocked. No UI changes. Sidebar counts currently read full project and certificate records and subscribe to full messages.

- Visitor counting is implemented without UI changes. Public loads use a sessionStorage flag and an atomic increment of `/visitors/total` and the Asia/Kolkata daily key. Admin and localhost visits are excluded. Failures are silent. The local rules add increment-only visitor writes and the requested message email validation. Rules have not been published.
- Visitor date and hostname tests pass alongside the full suite (51 tests). The build succeeds with the existing chunk warning. Live permissions and counting need verification after publishing the rules.

- Follow-up: the inactivity limit is now two hours. Admin interaction refreshes the last-active timestamp. The 12-hour maximum from login remains in place.

- Auth hardening implemented locally. The admin UID matches the local rules, and repository search found no account creation calls. Firebase sign-in is restricted in the UI to that UID. Shared localStorage timestamps enforce 30-minute idle and 12-hour absolute limits, with checks on load and every minute. Activity is shared across tabs. A session cookie normally ends the browser session on shutdown, though browser session restoration may retain it. Logout and password reset remain available.
- Auth verification passed 49 tests and the production build. Live sign-in, cross-tab behavior, shutdown and password reset still need manual verification. No deployment or rules publication was performed.

- New work sequence agreed: auth hardening, visitor counter and local rules, admin Dashboard, then image storage. Await the individual stage prompts. The admin Dashboard currently shows a heading only. No implementation or deployment has started for these stages.

- Stage 12 includes Certificates management and a shared Technology library for Projects, Certificates and Skills. Custom technology entries remain private unless added to public Skills.
- Certificate details follow Education’s information-first layout. On phones the dialog is a scrolling bottom sheet with Verify near the top, a certificate preview and icon-only credential ID copy. Sarthak confirmed the phone layout is good.
- Unsaved certificate edits warn before switching sections or logging out. Education uses “Unpublished” for hidden entries and “Hidden from portfolio” when its degree image is not shown.
- Removed the unused Settings item from the admin navigation; there is no settings page functionality yet.
- Public Skills and Certificates sections are now included in `index.html`. Public collections query Firebase for records with `published === true`; certificate artwork remains loaded by ID when details open.
- Skills remain optionally grouped in admin. A flat `/publicSkills/<id>` projection carries only individually published skills; ungrouped skills are independent of any legacy default group visibility. The Technology Library remains admin-only and is never copied to the public feed.
- Opening the admin Skills page reconciles existing grouped records into the flat public projection. Skill, group visibility, rename, order and delete changes update that projection together with the admin record.
- Skills admin refinements: skill rows now open the edit form when clicked and show a restrained hover/focus state; group cards also respond on hover/focus. Publish/Unpublish labels replace Hide/Show wording. Up/down reorder controls are visible beside skills and groups, with boundary states disabled; the controls persist order to Firebase and the public projection.
- Follow-up Skills polish: order entry is now a digits-only text field, so mouse-wheel scrolling cannot change it and negative values are rejected/clamped. Row hover is softened with a small icon response and edit hint; buttons have clearer focus and hover states.
- Phone Skills follow-up is implemented: at widths up to 700px, skill rows use full-width readable tap targets and put reorder/menu controls on a separate aligned row; group controls remain horizontal, touch targets are consistent, and hover/tap styling stays light with readable text. Desktop Skills and other sections are unchanged. `npm test` passes 46 tests and `npm run build` succeeds; the browser was unavailable, so Sarthak should verify on phone.
- Phone review refinement: enlarged and strengthened the up/down arrow glyphs and their mobile buttons so they read clearly beside the three-dot control.
- Skills polish: the Add group button now has a subtle tinted hover state instead of inheriting the generic stronger button hover.
- Stage 13 Messages is implemented in code: the public page has a responsive contact form and the signed-in admin has a live inbox with search, All/Unread/Read/Important filters and confirmed deletion. Messages use `/messages/<id>`.
- The Messages display is a simple single-column list at every size. Each entry shows sender/email, then subject, message, then read/unread, important and delete actions. Entries have separated borders and a subtle hover state; action buttons align to the right. The title, counts, search and filter controls are unchanged. Stage 13 was committed as 4df769e.
- Unread messages stay highlighted across navigation and reloads. New arrivals trigger a compact clickable sender/subject preview from any admin section; the top-bar bell opens Messages and focuses the newest unread message by timestamp, independent of database entry order. The initial load highlights unread messages without generating a new-arrival notice. Marking a message read clears its highlight.
- Clicking or keyboard-activating an unread message marks it read. Clicks on its action buttons keep their own behavior and do not trigger the message-level read action.
- Marking a message unread updates its read state and visual highlight immediately after save. The top-bar bell navigates to Messages and focuses the latest highlighted message.
- Message actions now have clearer visual hierarchy: the importance control uses a quiet blue tint and Delete has a subtle red border.
- Removed the redundant total/unread count pills from the Messages heading; the filter tabs retain their counts. The compact new-message preview sits behind the mobile navigation drawer/backdrop so it cannot cover the menu.
- `database.rules.json` requires published queries for public collections and allows anonymous message creation without message reads; `/skills` stays admin-only and visitors query `/publicSkills`. Sarthak supplied the live rules and reports publishing them; he confirmed Skills and Certificates now show publicly. Still verify hidden-item access, certificate/education media access, admin writes and a real contact submission/inbox sync. The supplied `/profile` and `/media` reads remain public.
- `npm test` passes 46 tests and `npm run build` succeeds with the non-blocking large-chunk warning (508.52 kB minified, 126.53 kB gzip). Firebase Rules Emulator/CLI and browser access are unavailable here, so signed-out page behavior, live permissions, message submission, and admin inbox actions still need verification after the rules are published. Do not use real visitor messages until that check is complete.
- Public Skills and Certificates plus their rules/client changes were committed as 4f55ce5. `PROJECT_HANDOFF.md` remains local and ignored. Do not deploy or change Firebase rules without Sarthak's request.

## Stage history

### Stage 0 — Setup
- Created project setup notes.

### Stage 1 — Project foundation
- Created public and admin Vite entries, Firebase configuration and a connection test.

### Stage 2 — Admin sign-in
- Added persistent sign-in, password reset, friendly errors and a placeholder dashboard.

### Stage 3 — Dashboard shell
- Added authenticated hash navigation, active-page state, count badges, logout and a mobile sidebar menu.

### Stage 4 — Reusable controls
- Added shared form controls, image processing, database helpers, a component demo route and an admin error boundary. The demo does not write data.

### Stage 5 — About profile
- Added profile text editing at /profile, validation, save feedback and unsaved-change handling.

### Stage 6 — Social links and images
- Added profile photos and ordered social link management with validation and CRUD actions.
- Stage 6b added transparent image processing, the hero cutout and more link types.
- Stage 6c added optional custom link icons and built-in and first-letter fallbacks. Raster icons resize for display. SVG icons are rendered as image sources. The hero cutout stores the full image only.

### Stage 7 — Resume
- Added PDF upload and HTTPS link sources. PDFs are checked for type and signature and limited to 2 MB. Saved PDF and link sources can be managed independently, with one active source.
- Added preview, removal confirmation, PDF download and a configurable download filename. A Resume social link uses the saved source.
- Source selection changes the saved active source only when saved or explicitly made active. The default PDF download name uses the profile name and a Resume suffix.

### Stage 8 — Skills
- Added skill groups and nested items with names, notes, optional icons, ordering, visibility, editing and deletion.
- Added direct skill creation with a default group when needed. Compact rows and action menus support narrow screens.

### Stage 9 — Project management
- Added the project list, details, shared add/edit form, confirmed deletion and publication and featured controls.
- Added required name, summary and technologies, a 250-word summary limit, optional links, problem and solution fields, and key features.
- Added logos, screenshots and architecture/workflow galleries with captions and ordering. Older single diagrams are supported when editing. Technology suggestions use saved Skills and the built-in logo pack.
- The editor checks required fields and optional web URLs. Summaries are limited to 250 words, images to 10 MB each and serialized project writes to 12 MB. Screenshots support bulk selection and captions; diagrams use individual controls.
- Original images are preserved. Gallery thumbnails use WebP with PNG fallback and do not enlarge images. Photo, screenshot and logo presets use maximum widths of 1400, 1800 and 256 px. Custom icons retain original bytes. Raster images can be up to 5 MB and SVG up to 200 KB.
- Local MP4 uploads were available during development. They were subsequently removed from the editor because large saves were slow. Existing video data remains readable until removed or replaced by a hosted link.

### Stage 10 — Projects workspace and polish
- Added responsive project cards, search, visibility filters, direct actions, a dismissible menu and an arrangement view with drag and position controls. Saved order also applies to public projects and featured projects.
- Added shared project presentation, compact galleries with image previews, side-by-side diagrams on wider screens and a dedicated optional video section. Playback now waits for the viewer to press Play.
- Added local draft recovery, Clear form, bounded save waits, shared reads and changed-field saves. Improved project artwork, technology badges and source links.
- Project actions wait up to 20 seconds. Reads wait up to 30 seconds, and Projects and Skills share a 30-second read cache.
- Stage 9 was committed as 95b7a6e. Stage 10 was committed as a49c086. Later refinements are described above and below.

### Repository and build follow-up
- Checkpoint 0e5920b recorded the previous build and project form changes and generated-file removals. Resume loading and new image sizing were changed afterward. The build and 22 tests passed. Browser verification of resume loading and visual image quality remains.
- The local handoff is ignored by Git. Documentation and ignore rules were recorded in 38d0f87. Generated-file cleanup was recorded in 3a6297c. Dependencies and build output remain on disk and are ignored.
- Configured Vite to build both index.html and admin.html. Preview served both pages and their directly referenced assets with HTTP 200. The in-app browser timed out on the preview port, so that check did not verify rendered interaction.
- Added page titles, the admin noindex tag, npm test and the local HTTP-compatible ID helper. The build and 22 tests passed.

### Stage 11 — Education management
- Added college, university, degree, branch, studying/completed status, optional semester, dates, result, description and college logo.
- Entries can include a degree image. A separate option controls whether visitors can open it in details. The image loads on demand.
- Education entries use /education/<id>. Original logo and degree images use /educationMedia/<id>/logo and /educationMedia/<id>/certificate. The list stores a small logo preview.
- Stage 11 was committed as 1bf1a9f. Live database saving and phone interactions were not independently verified at that time.
- Verification passed 33 tests and the production build. The existing chunk-size warning remains.

### Stage 12 — Certificates and shared Technology library
- Added certificate management with add/edit/delete, publish, search, visibility filters and manual ordering. Certificate records use /certificates/<id>; full logos and certificate images use /certificateMedia/<id>/logo and /certificateMedia/<id>/image.
- Certificates can reference saved Skills by stable IDs and include optional descriptions, dates, credential IDs, verification links, logos and certificate images. The details dialog has an enlarged image preview and separate verification action.
- Added a private searchable technology catalog at /technologyLibrary/<id>. Projects, Certificates and Skills share technology suggestions; catalog entries remain private unless added to public Skills.
- Education uses “Unpublished” for unpublished records and “Hidden from portfolio” when a degree certificate is not shown.
- 37 automated tests and the production build pass. Sarthak checked the phone certificate layout and confirmed it looks good. Live database workflows remain for manual verification.

### Stage 13 — Public contact form and admin inbox (in progress)
- Added a responsive public Get in touch form with name, email, optional subject and message fields, validation, double-submit protection and status feedback.
- Added visitor message records at `/messages/<id>` with name, email, subject, message, server timestamp and unread flag.
- Added a live admin Messages inbox with total/unread counts, search, read-state filters, newest-first ordering, email copy, read/unread controls and confirmed deletion. The navigation badge shows the unread count.
- Redesigned only the message display as a simple single-column list at every size. Each entry shows sender/email, subject, message body and then the existing read/unread, important and delete actions. Copy and timestamp remain beside sender details. The heading, count badges, search and filters were left untouched.
- Added message validation, ordering and read/search/filter tests. Current automated checks: 42 tests pass and production build succeeds with the existing large-chunk warning.
- At the Stage 13 checkpoint, database rules were unchanged. Stage 14 later updated the local rules file; it is still not published to Firebase. Message privacy and submission therefore remain unverified until those rules are published and checked.
- Remaining Stage 13 live checks: verify public submission, visitor read denial, admin live sync and message actions after publishing the local rules. Do not commit until Sarthak asks.

### Stage 14 — Published public Skills and Certificates (in progress)
- Added published-only public collection queries for Projects, Links, Education and Certificates. Public Skills reads from the flat `/publicSkills/<id>` projection.
- Admin skills can be individual or assigned to optional groups. Existing nested records and certificate skill references are preserved; opening Skills reconciles visible records into the flat public feed, and subsequent group/skill changes update both paths.
- Added public Skills chips with optional group headings and a horizontal Certificates list with details, verification link, related published skills and on-demand certificate image loading.
- Local rules keep `/skills` admin-only and allow a published query on `/publicSkills`. Sarthak later supplied these rules and reported publishing them; he confirmed public Skills and Certificates became visible. Full live rules checks remain outstanding.
- Current automated checks: 46 tests pass; build succeeds with the non-blocking large-chunk warning.

## Files

- src/admin/EducationPage.jsx — Education editor and management.
- src/shared/education.js, EducationCard.jsx and PortfolioEducation.jsx — Validation and compact public presentation.
- tests/education.test.js — Education validation and display tests.
- src/admin/CertificatesPage.jsx and src/shared/certificates.js — Certificate management and validation.
- src/admin/MessagesPage.jsx, src/shared/ContactForm.jsx and src/shared/messages.js — Admin inbox, public contact form and message validation/normalization.
- src/shared/skills.js, PortfolioSkills.jsx and PortfolioCertificates.jsx — Published skill projection and public Skills/Certificates sections.
- database.rules.json — Local Realtime Database rules; publish and validate them in Firebase Console before relying on live access controls.
- src/admin/components/TechnologyPicker.jsx, TechnologyLibrary.jsx and src/shared/technologyCatalog.js — Shared technology suggestions and private catalog.
- tests/certificates.test.js — Certificate validation and data tests.

- index.html and admin.html — Public and admin HTML entries. vite.config.js includes both in the production build.
- package.json — Dev, build, preview and test commands.
- src/main.jsx — Public entry, profile title and social links.
- src/admin.jsx — Sign-in and hash-routed dashboard shell.
- src/admin/AboutPage.jsx and ResumeSection.jsx — Profile, links, photos and resume management.
- src/admin/SkillsPage.jsx — Skill groups and items.
- src/admin/ProjectsPage.jsx and ProjectForm.jsx — Project workspace and editor.
- src/admin/projectDraftStore.js, projectChanges.js and projectSave.js — Local drafts, changed fields and bounded save waits.
- src/admin/components/ — Shared controls, dialogs, toast, image and icon pickers, link icons and skill action menus. DemoPage.jsx provides the component demo route.
- src/shared/ProjectPresentation.jsx, ProjectGallery.jsx, ProjectVideo.jsx and PortfolioProjects.jsx — Shared project display and public project lists.
- src/shared/projectOrder.js, projectMedia.js, projectVisibility.js, projectVideo.js and technologies.jsx — Ordering, galleries, visibility, video URLs and technology icons.
- src/shared/db.js, readCache.js, firebase.js and firebase-config.js — Database helpers, cached reads and Firebase initialization.
- src/shared/createId.js — Local ID generation with browser fallbacks.
- src/shared/styles.css — Shared responsive styles. tests/ contains the Node test suites.
- PROGRESS.md — Tracked project history. PROJECT_HANDOFF.md — Local, Git-ignored working instructions and current handoff.

## Database paths

- /profile — Name, headline, tagline, about, location, email, phone, open-to-work fields and photoThumb.
- /profile/resume — Active mode, link, fileName, size, downloadName and timestamps.
- /media/profilePhoto and /media/heroCutout — Profile photo and optional hero image.
- /media/resume — Uploaded PDF data URL.
- /links/<id> — Type, label, URL, published, order and optional iconData.
- /skills/<groupId> — Name, order, published and items.
- /skills/<groupId>/items/<id> — Name, note, iconData, order and published.
- /certificates/<id> — Certificate details, linked skill IDs, publication status and order.
- /certificateMedia/<id>/logo and /certificateMedia/<id>/image — Full certificate artwork.
- /technologyLibrary/<id> — Private custom technology names and icon data for shared picker suggestions.
- /messages/<id> — Visitor-submitted contact fields, server timestamp and unread flag. Access depends on a future database rules update; current rules do not safely isolate this path.
- /projects/<id> — Name, summary, description, problem, solution, technologies, technologyIcons, demoUrl, sourceUrl, published, featured, order and updatedAt.
- /projects/<id>/logo, screenshots, architectureImages and workflowImages — Project artwork and ordered image entries with captions. Older architecture and workflow fields can still be read.
- /projects/<id>/features and videoUrl — Feature lines and optional hosted video. Older videoFile data is supported.
- /test — Historical connection-test value, no longer written by the admin page.

## Verification

Run npm test and npm run build. Check both entries with npm run preview. Use npm run dev for local development. Verify project editing, visibility, ordering and playback manually on desktop and a 320 px screen. For phone testing, use the network URL printed by Vite and check image saving and draft recovery. A timed-out save may still finish, so check the result before retrying.

- Photo Inspect now shows stored file details without opening the full image. Regular preview remains unchanged. 109 tests and build passed; known chunk warning. Visual behavior not verified.

## About & Links resume display
- Removed photo Inspect. The active resume shows Link or PDF with Preview; other saved sources remain accessible.
- Tests and build pass with the known chunk warning. Visual behavior not verified. No commit made.
