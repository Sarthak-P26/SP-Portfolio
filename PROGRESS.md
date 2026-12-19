# Project Progress

## Current state

- Back now dismisses admin dialogs, action menus, project editing and arrangement before leaving the section. Inline profile and add-project fields lose focus while keeping entered values. Real phone gestures remain unverified.

- Project previews and image viewers add a temporary history entry. Browser Back closes the top viewer while keeping the current page open. Phone swipe verification remains pending.

- The phone navigation drawer and backdrop now stay above project card controls and the editor footer. Background scrolling pauses while the drawer is open.

- Phone project actions open in a bottom sheet with larger buttons. The three-dot trigger retains a light background when touched.

- Phone layouts give project lists, editors and previews more breathing room. Screenshot grids use two columns in previews and gallery viewers fill the phone screen. Desktop styling is unchanged.

- Phone layouts use compact project cards, larger action targets and full-screen project previews. Desktop styling is unchanged. Physical phone verification remains pending.

- On narrow screens, Drive videos offer a clearly labeled link to Drive's viewer. Other supported players remain inline. Live phone playback needs verification.

- Demo videos show the supported host's embedded player or the native player directly, without requesting autoplay. The extra browser link is removed. Host permissions and player behavior still apply. Pointer-opened dialogs restore focus without a large card outline.

- Admin functionality covers profile, links, resume, Skills and Projects. Public project cards, featured projects, details and social links are a functional starting point.
- Projects supports editing, publishing, featuring, searching and arranging. New projects are admin only. Featured projects also appear in the public projects list.
- The full-page editor supports technologies, features, links, a logo and ordered image galleries. New screenshots and diagrams retain original bytes and use 480 px thumbnails in galleries. Existing images are unchanged. Video playback waits for user action. New local video uploads are unavailable, while older uploaded videos remain supported.
- Public resume PDFs load only when the visitor clicks Resume. The page shows a loading message and a retry message if loading fails.
- Project drafts restore locally and silently. Clear form removes them. Edits send changed fields only. A timed-out save may still complete.
- Vite builds both pages. The admin has a noindex tag, the public title uses the saved profile name, and npm test runs the tests.
- The last code verification passed 22 tests and the build. The site opened on a phone. Phone image saving remains unconfirmed.
- Education is the suggested next stage. Agree on scope before coding. Admin design and public design follow admin functionality.

- Admin project cards use a compact square logo beside the title. Wide artwork retains its aspect ratio.

- Profile text saves now update only edited fields, preserving separately managed resume and photo data. The current test run passed 24 tests and the build.

- New skills, groups and social links now append after the highest saved order, avoiding duplicate positions after deletions. Profile photo help now describes original image preservation.

- Public Resume now appears for a saved active source even without a social link. Vimeo unlisted hashes are preserved in embed URLs. Live playback remains unverified. Latest tests: 26 passed; build passed.

- Public resume links support older upload records without filenames. Hosted video players now open after pressing Play. Live playback remains unverified.

- Hosted playback now requests playback after the visitor presses Play. The latest run passed 27 tests and the build. Live provider playback remains unverified.

- Mobile navigation now has a separate close button and backdrop. Video frames fit their container, with native controls on phones. Visual phone verification remains.

- Mobile navigation uses one visible toggle. Project Save and Cancel stay fixed at the bottom on mobile. Visual testing remains.

- Video covers no longer reuse project screenshots. Hosted video errors can be worked around using the browser link. Provider playback in the VS Code preview remains unverified.

- Mobile video links open the video directly in the browser. Desktop retains the inline player.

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

## Files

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
- /projects/<id> — Name, summary, description, problem, solution, technologies, technologyIcons, demoUrl, sourceUrl, published, featured, order and updatedAt.
- /projects/<id>/logo, screenshots, architectureImages and workflowImages — Project artwork and ordered image entries with captions. Older architecture and workflow fields can still be read.
- /projects/<id>/features and videoUrl — Feature lines and optional hosted video. Older videoFile data is supported.
- /test — Historical connection-test value, no longer written by the admin page.

## Verification

Run npm test and npm run build. Check both entries with npm run preview. Use npm run dev for local development. Verify project editing, visibility, ordering and playback manually on desktop and a 320 px screen. For phone testing, use the network URL printed by Vite and check image saving and draft recovery. A timed-out save may still finish, so check the result before retrying.
