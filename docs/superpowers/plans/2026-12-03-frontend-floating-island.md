# Floating Island Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the VS Code "Cinematic Terminal" home with an explorable 2.5D isometric floating island (solarpunk by day, mutating biopunk by night) whose buildings open the site's sections, and restyle the detail pages to match.

**Architecture:** A pure isometric geometry library (`src/lib/iso/`) feeds server-rendered SVG components (island + five buildings, each with day geometry and a `NightOnly` mutation group). A client `IslandStage` wraps that SVG and owns interaction: delegated hotspot clicks, the camera fly-to transform, the section panel, and `?at=` URL sync. Theme is a `data-theme` attribute on `<html>` set before paint; every color in SVG and HTML comes from CSS custom properties, so switching is one attribute.

**Tech Stack:** Next.js 16 App Router, React 19.2, TypeScript, Tailwind CSS v4, `motion` (only where already useful), `lucide-react`, Vitest (node env; component tests via `react-dom/server` `renderToStaticMarkup`).

**Spec:** `docs/frontend-design/2026-12-03-floating-island-redesign.md`. **Visual source of truth:** `docs/frontend-design/mockups/2026-12-03-floating-island.html`, a working vanilla-JS prototype. Geometry, coordinates, gradients, CSS and copy are ported *from it*; line references below point into that file.

## Global Constraints

- No new runtime dependencies. Remove `animejs`. No three.js/WebGL; pure SVG + one 2D canvas.
- Fonts via `next/font/google`: **Bricolage Grotesque** (display, `--font-display`), **Instrument Sans** (body, `--font-sans`), **IBM Plex Mono** (labels, `--font-mono`, weights 400/500). Syne, DM Sans and Fira Code are removed.
- Scene: `viewBox="0 0 1000 820"`; iso constants `S = 30, OX = 500, OY = 240`; island grid 14×14; `project(x,y,z) = [OX + (x − y)·0.866·S, OY + (x + y)·0.5·S − z·S]`; ellipse radii `rx = r·S·1.2247, ry = r·S·0.7071`.
- Palette: exact day/night token values from the spec's Color Palette table (identical to mockup lines 11–41). Night-only neon: `#8CFF6A #FF4FA3 #FFB13B #3EF2E0`, bloom `#FF3B5C`, sap `#FFB13B`.
- Theme: `data-theme="day" | "night"` on `<html>`; localStorage key `island-theme`; default by local hour, **6:00–18:59 = day**.
- Motion values: camera `transform .9s cubic-bezier(.65,0,.25,1)`; panel `.6s` same curve, `.15s` delay; palette cross-fade `.7s`; night grow `scale(.15) → none`, `cubic-bezier(.34,1.56,.64,1)` `.9s`, per-group `--d` delay; hover lift `translateY(-7px)`; island bob ±7px / 7s; hint labels visible for 3200ms after load.
- Camera fit: `k = min(2.3, 560 / bbox.height, 520 / bbox.width)`; target point `[330, 430]` when stage width ≥ 600px, `[500, 300]` below.
- `prefers-reduced-motion: reduce`: no bob, no idle loops, no spores, camera and panel jump instantly, night elements appear without the grow animation.
- Text contrast ≥ 4.5:1 in both themes. All decorative SVG/canvas layers `aria-hidden`.
- Scene geometry is deterministic: no `Math.random()` in render (seeded or index-derived values only).
- Tests live beside source as `*.test.ts` / `*.test.tsx` (existing pattern: `src/lib/thoughts.test.ts`).
- Commit only the files a task touches (never `.claude/settings.local.json`). End every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Deep link `/?at=<key>` on first load opens that building; an invalid, uppercase, or empty value shows the plain island with no error. (Task 5 `parseAt` tests; Task 6 mount step)
2. localStorage unavailable (Safari private mode, blocked storage) → theme falls back to local hour, toggle still works for the session, nothing throws. (Task 2 `readOverride` test; init script wrapped in try/catch)
3. Resize or rotate while zoomed → camera refits to the new stage size and the panel moves between side and bottom sheet without closing. (Task 6 resize step + manual check in Task 9)
4. Keyboard-only use: Tab reaches buildings back→front (Work, Experience, Writing, About, Contact), Enter/Space opens, focus moves to the panel heading, Esc closes and returns focus to that building. (Task 6)
5. Touch devices (no hover) → building labels stay visible and a single tap opens the section. (Task 6 CSS `@media (hover: none)`)

---

### Task 1: Isometric geometry library

**Files:**
- Create: `src/lib/iso/project.ts`, `src/lib/iso/shapes.ts`, `src/lib/iso/camera.ts`, `src/lib/iso/index.ts` (re-exports)
- Test: `src/lib/iso/iso.test.ts`

**Interfaces:**
- Produces:
  - `type Point = [number, number]`
  - `const ISO = { S: 30, OX: 500, OY: 240, VIEW_W: 1000, VIEW_H: 820 } as const`
  - `project(x: number, y: number, z?: number): Point`
  - `ellipseRadii(r: number): { rx: number; ry: number }`
  - `pointsAttr(points: Point[]): string`: `"x,y x,y …"`, each number `toFixed(1)`
  - `interface BoxFaces { left: Point[]; right: Point[]; top: Point[] }`; `boxFaces(x, y, z, w, d, h): BoxFaces`. Left = the `y+d` face, right = the `x+w` face, top = the `z+h` face. Corner order as in mockup `box()` (lines 221–226).
  - `cylinderSidePath(x, y, z, r, h): string` and `cylinderTop(x, y, z, r, h): { cx: number; cy: number; rx: number; ry: number }`, matching mockup `cyl()` (lines 228–235)
  - `domePath(x, y, z, r, dh): string`, matching mockup `dome()` (lines 236–239)
  - `smoothPath(points: Point[]): string`: Catmull-Rom → cubic Bézier, matching mockup `smooth` (in the night section after line 370)
  - `interface BBox { x: number; y: number; width: number; height: number }`; `interface Camera { tx: number; ty: number; k: number }`
  - `const IDENTITY_CAMERA: Camera = { tx: 0, ty: 0, k: 1 }`
  - `fitCamera(bbox: BBox, opts: { target: Point; maxScale: number; maxW: number; maxH: number }): Camera`, where `k = min(maxScale, maxH/height, maxW/width)`, `tx = target[0] − (x + width/2)·k`, `ty = target[1] − (y + height/2)·k`
  - `cameraTransform(c: Camera): string` → `` `translate(${tx}px, ${ty}px) scale(${k})` ``

- [ ] **Step 1: Write failing tests** in `iso.test.ts`:
  - `project(0,0,0)` → `[500, 240]`; `project(0,0,1)` → `[500, 210]`; `project(14,0,0)` ≈ `[863.72, 450]` (`toBeCloseTo`, 2); `project(0,14,0)` ≈ `[136.28, 450]`.
  - `ellipseRadii(1)` ≈ `{ rx: 36.741, ry: 21.213 }` (3 dp).
  - `pointsAttr([[1,2],[3.456,4]])` → `"1.0,2.0 3.5,4.0"`.
  - `boxFaces(0,0,0,1,1,1).top` has 4 points and its first point equals `project(0,0,1)`; `.left[0]` equals `project(0,1,0)`.
  - `smoothPath([[0,0],[10,0],[20,0]])` starts with `"M0.0 0.0"`, contains exactly two `" C"` segments, and has no `NaN`.
  - `fitCamera({x:100,y:100,width:200,height:400},{target:[330,430],maxScale:2.3,maxW:520,maxH:560})` → `k = 1.4`, `tx = 330 − 200·1.4 = 50`, `ty = 430 − 300·1.4 = 10`.
  - `fitCamera` with a tiny bbox (`width:10,height:10`) clamps `k` to `2.3`.
  - `cameraTransform({tx:5,ty:-3,k:2})` → `"translate(5px, -3px) scale(2)"`.
- [ ] **Step 2: Run** `npx vitest run src/lib/iso`. Expected: FAIL (modules not found).
- [ ] **Step 3: Implement** the four files per the Interfaces block, porting formulas from the mockup.
- [ ] **Step 4: Run** `npx vitest run src/lib/iso`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add isometric geometry library`.

---

### Task 2: Theme system, tokens, fonts, toggle

**Files:**
- Create: `src/lib/theme.ts`, `src/lib/theme.test.ts`, `src/components/theme/ThemeToggle.tsx`, `src/styles/island.css`
- Modify: `src/app/globals.css`, `src/app/layout.tsx` (fonts, `<html>` attrs, init script, import `island.css`; leave existing providers in place, since Task 8 removes them)

**Interfaces:**
- Produces:
  - `type Theme = "day" | "night"`; `const THEME_STORAGE_KEY = "island-theme"`
  - `resolveTheme(hour: number, override: string | null | undefined): Theme`: valid override wins; otherwise `6 ≤ hour ≤ 18` → `"day"`, else `"night"`
  - `readOverride(storage: Pick<Storage, "getItem"> | undefined): Theme | null`: returns stored `"day"`/`"night"`, else `null`; **any thrown error → `null`**
  - `const themeInitScript: string`: self-contained IIFE source that does `try { … } catch {}` around reading localStorage, calls the same logic with `new Date().getHours()`, and sets `document.documentElement.dataset.theme`. Keep it in sync with `resolveTheme` (the test below checks behaviour).
  - `<ThemeToggle />` (client): button showing lucide `Moon` in day and `Sun` in night; `aria-pressed={theme === "night"}`, `aria-label` "Switch to night" / "Switch to day"; on click flips `document.documentElement.dataset.theme` and writes `localStorage` inside try/catch. Initial state is read from `document.documentElement.dataset.theme` in an effect (SSR renders the Moon icon).
  - CSS: theme tokens exist on `:root[data-theme="day"]` (also the `:root` default) and `:root[data-theme="night"]`; Tailwind aliases in `@theme inline`: `--color-ink`, `--color-ink-dim`, `--color-accent` (now `var(--accent)`), `--color-panel`, `--color-panel-line`, `--color-chip`, `--color-sky1`, `--color-sky2`.

- [ ] **Step 1: Write failing tests** in `theme.test.ts`:
  - `resolveTheme(6, null) === "day"`, `(18, null) === "day"`, `(19, null) === "night"`, `(5, null) === "night"`, `(0, undefined) === "night"`.
  - `resolveTheme(23, "day") === "day"`, `resolveTheme(12, "night") === "night"`, `resolveTheme(12, "bogus") === "day"`.
  - `readOverride({ getItem: () => "night" }) === "night"`; `readOverride({ getItem: () => "purple" }) === null`; `readOverride({ getItem: () => { throw new Error("SecurityError") } }) === null`; `readOverride(undefined) === null`.
  - `themeInitScript` behaviour: run it with `new Function("document","localStorage","Date", themeInitScript)` against a fake `document = { documentElement: { dataset: {} } }`, a `localStorage` whose `getItem` throws, and a `Date` stub whose `getHours()` returns 21. Expect `dataset.theme === "night"` and no throw.
- [ ] **Step 2: Run** `npx vitest run src/lib/theme.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement `src/lib/theme.ts`** per Interfaces. The init script must reference only `document`, `localStorage` and `Date`, so the test harness can inject them.
- [ ] **Step 4: Run** the test. Expected: PASS.
- [ ] **Step 5: Tokens + fonts.**
  - In `globals.css`, add the full day/night token sets (mockup lines 11–41, with selector `.w[data-theme=…]` → `:root[data-theme=…]`) and the Tailwind aliases above.
  - Set `body` to `background: radial-gradient(120% 90% at 50% 0%, var(--sky1), var(--sky2)) fixed; color: var(--ink)`, plus a `.7s` color transition.
  - Keep the legacy `--color-canvas/surface/surface-2/text/text-dim/border/border-bright` aliases for now; Task 8 deletes them.
  - Create `src/styles/island.css` by porting the mockup's scene CSS (lines 49–138: stars, clouds, stage, bob, `.hot`, `.tag`, glow classes, idle keyframes, `.n-only` / `.d-only`, aurora, mist, spores canvas, panel), rewriting `.w[data-theme="night"]` → `[data-theme="night"]` and `.w` → `.island-root`.
  - Add `@media (prefers-reduced-motion: reduce)` disabling all of the scene's animations and the `.n-only` transition.
  - Add `@media (hover: none) { .tag { opacity: 1; transform: none } }`.
- [ ] **Step 6: Layout.**
  - In `layout.tsx`, swap the fonts to `Bricolage_Grotesque` (variable `--font-display`, weights 400–800), `Instrument_Sans` (`--font-sans`) and `IBM_Plex_Mono` (`--font-mono`, weights 400/500).
  - Replace `className="dark …"` on `<html>` with `data-theme="day" suppressHydrationWarning`.
  - Inject `<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />` as the first child of `<head>`, and import `@/styles/island.css`.
- [ ] **Step 7: Verify:** `npx vitest run && npm run lint && npm run build`. Expected: all pass (old pages still compile).
- [ ] **Step 8: Commit** `feat: add day/night theme system, island tokens and fonts`.

---

### Task 3: SVG primitives and gradient defs

**Files:**
- Create: `src/components/island/primitives.tsx`, `src/components/island/SceneDefs.tsx`, `src/components/island/Mutation.tsx`
- Test: `src/components/island/primitives.test.tsx`

**Interfaces:**
- Consumes: everything from Task 1.
- Produces (all server-safe, no hooks; every prop that the mockup helper takes positionally becomes a named prop; optional `className`):
  - `<IsoBox x y z w d h left right top? topEdge? />`, where `left/right/top` are fill strings (e.g. `"url(#wallL)"`)
  - `<IsoCylinder x y z r h side top edge? className? />`
  - `<IsoDome x y z r dh fill className? />`
  - `<FaceL x0 x1 y z0 z1 fill className? />` and `<FaceR x y0 y1 z0 z1 fill className? />` (mockup `faceL`/`faceR`)
  - `<Bush x y z s? />`, `<Tree x y s? />`, `<Shroom x y s z? className? />` (default className `"glowc"`), `<Bracket at={Point} w h />`, `<Bloom x y z? s? />`, `<Tendril points={Point[]} width? />`, `<NeonText text x y z color size? />`. Each renders exactly what its mockup helper draws (lines 219–257 and the helpers declared right after line 370).
  - `<SceneDefs />`: `<defs>` with gradient ids `grass lipL lipR soilL soilR rockL rockR glassS glassT wallL wallR roof cap stalk water stone solar trunk leaf fluid fallG`, stops styled `stop-color: var(--token)` exactly as mockup lines 196–217.
  - `<NightOnly delay={number}>`: renders `<g className="n-only" style={{ "--d": `${delay}s` }}>`. `<DayOnly>`: renders `<g className="d-only">`.

- [ ] **Step 1: Write failing tests** (render with `renderToStaticMarkup`, wrapping in `<svg>`):
  - `<IsoBox x={0} y={0} z={0} w={1} d={1} h={1} left="red" right="blue" top="green" />` produces 3 `<polygon` elements, and the third's `points` attribute equals `pointsAttr(boxFaces(0,0,0,1,1,1).top)`.
  - `<IsoBox … />` without `top` produces 2 polygons.
  - `<SceneDefs />` markup contains `id="grass"`, `id="leaf"`, `id="fallG"` and `stop-color:var(--grass1)`.
  - `<NightOnly delay={0.2}><circle/></NightOnly>` contains `class="n-only"` and `--d:0.2s`.
  - `<Tendril points={[[0,0],[10,10],[20,0]]} />` renders 2 paths, the second with `stroke-dasharray`.
  - No primitive's markup contains `NaN`: render each with representative mockup arguments.
- [ ] **Step 2: Run** `npx vitest run src/components/island`. Expected: FAIL.
- [ ] **Step 3: Implement** the three files by porting the mockup helpers to JSX.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add isometric SVG primitives and scene gradients`.

---

### Task 4: Island scene: base terrain and five buildings (day + night)

**Files:**
- Create: `src/components/island/buildings.ts`, `Island.tsx`, `Hotspot.tsx`, `PodTower.tsx`, `FieldLab.tsx`, `SporeLibrary.tsx`, `LapPool.tsx`, `PostBox.tsx`, `IslandScene.tsx` (all in `src/components/island/`)
- Test: `src/components/island/IslandScene.test.tsx`

**Interfaces:**
- Consumes: Task 1 and Task 3 exports. `SectionKey` from Task 5 does not exist yet, so define it here in `buildings.ts`, and Task 5 imports it from there.
- Produces:
  - `type SectionKey = "work" | "experience" | "writing" | "about" | "contact"`; `const SECTION_ORDER: SectionKey[] = ["work", "experience", "writing", "about", "contact"]` (back → front; also the DOM and tab order)
  - `const BUILDINGS: Record<SectionKey, { name: string; kicker: string; anchor: Point; vignette: [number, number, number, number] }>` with names/kickers `Pod Tower/WORK`, `Field Lab/EXPERIENCE`, `Spore Library/WRITING`, `Lap Pool/ABOUT`, `Post/CONTACT`.
    - `anchor` is the label's bottom-centre. Start from `project(3.4,3.4,8.9)`, `project(10.4,2.7,3.9)`, `project(3.3,10.3,5.0)`, `project(10.4,9.7,3.6)`, `project(13.0,12.6,4.2)`, then adjust visually to sit just above each building as in the mockup.
    - `vignette` is a viewBox `[x, y, w, h]` in scene units that fully contains the building and its night mutations. Measure each with `getBBox()` in the browser (`npm run dev`), pad by 12, and hardcode.
  - `<Hotspot section interactive?>{children}</Hotspot>`: when `interactive` (default `true`), renders `<g className="hot" data-section role="button" tabIndex={0} aria-label="{name}: open {kicker lowercased}">`; otherwise renders `<g data-section aria-hidden>`. Children are followed by the label tag: a `<g className="tag">` with a rounded `rect` (rx 10, height 36, width `max(kicker.length·6.6, name.length·7.4) + 22`, centered on `anchor`, bottom at `anchor[1]`), the kicker text (class `k`) and the name text, laid out as in mockup lines 484–501.
  - `<PodTower interactive? />`, `<FieldLab … />`, `<SporeLibrary … />`, `<LapPool … />`, `<PostBox … />`. Each is wrapped in `<Hotspot>` and contains its day geometry, a `<NightOnly>` mutation group and any `<DayOnly>` parts.
  - `<Island />`: the non-interactive terrain.
  - `<IslandScene />`: `<svg viewBox="0 0 1000 820" role="group" aria-label="Floating island. Each building opens a section.">` containing `<SceneDefs/>` and `<g data-cam><g className="bob"><Island/><PodTower/>…<PostBox/></g></g>`. All children are server components; no `"use client"` in this task.

Port map (mockup line ranges → component):

| Component | Day geometry | Night mutations (`NightOnly` delay) | Day-only |
|---|---|---|---|
| `Island` | 258–285, plus ambient trees `(13.0,6.8,.9)`, `(6.6,13.0,.9)`, `(1.2,13.0,1)` | 397–415: sap `.05`, blooms `.2`, fungal trees `.1`, roots `.15` | none |
| `PodTower` | 286–302 | 416–432 (`.1`) | none |
| `FieldLab` | 303–323 | 433–443 (`.2`) | none |
| `SporeLibrary` | 324–342 | 444–458: banners `.3`, spores `.35` | none |
| `LapPool` | 343–359, plus the swimmer (503–512) | 459–467 (`.25`) | none |
| `PostBox` | 360–369 | 468–483 (`.3`) | paper plane |

The swimmer's `animateMotion` must stay inside the `LapPool` hotspot.

- [ ] **Step 1: Write failing tests** with `renderToStaticMarkup(<IslandScene />)`:
  - It contains exactly 5 `data-section=` attributes, in the order `work, experience, writing, about, contact` (assert the index order of each `data-section="…"` in the string).
  - Each building has `role="button"`, `tabindex="0"` and an `aria-label` containing its name (e.g. `Pod Tower: open work`).
  - It contains `viewBox="0 0 1000 820"`, `data-cam`, at least 7 `class="n-only"` groups, and exactly one `class="d-only"`.
  - The markup contains no `NaN` and no `undefined`.
  - Rendering twice gives identical strings (determinism).
  - `renderToStaticMarkup(<PodTower interactive={false} />)` has no `role="button"` and no `tabindex`.
- [ ] **Step 2: Run** `npx vitest run src/components/island`. Expected: FAIL.
- [ ] **Step 3: Implement** `buildings.ts`, `Hotspot.tsx`, `Island.tsx` and the five buildings by porting the mapped mockup ranges. Use index-derived values wherever the mockup used counters.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Visual check.** Temporarily render `<IslandScene />` on a scratch route (`src/app/island-preview/page.tsx`) inside `<div className="island-root">`. Run `npm run dev` and compare against the mockup in day and night (set `document.documentElement.dataset.theme = "night"` in devtools). Then measure and fill in each `vignette` box, and tune each `anchor`. Delete the scratch route before committing.
- [ ] **Step 6: Commit** `feat: build island scene with five buildings and night mutations`.

---

### Task 5: Section content model

**Files:**
- Create: `src/data/about.ts`, `src/data/contact.ts`, `src/lib/sections.ts`
- Test: `src/lib/sections.test.ts`

**Interfaces:**
- Consumes: `SectionKey`, `SECTION_ORDER`, `BUILDINGS` from `src/components/island/buildings.ts`; `ProjectItem`, `ResumeItem` from `@/types`; `Thought` and `getAllThoughts` from `@/lib/thoughts`.
- Produces:
  - `interface About { pitch: string; disciplines: { title: string; meta: string; blurb: string }[] }`; `export const about: About`. Copy comes from mockup lines 513–537 (`about` entry). Add the comment `// DRAFT copy: Ethan to rewrite`.
  - `interface ContactLink { label: string; meta: string; display: string; href: string }`; `export const contactLinks: ContactLink[]`:
    - Email `mailto:ethan.burr@gmail.com`
    - GitHub `https://github.com/E10Feng`
    - LinkedIn `https://linkedin.com/in/ethan-feng-604993221/`
    - Résumé `/resume.pdf` (meta `PDF`)
  - `interface SectionItem { title: string; meta: string; blurb: string; href?: string; external?: boolean }`
  - `interface Section { key: SectionKey; kicker: string; heading: string; intro: string; items: SectionItem[]; empty?: string; more?: { label: string; href: string } }`
  - `type SectionMap = Record<SectionKey, Section>`
  - `buildSections(input: { projects: ProjectItem[]; resume: ResumeItem[]; thoughts: Pick<Thought, "slug" | "title" | "date" | "excerpt">[]; about: About; contact: ContactLink[] }): SectionMap`
  - `getSections(): SectionMap`: calls `buildSections` with the real data and `getAllThoughts()`
  - `parseAt(search: string): SectionKey | null`

Section mapping:
- The kicker is always `` `${BUILDINGS[key].name} · ${Label}` ``.
- Headings and intros are copied from mockup lines 513–537.
- **work:** projects sorted by `date ?? \`${year}-01-01\`` descending; title `title`, meta `String(year)`, blurb `description`, href `/projects/${id}`.
- **experience:** resume in file order; title `organization`, meta `` `${startDate} – ${endDate}` ``, blurb `` `${role} · ${location}` ``, href `/resume/${id}`.
- **writing:** thoughts as given; meta is the month and year formatted in UTC (`"May 2026"`), blurb `excerpt`, href `/thoughts/${slug}`. Set `empty: "No posts yet. Check back soon."` and `more: { label: "All writing", href: "/thoughts" }`.
- **about:** `intro = about.pitch`; items come from `disciplines` and have no href.
- **contact:** items come from `contactLinks` with `external: true` (the résumé too, since it opens the PDF in a new tab).

- [ ] **Step 1: Write failing tests** in `sections.test.ts`, using small fixture arrays:
  - work order: fixtures dated `2026-05-31`, `2026-04-09`, and one undated with `year: 2025` come out in exactly that order; hrefs are `/projects/<id>`.
  - experience keeps input order; meta is `"jan 2026 – present"` for `startDate: "jan 2026", endDate: "present"`.
  - writing with `thoughts: []` gives `items` of length 0, `empty === "No posts yet. Check back soon."` and `more.href === "/thoughts"`; a thought dated `"2026-05-08"` gets meta `"May 2026"`.
  - contact items all have `external: true`, and the first href starts with `mailto:`.
  - Every section's `kicker` starts with its building name.
  - `parseAt("?at=work") === "work"`, `parseAt("at=contact") === "contact"`, `parseAt("?at=nope") === null`, `parseAt("?at=WORK") === null`, `parseAt("") === null`, `parseAt("?foo=1") === null`.
- [ ] **Step 2: Run** `npx vitest run src/lib/sections.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the data files and `sections.ts` (`parseAt` uses `URLSearchParams` and checks membership in `SECTION_ORDER`).
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add section content model for island panels`.

---

### Task 6: Interactive stage, panel, and night ambience

**Files:**
- Create: `src/components/island/IslandStage.tsx` (client), `src/components/island/SectionPanel.tsx` (client), `src/components/island/NightAmbience.tsx` (client), `src/components/island/stage.ts` (pure helpers)
- Test: `src/components/island/stage.test.ts`

**Interfaces:**
- Consumes: `fitCamera`, `cameraTransform`, `IDENTITY_CAMERA`, `BBox` (Task 1); `SectionKey`, `SECTION_ORDER` (Task 4); `Section`, `SectionMap`, `parseAt` (Task 5); `prefersReducedMotion` (`@/lib/motionPreferences`).
- Produces:
  - `cameraFor(bbox: BBox, stageWidth: number): Camera` in `stage.ts`: applies the constants (`maxScale 2.3, maxW 520, maxH 560`, target `[330,430]` if `stageWidth ≥ 600`, else `[500,300]`).
  - `urlFor(key: SectionKey | null, pathname: string): string` in `stage.ts`: returns `` `${pathname}?at=${key}` `` or just `pathname` when `key` is null.
  - `<IslandStage sections={SectionMap}>{scene}</IslandStage>`. It renders a `.stage` div (aspect `1000/820`, `min-height: 460px`) holding `children` and `<SectionPanel>`.
    - **Clicks:** delegated `click` on the stage root; `closest("[data-section]")` resolves the section. Clicking the active section again closes it.
    - **Keys:** `Enter`/`Space` on a focused hotspot opens it; `Esc` (window listener) closes.
    - **Open:** look up `[data-cam]` inside the root and cache each section's `getBBox()` on first open. Set `cam.style.transform = cameraTransform(cameraFor(bbox, root.clientWidth))`. Add the class `on` to the active hotspot and `zoomed` to the stage. Call `history.replaceState(null, "", urlFor(key, location.pathname))`.
    - **Close:** resets the camera and the URL.
    - **Mount:** `parseAt(location.search)` opens that section (after the first frame, so `getBBox` works). Set class `hint` on the stage, and remove it after 3200 ms.
    - **Resize:** a `ResizeObserver` on the root re-applies the camera for the active section.
    - **Focus:** on open, focus moves to the panel heading; on close, it returns to the hotspot that opened the panel.
    - **Reduced motion:** add class `instant` to the root, and CSS sets `transition: none` on `[data-cam]` and `.panel`.
  - `<SectionPanel section={Section | null} onClose={() => void} />`. It renders `<aside className="panel" aria-live="polite">` (class `open` when `section` is set), with:
    - a close button, `aria-label="Back to island"`
    - the kicker in mono
    - an `<h2 tabIndex={-1}>` heading
    - the intro
    - items: `next/link` for internal hrefs; `<a target="_blank" rel="noopener noreferrer">` when `external`; a plain `<div>` when there's no href
    - `empty` text when there are no items
    - a `more` link when set

    Port styles from mockup lines 139–158 (the `.panel` rules; narrow layout via `@container (max-width: 600px)`).
  - `<NightAmbience />`: absolutely positioned `.aurora`, `.mist` and `<canvas className="spores">`. The spore loop is ported from mockup lines 576–605 and only draws when `document.documentElement.dataset.theme === "night"`. Use a seeded RNG, not `Math.random`. Pause when `document.hidden`; don't start at all under reduced motion; cancel the animation frame and remove listeners on unmount.

- [ ] **Step 1: Write failing tests** in `stage.test.ts`:
  - `cameraFor({x:100,y:100,width:200,height:400}, 800)` deep-equals `fitCamera(…, { target: [330,430], maxScale: 2.3, maxW: 520, maxH: 560 })`.
  - `cameraFor(sameBox, 390)` uses target `[500,300]`, so `tx = 500 − 200·1.4 = 220`.
  - `urlFor("work", "/") === "/?at=work"`; `urlFor(null, "/") === "/"`.
- [ ] **Step 2: Run** `npx vitest run src/components/island/stage.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `stage.ts`, then the three components.
- [ ] **Step 4: Run** `npx vitest run && npm run lint`. Expected: PASS. Don't use `eslint-disable` without a one-line justification comment, following the existing pattern in `HeroSection.tsx`.
- [ ] **Step 5: Commit** `feat: add interactive island stage, section panel and night ambience`.

---

### Task 7: Restyle detail pages

**Files:**
- Create: `src/components/detail/DetailShell.tsx`, `src/components/detail/BuildingVignette.tsx`
- Modify: `src/app/projects/[id]/page.tsx`, `src/app/resume/[id]/page.tsx`, `src/app/thoughts/page.tsx`, `src/app/thoughts/[slug]/page.tsx`, `src/components/thoughts/ThoughtCard.tsx`, `src/components/thoughts/BackLink.tsx`, `src/components/ui/Tag.tsx`, `src/components/ui/TechTag.tsx`
- Test: `src/components/detail/DetailShell.test.tsx`

**Interfaces:**
- Consumes: `BUILDINGS`, `SectionKey`, building components with `interactive={false}` (Task 4); `SceneDefs` (Task 3); `ThemeToggle` (Task 2).
- Produces:
  - `<BuildingVignette section={SectionKey} className? />`: a small `<svg viewBox={BUILDINGS[section].vignette.join(" ")} aria-hidden>` containing `<SceneDefs/>` and that building with `interactive={false}`.
  - `<DetailShell section={SectionKey} back?: { href: string; label: string }>{children}</DetailShell>`. It renders:
    - a top bar: the "Ethan Feng" home link (`/`) on the left, `<ThemeToggle/>` on the right
    - a back link, defaulting to `` { href: `/?at=${section}`, label: `← back to the ${BUILDINGS[section].name}` } ``
    - a header row with the 120px-tall vignette
    - a glass card (`bg-panel border-panel-line rounded-[22px] backdrop-blur`) wrapping `children`, max width `max-w-3xl`
    - `<main className="island-root …">` as the root

    The page fades in with a CSS animation (opacity and 8px rise, `.4s`), which reduced motion disables.

Page mapping:
- `/projects/[id]` → `section="work"`.
- `/resume/[id]` → `"experience"`.
- `/thoughts` → `"writing"`.
- `/thoughts/[slug]` → `"writing"` with `back={{ href: "/thoughts", label: "← all writing" }}`.

Remove every `PageTransition`, `FloatingBubbles` and `GlowCard` usage from these files. Swap legacy classes for the new ones: `text-text` → `text-ink`, `text-text-dim` → `text-ink-dim`, `bg-surface*`/`border-border*` → `bg-chip`/`border-panel-line`. `Tag`/`TechTag` become chips (`bg-chip border border-panel-line rounded-full px-2 py-0.5 font-code text-[10.5px]`), and the MDX prose styles get the same token swaps.

- [ ] **Step 1: Write failing tests** (`renderToStaticMarkup`):
  - `<DetailShell section="work"><p>x</p></DetailShell>` contains `href="/?at=work"`, `back to the Pod Tower`, `viewBox="` plus the joined `BUILDINGS.work.vignette`, and has no `role="button"` (the vignette is non-interactive).
  - With `back={{ href: "/thoughts", label: "← all writing" }}` it contains `href="/thoughts"` and not `href="/?at=writing"`.
- [ ] **Step 2: Run** `npx vitest run src/components/detail`. Expected: FAIL.
- [ ] **Step 3: Implement** the two components, then restyle the pages.
- [ ] **Step 4: Verify:** `npx vitest run && npm run lint && npm run build`. Expected: PASS. Then `grep -rn "PageTransition\|FloatingBubbles\|GlowCard" src/app src/components/thoughts` prints nothing.
- [ ] **Step 5: Commit** `feat: restyle detail pages into the island system`.

---

### Task 8: Assemble home, remove the terminal system

**Files:**
- Create: `src/components/island/HomeHeader.tsx`, `src/components/island/IndexStrip.tsx`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `package.json`/`package-lock.json` (remove `animejs`), `CLAUDE.md` (Architecture + Testing sections)
- Delete:
  - `src/components/layout/VSCodeTabBar.tsx`, `src/components/layout/Footer.tsx`
  - `src/context/TabContext.tsx`
  - `src/components/editor/` (whole directory), `src/components/kokonut/` (whole directory)
  - `src/components/sections/HeroSection.tsx`, `src/components/sections/FeaturedSection.tsx`
  - `src/components/animations/` (whole directory)
  - `src/lib/bootSession.ts`, `src/lib/bootSession.test.ts`
  - `src/components/ui/GlowCard.tsx`, `src/hooks/useGlowPointer.ts`
- Test: `src/components/island/IndexStrip.test.tsx`

**Interfaces:**
- Consumes: `getSections`, `SectionMap` (Task 5); `IslandStage`, `NightAmbience` (Task 6); `IslandScene` (Task 4); `ThemeToggle` (Task 2).
- Produces:
  - `<HomeHeader />`: absolutely positioned top bar (mockup lines 169–172 markup and its CSS):
    - `<h1>` "Ethan Feng"
    - the subline "AI engineer · computational biologist · swimmer"
    - a status chip "open to roles" with a green dot
    - `<ThemeToggle/>`
  - `<IndexStrip sections={SectionMap} />`: a server `<nav aria-label="Index">` below the stage. Each section in `SECTION_ORDER` gets a heading that links to `/?at=<key>`, followed by its items as plain links (or text when there's no href), in mono/body styles on a `bg-chip` band.
  - `src/app/page.tsx` (server):
    ```
    <main className="island-root">
      <NightAmbience/>
      <HomeHeader/>
      <IslandStage sections={getSections()}><IslandScene/></IslandStage>
      <p className="hint-line">tap a building to explore</p>
      <IndexStrip …/>
    </main>
    ```
    Also add a visually hidden "Skip to index" link as the first focusable element.
  - `layout.tsx`: render `{children}` only inside `<body>`. Remove `TabProvider`, `TransitionProvider`, `ScanlineOverlay`, `ExpandOverlay`, `VSCodeTabBar` and `Footer`. Keep the metadata.

- [ ] **Step 1: Write a failing test:** `renderToStaticMarkup(<IndexStrip sections={buildSections(fixtures)} />)` contains `aria-label="Index"`, all five `href="/?at=<key>"` links in `SECTION_ORDER` order, and `href="/projects/<fixture id>"`.
- [ ] **Step 2: Run** the test. Expected: FAIL.
- [ ] **Step 3: Implement** `HomeHeader`, `IndexStrip` and the new `page.tsx`, simplify `layout.tsx`, then delete the files listed above.
- [ ] **Step 4: Clean up.**
  - Remove the legacy color aliases and the old glow/scanline tokens from `globals.css`.
  - `npm uninstall animejs`.
  - `grep -rn "animejs\|TabContext\|useTab\|bootSession\|TransitionContext\|kokonut\|GlowCard\|tab=" src` must print nothing.
  - Update `CLAUDE.md`'s Architecture and Testing sections to describe the island: the iso lib, scene components, stage, theme, sections model, and the new test files.
- [ ] **Step 5: Verify:** `npx vitest run && npm run lint && npm run build`. Expected: all PASS; build lists the `/`, `/projects/[id]`, `/resume/[id]`, `/thoughts` and `/thoughts/[slug]` routes.
- [ ] **Step 6: Commit** `feat: replace terminal home with the floating island; remove terminal system`.

---

### Task 9: Browser verification and OG image

**Files:**
- Modify: `public/og-image.png`

- [ ] **Step 1:** `npm run dev`, then use a browser tool to check, at 1280×800 and 390×844:
  - day and night (toggle, and `localStorage.setItem("island-theme","night")` + reload with no flash)
  - all five buildings open and close, and each panel item reaches the correct detail page
  - `/?at=writing` deep link opens Writing, and `/?at=bogus` shows the plain island
  - Tab order and Enter/Esc focus behaviour
  - resizing from 1280 → 390 while a section is open refits the camera and switches to the bottom sheet
  - with reduced motion emulated, nothing animates
  - there are no console errors

  Record each check as pass or fail. Fix any failure in the task that owns the code, and re-run that task's tests.
- [ ] **Step 2:** Capture a 1200×630 screenshot of the home page in the night theme at rest (labels hidden) and save it as `public/og-image.png`.
- [ ] **Step 3: Verify:** `npx vitest run && npm run lint && npm run build`. Expected: PASS.
- [ ] **Step 4: Commit** `chore: refresh OG image with the floating island`.
