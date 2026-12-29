# Himanshu Jaiswal — Portfolio

A paper-cut, parallax portfolio. The page opens on an erupting volcano, dives
into a starlit grove that carries my work history, then moves on to a live GitHub
activity plate and a meadow footer. Every scene is hand-built SVG or WebGL.

![Hero: the erupting volcano with the outlined name](docs/screenshots/01-hero.jpg)

## Screenshots

| | |
| --- | --- |
| ![Scrolling dives into the crater as lava floods the screen](docs/screenshots/02-lava-dive.jpg) | ![Starfall Canopy: the grove at night with work history](docs/screenshots/03-work.jpg) |
| **Lava dive.** Scrolling zooms into the crater. | **Work.** The grove at night, with roles, dates and drifting fireflies. |
| ![Activity plate as a weekday by week grid](docs/screenshots/04-activity-grid.jpg) | ![Activity plate as a radial dial with a top days list](docs/screenshots/05-activity-dial.jpg) |
| **Activity: grid.** Daily GitHub contributions with a hover tooltip. | **Activity: dial.** Weekday rings and week wedges, plus the best days. |
| ![Activity plate as a ridgeline of weekday waves](docs/screenshots/06-activity-ridgeline.jpg) | ![Contact footer with a Three.js meadow, butterflies and lizard](docs/screenshots/07-contact.jpg) |
| **Activity: ridgeline.** One wave per weekday. | **Contact.** A WebGL meadow, butterflies and a lizard. |

## Highlights

- **One pinned scroll journey.** A single scrubbed GSAP timeline drives the volcano, lava curtain and grove.
- **Layered paper-cut scenes.** SVG layers are rasterised once at runtime, then moved with transforms only.
- **Self-playing activity card.** Every 15 seconds the card dissolves into dust and reforms as the next chart (grid, dial, ridgeline), with a cursor tour of the busiest days. Hovering takes over with your own mouse.
- **WebGL touches.** A pixelated streak background and the footer meadow and butterflies are drawn with Three.js.
- **Accessible motion.** `prefers-reduced-motion` switches off smooth scroll, parallax and the activity loop (a static grid is shown instead).
- **Static export.** No server required; deploys to Cloudflare Pages.

## Tech stack

| Area      | Choice                                                       |
| --------- | ------------------------------------------------------------ |
| Framework | Next.js 16 (App Router), React 19, TypeScript                |
| Styling   | Tailwind CSS v4, shadcn/ui primitives, theme tokens in `app/globals.css` |
| Motion    | GSAP + ScrollTrigger, Lenis smooth scroll, Three.js (WebGL)  |
| Tooling   | Bun (packages and scripts), Biome (lint and format)          |

## Getting started

Requires [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Open <http://localhost:3000>.

| Script                  | What it does                                           |
| ----------------------- | ------------------------------------------------------ |
| `bun run dev`           | Start the dev server                                   |
| `bun run build`         | Production build (static export to `out/`)             |
| `bun run start`         | Serve the production build                             |
| `bun run check`         | Lint, format and organise imports, applying safe fixes |
| `bun run lint`          | Lint only                                              |
| `bun run format`        | Format only                                            |
| `bun run sync:projects` | Refresh the project list from GitHub                   |
| `bun run sync:activity` | Refresh the contribution calendar from GitHub          |

## Project structure

```
app/                       Root layout, page and global CSS (theme tokens, keyframes)
components/
  ui/                      shadcn/ui primitives plus shared bits (Button, Card, OutlineText, icons)
  layout/                  SiteNav, SiteFooter, Loader, FooterGrass, FooterButterflies
  sections/                IslandJourney, LavaCurtain, ActivitySection, Nebula, AssembleParticles
  parallax/                PaperParallax, BakedScene, NightSky
  providers/               SmoothScroll (Lenis, wired to GSAP)
hooks/                     useParallax, useRevealOnScroll
lib/
  utils.ts                 cn() class merger
  media.ts                 prefersReducedMotion(), isCoarsePointer()
  styles.ts                Shared class strings and helpers
  parallax/                rasterize and bake-status logic (no JSX)
scenes/
  primitives/              Reusable SVG shapes (palms, leaves, owl) and ridge.ts (seeded ridgelines, pines, rivers)
  *Scene.tsx               Layer stacks for each scene
content/
  site.ts                  Name, role, page title, footer links
  skills.ts                Skills strip
  experience.ts            Work history shown on the grove slide
  projects.ts              Hand-written projects plus the generated list (not shown on the page at present)
  generated/               Written by the sync scripts — do not edit by hand
scripts/                   sync-projects.ts, sync-activity.ts
public/                    Resume PDF, `_headers`, images
docs/                      Design spec
```

Rule of thumb: components render, `lib/` and `hooks/` hold reusable logic,
`content/` holds text, `scenes/` holds artwork.

## Editing content

| To change…                         | Edit                    |
| ---------------------------------- | ----------------------- |
| Name, role, links                  | `content/site.ts`       |
| Skills strip                       | `content/skills.ts`     |
| Work history                       | `content/experience.ts` |
| Projects that are not on GitHub    | `content/projects.ts`   |
| Activity plate data                | `bun run sync:activity` |
| Colours, gutters, display text size | `app/globals.css`       |

## Syncing from GitHub

```bash
bun run sync:projects   # writes content/generated/repos.json
bun run sync:activity   # writes content/generated/activity.json
```

`sync:projects` reads the repos listed in `FEATURED` inside
`scripts/sync-projects.ts`. Each card's tech line comes from the repo's
`package.json`, and its description from the README. To add a project, add its
repo name to `FEATURED`, run the script, and save a preview image as
`public/images/projects/<repo-name>.webp` (lowercase).

GitHub limits anonymous API calls. If you hit the limit, copy `.env.example` to
`.env` and set `GITHUB_TOKEN`. `.env` is git-ignored and must never be committed.

## Adding UI components

shadcn/ui is configured in `components.json`. Add a primitive with:

```bash
bunx shadcn@latest add <component>
```

Check the generated file imports `cn` from `@/lib/utils`, then run
`bun run check`. Prefer Tailwind utilities and the tokens in `app/globals.css`;
write plain CSS there only when Tailwind cannot express it (for example
keyframes).

## How the scroll works

The hero is one pinned, sticky stage. A scrubbed GSAP timeline lifts the volcano
away, pours a lava curtain over the screen and reveals the grove and work
history. The header shows only over these first two plates. Below them sit the
activity plate and the footer, which are ordinary scrolling sections. Lenis smooths wheel input on desktop. Touch devices keep native
scrolling and get a softer scrub, a shorter scroll run and lighter blur effects.

## Deploying to Cloudflare Pages

The site is a static export (`output: "export"` in `next.config.mjs`).

| Setting                | Value           |
| ---------------------- | --------------- |
| Framework preset       | None            |
| Build command          | `bun run build` |
| Build output directory | `out`           |
| Root directory         | leave blank     |

No environment variables are required. To preview the exact output locally, run
`bun run build` and serve `out/` with any static server.

## Assets

The footer lizard is Greptile's mascot artwork. Make sure you have the right to
use it before publishing.
