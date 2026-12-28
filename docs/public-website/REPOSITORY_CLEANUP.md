# گزارش پاکسازی مخزن — وب‌سایت عمومی بان‌لاگ (Stage 1 Initial Cleanup)

- **شاخه:** `feat/banlog-public-editorial-universe`
- **مبنای شروع:** `main` (`6228097`)
- **تاریخ اجرا:** ۲۰۲۶-۱۲-۲۸
- **هدف:** حذف بخش‌های کپی‌شدهٔ منسوخ Suho Studio، آمارهای ساختگی عمومی و Fallback خاموش داده‌های نمایشی، همراه با حفظ کامل دارایی‌های تاییدشدهٔ قلعه، لوگوی جغد، پنل فعلی، دیتابیس و تست‌ها.

---

## ۱. اقلام حذف‌شده یا جایگزین‌شده در پاکسازی اولیه (Stage 1)

| مورد حذف‌شده / اصلاح‌شده | دلیل حذف / اصلاح | شواهد عدم استفاده یا منسوخ بودن | جایگزین | کاهش حجم تقریبی |
|---|---|---|---|---|
| `src/components/suho/TrustSection.tsx` | شامل اعداد کاملاً ساختگی (`2.4M`، `480K`، `950K`، `161K`) + حلقهٔ `requestAnimationFrame` دائمی خارج از دید + کپی مستقیم بخش `TRUST` سایت Suho. | بررسی خط‌به‌خط `TrustSection.tsx` (خطوط ۵–۱۷ و ۵۳–۶۹)؛ مغایر با بندهای ۱، ۱۲ و ۱۵ دستورکار. | حذف کامل آمارهای ساختگی؛ نمایش صرفاً محتوای واقعی تحریریه. | `~5.6 KB` کد + حذف `~25` خط CSS و یک حلقهٔ `rAF` دائمی |
| `src/components/suho/OffClockCover.tsx` | کاور تکرارشونده و کپی مستقیم بخش `Off the Clock` سایت Suho بدون کارکرد تحریریه‌ای مستقل. | تنها یک ارجاع در `EditorialUniverse.tsx` داشت و محتوای پویای CMS نداشت. | حذف شده و با ساختار جهان‌های اصیل بان‌لاگ جایگزین می‌شود. | `~1.1 KB` کد + `~52` خط CSS |
| `src/components/suho/AboutSection.tsx` | مقدمهٔ تکراری کپی Suho با ۵ کپسول ویدیوی نمایشی شبیه‌سازی‌شده (بدون منبع ویدیوی واقعی). | جایگزین‌شده با فصل دوم اصیل بان‌لاگ («جهانِ بین سطرها»). | `src/components/worlds/PaperWorldSection.tsx` (جهانِ بین سطرها — Stage 1). | `~6.8 KB` کد + `~49` خط CSS |
| `docs/SUHO_REFERENCE_BLUEPRINT.md` | دستورالعمل منسوخ کپی‌برداری مو‌به‌مو از Suho Studio. | با تصمیم جدید مالک، رویکرد کپی Suho بازنشسته شده است. | `PROJECT_MASTER.md` به‌روزرسانی‌شده + `docs/public-website/*`. | `~8.8 KB` |
| `FALLBACK_POSTS` در `src/lib/zones.ts` و `src/lib/cms.ts` | جایگزینی خاموش مطالب نمایشی (دارای متن آنباکسینگ و امتیاز فرضی) هنگام خطا یا خالی بودن پایگاه‌داده. | در `src/lib/cms.ts` خطوط ۸۱، ۸۴، ۱۲۲، ۱۵۵ و ۱۷۴–۱۷۹ خطاهای DB را پنهان می‌کرد. | کوئری واقعی `Payload CMS` با بازگشت آرایهٔ خالی صادقانه + پرچم `dbError` در `src/lib/cms.ts`. | `~8.4 KB` |
| قواعد CSS منسوخ `.s-about*`، `.s-offclock*`، `.s-trust*` در `src/app/(frontend)/globals.css` | استایل‌های مربوط به ۳ کامپوننت حذف‌شده بالا. | بررسی کامل با `rg` نشان داد هیچ کامپوننت دیگری از این کلاس‌ها استفاده نمی‌کند. | حذف تمیز؛ استایل‌های جهان‌های جدید در بخش مستقل اضافه می‌شوند. | `~130` خط CSS |

---

## ۲. موارد محافظت‌شده (Protected — دست‌نخورده)

- دارایی‌های تاییدشدهٔ قلعه در `public/assets/sanctuary/*` (`exterior.webp`, `depth.png`, `door_left.webp`, `door_right.webp`, `interior.webp`)
- لوگوی رسمی جغد آبی در `public/assets/brand/owl-logo.webp`, `owl-logo.png`, `src/app/icon.png`
- دارایی‌های تحریریه در `public/assets/editorial/*`
- کامپوننت‌های چندرسانه‌ای و فوتر برای ارزیابی/ارتقا در Stage 4 (`ShowreelSection`, `SelectedWorkTrack`, `ShortFormTable`, `SpotlightFilms`, `FullscreenPlayer`, `ContactAsciiFooter`)
- پیاده‌سازی فعلی `/panel` و `/admin` و پایگاه‌دادهٔ `banlog.db` (۱۲ پست واقعی موجود کاملاً حفظ شده‌اند)
- شاخهٔ `feat/editorial-cms-platform` و شواهد پکیج ۱ (`d9a232d`)
- وابستگی‌های `package.json` (`@gradio/client`, `adm-zip`, `draco3dgltf`, `meshoptimizer`, `@gltf-transform/*`): در این مرحله به‌علت عدم نیاز به دست‌کاری `package-lock.json` در محیط آفلاین فعلی، برای پاکسازی نهایی Stage 6 علامت‌گذاری و مستند شدند تا هیچ ریسکی در نصب آفلاین ایجاد نشود.

---

## ۳. پاکسازی Stage 1.5 — حذف کامل جغد ۳بعدی پرندهٔ رویه‌ای (Procedural Owl)

بر اساس تصمیم صریح مالک مبنی بر رد مدل ۳بعدی پرنده و جایگزینی با **جغد اوریگامی آبی کبالت رسمی** (ایستا و یکپارچه در محیط) و فلسفهٔ **تصویرسازی‌های زنده (Living Illustrations)**، فایل‌های زیر به‌طور کامل حذف شدند:

| فایل حذف‌شده | دلیل حذف | جایگزین Stage 1.5 |
|---|---|---|
| `src/experience/owl/OwlCharacter3D.tsx` | مدل ۳بعدی رویه‌ای ردشده توسط مالک | دارایی شفاف و باکیفیت `/assets/owl/origami-owl.webp` (استخراج‌شده و بازسازی‌شده از مرجع مالک) |
| `src/experience/owl/CastleOwlGuide.tsx` | پرواز دائمی جغد در قلعه (منسوخ) | جغد اوریگامی پنهان روی پایهٔ سنگی قلعه در `PhotorealStage.tsx` + `CastleLivingAtmosphere.tsx` |
| `src/experience/owl/owlStateMachine.ts` | ماشین حالت پرواز ۱۲گانه (منسوخ) | `src/lib/living-world/eventScheduler.ts` (زمان‌بندی رویدادهای طبیعی محیط) |
| `src/components/worlds/PaperWorldCanvas.tsx` | بوم ۳بعدی ربان و جغد پرنده در جهان کاغذی (منسوخ) | تصویرسازی یکپارچه روز/شب + جغد اوریگامی نشسته روی ربان سرخ در `PaperWorldSection.tsx` |
| `tests/int/owl-fsm-and-cms.int.spec.ts` | تست‌های مربوط به ماشین حالت جغد پرندهٔ حذف‌شده | `tests/int/living-world.int.spec.ts` (تست چرخهٔ تهران، تقویم فصول شمسی، زمان‌بند رویدادها و نگاشت معنایی مقالات) |


