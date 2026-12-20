# SUHO.STUDIO — 1:1 Forensic Reference Blueprint for BANLOG

> **Permanent Visual & Motion Bible.** All 24 reference screenshots from `https://suho.studio/` (1440×900 desktop, `scrollHeight ≈ 27,451px`) are saved permanently in [`docs/suho-reference/`](./suho-reference/) (14 initial captures + 10 post-door transition captures). Every frontend section of **BANLOG (بان‌لاگ)** must match this exact architectural minimalism, spacing, typography discipline, hidden native scrollbar + Lenis inertia, and 3D Universe-Shift animation choreography — ZERO generic rounded SaaS cards, ZERO cluttered chips/badges.

---

## 1. Global Design DNA (Observed from Live Screenshots)
- **Aesthetic Rule:** Ultra-minimal, razor-sharp architectural framing, generous negative space, high-contrast alternation between **pure black (`#000000` / `#020408`)**, **warm cream (`#f5f4f0`)**, and **fine-grain light grey (`#e0e0e0` + subtle noise texture)**.
- **Zero-Clutter Discipline:** No random pill badges, no gradient button overload, no heavy glass boxes over the 3D hero, **no visible native browser scrollbar** (`scrollbar-width: none`), **no side progress dots**.
- **Smooth Scroll:** `Lenis` inertia scroll (`lerp: 0.08`) + GSAP `ScrollTrigger` pinned runways and continuous 3D Universe-Shift scrubbing.
- **Bottom Dock (`navigationFrame`) — EXACT SPEC:**
  - **Shape:** Sharp rectangular bar (`border-radius: 0–2px`, width `~460px`, height `52px`, `1px` hairline border).
  - **Contents (ONLY 3 cleanly framed cells, swapped per user request):**
    1. Right/start cell: minimal 2-line hamburger `=` button (opens upward minimal drawer)
    2. Center cell: single tracked section label (`خانه` · `درباره` · `برگزیده‌ها` · `ریلز` · `نقد و گیم` · `اعتماد` · `تماس`)
    3. Left/end cell: minimal twin-eye Owl SVG mark (`24px`)
  - **Dynamic States:**
    - `dark` translucent + white text (`HOME`, `"در تحریریه."` pre-wipe, `WORK` reel, `CONTACT`)
    - `light` frosted cream/grey + dark ink (`ABOUT`, `"در تحریریه."` post-wipe, `SHOWREEL`, `SHORTS`, `OFF THE CLOCK`, `CLIENTS`)
    - `coral` / `gold` / `silver` accent tints on the 3 Spotlight Cards (`#personal-edits`)
    - `hidden` during `#about` & `#shorts` 3D tilt-out transitions and at 100% ASCII art footer.

---

## 2. Exact Post-Door Choreography (24 Forensic Screenshots, 0% → 100%)

| # | Suho Section | Ref Screenshots | Scroll Height & BG | Exact Visuals & Animations | 1:1 BANLOG Persian Component |
|---|---|---|---|---|---|
| **01** | **Portal Vortex Loader** | `01_loader_000.png`, `02_loader_031.png` | Fullscreen `#020408` | WebGL spiral vortex shader + bottom-left tabular `000%` counter. | [`Loader.tsx`](../src/loader/Loader.tsx) |
| **02** | **3D Portal Hero** | `03_hero_000.png` | `hero-runway` (`460vh`), `#020408` | 3D depth-displaced Owl Sanctuary + hinged golden door + side-aligned boxless title + `↓ اسکرول`. | [`World.tsx`](../src/components/World.tsx), [`PhotorealStage.tsx`](../src/experience/sanctuary/PhotorealStage.tsx) |
| **03** | **About Prose + Tilt-Out (`#about-runway`)** | `03b_door_to_about_rise.png`, `04_about_020.png`, `04b_about_tilt_out_card.png` | Grainy cream `#f5f4f0` over `#000` | Rises from door outro, reveals 5 sequential inline video pills (1st large), then detaches into rounded counterclockwise-tilted (`-5.2°`) card over `#000` while dock hides. | [`AboutSection.tsx`](../src/components/suho/AboutSection.tsx) |
| **04** | **On the Clock Diagonal Wipe (`#on-clock`)** | `05a_on_clock_dark_diag_wipe.png`, `05_work_cover_030.png` | `#06070c` → grainy cream | Dual-layer `"در تحریریه."` cover flooded from bottom-left by diagonal grainy cream polygon wipe inverting white headline → dark charcoal (dock `dark` → `light`). | [`OnClockCover.tsx`](../src/components/suho/OnClockCover.tsx) |
| **05** | **Showreel Hero (`#showreel`)** | `05b_showreel_section.png` | Grainy grey `#e0e0e0` | Centered 3-line bold headline over sharp 16:9 Showreel frame. | [`ShowreelSection.tsx`](../src/components/suho/ShowreelSection.tsx) |
| **06** | **Pinned Horizontal Showcase (`#work`)** | `06_work_horizontal_040.png`, `07_work_horizontal_050.png` | Pure `#000000` | GSAP pinned horizontal scroll scrub rail, italic `i` popover, sharp 16:9 frames peeking next card, `1px` scrubber bar (`END OF REEL`). | [`SelectedWorkTrack.tsx`](../src/components/suho/SelectedWorkTrack.tsx) |
| **07** | **Short Form Light Table + 3D Tilt-Away (`#shorts-runway`)** | `08_shorts_transition_060.png`, `08a_short_form_3cards.png`, `08b_shorts_3d_tilt_away.png` | Grainy light grey over `#01040b` | Side heading `"ویدیوهای کوتاه"` + 3 staggered 9:16 vertical cards (`0`, `84px`, `32px` offsets); exits via 3D perspective `rotateY(-22deg) rotateX(4deg)` tilt-away over `#000` (dock hides). | [`ShortFormTable.tsx`](../src/components/suho/ShortFormTable.tsx) |
| **08** | **Off the Clock Portal Letter (`#off-clock`)** | `08c_off_clock_portal_letter.png` | Grainy grey + dark square window | Giant `"خارج از تحریریه"` overlapping a dark square portal window revealing pastel emerald/amber gradient inside the overlapping letter. | [`OffClockCover.tsx`](../src/components/suho/OffClockCover.tsx) |
| **09** | **3 Ambient Spotlight Cards + Cream Washes (`#personal-edits`)** | `09_personal_deadlock_070.png`, `09b_cream_flash_wash.png`, `09c_personal_reze_violet.png`, `10_personal_silksong_080.png` | Dark vignette + radial wash | 3 full-viewport spotlights (`olive/coral`, `violet/gold`, `teal/silver`) separated by grainy cream flash washes (`s-cream-wash`), tilted sharp frames, adaptive dock tints, Digitalban store CTAs. | [`SpotlightFilms.tsx`](../src/components/suho/SpotlightFilms.tsx) |
| **10** | **Trust Intro + Marquee + Pixel Dissolve (`#clients`)** | `10b_creators_who_trust.png`, `11_clients_trust_090.png`, `12_trust_dissolve_094.png` | Grainy light grey `#e0e0e0` | `"برندها و مخاطبانی که به اعتماد بان‌لاگ تکیه دارند."` intro → dual vertical marquees + DOF blurred metrics → horizontal blue/lavender pixel-particle dissolve canvas. | [`TrustSection.tsx`](../src/components/suho/TrustSection.tsx) |
| **11** | **Contact Form + Full-Bleed ASCII Footer (`#contact`)** | `13_contact_096.png`, `14_ascii_footer_100.png` | Pure `#000000` | Hairline bottom-bordered form (`POST /api/contact-messages`) + twinkling stars & moon + full-bleed multi-color animated ASCII landscape (`data-universe-theme="hidden"`). | [`ContactAsciiFooter.tsx`](../src/components/suho/ContactAsciiFooter.tsx) |

---

## 3. Rebuild Protocol (User Approval Required Before Merge)
- **Phases 1–7 (Built on unmerged branch `phase-02-hero-suho-dock`):** Full 24-screenshot forensic reference archived + all 11 exact Suho hero & post-door sections wired with hidden-scrollbar Lenis + GSAP ScrollTrigger Universe Shifts.
- **Phase 8 (Next after approval):** Article Reader (`/news/[slug]`) + Explore/Search (`/explore`) matching the exact minimal Suho aesthetic.
- **Phases 9 & 10:** Full Technical/Security/RBAC Audit + Final Visual 1:1 Side-by-Side QA against `docs/suho-reference/`.
