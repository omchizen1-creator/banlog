# CLAUDE_STATE — BANLOG
> Read ONLY this file at the start of each session. Update after every decision/code change.
> Chat + docs in Persian; code + comments in English.

## Client rules (non-negotiable)
1. No primitive geometry for architecture (ground plane w/ scanned PBR + particles/shaders OK).
2. 100% free pipeline: Poly Haven (CC0) → Sketchfab free (cc0/by/by-sa) → Hugging Face free Spaces. NO paid APIs (Meshy removed 2026-11-28).
3. Stack: Next.js App Router + TS + R3F + Drei + GSAP ScrollTrigger + Lenis + postprocessing (Bloom, DOF, Noise, AgX).
4. Payload CMS 3 with RBAC (admin / editor / writer).
5. Persian RTL site.

## Status — Phase 1 (Castle Entrance + Owl Tower) — v0.1, 2026-11-28
- Code written, NOT yet run (no npm in authoring env). Syntax-checked only. Awaiting client's first `bash setup.sh` + `npm run dev` output/screenshot.
- Repo omchizen1-creator/banlog was empty; delivered as banlog-phase1.zip overlay (Claude cannot push: GitHub not connected).

## Key decisions
- DB: SQLite (`file:./banlog.db`) for dev → Postgres later.
- Scaffold via `create-payload-app -t blank --db sqlite`, our files overlay (rsync --ignore-existing).
- Models normalised by pipeline (pivot + height) → placements deterministic in `scene.config.ts`.
- HF fallback: FLUX.1-schnell (text→image) → TRELLIS (MIT) → Stable Fast 3D. Hunyuan3D excluded (licence excludes EU; client in NL).
- Missing assets never crash: each wrapped in `<Safe>` (ErrorBoundary+Suspense). HDRI fallback = drei Sky.
- Writers can't publish (hook forces draft); workflow field writing→review→approved. First user = admin.

## File map
- `setup.sh` bootstrap; `.devcontainer/devcontainer.json` (secrets SKETCHFAB_API_TOKEN, HF_TOKEN)
- `tools/assets/` manifest.json, pipeline.mjs, optimize.mjs, sources/{polyhaven,sketchfab,huggingface}.mjs, assets.lock.json (generated)
- `src/payload.config.ts`, `src/access/roles.ts`, `src/collections/{Users,Posts,Media}.ts`
- `src/app/(frontend)/` layout (Vazirmatn, rtl), page (owl-tower news from Payload), news/[slug], globals.css
- `src/components/World.tsx` (dynamic Experience, Hud, Loader, #scroll-track 1500vh)
- `src/scroll/` store (zustand: progress, ready, lenis, goTo), SmoothScroll (Lenis+ScrollTrigger)
- `src/experience/` Experience (Canvas, PerformanceMonitor, ?debug), Atmosphere (HDRI, fog, sun, ground, mountains), Effects, scene.config (MODELS, SHOTS, BEATS), camera/CameraRig (CatmullRom pos+look, damping, focusTarget→DOF), zones/{CastleEntrance,OwlTower}, effects/{OwlFlock,FloatingScrolls,Embers,Lantern}, lib/{prepareModel,useScrubbedAnimation,Safe}
- `src/hud/Hud.tsx`, `src/loader/Loader.tsx`, `src/generated/credits.json`
- `docs/PHASE1_FA.md`

## Journey timeline (scroll 0–1)
0 hero wide · 0.1–0.3 approach + through gate (gate anim 0.16–0.30) · 0.38–0.48 courtyard → tower reveal · 0.56–0.92 helix ascent · 1.0 crest into sunset. HUD beats: intro 0–0.09, gate 0.2–0.33, tower 0.44–0.56, news 0.6–1.

## Next actions
1. Client runs setup; collect errors / `/?debug` screenshots.
2. Fix type/build errors against real deps; tune `rotationY`/positions per fetched model; pin best Sketchfab UIDs in manifest.
3. If HF Space APIs changed: remap from `.asset-cache/hf-api/*.json`.
4. Then Phase 2 (Explorer's Camp) — not started.
