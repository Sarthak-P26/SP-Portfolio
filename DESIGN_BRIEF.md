# Admin redesign brief: "Vermilion Lab"

## Goal
A clean, premium, calm but bold and techy admin that feels personal to Sarthak (AI & Data Science student building web apps). Light and dark themes. One accent colour (vermilion). Not playful, not rainbow, not blue-and-black.

## Global rules (every stage)
- Nothing that exists today is removed or changes behaviour: every page, field, button, label, route and feature stays. Only the look changes, plus three requested additions: a theme switch, a living Dashboard hero, and restyled charts (same data).
- Small stages. End each stage with: what changed, how I can check it on desktop and phone, and anything you could not verify. Commit only when I say "stage passed, commit". Keep PROGRESS.md and PROJECT_HANDOFF.md updated.
- Works down to 320 px with no overlapping buttons; visible keyboard focus; contrast at least 4.5:1 for text (3:1 for large text and UI parts) in both themes.
- Simple, beginner-readable code. Every colour, font, size, radius, shadow and motion value comes from design tokens (CSS variables) in one place. New dependencies only: @fontsource fonts and lucide-react icons. Charts are custom (canvas or SVG) to keep the bundle small.
- Stored images are never recompressed or resized; only their display changes.
- Do not touch database.rules.json, Firebase config, auth/session behaviour or deployment. The admin still opens on the Dashboard after a fresh sign-in. The login screen is out of scope for now.

## Colours (tokens)
Light: canvas #F6F4EF, surface #FFFFFF, ink #1C1B19, muted #77736B, hairline #E7E3DA, hover #F0EDE5.
Dark: canvas #0E0D0C, surface #171615, ink #F3F1EC, muted #9A958B, hairline #2B2926, hover #1F1D1B (warm near-black, never navy).
Accent vermilion #F35B27 in both themes; accent-soft = accent at 10% (light) / 14% (dark); accent hover #FF6F42; accent text on light surfaces #C23F12, on dark #FF8A5E; text ON accent is always dark ink #1A1816 (never white).
Status colours stay separate and muted: success green, warning amber, danger red (Delete, errors), each with light and dark values.
Vermilion is rare: active nav marker, primary buttons, attention items (unread dots, count badges), focus rings, chart/gauge accents, hero network. Never large solid backgrounds (soft tints only).

## Type, shape, icons
- Space Grotesk 500/700 for headings and big numbers; DM Sans for body; JetBrains Mono for small labels, eyebrows, counts, dates, IDs. Install with @fontsource (no external font requests), with fallbacks. One type scale.
- Radius: cards 12px, buttons/inputs 8px, badges/chips 6px. 1px hairline borders, almost no shadows. Generous spacing.
- One icon set (lucide-react). Replace text arrows and glyphs with icons.

## Components (same everywhere)
- Buttons: primary (accent fill, dark text), secondary (surface + hairline), ghost, danger, icon-only (32px square). Hover: primary lightens and lifts 1px, secondary border turns ink. Press: scale .97. Focus: 2px accent ring with offset.
- Cards lift 2px and their border mixes 50% accent on hover. Badges (Published, Unpublished, Admin only, New, Featured) are small mono tags with a status dot. Inputs, selects, textareas, toggles, file choosers (chosen file name shows inside the box), tabs (accent underline), filter chips, search boxes, dialogs, toasts, empty states, skeleton loaders: restyled once and reused.
- One shared page header on every page: mono eyebrow, title (same size everywhere), subtitle, actions area. Today they differ per page.
- Sidebar: icon + label; hover tint; active item has accent-soft background and a 3px accent marker on the left edge; keep count badges, every nav item and both Logout buttons. Top bar: mono breadcrumb, theme switch, bell with count, email, Log out.
- Dialogs scale in on desktop and become bottom sheets on phones.

## Dashboard (keep every current feature)
12-column bento grid: hero (full width); four stat tiles (Visitors last 7 days with sparkline; Unread messages tinted with dot and Open inbox link; Published projects with block meter; Portfolio readiness with tick-ring); Visitors chart (8 cols) with Total / vs previous / Best day and 7 days / 30 days / Year tabs; Next steps (4 cols) with progress, Publish/Fix buttons and Completed list; Content overview as block meters (one block per item, filled = published, outline = hidden, with link to each section); Inbox pulse. Dashboard cards carry numbered mono labels (01 / VISITORS). Header keeps Open site and Add buttons and a bigger profile photo.
- Hero: canvas with a dot grid (every 18px, 9% ink), about 18 slowly drifting accent nodes in the right 55% only, thin links under 76px, nodes near the cursor grow and link to it, a thin vertical scan line crossing every 7s with a soft trail; accent viewfinder corners; mono eyebrow with a pulsing LIVE pill; greeting typed once per session with a blinking caret.
- Area chart: smooth curve (bezier with horizontal control points at midpoints), gradient fill accent 30% to 0, 3 dashed hairline gridlines, hover shows a dashed vertical line, a ring dot and a mono tooltip; changing range redraws with a 700ms left-to-right reveal.
- Tick-ring: 60 ticks on a ring (radius 38 to 47 in a 100 box); round(percent x 0.6) ticks in accent; fills tick by tick (~18ms each).

## Motion (balanced, calm)
Page change fade-and-rise ~200ms; cards enter with a short stagger; numbers count up; skeleton shimmer instead of spinners; bell wiggles once on a new message. Animate only transform and opacity, 150-400ms. Canvas pauses when the tab is hidden or the hero is off-screen, caps pixel ratio, uses fewer nodes on phones. prefers-reduced-motion: still frame, no movement. Never put moving backgrounds behind forms or text being edited.

## Phone
Sidebar stays a drawer. Section tab bars stay fixed at the top while scrolling. Dashboard becomes a single column: hero, tiles (2 per row), Visitors, Next steps, Inbox, Content.
