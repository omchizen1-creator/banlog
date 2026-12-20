# PROJECT_MASTER — BANLOG (بان‌لاگ)

> **Single Source of Truth** — Read this file at the start of any work session to avoid re-reading the entire codebase. Updated at the end of every section/phase.

## 1. Product Vision & Identity
- **Name:** بان‌لاگ (BANLOG) — editorial & video-centric companion magazine of **دیجیتال‌بان (`digitalban.ir`)**.
- **Domain:** Tech & digital news, gaming, cinema, deep analysis, and gadget reviews (Zoomit-grade Persian RTL editorial depth).
- **Store Integration:** Connects cleanly to `digitalban.ir` (store CTA cards, navbar/footer links), while keeping a **100% separate Payload CMS 3 admin panel** (`/admin`) with zero overlap with the store's backend.
- **Mascot & Brand Palette:** Owl mascot (جغد) + Emerald (`#2dffb0` / `#0f7a55`), Warm Amber (`#ffb35c`), Midnight Ink (`#020408` / `#06100c`), Editorial Paper (`#f4f2ee` / `#f6ead7`). *(Note: `digitalban.ir` timed out from the remote server; palette/logo tokens are centralized in CSS variables & `SiteSettings` so official Digitalban logo/colors can be swapped in one place.)*
- **Creative Benchmark (`suho.studio` craft fused with BANLOG identity):**
  1. Pitch-black luminous portal vortex loader with owl emblem & tabular Persian progress.
  2. **First-person trembling, suspenseful 3D Hero** (`sanctuary`/castle entrance): grounded eye-level handheld micro-tremor, hesitant human step cadence approaching the massive gate until it opens and pulls the viewer inside toward the Owl Tower.
  3. **Universe Shift 3D perspective transitions** between dark WebGL/void scenes and bright tactile paper-grain editorial sections.
  4. **Floating adaptive frosted-glass bottom dock** (owl mark, live section label, dynamic light/dark/accent theme, upward glass drawer, vertical-column refraction wipe transition).
  5. **Video-centric storytelling**: inline video-pill triggers, scroll-scrubbed horizontal showcase carousel, unfurling 9:16 vertical short-reels, full-viewport ambient spotlight cards, and glowing ASCII owl/horizon footer.

## 2. Non-Negotiable Technical Rules
1. **No primitive geometry for 3D architecture** (scanned PBR ground plane, shaders, and particles OK).
2. **100% free 3D asset pipeline:** Poly Haven (CC0) → Sketchfab free (`cc0`/`by`/`by-sa`) → Hugging Face free Spaces (`FLUX.1-schnell` → `TRELLIS` / `Stable Fast 3D`). No paid APIs; Hunyuan3D excluded (EU licence).
3. **Stack:** Next.js App Router + TypeScript + Payload CMS 3 (SQLite dev → Postgres prod) + R3F + Drei + Postprocessing (Bloom, DOF, AgX, Noise, Vignette) + Lenis + GSAP ScrollTrigger + Zustand + Vazirmatn (RTL).
4. **Git & Quality Workflow:** 10 Sections × 5 Phases each (`section-XX-<slug>` branch → implement → polish → full green tests → update this file → merge into `main`).

## 3. Standard 5-Phase Protocol (per Section)
- **P1:** Spec, file map & branch creation (`section-XX-<slug>`).
- **P2:** Core implementation.
- **P3:** Visual, motion, RTL & UX polish.
- **P4:** Automated verification (`tsc`, `lint`, `build`, runtime/browser tests) — must be 100% green.
- **P5:** Section audit, update `PROJECT_MASTER.md`, commit & merge into `main`.

## 4. 10-Section Roadmap & Live Status

| # | Section | Branch | Status | Summary / Notes |
|---|---|---|---|---|
| 01 | Foundation, Payload 3 + Next.js Scaffold & Baseline Fixes | `section-01-foundation` | ✅ Done (Merged) | Scaffolded Payload 3.97 + Next 16.4.6 + React 19.2.9 + R3F/Drei/Postprocessing/GSAP/Lenis, fixed `Loader.tsx`, `optimize.mjs`, `Posts.ts`, ESLint 9 flat config & React 19 lint rules. `typecheck`, `lint`, `build` 100% green. |
| 02 | Independent Payload CMS 3, RBAC, Editorial Schema & Seed | `section-02-cms-rbac` | ✅ Done (Merged) | Expanded `Posts` (4 zones, video/reel formats, ratings, tags, Digitalban store links), added `ContactMessages`, `SiteSettings` global, `src/lib/cms.ts`, `src/scripts/seed.ts` (12 Persian posts), and Vitest RBAC tests (3/3 pass). `typecheck`, `lint`, `build` green. |
| 03 | 100% Free 3D Asset Pipeline & Scene Calibration | `section-03-assets` | ✅ Done (Merged) | Ran Poly Haven CC0 pipeline (`sunset.hdr`, 4 ground PBR WebP maps, `lantern.glb` 33.9k→13.3k tris / 643KB), added `assets-status.json` generation & guarded all R3F loads/preloads for zero 404s. `typecheck`, `lint`, `build` green. |
| 04 | Owl Portal Loader & Trembling First-Person 3D Gate Hero | `section-04-hero-rebuild` | ✅ Done (Merged) | User-approved photorealistic 3D depth-displaced Owl Sanctuary (`PhotorealStage.tsx`, `depth.png`, pixel-locked hinged golden Owl Door leaves, photorealistic gothic cathedral `interior.webp`, live GLSL flames/lanterns/seam/mist/1500 particles in `LiveFX.tsx`, WebGL vortex `Loader.tsx`, trembling `CameraRig.tsx`). |
| 05 | Universe-Shift Scroll Transitions & Adaptive Glass Dock | `section-05-scroll-dock` | 🔄 Done (Awaiting User Approval) | GSAP ScrollTrigger 3D perspective Universe Shift (`SmoothScroll.tsx`), tactile Light-Paper Editorial Universe + Dark Cinema & Emerald Store Bridge bands (`EditorialUniverse.tsx`), Floating Adaptive Frosted-Glass Bottom Dock + Upward Drawer (`BottomDock.tsx` with `dark`/`light`/`emerald` themes), 7-column staggered vertical refraction wipe (`PageWipe.tsx`), zero hydration errors. |
| 06 | Video-Centric Editorial I: Owl Tower News & Horizontal Carousel | `phase-02-hero-suho-dock` | 🔄 Rebuilt 1:1 (Unmerged, Awaiting Approval) | Full 24-screenshot post-door audit of `suho.studio` completed; rebuilt `#about-runway` (tilt-out `-5.2°`), `#on-clock` (diagonal cream wipe), `#showreel` (16:9 hero), and `#work` (GSAP pinned horizontal scrub rail) |
| 07 | Video-Centric Editorial II: Short Reels, Cinema/Games & Gadgets | `phase-02-hero-suho-dock` | 🔄 Rebuilt 1:1 (Unmerged, Awaiting Approval) | Rebuilt `#shorts-runway` (3 staggered 9:16 cards + 3D `rotateY` tilt-away), `#off-clock` (portal window overlapping letter), `#personal-edits` (3 spotlights + cream washes + `coral`/`gold`/`silver` dock tints), `#clients` (intro + marquee + pixel dissolve), `#contact` + ASCII footer |
| 08 | Article Reader, Explore/Search & Glowing ASCII Footer | `section-08-reader-footer` | ⏳ Pending | Zoomit-grade `/news/[slug]`, `/explore` archive & search (ASCII footer & contact form already built on `phase-02-hero-suho-dock`) |
| 09 | Full Technical, Security, RBAC & Performance Audit | `section-09-tech-audit` | ⏳ Pending | Deep security/RBAC check, WebGL/mobile perf, SEO/OG/sitemap, zero-warning build |
| 10 | Final UX/UI Walkthrough, Browser QA & Delivery | `section-10-final-qa` | ⏳ Pending | Live desktop + mobile browser verification, final polish, complete handoff docs |

## 5. Architecture & Key File Map
*(Updated automatically as sections land in `main`)*
- `PROJECT_MASTER.md` — This master index.
- `docs/SUHO_REFERENCE_BLUEPRINT.md` + `docs/suho-reference/` — 24 forensic `suho.studio` screenshots & exact motion spec.
- `setup.sh` — Initial Payload 3 + Next.js bootstrap script.
- `tools/assets/` — Free 3D asset pipeline (`manifest.json`, `pipeline.mjs`, `optimize.mjs`, `sources/*`).
- `src/payload.config.ts`, `src/access/roles.ts`, `src/collections/*` — Payload CMS 3 & RBAC.
- `src/app/(frontend)/` — Public Persian RTL app routes.
- `src/experience/` — Three.js / R3F photorealistic 3D depth-displaced Owl Sanctuary (`sanctuary/PhotorealStage.tsx`, `LiveFX.tsx`, `camera/CameraRig.tsx`, `Effects.tsx`).
- `src/components/` — `World.tsx`, `EditorialUniverse.tsx`, `BottomDock.tsx` (swapped/framed 3-cell rectangular bar), `PageWipe.tsx`, and `suho/*` (`AboutSection`, `OnClockCover`, `ShowreelSection`, `SelectedWorkTrack`, `ShortFormTable`, `OffClockCover`, `SpotlightFilms`, `TrustSection`, `ContactAsciiFooter`).
- `src/hud/`, `src/loader/`, `src/scroll/` — Overlay UI, WebGL vortex portal loader, hidden-scrollbar Lenis/GSAP `SmoothScroll.tsx` + Universe Shift store.

## 6. Decision & Change Log
- **2026-12-20:** Initialized `PROJECT_MASTER.md` with 10-section × 5-phase plan. Identified baseline bugs in `Loader.tsx` (phase dependency clearing `t2`) and `optimize.mjs` (`MeshoptSimplifier.ready` not awaited). Confirmed `digitalban.ir` unreachable from remote US server (timeout).
- **2026-12-20 (Hero Photoreal Upgrade — Approved & Merged):** Replaced procedural geometry with user-approved 2.5D/3D depth-displaced photorealistic Owl Sanctuary (`IMG_0626.JPG` + pixel-locked hinged 3D golden Owl Door leaves + matching generated gothic cathedral interior + live GLSL emerald flames, lanterns, pulsing seam, waterfall mist & 1,500 3D particles). Merged into `main`.
- **2026-12-20 (Section 05):** Built Universe-Shift 3D perspective transitions, multi-universe bands (`light` paper grain, `dark` cinema, `emerald` Digitalban store bridge), Floating Adaptive Frosted-Glass Bottom Dock with Upward Drawer, and 7-column staggered vertical refraction wipe on branch `section-05-scroll-dock`.
- **2026-12-20 (1:1 Post-Door Suho Rebuild — Unmerged `phase-02-hero-suho-dock`):** Captured 10 additional post-door screenshots from `https://suho.studio/` (24 total in `docs/suho-reference/`). Removed side progress dots & native visible scrollbar, kept user's swapped & cleanly framed 3-cell rectangular `BottomDock`, and rebuilt all post-door sections (`AboutSection`, `OnClockCover`, `ShowreelSection`, `SelectedWorkTrack`, `ShortFormTable`, `OffClockCover`, `SpotlightFilms`, `TrustSection`, `ContactAsciiFooter`) with continuous Lenis + GSAP ScrollTrigger Universe Shifts (`coral`/`gold`/`silver`/`hidden` dock themes). Excluded scroll-scrubbed IDs from IO observer to prevent flicker. Not merged until user approves.
