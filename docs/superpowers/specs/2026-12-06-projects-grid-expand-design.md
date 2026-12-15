# Projects: all-at-once grid + expand-in-place case study

## Intent
Visitors should see every project at a glance (today the desktop section pins
and shows one project per scroll step), and clicking a project should open a
detail view that feels distinctive, not a plain page.

## Goals
- All projects visible at once in a grid, on every screen size.
- Click → the card itself morphs into a full-screen case study over the page;
  closing shrinks it back into its card, so the visitor keeps their place.
- Shareable URLs: opening a project changes the address to `/projects/<slug>`;
  loading that URL directly opens the same case study.

## Non-goals
- No changes to the admin CMS or project data model.
- No new screenshots/content — uses what exists (cover/gallery from
  `config/projectImages.ts`, descriptions/tech/links from the API).

## Anti-goals
- Must not trap or confuse: Esc, close button, backdrop and browser Back all
  close it; focus is contained while open and restored after.
- Must not feel janky on mobile or for reduced-motion users.

## Approaches (picked: A)
- **A. Expand in place (picked).** Shared-element animation (Framer Motion
  `layoutId`) from card → full-screen overlay; URL synced via the router.
  Most memorable, keeps context. Cost: overlay needs focus/scroll handling.
- **B. Separate page + page transition.** Simpler, but feels like a normal
  website — rejected by the user.

## Design
**Grid ("bento")** — replaces the pinned scroller and mobile stacked cards.
- 1 column on mobile, 2 on tablet, 3 on desktop. The first (top-sorted)
  project is a large tile spanning 2×2; the rest fill around it.
- Card: cover image in a mini browser frame, `01`-style index, category chip,
  name, one-line description, up to 4 tech chips (+N).
- Hover (fine pointer only): slight 3D tilt, cover slow-zoom, cursor-following
  accent glow, "Open case study →" slides in.

**Case study overlay** — opened by clicking a card.
- The card's frame and cover morph into a full-width hero banner; then content
  staggers in: index + category, big title, tagline (short description).
- Sections: Overview (detailed description) · Tech stack (chips pop in) ·
  Screenshots (gallery with captions, horizontal snap-scroll; click to enlarge)
  · "How it's built" (the existing animated build-terminal) · Live / Code links.
- Footer: "Next project →" moves straight to the next case study.
- Close: ✕ button, Esc, Back. Page behind is dimmed + blurred, scroll locked.
- Reduced motion / direct URL load: simple fade instead of the morph.
- Tab title shows the project name while open.

**Routing**
- `/projects/:slug` renders the home page with that project's overlay open
  (replacing the current standalone `ProjectDetail` page, which is removed).
- Card click pushes the URL; closing goes back if the visitor came from the
  grid, otherwise replaces it with `/#projects`.

**Cleanup** — remove the now-unused pinned-scroll pieces
(`ProjectSlide`, `ProjectNavIndicator`, `ProjectMobileCard`,
`ProjectInfoPanel`, `useProjectScrollJourney`, `pages/ProjectDetail`).

## Left to the builder
Exact spacing, animation timings and easing; lightbox details; test coverage
(grid renders all projects; URL opens/closes the overlay; Esc closes).
