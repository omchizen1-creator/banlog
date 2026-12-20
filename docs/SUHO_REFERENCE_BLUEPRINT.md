# SUHO.STUDIO — 1:1 Forensic Reference Blueprint for BANLOG

> **Permanent Visual & Motion Bible.** All 14 reference screenshots from `https://suho.studio/` (1440×900 desktop, `scrollHeight ≈ 27,451px`) are saved permanently in [`docs/suho-reference/`](./suho-reference/). Every frontend section of **BANLOG (بان‌لاگ)** must match this exact architectural minimalism, spacing, typography discipline, and animation choreography — ZERO generic rounded SaaS cards, ZERO cluttered chips/badges.

---

## 1. Global Design DNA (Observed from Live Screenshots)
- **Aesthetic Rule:** Ultra-minimal, razor-sharp architectural framing, generous negative space, high-contrast alternation between **pure black (`#000000` / `#020408`)**, **warm cream (`#f5f4f0`)**, and **fine-grain light grey (`#e0e0e0` + subtle noise texture)**.
- **Zero-Clutter Discipline:** No random pill badges, no gradient button overload, no heavy glass boxes over the 3D hero.
- **Smooth Scroll:** `Lenis` inertia scroll + GSAP `ScrollTrigger` pinned runways.
- **Bottom Dock (`navigationFrame`) — EXACT SPEC:**
  - **Shape:** Sharp rectangular bar (`border-radius: 0–2px`, width `~450px`, height `52px`, `1px` hairline border).
  - **Contents (ONLY 3 elements):**
    1. Minimal twin-eye / Owl SVG mark (`24px`)
    2. Single centered tracked section label (`خانه` · `درباره` · `برگزیده‌ها` · `ریلز` · `نقدها` · `اعتماد` · `تماس`)
    3. Minimal 2-line hamburger `=` button (opens upward minimal drawer)
  - **Dynamic States:**
    - Dark translucent + white text (`HOME`, `WORK` reel, `CONTACT`)
    - Frosted light grey/white + dark ink (`ABOUT`, `WORK` cover, `SHORTS`, `CLIENTS`)
    - Dark + accent tint (amber/coral) on Spotlight Cards (`PERSONAL EDITS`)
    - **Hidden** at 100% ASCII art footer.

---

## 2. Exact 9-Section Choreography (0% → 100%)

| # | Suho Section | Ref Screenshot | Scroll Height & BG | Exact Visuals & Animations | 1:1 BANLOG Persian Mapping |
|---|---|---|---|---|---|
| **01** | **Portal Vortex Loader** | `01_loader_000.png`, `02_loader_031.png` | Fullscreen `#020408` | WebGL spiral vortex shader + bottom-left tabular `000%` counter. | گرداب WebGL زمردی/نورانی + شمارندهٔ درصد + نشان جغد. |
| **02** | **3D Portal Hero** | `03_hero_000.png` | `pin-spacer` `5400px`, `#020408` | 3D dark gothic sanctuary (stairs, glowing floor veins, flames, central vertical light beam). **Side-aligned minimal text** (no box!): bold title + subtitle + italic rotating word + `↓ اسکرول`. Vertical rotated credit on opposite edge. Dark rectangular Bottom Dock (`خانه`). | صحنهٔ فوتورئال سه‌بعدی دروازهٔ جغد طلایی (`IMG_0626.JPG` + باز شدن لولادار در + تالار داخلی) + **تیتر مینیمال کنار صفحه بدون باکس** + حرکت لرزان اول‌شخص. |
| **03** | **About / Narrative Bio (`#about`)** | `04_about_020.png` | `universe-shift` `4464px`, warm cream `#f5f4f0` | Pure cream surface, **ZERO clutter**. Large centered editorial prose (`~38px`) with **5 rounded-rectangle (`14px` radius) inline video thumbnails** embedded seamlessly inside sentences with soft shadow. Dock switches to **Light** (`درباره`). | بیانیهٔ بان‌لاگ با تایپوگرافی وسط‌چین و ۵ ویدیو-کپسول درون‌متنیِ کلیک‌پذیر (باز شدن پلیر تمام‌صفحه). |
| **04** | **Chapter Cover ("On the clock.")** | `05_work_cover_030.png` | `900px`, grainy light grey `#e0e0e0` | Full-viewport tactile noise-grain grey, massive empty breathing space, bottom-corner giant muted display title + 1-line subtitle. Light Dock (`برگزیده‌ها`). | کاور فصل «در تحریریه.» با بافت نویز کاغذی خاکستری روشن و تیتر بزرگ گوشهٔ پایین. |
| **05** | **Pinned Horizontal Showcase (`#work`)** | `06_work_horizontal_040.png`, `07_work_horizontal_050.png` | `6480px`, pure `#000000` | GSAP pinned horizontal scroll track. Top uppercase title + tiny italic `i` info trigger, **sharp-edged (`radius: 0`) large 16:9 media frame** with next card peeking at edge, **1px hairline timeline scrubber** (`0:32 —|— 0:41`), `↓ ادامهٔ اسکرول`. Dark Dock (`برگزیده‌ها`). | ویترین افقی پین‌شدهٔ ویدیوها و گزارش‌های ویژهٔ **برج جغدها و کمپ کاوشگران** (با خط زمان `1px` و پیش‌نمایش تمام‌صفحه). |
| **06** | **Short Form / Light Table (`#shorts`)** | `08_shorts_transition_060.png` | `1800px`, grainy light grey `#e0e0e0` | Clean cut from `#work` (`پایان ریل` / `↓ ویدیوهای کوتاه`) into grainy grey stage with 3 unfurling vertical short-form cards (`9:16`), followed by `"خارج از تحریریه."` (`Off the Clock`) cover (`900px`). Light Dock (`ریلز`). | ۳ ریلز کوتاه عمودی ۹:۱۶ بان‌لاگ (تکنولوژی، گیم، آنباکسینگ دیجیتال‌بان) با انیمیشن باز شدن بادبزنی روی پس‌زمینهٔ خاکستری نویزدار. |
| **07** | **Ambient Spotlight Cards (`#personal-edits`)** | `09_personal_deadlock_070.png`, `10_personal_silksong_080.png` | `4336px`, dark vignette + radial wash | Full-viewport stacked spotlight sections. Each has a **unique radial ambient wash** (olive green, teal-slate, amber), expressive display title + 3-line editorial note on one side, and a **sharp square/tilted artwork frame with thin offset border** on the other. Dock takes **accent tint** (`نقد و گیم`). | ۳ اسپات‌لایت تمام‌صفحه برای **رصدخانه (گیم و سینما)** و **خزانهٔ آرتیفکت‌ها (بررسی گجت + لینک خرید دیجیتال‌بان)**. |
| **08** | **Trust Marquee + Particle Dissolve (`#clients`)** | `11_clients_trust_090.png`, `12_trust_dissolve_094.png` | `4865px`, grainy light grey `#e0e0e0` | Giant centered `"اعتماد"` / `"دیجیتال‌بان"` display word; **dual vertical marquee columns on far edges** (square icons/avatars + numbers) + **DOF-blurred large metrics floating behind**. At bottom, giant word turns solid black and **dissolves into blue/emerald pixel particle dust** into black Contact band. | ویترین اکوسیستم برندها و آمار اعتماد **دیجیتال‌بان × بان‌لاگ** (مارکی عمودی دوتایی + اعداد محوشدهٔ پس‌زمینه + انیمیشن پودر شدن پیکسلی). |
| **09** | **Contact Form + Full-Bleed ASCII Footer (`#contact`)** | `13_contact_096.png`, `14_ascii_footer_100.png` | `1800px`, pure `#000000` | Drifting ASCII stars + greyscale ASCII moon/owl on side; **minimal hairline bottom-bordered inputs** (`نام`, `ایمیل`, `پیشنهاد خبر یا همکاری` + `ارسال ↗` with ZERO boxes), social links (`اینستاگرام`, `یوتیوب`, `آپارات`, `تلگرام` + `پنل تحریریه`). At 100%, full-bleed **multi-color ASCII art landscape** (greyscale moon, blue/emerald mountains, glowing red/amber orb) and **Bottom Dock hides**. | فرم تماس متصل به `POST /api/contact-messages` (Payload CMS) + فوتر تمام‌صفحهٔ **ASCII چندرنگ** (ماه، کوهستان زمردی/آبی و گوی نورانی). |

---

## 3. Strict Phase-by-Phase Rebuild Protocol (User Approval Required After Every Phase)
- **Phase 1 (Current — Awaiting Approval):** Forensic audit of `suho.studio` (14 saved screenshots + this blueprint) + cleanup of all rejected cluttered UI components.
- **Phase 2:** **Hero Polish + Exact Suho Rectangular Bottom Dock** (side-aligned minimal Persian hero typography without boxes, vertical credit, razor-sharp 3-element rectangular adaptive Bottom Dock + minimal upward menu + vertical wipe).
- **Phase 3:** **Section 03 (About Prose + 5 Inline Video Pills) + Section 04 (Grainy Chapter Cover)**.
- **Phase 4:** **Section 05 (Pure-Black Pinned Horizontal Showcase with 1px timeline scrubber) + Section 06 (Grainy Short-Form 9:16 Unfurling Cards)**.
- **Phase 5:** **Section 07 (Full-Viewport Ambient Spotlight Cards with per-card radial wash & offset border + Digitalban Store CTA)**.
- **Phase 6:** **Section 08 (TRUST Dual-Column Vertical Marquee + DOF Blurred Metrics + Canvas Pixel Particle Dissolve)**.
- **Phase 7:** **Section 09 (Minimal Hairline Contact Form wired to Payload CMS + Full-Bleed Multi-Color ASCII Landscape Footer)**.
- **Phase 8:** **Article Reader (`/news/[slug]`) + Explore/Search (`/explore`)** matching the exact minimal Suho aesthetic.
- **Phase 9 & 10:** Full Technical/Security/RBAC Audit + Final Visual 1:1 Side-by-Side Comparison against `docs/suho-reference/`!
