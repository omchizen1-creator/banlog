# نقشهٔ اتصال وب‌سایت عمومی به پنل مدیریت آینده (CMS Binding Map)

این سند قرارداد دقیق بین هر بخش تعاملی وب‌سایت عمومی بان‌لاگ و پنل مدیریت آینده (Payload CMS — فاز پس از پذیرش وب‌سایت عمومی) را تعریف می‌کند. تمامی بخش‌های پیاده‌سازی‌شده در کد منبع از همین شناسه‌های پایدار (`SectionId`) در [`src/lib/editorial-sections.ts`](../../src/lib/editorial-sections.ts) استفاده می‌کنند تا هیچ ویرایش تحریریه‌ای در آینده نیازمند تغییر کد نباشد.

---

## ۱. جدول جامع اتصال ۱۰ محیط وب‌سایت عمومی

| شناسهٔ پایدار (`SectionId`) | نام فارسی در پنل آینده | انواع محتوای مجاز | حالت انتخاب محتوا | سقف نمایش | قابلیت زمان‌بندی | وضعیت خالی (Empty State) | مرحله پیاده‌سازی |
|---|---|---|---|---|---|---|---|
| `castle-entrance` | بخش ۱ — قلعهٔ ورودی و راهنمای جغد | `article`, `deep-analysis` | `auto` | ۳ خبر هود | خیر | نمایش متن اتمسفریک بدون عدد ساختگی | Stage 1 (پیاده‌سازی‌شده) |
| `paper-world` | بخش ۲ — جهانِ بین سطرها (جهان کاغذی) | `article`, `deep-analysis`, `gadget-review`, `video-feature` | `manual` / `auto` / `mixed` | ۳ داستان شاخص با قالب مجسمه‌ای | بله | پیام صادقانهٔ نبود مطلب + لینک به `/news` | Stage 1 (پیاده‌سازی‌شده) |
| `living-newspaper` | بخش ۳ — روزنامه‌ای که زنده است | `article`, `gadget-review` | `auto` / `mixed` | ۸ خبر روز | بله | پیام صادقانهٔ خالی بودن شماره | Stage 2 |
| `typewriter-desk` | بخش ۴ — از میز تحریریه (ماشین تحریر) | `deep-analysis`, `article` | `manual` / `mixed` | ۵ یادداشت/تحلیل | بله | لینک مستقیم به آرشیو تحلیل‌ها | Stage 2 |
| `gaming-crt-wall` | بخش ۵ — پشتِ صفحه (دیوار تلویزیون‌ها) | `article`, `deep-analysis`, `video-feature`, `gadget-review` | `mixed` | ۶ گزارش گیمینگ | بله | صفحهٔ آماده به کار (Standby) | Stage 3 |
| `cinema-darkroom` | بخش ۶ — اتاق ظهور (تاریک‌خانه سینما) | `deep-analysis`, `article`, `video-feature` | `mixed` | ۵ نقد و گزارش سینما | بله | پیام خالی + لینک آرشیو سینما | Stage 3 |
| `secret-archive` | بخش ۷ — پرونده‌های ویژه | `deep-analysis`, `article` | `manual` | ۶ پرونده/مجموعه | بله | پیام نبود پروندهٔ فعال | Stage 3 |
| `multimedia-chapter` | بخش ۸ — تجربهٔ ویدیویی و چندرسانه‌ای | `video-feature`, `short-reel` | `mixed` | ۷ ویدیو و شورت | بله | پنهان کردن دکمه پخش در نبود ویدیوی واقعی | Stage 4 |
| `story-galaxy` | بخش ۹ — کهکشان مطالب | همهٔ انواع | `auto` (خوشه‌بندی‌شده) | ۲۴ ستارهٔ فعال در هر برش | خیر | لینک مستقیم به `/news` | Stage 4 |
| `ascii-owl-return` | بخش ۱۰ — بازگشت جغد و فوتر | لینک‌های ناوبری + فرم تماس | `manual` | ۱ فوتر | خیر | نمایش همیشگی ناوبری، حقوقی و فرم تماس | Stage 4 |

---

## ۲. قالب‌های قابل تکرار در «جهانِ بین سطرها» (`paper-world`)

برای اینکه سردبیر بتواند هر مقالهٔ جدیدی را بدون نیاز به طراحی ۳بعدی اختصاصی در جهان کاغذی قرار دهد، ۳ قالب مجسمه‌ای قابل تکرار تعریف شده است (`resolvePaperWorldCompositions` در `src/lib/editorial-sections.ts`):

1. **`astronaut-visor` (جایگاه `paper-world-slot-1`):**
   - دارایی مجسمه‌ای: `/assets/paper-world/astronaut.webp`
   - رنگ هالهٔ گذار بازتاب نقاب: `#e85d1a`
   - فیلدهای قابل مدیریت در CMS آینده: انتخاب مقاله (`post` relationship)، تصویر جایگزین اختیاری (`customCutoutMedia`)، تیتر کوتاه اختیاری (`titleOverride`)، زمان شروع/پایان نمایش (`startsAt`/`endsAt`).
2. **`floating-city` (جایگاه `paper-world-slot-2`):**
   - دارایی مجسمه‌ای: `/assets/paper-world/future-city.webp`
   - رنگ هالهٔ گذار: `#d61f18`
   - همان فیلدهای قابل مدیریت + اولویت نمایش دسکتاپ/موبایل.
3. **`surreal-whale` (جایگاه `paper-world-slot-3`):**
   - دارایی مجسمه‌ای: `/assets/paper-world/flying-whale.webp`
   - رنگ هالهٔ گذار: `#3b82f6`
   - همان فیلدهای قابل مدیریت.

---

## ۳. تنظیمات سراسری موردنیاز از `SiteSettings` در فاز پنل آینده (Stage 1.5 Living World Contracts)

تمامی کنترل‌های محیط زنده که در Stage 1.5 پیاده‌سازی شده‌اند برای مدیریت مستقیم در پنل مدیریت آینده (Payload CMS) طراحی شده‌اند:

- `allowPublicIndexing` (`boolean`, پیش‌فرض `false` تا صدور مجوز لانچ) — کنترل‌کنندهٔ `X-Robots-Tag` و متا `robots` (بدون ترکیب اشتباه با `robots.txt Disallow: /`).
- `defaultEnvironmentMotion` (`'full' | 'reduced' | 'off'`) — حالت پیش‌فرض پویایی و جزئیات متحرک محیط (با حفظ انتخاب کاربر در `localStorage`).
- `livingWorld.timeMode` (`'auto-tehran' | 'manual'`) و `livingWorld.manualTimePhase` (`DayPhase`) — انتخاب خودکار چرخهٔ واقعی طلوع و غروب تهران (`Asia/Tehran`) یا پیش‌نمایش دستی هر یک از ۱۰ فاز شبانه‌روز.
- `livingWorld.seasonMode` (`'auto-persian' | 'manual'`) و `livingWorld.manualSeason` (`'spring' | 'summer' | 'autumn' | 'winter'`) — انتخاب فصل خودکار بر اساس تقویم شمسی یا پیش‌نمایش دستی.
- `livingWorld.occasionMode` (`'auto' | 'none' | 'nowruz' | 'yalda' | 'christmas'`) — فعال‌سازی رویدادهای فصلی و مناسبتی.
- `livingWorld.eventFrequencyMultiplier` (`number`, بازه `0.5..2.0`) — کنترل تراکم رویدادهای `EnvironmentalEventScheduler`.
- `livingWorld.qualityPreset` (`'auto' | 'high' | 'balanced' | 'lite'`) — سطح کیفیت رندرینگ تطبیقی.
- `environments[sectionId].artworkVariants` — مدیریت فایل‌های تصویرسازی روز، غروب، شب و فصل‌ها بدون تغییر کد.
- `environments[sectionId].hiddenOwlAnchor` (`{ x, y, scale, visible }`) — تنظیم مختصات، مقیاس و نمایش جغد اوریگامی پنهان در هر محیط.
- `paperWorld.storyBindings` — نگاشت صریح (`slot:astronaut`, `slot:city`, `slot:whale`) یا هوشمند معنایی مقالات به قالب‌های جهان کاغذی همراه با Fallback خنثی (`neutral-manuscript`).
- `digitalbanStoreUrl` و `digitalbanCtaLabel` — لینک اختیاری و مستقل به فروشگاه دیجیتال‌بان در مقالات و فوتر.

