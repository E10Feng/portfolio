# Portfolio "Floating Island" Redesign (Solarpunk Day / Biopunk Night)

Reference mockup: [`mockups/2026-12-03-floating-island.html`](mockups/2026-12-03-floating-island.html). Open it in a browser; it's the visual source of truth for this doc.

## Current State

The site is the "Cinematic Terminal": a VS Code tab parody (`ETHAN.md` / `PROJECTS.md` / `RESUME.md` / `CONTACT.md`) on true black + orange, with a boot sequence, scanlines, particle field, glow cards, border-beam CTAs and glitch transitions. It's intentional and the code is clean, but the "editor" is a costume (it can't be used), the effects are stacked add-ons rather than one idea, and the look is shared with thousands of dark dev-terminal portfolios. It also buries the most distinctive thing about Ethan (computational biologist → AI engineer, NASA, RediMinds, 7× NCAA All-American) under monospace frontmatter. Mobile is a fixed four-tab header over a wall of mono text.

Two earlier directions were explored and rejected in this session: a flat "scientific journal + reaction-diffusion" page (too minimal/abstract) and a "painted parallax world" (not unique enough, depended on generated art).

## Aesthetic Direction

**A floating island you explore.** The home page is a single 2.5D isometric diorama, a chunk of earth floating in the sky with roots dangling beneath it. Each building on it is a section of the site; tap one and the camera flies in while that section's content slides out beside it. The rendering language is the "2.5D icon" style: crisp isometric geometry, soft two-stop gradient faces (light top, mid left, dark right), glassy highlights, toy-like proportions, all drawn in code with zero image assets. By **day** it's solarpunk: sky-blue to warm-cream sky, lush grass, glass greenhouse pods, a solar canopy, a waterfall. By **night** it's biopunk: the same island *mutates*. Shelf fungi sprout from the tower, roots strangle the lab, neon banners hang from the giant mushroom, amber sap bleeds from the soil, red blooms glow, spores drift under an aurora. The memorable thing: **a portfolio you can walk around, that grows a second, stranger life after dark.**

## World Map: Buildings → Sections

| Building | Section | Content source | Day | Night mutation |
|---|---|---|---|---|
| **Pod Tower**: stacked glass greenhouse pods on a spine, wind turbine on top | Work | `src/data/projects.ts` (all, newest first) | Clear glass, green bushes, spinning turbine | Bracket fungi on every pod, glowing green vine climbing the front, mushrooms crowning the top, warm window light |
| **Field Lab**: building + satellite dish (NASA nod) + two bioreactor tanks | Experience | `src/data/resume.ts` | Cream walls, orange roof, bubbling green tanks | Roots wrap the walls and roof, magenta `BIO·LAB` neon sign (flickers), red blooms at the door, tanks glow |
| **Spore Library**: giant red mushroom with a door, lanterns, banner pole | Writing | `src/content/thoughts/*.md` | Red cap with white spots, paper lanterns | Cap turns cyan and glows, neon banners (`SPORE·NET`, `NOTES`, `THINK·GROW`), spores rising |
| **Lap Pool**: four-lane pool, starting blocks, solar canopy, a swimmer doing laps | About | new `src/data/about.ts` | Blue water, shimmer lines | Bioluminescent algae bloom, ripples, a root creeping up the canopy |
| **Post**: mailbox with a flag and a floating paper plane | Contact | new `src/data/contact.ts` | Paper plane bobbing | Plane becomes a glowing moth, a lantern lights |

Ambient world (not clickable): trees, small mushrooms, paths and a central plaza, a stream feeding a waterfall off the front edge, layered soil strata, a rocky underside with dangling roots, drifting clouds (day), stars, aurora, mist and spores (night).

## Typography

- **Display: Bricolage Grotesque** (variable `opsz`, `wght`; used at 700–800). Chunky, slightly quirky grotesk that matches the toy-like 2.5D world without being cartoonish. Name, panel headings, building labels.
- **Body: Instrument Sans** (400–600). Clean and narrow; panel copy and detail pages.
- **Labels: IBM Plex Mono** (500, uppercase, `letter-spacing: .1–.12em`, 9.5–11px). Section kickers (`POD TOWER · WORK`), dates, tags, status chip, hint line.
- **Scale:** name `clamp(26px, 5cqw, 40px)` 800 / `-0.03em`; panel h2 `28px` 800; item titles `15.5px` 700; body `14px/1.5`; building tags `13px` 600 + `9.5px` mono kicker.
- Loaded with `next/font/google`. Syne, DM Sans and Fira Code are removed.

## Color Palette

Semantic tokens on `[data-theme]` in `globals.css`. Both the SVG scene (via `stop-color: var(--x)` on gradient stops, `fill: var(--x)`) and HTML read the same tokens, so a theme switch is one attribute change and everything cross-fades (`.7s`).

| Token | Day (solarpunk) | Night (biopunk) | Role |
|---|---|---|---|
| `--sky1` / `--sky2` | `#BFE6FF` / `#FFF1DC` | `#090E24` / `#22134A` | Radial sky backdrop |
| `--grass1` / `--grass2` | `#A6E57F` / `#55BD6E` | `#1F6A5E` / `#0F3F43` | Island top |
| `--soilL1..R2` | `#E0A46B → #85502F` | `#43305A → #1B1229` | Island sides |
| `--rockL1..R2` | `#9A8AA3 → #4A3D58` | `#2E2550 → #110C24` | Underside |
| `--glass1` / `--glass2` / `--edge` | `rgba(235,250,255,.9)` / `rgba(140,210,240,.6)` / `#FFF` | `rgba(90,255,235,.32)` / `rgba(30,110,150,.4)` / `#6FFFF0` | Pods, tanks |
| `--wallL1..R2`, `--roof1/2` | cream `#FFFDF8 → #C6BBA7`, `#FFC47A → #FF9C5B` | slate `#2E3A5C → #182036`, `#FF5FB0 → #C23A8A` | Lab |
| `--cap1` / `--cap2` | `#FF8C78` / `#E0453E` | `#7DFFF2` / `#1FBFB8` | Mushrooms |
| `--water1` / `--water2` | `#8FE3FF` / `#3AAFE6` | `#4E7BFF` / `#1B2A8F` | Pool, stream, waterfall |
| `--win` | `#CDEBFF` | `#FFD36B` | Windows, lanterns |
| `--glow` | `#7CF08C` | `#B8FF4A` | Bioreactor fluid |
| `--root` | `#9A7656` | `#6FFFF0` | Roots |
| `--accent` | `#FF7A59` | `#FF4FA3` | Kickers, flags, starting blocks, hover borders |
| `--ink` / `--ink-dim` | `#1E2B3A` / `#5A6B7D` | `#EAF6FF` / `#9DB2CB` | Text (both ≥ 4.5:1 on panel) |
| `--panel` / `--panel-line` / `--chip` | `rgba(255,255,255,.84)` / `rgba(255,255,255,.95)` / `rgba(255,255,255,.6)` | `rgba(14,18,42,.84)` / `rgba(111,255,240,.35)` / `rgba(20,26,60,.6)` | Glass UI |

Night-only neon set (biopunk signage, never body text): green `#8CFF6A`, magenta `#FF4FA3`, amber `#FFB13B`, cyan `#3EF2E0`, bloom red `#FF3B5C`, sap amber `#FFB13B`. Night glow = stacked `drop-shadow` filters, applied only under `[data-theme="night"]`.

## Motion & Animation

- **Camera fly-to (signature).** Clicking a building computes a fit transform from its bounding box and animates the scene group (`transform`, `.9s cubic-bezier(.65,0,.25,1)`); the panel slides in from the right, or from the bottom on mobile, `.15s` behind. `Esc`, `×`, or tapping the building again flies back.
- **Island idle.** Whole island bobs ±7px over 7s. Turbine spins, tank bubbles rise, the waterfall streams, pool shimmer lines run, the swimmer laps the pool, and the paper plane drifts.
- **Hover/focus.** The building lifts 7px with a soft drop shadow by day or a cyan halo by night, and its label tag fades up. All labels show for ~3s on first load as a hint, then only on hover/focus.
- **Day → night mutation.** Palette cross-fades `.7s`. Night-only elements **grow in** (`scale(.15) → 1`, overshoot ease, origin at their base) with a staggered delay (~35ms each) so the island visibly sprouts. Day-only elements fade out. Night ambient: aurora drift, mist drift, spore particles (one canvas), neon flicker, sap drips, ripples, moth wings.
- **Reduced motion:** no bob, no idle loops, no particles; the camera jumps instantly; night elements appear without the grow animation.

## Layout & Composition

- **Home** = full-viewport stage. The island is centered and scaled to fit (`viewBox 0 0 1000 820`, `preserveAspectRatio` meet). Top-left: name + one-line role. Top-right: `open to roles` status chip + sun/moon toggle. Bottom-center: hint line (`tap a building to explore`).
- **Panel:** glass card, right side on desktop (`min(340px, 46%)`), bottom sheet on narrow (`≤ 600px` container, max-height ~55%). Kicker → heading → one-line intro → list of items (title, date/meta, one line). Items link to existing detail routes.
- **Below the island:** a compact, server-rendered **Index** strip listing every section and item as plain links. It doubles as the SEO surface, the no-JS fallback and the keyboard shortcut list.
- **Detail pages** (`/projects/[id]`, `/resume/[id]`, `/thoughts`, `/thoughts/[slug]`) are restyled into the same system: sky gradient backdrop, glass content card, Bricolage headings, a small isometric "vignette" of the parent building in the header (reusing the scene components at small scale), and a "← back to the island" link that returns to `/?at=<section>`.
- **URL state:** the open section is reflected as `/?at=work` (shallow, `history.replaceState`), so links are shareable and the back button works.

## Component Architecture

### Iso engine (`src/lib/iso/`)
- Pure functions: `project(x, y, z)`, `boxFaces(...)`, `cylinderPath(...)`, `domePath(...)`, `smoothPath(points)` (Catmull-Rom → cubic), `fitCamera(bbox, viewport, opts)`. Unit-tested with Vitest (node env, existing pattern).
- `src/components/island/primitives/`: `<IsoBox>`, `<IsoCylinder>`, `<IsoDome>`, `<Bush>`, `<Tree>`, `<Shroom>`, `<Bracket>`, `<Bloom>`, `<Tendril>`, `<NeonText>`. Thin SVG wrappers over the iso lib, styled only through CSS vars.

### Scene (`src/components/island/`)
- `Island.tsx`: base body (rock, roots, soil, strata, grass, paths, plaza, stream, waterfall, ambient trees/mushrooms) plus base night mutations (sap, blooms, fungal trees, extra roots).
- One component per building: `PodTower.tsx`, `FieldLab.tsx`, `SporeLibrary.tsx`, `LapPool.tsx`, `PostBox.tsx`. Each renders its day geometry and a `<NightOnly>` group of mutations, and is wrapped by `<Hotspot section="work">` (role=button, `tabIndex=0`, aria-label, label tag, hover lift).
- `<NightOnly>` / `<DayOnly>`: wrappers applying the grow/fade classes and the stagger index.
- `SceneDefs.tsx`: all `<linearGradient>`/`<radialGradient>` defs bound to tokens.
- `IslandStage.tsx` (client): the SVG, camera state, open/close, keyboard (`Esc`, `Enter`/`Space`), `?at=` sync, bbox measurement (`getBBox` once after mount and on resize).
- `SectionPanel.tsx` (client): renders the active section's content from props passed down by the server page.
- `NightAmbience.tsx` (client): aurora + mist divs and the spore `<canvas>`, paused when hidden or day.
- `IndexStrip.tsx` (server): the plain-link index below the stage.

### Theme (`src/lib/theme.ts`, `ThemeToggle.tsx`)
- `resolveTheme(hour, override)`: localStorage override, else local hour 6:00–18:59 = day. Pure and tested.
- An inline pre-paint script in `layout.tsx` sets `data-theme` on `<html>` (no flash); `suppressHydrationWarning`.
- The toggle is a labeled button with `aria-pressed`.

### Data
- `src/data/about.ts`: three disciplines (Biologist / Engineer / Swimmer) with one line each, plus the pitch line. **Copy is a draft for Ethan to rewrite.**
- `src/data/contact.ts`: email, GitHub, LinkedIn, résumé PDF.
- `projects.ts`, `resume.ts` and the thoughts reader are unchanged. The home server component reads them and passes serializable section data to `IslandStage`.

### Removed
`VSCodeTabBar`, `TabContext`, `editor/*`, `HeroSection`, `FeaturedSection`, `BootSequence`, `bootSession` (+ test), `ScanlineOverlay`, `GlitchBurst`, `FloatingBubbles`, `ParticleField`, `kokonut/*`, `GlowCard`, `useGlowPointer`, `TransitionContext` / `ExpandOverlay` / `PageTransition` (replaced by camera fly-to on home and a simple fade on detail pages), and the `animejs` dependency.

## What We're Keeping

- All content data and its shape: `projects.ts`, `resume.ts`, `src/content/thoughts/*.md`, `ContentBlock` types. The add/update/remove project, resume and thought skills keep working unchanged.
- All routes and static generation.
- `motion` (panel/page transitions where useful), `motionPreferences` helper (+ test), `thoughts.ts` reader (+ test), `lucide-react` icons, metadata/OG setup (OG image regenerated as a still of the island).

## Implementation Notes

- **No new heavy deps.** Pure SVG + one 2D canvas. No three.js or WebGL. The scene is ~1 SVG of a few hundred nodes.
- **Server vs client:** the static scene geometry can render as a server component (deterministic, no `Math.random`; seeded where variety is needed); only `IslandStage`, `SectionPanel`, `NightAmbience`, `ThemeToggle` are client components.
- **Performance budget:** no layout thrash in animation loops; spore canvas capped at 60 particles and paused off-screen or in the day theme; CSS animations only on `transform`/`opacity`/`stroke-dashoffset`. Night `drop-shadow` filters are the main cost, so keep them on small groups and check on a mid-range phone.
- **Accessibility:** every hotspot is a focusable button with a descriptive label; panel is `aria-live="polite"` and focus moves into it on open and back to the hotspot on close; the scene SVG has `role="group"` + label; decorative layers are `aria-hidden`; the Index strip gives full access without the island; contrast ≥ 4.5:1 for all text in both themes.
- **Mobile:** island fits width; labels stay visible longer on touch (no hover); panel bottom sheet with drag-to-dismiss as a stretch goal; camera zoom factor reduced on narrow screens.
- **Testing:** Vitest for `iso` math, `fitCamera`, `resolveTheme`, section data mapping. Manual and browser verification of both themes, keyboard nav, reduced motion, and mobile width before completion.
- **Open items:** the Dribbble reference could not be loaded (bot wall), so if its rendering style differs from the mockup, adjust gradients/edges during implementation. Building "interiors" (e.g. scrolling through individual pods) are a future phase and out of scope here. Update `CLAUDE.md` architecture section when this lands.
