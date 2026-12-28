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
| **Stage 1** | راستی‌آزمایی جامع Stage 1 (typecheck، lint، تست واحد/یکپارچه ۹/۹، build، تست مرورگر در ۶ ابعاد + ویدیو ضبط‌شده) | **Verified** | `docs/public-website/stage-01/STAGE_01_EVIDENCE.md` + ۱۲ اسکرین‌شات + ویدیو `.webm` |
| **Stage 2** | تکمیل جهان کاغذی، فصل ۰۳ «روزنامه‌ای که زنده است»، فصل ۰۴ «از میز تحریریه / ماشین تحریر» | **Planned** | پس از تایید ایستگاه بصری Stage 1 |
| **Stage 3** | فصل ۰۵ «پشتِ صفحه (دیوار CRT گیمینگ)»، فصل ۰۶ «اتاق ظهور (سینما)»، فصل ۰۷ «پرونده‌های ویژه» | **Planned** | پس از تایید Stage 2 |
| **Stage 4** | فصل ۰۸ «تجربه ویدیویی واقعی»، فصل ۰۹ «کهکشان مطالب»، دگردیسی‌های جغد و فصل ۱۰ «بازگشت جغد / فوتر ASCII» | **Planned** | پس از تایید Stage 3 |
| **Stage 5** | صفحات کامل مقاله، دسته‌بندی‌ها، برچسب‌ها، نویسندگان، مجموعه‌ها، درباره، تماس و ۴۰۴ اختصاصی | **Planned** | پس از تایید Stage 4 |
| **Stage 6** | پاکسازی نهایی مخزن، بهینه‌سازی عملکرد، دسترس‌پذیری، سئو، رگرسیون و تحویل نهایی وب‌سایت عمومی | **Planned** | پس از تایید Stage 5 |
