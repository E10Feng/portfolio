# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal portfolio for E10 Feng, an AI and Systems Engineering intern. The site showcases projects (RAG pipelines, LangGraph tooling, ML research, browser extensions), resume/work history (including NASA and RediMinds), and a blog ("My Thoughts"). The stack is Next.js + Tailwind + Motion, deployed on Vercel.

## Workflow

Before making any significant code change, invoke the appropriate superpowers skill (e.g. `superpowers:brainstorming` before building a new feature, `superpowers:systematic-debugging` before fixing a bug, `superpowers:writing-plans` before a multi-step task). Use `superpowers:verification-before-completion` before claiming work is done.

## Commands

```bash
npm run dev       # start dev server (Next.js on localhost:3000)
npm run build     # production build
npm run lint      # ESLint
npx vitest        # run all tests
npx vitest run src/lib/thoughts.test.ts  # run a single test file
```

## Architecture

This is a Next.js 16 App Router portfolio site for E10 Feng. It is deployed on Vercel.

**Single-page home** (`src/app/page.tsx`, server): an interactive isometric "floating island" with five buildings, one per section (`work`, `experience`, `writing`, `about`, `contact`). It composes `HomeHeader` (name, status chip, `ThemeToggle`), a `.stage-wrap` holding the sky (stars, aurora, three clouds), `IslandStage` wrapping `IslandScene`, `NightAmbience` (mist and a spore canvas scoped to the stage, paused off-screen), a hint line, and `IndexStrip` (a crawlable `<nav aria-label="Index">` of every section and item; a visually hidden "Skip to index" link comes first). The root layout renders only `{children}`, the theme init script and the `next/font` variables (`--font-bricolage`, `--font-instrument`, `--font-plex`; `globals.css` maps them to Tailwind's `font-display`, `font-sans`, `font-code` and `font-mono`).

**Island** (`src/components/island/`):
- `IslandScene` (server) draws the SVG (`viewBox 0 0 1000 820`) from `Island`, `PodTower`, `FieldLab`, `PostBox`, `SporeLibrary`, `LapPool`, `Mutation` (night-only extras), `Hotspot`, `SceneDefs` and shared `primitives`. `buildings.ts` holds `SECTION_ORDER` and `BUILDINGS` (names, anchors, vignettes).
- `IslandStage` (client) owns camera zoom, the side panel / bottom sheet (`SectionPanel`), keyboard and focus handling, and `?at=<section>` deep links. Pure helpers live in `stage.ts` (`cameraFor`, `urlFor`, `parseAt`).
- `src/lib/iso/` holds the isometric projection, shape and camera-fit math.
- `src/lib/sections.ts` builds the `SectionMap` (`getSections()` / `buildSections()`) from `src/data/*` and thoughts; the panel and `IndexStrip` both read it.
- `src/styles/island.css` holds component CSS for the island, header, panel and index; `globals.css` holds the day/night tokens and Tailwind aliases.

**Theme**: `<html data-theme="day|night">`. `src/lib/theme.ts` (`resolveTheme`, `themeInitScript`, key `island-theme`) sets it before paint (local hour, 6:00-18:59 is day, localStorage override); `ThemeToggle` flips it. Detail pages use `DetailShell` (`src/components/detail/`), which owns the back links and building vignette.

**Dynamic routes**:
- `/projects/[id]` — detail page for a project, statically generated from `src/data/projects.ts`
- `/resume/[id]` — detail page for a resume entry, statically generated from `src/data/resume.ts`
- `/thoughts/[slug]` — individual blog post rendered from markdown via `next-mdx-remote`
- `/thoughts` — listing page for all posts

**Data sources**:
- `src/data/projects.ts` and `src/data/resume.ts` — TypeScript arrays, no CMS. Adding content = editing these files.
- `src/content/thoughts/*.md` — markdown files with gray-matter frontmatter (`title`, `date`, `tags`, `excerpt`). The directory is optional; the reader returns `[]` if it's absent. Posts are rendered with MDX via `next-mdx-remote/rsc`.

**Content types** (`src/types/index.ts`): `ProjectItem` and `ResumeItem` share a `ContentBlock` type (`{ type: "text" } | { type: "image" }`). The `content` array is optional — omitting it shows "more details coming soon."

**Testing**: Vitest with node environment. Component tests use `renderToStaticMarkup`. Test files: `src/lib/thoughts.test.ts`, `src/lib/motionPreferences.test.ts`, `src/lib/theme.test.ts`, `src/lib/sections.test.ts`, `src/lib/iso/iso.test.ts`, `src/components/island/stage.test.ts`, `src/components/island/primitives.test.tsx`, `src/components/island/IslandScene.test.tsx`, `src/components/island/IndexStrip.test.tsx`, `src/components/detail/DetailShell.test.tsx`.

**Styling**: Tailwind CSS v4 (PostCSS plugin) plus `src/styles/island.css`. Colors come from the `data-theme` tokens in `globals.css` (`ink`, `ink-dim`, `accent-ink`, `panel`, `chip`, ...). Accent-colored text must use `accent-ink`; `--accent` is for fills and borders only. Fonts: Bricolage Grotesque (display), Instrument Sans (body), IBM Plex Mono (labels).
