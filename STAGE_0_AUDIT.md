# Stage 0 code audit

## Current organization
- Most shared/admin styles are in `src/shared/styles.css` (113.51 kB emitted CSS in baseline build). It includes global admin shell, form, page and responsive rules.
- Dashboard styles are split between `src/admin/dashboard/tokens.css`, `primitives.css` and `dashboard.css`. The dashboard token file has its own blue/gray palette, separate from the global variables.
- About-specific styles are imported from `src/admin/aboutSections.css`; reusable form and overlay components live in `src/admin/components/`.
- Shared CSS variables exist, but many colors remain hardcoded in CSS, and a small number of components use inline styles for computed geometry or presentation. Existing fonts are Arial/system fallbacks. Current dependencies include `react-icons`; the brief’s font/icon dependencies are not installed.

## Routes and section state
`src/admin.jsx` owns authenticated routing in `DashboardShell`. It reads/writes hash routes such as `#/dashboard` and `#/projects`, holds the current `route` React state, maps routes to lazy-loaded page components, and derives `sectionRoute` for nested add routes. The initial/unknown route resolves to Dashboard. Pages mount inside `.page-content` under a `Suspense` boundary. Unsaved certificate/About changes can guard route changes.

## Shell
The top bar and sidebar both live in `DashboardShell` in `src/admin.jsx`. The sidebar renders the `adminPages` array and live project/certificate/unread counts. It includes a mobile drawer with backdrop, Escape handling and swipe handling, and its own Logout button. The top bar shows email, message bell/count and Log out. The theme switch and breadcrumb requested by the brief do not exist yet.

## Dashboard chart
`src/admin/dashboard/VisitorsCard.jsx` handles range selection and summary presentation. `VisitorBars.jsx` builds an SVG bar chart, measures chart dimensions from CSS custom properties, draws gridlines/bars/labels, and supports pointer hover and left/right keyboard inspection with a tooltip. Data aggregation and labels are in `visitorAnalytics.js`; live data is supplied by `useDashboardData.js`. This means the requested restyle can preserve data logic while replacing chart geometry/presentation.

## Higher-risk restyle areas
- Global selectors and the large `styles.css` affect both admin and public portfolio surfaces; scope new rules carefully.
- The admin shell combines route state, mobile drawer gestures, notification state and unsaved-work guards in `src/admin.jsx`; keep behavior isolated from visual changes.
- Project, About, Education and Certificate forms handle uploads, original image bytes, draft state and confirmation flows; change presentation without changing processing or persistence.
- Dashboard uses several independently loading Firebase data widgets. Preserve loading/error/empty states and existing analytics while changing card layout/chart rendering.
- CSS specificity is broad in places and dashboard tokens intentionally differ from global tokens; consolidate carefully and check narrow widths and both themes.

## Baseline verification (Stage 0)
- `npm test`: passed, 109 tests, 0 failures.
- `npm run build`: passed with Vite 6.4.6; 141 modules transformed.
- Largest emitted JavaScript chunk: `styles-DZRNdZKQ.js`, 510.40 kB (127.28 kB gzip). Vite reports that this chunk exceeds 500 kB.
- Largest CSS output: `styles-D6xeKAlc.css`, 113.51 kB (17.74 kB gzip).
- No UI, behavior, data, route, Firebase rules, configuration or deployment changes were made during Stage 0.

## Proposed stages
1. Foundation: design tokens, locally installed fonts and persistent theme switch.
2. Shared components: buttons, fields, toggles, badges, tabs, dialogs, toasts, empty/loading states.
3. App shell: sidebar, top bar, shared headers, responsive drawer.
4. Dashboard: hero, KPI tiles, chart and existing dashboard widgets.
5. Projects.
6. Skills and Education.
7. Certificates and Messages.
8. About & Links.
9. Motion polish and reduced-motion behavior.
10. Final QA: feature inventory, contrast, keyboard focus, desktop and 320px phone layouts in both themes.

Order retains all user-requested areas and separates the dashboard chart/hero work. Begin Stage 1 only after review of this Stage 0 package.

## Stage 1 update
- Added `src/admin/design-tokens.css` as the central light/dark palette, typography, spacing, radius, border, shadow and motion token source. Existing global and Dashboard token aliases now resolve to it.
- Added local font assets through `@fontsource` packages and `lucide-react` for the theme control.
- Added a pre-paint theme script in `admin.html`; the first visit follows `prefers-color-scheme`, and manual choices persist in localStorage.
- Added base admin canvas/text/focus/scrollbar/selection/reduced-motion styles and a 32px sun/moon button in the top bar.
- Updated the Dashboard contrast check to read the central tokens. Light muted text uses a darker accessible alias because the brief’s exact muted color (#77736B) measures 4.29:1 against its canvas, below the brief’s 4.5:1 text target; the requested muted token itself remains unchanged.
- Current validation: 109 tests pass and production build passes. Existing Vite large-chunk warning remains (510.40 kB JS, 127.28 kB gzip).

## Stage 2 update
- Added reusable `Button`, `Badge`, `SearchField`, and `PageHeader` components. `PageHeader` is ready for Stage 3 migration.
- Added `src/admin/components/components.css` for shared admin controls, form states, radio cards, file chooser, tags, chips, tabs, progress, menus, card hover, dialogs, toasts, empty states, skeletons and the component showcase layout.
- Reused SearchField on projects, certificates, messages and technology library search.
- Replaced admin reorder arrows, close/remove glyphs, menu ellipsis and external-link arrows with Lucide icons; retained aria labels and preserved/added titles.
- Expanded the component demo route with both themes and examples for all requested controls, loading/disabled/error states, modal, confirmation and toast interactions.
- Validation: 109 tests passed, production build passed and `git diff --check` is clean. Vite’s large chunk warning remains at 513.72 kB JS (128.67 kB gzip).
- Visual browser/320 px check could not be completed: the browser security origin gate declined access to `http://localhost:5173`; no retry was attempted.
