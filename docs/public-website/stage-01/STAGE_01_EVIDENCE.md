# گزارش و شواهد پذیرش مرحله ۱ (Stage 1) — وب‌سایت عمومی بان‌لاگ

- **شاخهٔ توسعه:** `feat/banlog-public-editorial-universe`
- **مبنای شاخهٔ `main`:** `6228097`
- **کمیت پاکسازی مجزا:** `72fd003` (جزئیات کامل در [`../REPOSITORY_CLEANUP.md`](../REPOSITORY_CLEANUP.md))
- **شاخهٔ مستندات پنل (پکیج ۱ — محفوظ برای فاز بعد):** `feat/editorial-cms-platform` (`d9a232d`)
- **وضعیت سئوی پیش از لانچ:** `X-Robots-Tag: noindex, nofollow` + `<meta name="robots" content="noindex, nofollow">` فعال؛ `robots.txt` منطبق با مستندات رسمی گوگل (`Allow: /` بدون ترکیب اشتباه با `Disallow: /`).

---

## ۱. ویدیوی واقعی ضبط‌شده از مرورگر (Browser Recording)

برای ارزیابی واقعی حرکت جغد، بیداری، پرواز، باز شدن دروازه، ورود به «جهانِ بین سطرها»، جابه‌جایی میان داستان‌ها و باز شدن صفحهٔ واقعی مقاله:
- [`video/stage-01-owl-castle-to-paper-world.webm`](./video/stage-01-owl-castle-to-paper-world.webm)

---

## ۲. گالری ۱۲ اسکرین‌شات تمام‌کیفیت در ۶ ابعاد استاندارد

| نما / سناریو | ابعاد | لینک مستقیم تصویر در مخزن |
|---|---|---|
| قلعهٔ ورودی — جغد زنده در حالت استراحت روی نردهٔ سنگی + دکمه‌های ورود مستقیم | `1440×900` | [`01-castle-owl-sleeping-1440x900.png`](./screenshots/01-castle-owl-sleeping-1440x900.png) |
| قلعهٔ ورودی — پرواز جغد از میان دروازهٔ طلایی در حال گشوده شدن | `1440×900` | [`02-castle-owl-flight-door-opening-1440x900.png`](./screenshots/02-castle-owl-flight-door-opening-1440x900.png) |
| جهانِ بین سطرها — نمای فول‌اچ‌دی با جغد اوریگامی آبی روی ربان سرخ | `1920×1080` | [`03-paper-world-between-lines-1920x1080.png`](./screenshots/03-paper-world-between-lines-1920x1080.png) |
| جهانِ بین سطرها — نمای دسکتاپ با فضانورد کاغذی، شهر معلق، نهنگ و کارت داستان واقعی CMS | `1440×900` | [`04-paper-world-between-lines-1440x900.png`](./screenshots/04-paper-world-between-lines-1440x900.png) |
| جهانِ بین سطرها — تمرکز روی داستان دوم (`02 — 03`) در ابعاد لپ‌تاپ | `1366×768` | [`05-paper-world-story-02-focus-1366x768.png`](./screenshots/05-paper-world-story-02-focus-1366x768.png) |
| جهانِ بین سطرها — نمای تبلت | `1024×768` | [`06-paper-world-tablet-1024x768.png`](./screenshots/06-paper-world-tablet-1024x768.png) |
| جهانِ بین سطرها — نمای موبایل استاندارد | `390×844` | [`07-paper-world-mobile-390x844.png`](./screenshots/07-paper-world-mobile-390x844.png) |
| جهانِ بین سطرها — نمای موبایل کوچک | `360×800` | [`08-paper-world-mobile-360x800.png`](./screenshots/08-paper-world-mobile-360x800.png) |
| حالت مطالعهٔ مستقیم (Direct Reading Mode) بدون انیمیشن با فیلتر و جست‌وجو | `1440×900` | [`09-direct-reading-mode-1440x900.png`](./screenshots/09-direct-reading-mode-1440x900.png) |
| ناوبری واقعی به صفحهٔ مقاله (`/news/[slug]`) پس از بارگذاری مجدد | `1440×900` | [`10-article-page-navigation-1440x900.png`](./screenshots/10-article-page-navigation-1440x900.png) |
| صفحهٔ آرشیو و جست‌وجوی سرور-رندر (`/news`) | `1440×900` | [`11-news-archive-page-1440x900.png`](./screenshots/11-news-archive-page-1440x900.png) |
| رفتار کاهش حرکت (`prefers-reduced-motion: reduce`) | `1440×900` | [`12-reduced-motion-1440x900.png`](./screenshots/12-reduced-motion-1440x900.png) |

---

## ۳. نتایج واقعی تست‌ها و راستی‌آزمایی

- `npm run typecheck` ← **پاس (۰ خطا)**
- `npm run lint` ← **پاس (۰ خطا، ۰ هشدار)**
- `npm run test:int` ← **پاس (۳ فایل، ۹/۹ تست سبز — شامل تست ماشین حالت ۱۲گانه جغد، نرمال‌سازی جست‌وجوی فارسی، نبود Fallback جعلی و کوئری واقعی SQLite)**
- `npm run build` ← **پاس (ساخت موفق Next.js 16.4.6 شامل `/`، `/news`، `/news/[slug]`، `/panel`، `/admin` و `/robots.txt`)**
- **راستی‌آزمایی مرورگر (Playwright):**
  - بدون سرریز افقی (`overflow=false`) در هر ۶ ابعاد (`1920×1080`، `1440×900`، `1366×768`، `1024×768`، `390×844`، `360×800`).
  - خطای کنسول و جاوااسکریپت: `۰`.
  - اسکرول سریع و اسکرول معکوس (Reverse Scroll) بدون قفل یا خطا تایید شد.
  - مسیر مستقیم مقاله (`/news/[slug]`) و بارگذاری مجدد (Refresh) تایید شد.
  - مسیر پنل موجود (`/panel`) دست‌نخورده و با وضعیت HTTP `200` تایید شد.
  - تست روی دستگاه فیزیکی `Surface Laptop 4` انجام نشده است و در اینجا ادعا نمی‌شود؛ تمامی تست‌ها در محیط Chromium لینوکس با SwiftShader WebGL و نرخ DPR تطبیقی اجرا شده‌اند.
