# وضعیت پیاده‌سازی وب‌سایت عمومی بان‌لاگ (IMPLEMENTATION STATUS)

- **شاخهٔ فعال:** `feat/banlog-public-editorial-universe`
- **مبنای شروع:** `main` (`6228097`)
- **شاخهٔ مستندات پنل (پکیج ۱ — محفوظ برای فاز بعد):** `feat/editorial-cms-platform` (`d9a232d`)
- **وضعیت سئوی پیش از لانچ:** `noindex, nofollow` فعال روی هدر HTTP و متاتگ HTML (با `robots.txt` استاندارد مطابق مستندات رسمی گوگل).

---

## جدول پیگیری الزامات (Planned / In progress / Implemented / Verified / Blocked)

| مرحله | الزام / قابلیت | وضعیت | توضیحات و شواهد |
|---|---|---|---|
| **Stage 1** | ممیزی مخزن و پاکسازی امن اولیه (حذف `TrustSection` با آمار ساختگی، `OffClockCover`، `AboutSection`، `SUHO_REFERENCE_BLUEPRINT.md`، حذف Fallback خاموش) | **Verified** | کمیت `72fd003` + سند `docs/public-website/REPOSITORY_CLEANUP.md` |
| **Stage 1** | معماری دادهٔ عمومی آمادهٔ اتصال به CMS (`editorial-sections.ts` و `CMS_BINDING_MAP.md`) | **Verified** | قرارداد ۱۰ محیط + ۳ قالب مجسمه‌ای قابل تکرار + تست واحد/یکپارچه |
| **Stage 1** | شخصیت اصلی «جغد زندهٔ بان‌لاگ» (مدل ۳بعدی مفصلی + ماشین حالت صریح ۱۲گانه + دگردیسی به اوریگامی آبی کبالت + تنظیم حرکت کاربر) | **Verified** | `src/experience/owl/*` + ۶ تست خودکار + ویدیوی مرورگر |
| **Stage 1** | یکپارچه‌سازی قلعهٔ ورودی تاییدشده با بیداری، پرواز و ورود جغد از دروازه + رد سریع برای بازدیدکنندهٔ تکراری | **Verified** | `Sanctuary.tsx`, `CastleOwlGuide.tsx`, `Hud.tsx`, `Loader.tsx` + اسکرین‌شات و ویدیو |
| **Stage 1** | فصل ۰۲ — «جهانِ بین سطرها» (آسمان کبالت، صخره‌های کاغذی خطی چندلایه، ربان سرخ ۳بعدی، جغد اوریگامی آبی روی ربان، ۳ مجسمه کاغذی متصل به مطالب واقعی CMS، گذار بازتاب نقاب و ناوبری مقاله) | **Verified** | `PaperWorldSection.tsx`, `PaperWorldCanvas.tsx`, `public/assets/paper-world/*.webp` |
| **Stage 1** | ناوبری دائمی تحریریه + حالت مطالعهٔ مستقیم + صفحهٔ آرشیو و جست‌وجوی `/news` + خودمیزبانی فونت `Vazirmatn` | **Verified** | `EditorialNav.tsx`, `DirectReadingView.tsx`, `src/app/(frontend)/news/page.tsx`, `src/app/(frontend)/fonts/*` |
| **Stage 1** | کنترل‌های پیش از لانچ `noindex` منطبق با گوگل | **Verified** | `X-Robots-Tag: noindex, nofollow` + `robots.txt` (`Allow: /`) بررسی‌شده روی سرور تولیدی |
| **Stage 1.5** | حذف کامل جغد ۳بعدی پرنده (`OwlCharacter3D`, `CastleOwlGuide`, `owlStateMachine`, `PaperWorldCanvas`) و جایگزینی با جغد اوریگامی رسمی آبی کبالت (استخراج‌شده از مرجع مالک) | **Implemented** | `public/assets/owl/origami-owl.webp` + مقایسهٔ کنارهم `01-reference-vs-isolated-owl.png` |
| **Stage 1.5** | چرخهٔ واقعی شبانه‌روز تهران (`Asia/Tehran`، ۱۰ فاز، محاسبهٔ نجومی طلوع/غروب) و فصل‌های تقویم شمسی (بهار، تابستان، پاییز، زمستان + نوروز، یلدا، کریسمس) | **Implemented** | `src/lib/living-world/tehranTime.ts`, `persianSeason.ts`, `usePreferencesStore.ts` |
| **Stage 1.5** | موتور رویدادهای محیطی طبیعی (`EnvironmentalEventScheduler`) + قلعهٔ زنده با دارایی‌های ترازپیکسلی روز/غروب/شب/۴فصل، پرندهٔ نشسته با زنجیرهٔ علّی، پنجره‌ها، موج آب، شهاب‌سنگ و جغد پنهان | **Implemented** | `PhotorealStage.tsx`, `CastleLivingAtmosphere.tsx`, `public/assets/sanctuary/exterior-*.webp` |
| **Stage 1.5** | بازسازی کیفیت بصری «جهانِ بین سطرها» (تصویرسازی یکپارچه روز/شب، جغد اوریگامی روی ربان سرخ، نهنگ کاغذی، پرندگان اوریگامی، قطار مینیاتوری شهر معلق، بازتاب نقاب، برگ‌های معلق، تیتر ادغام‌شده روی صفحهٔ کتاب) | **Implemented** | `PaperWorldSection.tsx`, `public/assets/paper-world/world-{day,night}.webp`, `globals.css` |
| **Stage 1.5** | رفع ایرادات Stage 1 (نگاشت معنایی مقالات به‌جای اندیس کور، اصلاح فیلتر دسته‌بندی گیمینگ/سینما/فناوری، شتاب بارگذاری اولیه، مستندسازی محیط‌های آینده در `FUTURE_ENVIRONMENTS.md`) | **Implemented** | `editorial-sections.ts`, `cms.ts`, `news/page.tsx`, `Loader.tsx`, `FUTURE_ENVIRONMENTS.md` |
| **Stage 1.6** | نظام دائمی «جغد اختصاصی هر محیط» (`ART_DIRECTION.md`) + حذف جغد کاغذی آبی از قلعه و جایگزینی با جغد عقابی اوراسیایی فتورئال (`CastleEagleOwl.tsx`) با تنفس، پلک‌زدن آناتومیک، چرخش آرام سر و نور فانوس | **Implemented** | `public/assets/owl/castle-eagle-owl-{base,blink,look}.webp`, `CastleEagleOwl.tsx` |
| **Stage 1.6** | ریشه‌یابی و حذف قطعی آرتیفکت مستطیل سیاه/آبی غروب و شب + شیدر یکپارچهٔ تک‌مش قلعه + بارگذاری تنبل فصول + بافت اختصاصی شبِ برفی زمستان (`exterior-winter-night.webp`) | **Implemented** | `PhotorealStage.tsx`, `CastleLivingAtmosphere.tsx`, `LiveFX.tsx`, `windModel.ts` |
| **Stage 1.6** | ارتقای جلوه‌های محیطی قلعه (پرندگان بال‌خمیدهٔ GLSL بدون هندسهٔ خام، مشعل‌های ۳اکتاوهٔ fBm هماهنگ با باد، ذرات فصلی ارگانیک بدون پیکسل مربعی) | **Implemented** | `CastleLivingAtmosphere.tsx`, `LiveFX.tsx` |
| **Stage 1.6** | ارتقای جهانِ بین سطرها (نهنگ کاغذی ۳تکهٔ مفصلی، قطار مینیاتوری SVG روی ریل خمیده با پوشش معماری، قرارگیری دقیق جغد اوریگامی روی ربان سرخ در موبایل و دسکتاپ) | **Implemented** | `PaperWorldSection.tsx`, `globals.css` |
| **Stage 1.6** | اصلاح معماری انتخاب مقاله در سطح پایگاه‌داده (حذف محدودیت ۱۲ مطلب اخیر برای مطالب ویژهٔ قدیمی‌تر) + تست‌های ایزولهٔ دسته‌بندی و فیلتر پیش‌نویس | **Implemented** | `cms.ts`, `editorial-sections.ts`, `tests/int/living-world.int.spec.ts` |
| **Stage 2** | فصل ۰۳ «روزنامه‌ای که زنده است»، فصل ۰۴ «از میز تحریریه / ماشین تحریر» (در انتظار تایید بصری Stage 1.6) | **Planned** | پس از تایید ایستگاه بصری Stage 1.6 |
| **Stage 3** | فصل ۰۵ «پشتِ صفحه (دیوار CRT گیمینگ)»، فصل ۰۶ «اتاق ظهور (سینما)»، فصل ۰۷ «پرونده‌های ویژه» | **Planned** | پس از تایید Stage 2 |
| **Stage 4** | فصل ۰۸ «تجربه ویدیویی واقعی»، فصل ۰۹ «کهکشان مطالب» و فصل ۱۰ «بازگشت جغد / فوتر ASCII» | **Planned** | پس از تایید Stage 3 |
| **Stage 5** | صفحات کامل مقاله، دسته‌بندی‌ها، برچسب‌ها، نویسندگان، مجموعه‌ها، درباره، تماس و ۴۰۴ اختصاصی | **Planned** | پس از تایید Stage 4 |
| **Stage 6** | پاکسازی نهایی مخزن، بهینه‌سازی عملکرد، دسترس‌پذیری، سئو، رگرسیون و تحویل نهایی وب‌سایت عمومی | **Planned** | پس از تایید Stage 5 |

