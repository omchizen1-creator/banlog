# BANLOG — PERMANENT ART DIRECTION & ENVIRONMENTAL ANIMATION STANDARD

> **Status:** Permanent Creative & Technical Law (Established in Stage 1.6)  
> **Applies to:** All current and future BANLOG public environments (Stages 1.6 through 6)

---

## 1. Environment-Specific Owl Design System (Permanent Rule)

The owl is the unmistakable visual signature of BANLOG, recognized by its eyes, facial proportions, silhouette, and calm intelligent presence. However, **material consistency with each world takes absolute priority over pasting one single owl asset everywhere**. The blue origami owl is reserved exclusively for the Paper Universe and genuinely compatible paper environments.

| Environment | Official Owl Interpretation | Material & Lighting Direction | Stage |
|---|---|---|---|
| **01 — Castle (`castle-entrance`)** | Realistic **Eurasian Eagle-Owl** (*Bubo bubo*) | Natural brown/charcoal/cream streaked plumage, amber eyes, realistic ear tufts & talons gripping stone, flickering warm lantern rim light, cool moonlight at night. | **Implemented (Stage 1.6)** |
| **02 — Paper Universe (`paper-world`)** | Approved **Cobalt-Blue Origami Owl** | Deep cobalt-blue folded cotton paper, crisp angular creases, grounded contact & ambient shadows on the woven crimson bookmark ribbon. | **Implemented (Stage 1.6)** |
| **03 — Living Newspaper (`living-newspaper`)** | **Black Editorial Ink Illustration** | Traditional engraved newspaper illustration with halftone printing, fine cross-hatching, and subtle ink imperfections on cream newsprint. | Planned (Stage 2) |
| **04 — Typewriter Desk (`typewriter-desk`)** | **Antique Bronze Owl Sculpture** | Aged brass with natural oxidation, subtle micro-scratches, warm tungsten reflections from the desk lamp, physical weight on wood. | Planned (Stage 2) |
| **05 — Gaming Room (`gaming-crt-wall`)** | **Collectible Pixel-Art Owl Figurine** | Physical retro-gaming plastic figurine with restrained internal LED glow and CRT bounce lighting. | Planned (Stage 3) |
| **06 — Cinema Darkroom (`cinema-darkroom`)** | **Emerging Darkroom Photograph** | Photographic grain gradually revealing inside a red-lit chemical developing tray with liquid reflections. | Planned (Stage 3) |
| **07 — Secret Archive (`secret-archive`)** | **Embossed Red Wax Seal Emblem** | Deep crimson wax seal pressed onto a classified editorial envelope. | Planned (Stage 3) |
| **08 — Galaxy (`story-galaxy`)** | **Luminous Owl Constellation** | Star-map silhouette formed by stars and delicate luminous connections. | Planned (Stage 4) |
| **09 — Footer (`ascii-owl-return`)** | **Original ASCII Owl** | Typographic owl integrated into the BANLOG footer landscape. | Planned (Stage 4) |

---

## 2. Living Illustrations & Micro-Animation Standard

Every major BANLOG environment must first read as a **museum-grade, desktop-wallpaper-worthy illustration**, and only after several seconds reveal itself to be quietly alive.

### Mandatory 10-Point Artistic Quality Gate
Before any animated asset or effect is accepted, it must pass all 10 criteria:
1. Visually belongs in its environment (zero pasted-on stickers).
2. Physically accurate material behavior (feathers, stone, paper, woven fabric, glass, flame).
3. Believable physical weight and grounded contact shadows.
4. Correct perspective matching the camera and horizon.
5. Anatomically or mechanically faithful motion (never squash/stretch or spin a whole flat image to fake anatomy; never use rectangular primitives for birds or train cars).
6. Accurate environmental lighting response across all 10 Tehran solar phases.
7. Coherent shadow interaction and occlusion behind foreground architecture.
8. Believable at normal viewing scale.
9. Believable in close-up inspection.
10. Art-directed cleanly on mobile, tablet, laptop, desktop, and ultrawide viewports.

**Zero Primitive Approximations Rule:** If an effect cannot be delivered at professional studio quality, do not substitute a visibly amateur placeholder. Either engineer a proper shader/rig/pre-rendered layer or document the limitation honestly.

---

## 3. Shared Physical Systems

- **Shared Wind Field (`src/lib/living-world/windModel.ts`):** Flames, rising smoke, mist layers, seasonal petals/leaves/snow, and subtle owl feather shimmer must sample the same deterministic wind field so gusts affect the scene coherently.
- **Real Tehran Solar Cycle (`src/lib/living-world/tehranTime.ts`):** Astronomical sunrise/sunset for `Asia/Tehran` across 10 phases (`pre-dawn` through `midnight`) blending genuine aligned artwork — never fake CSS brightness filters.
- **Persian Calendar Seasonal Continuity (`src/lib/living-world/persianSeason.ts`):** Seasonal architecture (e.g., snow accumulation in winter) must persist across both day and night via aligned nighttime equivalents (`exterior-winter-night.webp`), never snapping back to summer snowless stone after sunset.
- **Centralized Event Scheduling (`src/lib/living-world/eventScheduler.ts`):** Bounded randomized cooldowns, causal follow-up chains, quiet moments, offscreen pause, hidden-tab pause, and full compliance with `prefers-reduced-motion` and user motion budgets (`full` / `reduced` / `off`).
- **HDR & Software-Rendering Safety:** All custom WebGL shaders rendered inside `<EffectComposer>` + `<Bloom>` must clamp output color cleanly (no NaN, no negative alpha, no untextured additive planes) to prevent black/saturated-blue framebuffer artifacts on both hardware GPUs and software WebGL.

---

## 4. Responsive Art Direction & Performance Adaptation

- **Mobile is Art-Directed, Never Center-Cropped:** Each environment defines explicit mobile camera/framing anchors (`object-position`, owl perch anchors, compact editorial sheets) so the owl remains discoverable, landmarks remain clear, and zero redundant controls compete with the artwork.
- **Target Hardware Practicality:** Designed for smooth operation on Intel Core i7-1185G7 / Intel Iris Xe / 16GB RAM (Surface Laptop 4) and modern mobile devices via single-mesh unified shaders, prioritized lazy seasonal texture loading (never eagerly preloading all 4 seasons on cold start), adaptive DPR, and offscreen frameloop suspension.
