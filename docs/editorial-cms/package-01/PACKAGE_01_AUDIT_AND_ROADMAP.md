# گزارش جامع و بستهٔ شواهد پکیج ۱ — ممیزی فنی، معماری پلتفرم تحریریه و پروتوتایپ پنل بان‌لاگ (BANLOG)

- **مالک پروژه:** سیامک — مدیرعامل دیجیتال‌بان
- **مخزن:** `omchizen1-creator/banlog`
- **مبنا (Baseline):** شاخهٔ `main` در کمیت تاییدشده `6228097`
- **شاخهٔ توسعهٔ مجزا:** `feat/editorial-cms-platform`
- **وضعیت کد تولیدی (`src/`):** کاملاً دست‌نخورده (ایزوله‌سازی کامل پکیج ۱ تا زمان تأیید طراحی بصری توسط مالک)
- **پروتوتایپ تعاملی مستقل (قابل باز کردن مستقیم در مرورگر بدون نیاز به اینترنت):**
  - [`prototype/banlog-cms-prototype-p1.html`](./prototype/banlog-cms-prototype-p1.html)
- **پوشهٔ اسکرین‌شات‌های تمام‌کیفیت (۲۰ تصویر در ابعاد `1440×900`، `1920×1080`، `1024×768` و `390×844`):**
  - [`screenshots/`](./screenshots/)

---

## ۰. تصمیم‌های ثبت‌شدهٔ مالک و سیاست‌های تأییدشده

1. **سیاست دیدگاه‌ها (Comments):**
   - دیدگاه‌ها به‌صورت پیش‌فرض **فعال** خواهند بود، اما **تأیید اجباری ناظر (Moderation)** پیش از نمایش عمومی الزامی است.
   - کلید کنترل **سراسری (Global)** در تنظیمات سایت و کلید کنترل **موردی برای هر مقاله (Per-Article)** در ویرایشگر مطلب پیاده‌سازی می‌شود (پکیج ۱۱).
2. **سیاست ایندکس موتورهای جست‌وجو (Search Indexing) — منطبق با مستندات رسمی Google Search Central:**
   - **بررسی وضعیت فعلی مخزن (کمیت `6228097`):**
     - در پوشهٔ `public/` هیچ فایل `robots.txt` وجود ندارد.
     - در `src/app/` هیچ مسیر `robots.ts` یا `sitemap.ts` وجود ندارد.
     - در [`next.config.ts`](../../../next.config.ts) هیچ هدر `X-Robots-Tag` تنظیم نشده است.
     - در [`src/app/(frontend)/layout.tsx`](../../../src/app/(frontend)/layout.tsx) صرفاً `title` و `description` تعریف شده و هیچ متا‌تگ `robots` (`noindex`) تنظیم نشده است.
   - **قاعدهٔ رسمی گوگل (بررسی‌شده در `developers.google.com/search/docs/crawling-indexing/block-indexing` و `robots-meta-tag`):**
     - **هرگز نباید `Disallow: /` در `robots.txt` را با `noindex` ترکیب کرد**؛ زیرا اگر خزندهٔ گوگل (`Googlebot`) از طریق `robots.txt` اجازهٔ خزش نداشته باشد، هرگز صفحه را واکشی نمی‌کند تا دستور `noindex` را ببیند و در صورت لینک‌شدن از سایت‌های دیگر ممکن است آدرس صفحه همچنان در نتایج جست‌وجو ظاهر شود.
   - **راهکار استاندارد مصوب برای دورهٔ پیش از راه‌اندازی (پیاده‌سازی در پکیج ۱۰):**
     - تا زمان صدور مجوز رسمی انتشار عمومی از سوی مالک (`siteSettings.seo.allowPublicIndexing === false`):
       1. مسیرهای عمومی در `robots.txt` برای خزش باز می‌مانند تا خزنده بتواند دستور `noindex` را ببیند (و هیچ `Disallow: /` همراه با `noindex` صادر نمی‌شود).
       2. روی تمامی پاسخ‌های عمومی هدر HTTP `X-Robots-Tag: noindex, nofollow` و در HTML تگ `<meta name="robots" content="noindex, nofollow" />` ارسال می‌شود.
       3. برای محیط Staging/پیش‌نمایش، محافظت با احراز هویت سرور (HTTP Auth / محدودیت دسترسی) به‌عنوان لایهٔ تکمیلی توصیه می‌شود.
     - پس از صدور مجوز رسمی لانچ توسط مالک: حذف `noindex, nofollow` از صفحات عمومی، انتشار `/sitemap.xml`، `/sitemap-articles.xml`، `/sitemap-videos.xml` و حفظ `X-Robots-Tag: noindex, nofollow` برای مسیرهای خصوصی `/panel` و `/admin`.
3. **وضعیت تأیید نهایی طراحی بصری:**
   - تا بررسی مستقل پروتوتایپ تعاملی و اسکرین‌شات‌ها توسط مالک و ممیز فنی، وضعیت در حالت **در انتظار تأیید نهایی (Pending Visual Design Approval)** باقی می‌ماند و پکیج ۲ آغاز نمی‌شود.

---

## ۱. فهرست کامل قابلیت‌های فعلی (Current Feature Inventory)

### الف) وب‌سایت عمومی (Public Frontend)
| بخش / مسیر | فایل‌های منبع | وضعیت فعلی در مبنای `6228097` |
|---|---|---|
| صفحهٔ اول سینمایی سه‌بعدی `/` | [`src/app/(frontend)/page.tsx`](../../../src/app/(frontend)/page.tsx)، [`src/components/World.tsx`](../../../src/components/World.tsx) | فعال؛ دارای لودر WebGL گردابی ([`Loader.tsx`](../../../src/loader/Loader.tsx))، صحنهٔ ۳بعدی دروازهٔ جغد ([`PhotorealStage.tsx`](../../../src/experience/sanctuary/PhotorealStage.tsx)، [`LiveFX.tsx`](../../../src/experience/sanctuary/LiveFX.tsx)، [`CameraRig.tsx`](../../../src/experience/camera/CameraRig.tsx)) و اسکرول نرم Lenis + GSAP ([`SmoothScroll.tsx`](../../../src/scroll/SmoothScroll.tsx)). |
| ۹ بخش پس از دروازه | [`src/components/EditorialUniverse.tsx`](../../../src/components/EditorialUniverse.tsx) + پوشهٔ `src/components/suho/*` | فعال؛ شامل: بخش درباره + ۵ کپسول ویدیو (`AboutSection`)، کاور و شوریل (`ShowreelSection`)، کاروسل افقی پین‌شده (`SelectedWorkTrack`)، ۳ ریلز عمودی ۹:۱۶ (`ShortFormTable`)، کاور `OffClockCover`، ۳ اسپات‌لایت تمام‌صفحه (`SpotlightFilms`)، بخش اعتماد (`TrustSection`)، فرم تماس و فوتر کهکشان ماتریکسی (`ContactAsciiFooter`)، پلیر تمام‌صفحه (`FullscreenPlayer`). |
| داک ناوبری پایین و پردهٔ گذار | [`src/components/BottomDock.tsx`](../../../src/components/BottomDock.tsx)، [`src/components/PageWipe.tsx`](../../../src/components/PageWipe.tsx) | فعال؛ داک تطبیقی (`dark`/`light`/`accent-coral`/`accent-gold`/`hidden`) با لوگوی رسمی جغد آبی (`public/assets/brand/owl-logo.webp`) و پیوند به `/panel` و `digitalban.ir`. |
| صفحهٔ خواندن مقاله `/news/[slug]` | [`src/app/(frontend)/news/[slug]/page.tsx`](../../../src/app/(frontend)/news/[slug]/page.tsx)، [`src/components/article/ArticleReader.tsx`](../../../src/components/article/ArticleReader.tsx) | فعال؛ کاور تیره، نوار پیشرفت مطالعه، فهرست مطالب (H2/H3)، `A+/A-`، ذخیره در `localStorage`، کپی لینک، کارت تک‌محصول دیجیتال‌بان و ریل افقی مطالب پیشنهادی. |
| فرم تماس فوتر | [`src/components/suho/ContactAsciiFooter.tsx`](../../../src/components/suho/ContactAsciiFooter.tsx) | متصل به `POST /api/contact-messages` (ذخیرهٔ واقعی در SQLite، اما فاقد ارسال `topic`). |

### ب) پنل مدیریت و بک‌اند فعلی
| بخش | فایل‌های منبع | وضعیت واقعی پس از ردیابی انتها-به-انتها |
|---|---|---|
| پنل سفارشی `/panel` | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx)، [`src/components/panel/VideoEditorStudio.tsx`](../../../src/components/panel/VideoEditorStudio.tsx) | فقط احراز هویت (`/api/users/login`)، خواندن کاربران/پیام‌ها و ساخت/ویرایش کاربر واقعاً به Payload متصل است. ذخیرهٔ مطلب به‌علت مغایرت اسکیمای `workflow` و `storeLinks` معیوب است؛ مدیریت صفحه اول، ۱۷ کادر رسانه، ویرایشگر عکس، تدوینگر ویدیو، پیش‌نمایش و آمار **شبیه‌سازی‌شده و ناپایدار** هستند. |
| پنل فنی Payload `/admin` | [`src/payload.config.ts`](../../../src/payload.config.ts) | فعال با ۴ کالکشن (`users`, `posts`, `media`, `contact-messages`) و ۱ گلوبال (`site-settings`) با Lexical و ترجمهٔ فارسی. |
| پایگاه‌داده و ابزارها | `banlog.db` (SQLite)، `package.json` | ۱۶ جدول SQLite (`users: 0`, `posts: 12`, `media: 0`, `contact_messages: 0`, `site_settings: 1`). کتابخانهٔ `sharp` نصب است؛ `ffmpeg`/`ffprobe` روی سرور نصب نیست و در پکیج ۷ نصب خواهد شد. |

---

## ۲. فهرست کامل ۲۷ نقص شناسایی‌شده (با شدت، فایل‌های درگیر، شواهد و پکیج رفع)

| شناسه | شدت | شرح نقص | فایل‌های منبع درگیر | شواهد فنی مشاهده‌شده در مبنای `6228097` | پکیج رفع |
|---|---|---|---|---|---|
| **D-01** | بحرانی (Critical) | دکمهٔ ذخیرهٔ صفحه اول فقط پیام موفقیت نمایش می‌دهد و چیزی ذخیره نمی‌کند | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خط ۹۱۲) | رویداد کلیک صرفاً `flash('تغییرات صفحه اول ذخیره شد ✓')` را اجرا می‌کند و هیچ درخواست `PATCH`/`POST` به API ارسال نمی‌شود. | پکیج ۴ |
| **D-02** | بحرانی (Critical) | ۱۷ کادر رسانهٔ صفحه اول فقط در state موقت React نگهداری می‌شوند | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خط ۲۱۹)، `src/components/suho/*` | آرایهٔ `INITIAL_SLOTS` درون `useState` نگهداری می‌شود و کامپوننت‌های صفحه اول مسیر عکس‌های `/assets/editorial/*.webp` را هاردکد کرده‌اند. | پکیج ۴ |
| **D-03** | بحرانی (Critical) | استفاده از `URL.createObjectURL` موقت (`blob:`) به‌جای آپلود دائمی | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خط ۳۷۰)، [`src/components/panel/VideoEditorStudio.tsx`](../../../src/components/panel/VideoEditorStudio.tsx) (خط ۱۵۳) | فایل انتخابی کاربر با `URL.createObjectURL` به آدرس `blob:` تبدیل می‌شود که با رفرش صفحه یا تغییر دستگاه از بین می‌رود و هرگز به `/api/media` ارسال نمی‌شود. | پکیج ۷ |
| **D-04** | بحرانی (Critical) | فیلترهای ویرایشگر تصویر پس از رفرش از بین می‌روند و فایل خروجی تولید نمی‌شود | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خطوط ۳۹۹–۴۰۳) | صرفاً رشتهٔ CSS `filter` در حافظهٔ React ذخیره می‌شود؛ هیچ پردازش سروری با `sharp` و هیچ سند `media` پایدار ساخته نمی‌شود. | پکیج ۷ |
| **D-05** | بحرانی (Critical) | تدوینگر ویدیو هیچ فایل ویدیویی پردازش‌شده و پایداری تولید نمی‌کند | [`src/components/panel/VideoEditorStudio.tsx`](../../../src/components/panel/VideoEditorStudio.tsx) (خطوط ۳۸۷–۳۹۷) | خروجی دکمهٔ اعمال فقط فیلتر CSS و state کلاینت است؛ هیچ پایپ‌لاین واقعی FFmpeg یا صف پس‌زمینه وجود ندارد. | پکیج ۷ |
| **D-06** | بالا (High) | پیش‌نمایش سایت در پنل شبیه‌سازی‌شده و جدا از رندر واقعی Next.js است | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خطوط ۱۱۸۵–۱۲۳۶) | کشوی پیش‌نمایش یک ماکاپ دستی کوچک (`db-pv-shell`) رندر می‌کند و به خروجی واقعی صفحه اول و مقالات متصل نیست. | پکیج ۴ |
| **D-07** | بحرانی (Critical) | آمار بازدید داشبورد و بخش اعتماد سایت کاملاً ساختگی و هاردکد هستند | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خطوط ۸۱۰–۸۶۶)، [`src/components/suho/TrustSection.tsx`](../../../src/components/suho/TrustSection.tsx) (خطوط ۵–۱۷) | اعداد ثابت `۵۸,۹۲۰`، `۴,۳۱۰`، `۴:۳۵` و سهم ۴۶٪/۲۹٪/۲۵٪ در پنل و `۲.۴M`، `۴۸۰K`، `۹۵۰K` در `TrustSection` بدون هیچ جدول آنالیتیکس در دیتابیس. | پکیج ۲ و ۱۱ |
| **D-08** | بحرانی (Critical) | مغایرت مقادیر `workflow` بین `/panel` و اسکیمای `Posts.ts` | [`src/collections/Posts.ts`](../../../src/collections/Posts.ts) (خطوط ۱۵۹–۱۶۳)، [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خط ۴۶۷) | اسکیما فقط `'writing' \| 'review' \| 'approved'` را مجاز می‌داند اما پنل `'published'` یا `'draft'` ارسال می‌کند که موجب خطای اعتبارسنجی Payload می‌شود. | پکیج ۳ و ۸ |
| **D-09** | بحرانی (Critical) | مغایرت نام فیلد `storeLinks` در پنل با `storeProduct` در اسکیما و فرانت‌اند | [`src/collections/Posts.ts`](../../../src/collections/Posts.ts) (خطوط ۲۸۷–۳۲۳)، [`src/lib/cms.ts`](../../../src/lib/cms.ts) (خط ۱۶)، [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خطوط ۴۷۰–۴۷۳) | اسکیما و سایت از گروه `storeProduct` استفاده می‌کنند اما پنل آرایهٔ ناموجود `storeLinks` را می‌خواند و می‌فرستد؛ لینک دیجیتال‌بان عملاً ذخیره نمی‌شود. | پکیج ۳ و ۹ |
| **D-10** | بالا (High) | هاردکد شدن قالب تمام مطالب روی `deep-analysis` | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خط ۴۶۴) | هنگام ارسال فرم مقاله، مقدار `format: 'deep-analysis'` به‌صورت ثابت برای هر مطلبی ارسال می‌شود و انتخاب نوع محتوا وجود ندارد. | پکیج ۳ |
| **D-11** | بالا (High) | اختصاص خودکار امتیاز ساختگی `9.2` / `9.0` به مطالب عادی | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خطوط ۲۴۴ و ۴۲۷) | مقدار پیش‌فرض امتیاز `useState('9.2')` و `'9.0'` به هر مطلبی (حتی خبر ساده) الصاق می‌شود. | پکیج ۳ |
| **D-12** | بحرانی (Critical) | ویرایشگر سادهٔ `textarea` با دکمه‌های تقلبی درج Markdown خام | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خطوط ۴۰۵–۴۱۲ و ۴۵۸–۴۶۲) | دکمه‌ها صرفاً کاراکترهای `## ` و `**` در متن می‌گذارند و هنگام ذخیره به نودهای `paragraph` سادهٔ Lexical تبدیل می‌شوند بدون تبدیل واقعی به بلوک و فرمت. | پکیج ۳ |
| **D-13** | بحرانی (Critical) | از بین رفتن ساختار RichText هنگام باز کردن و ذخیرهٔ مجدد مقاله | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خطوط ۴۱۸–۴۲۱) | تابع `startEditPost` فقط متن خام فرزندان را استخراج می‌کند؛ با یک بار ذخیرهٔ مجدد، تیترها، تصاویر، لینک‌ها، نقل‌قول‌ها و جداول پاک می‌شوند. | پکیج ۳ |
| **D-14** | بالا (High) | نبود مدیریت تصویر کاور (`heroImage`) مقاله در پنل | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) | فرم ایجاد و ویرایش مقاله در `/panel` هیچ رابطی برای آپلود یا انتخاب `heroImage` از کتابخانهٔ رسانه ندارد. | پکیج ۳ و ۷ |
| **D-15** | بالا (High) | نبود رابط بازبینی تحریریه، درخواست اصلاح، یادداشت و تأیید | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) | هیچ صف بازبینی، وضعیت «نیازمند اصلاح»، یادداشت سردبیر، تقویم انتشار یا سطل زباله/بازیابی در پنل وجود ندارد. | پکیج ۸ |
| **D-16** | بحرانی (Critical) | نبود سیستم پایدار مدیریت جایگاه‌های صفحه اول | [`src/payload.config.ts`](../../../src/payload.config.ts)، [`src/lib/cms.ts`](../../../src/lib/cms.ts) | هیچ کالکشن یا گلوبالی برای چیدمان و جایگاه‌های صفحه اول (`homepage-layouts`) با قابلیت پیش‌نویس، تاریخچه، زمان‌بندی و حالت دستی/خودکار وجود ندارد. | پکیج ۴ |
| **D-17** | بالا (High) | نبود صفحات آرشیو عمومی، صفحه‌بندی، جست‌وجو و کشف محتوا | `src/app/(frontend)/` | تنها مسیرهای `/`، `/news/[slug]` و `/panel` وجود دارند؛ مسیرهای `/news`, `/category`, `/tag`, `/author`, `/search`, `/videos`, `/shorts`, `/reviews`, `/guides`, `/about`, `/contact` و `404` اختصاصی وجود ندارند. | پکیج ۵ |
| **D-18** | بالا (High) | جایگزینی خاموش `FALLBACK_POSTS` هنگام خالی بودن یا خطای دیتابیس | [`src/lib/cms.ts`](../../../src/lib/cms.ts) (خطوط ۸۱–۸۴، ۱۱۷–۱۳۱، ۱۵۵–۱۵۶، ۱۷۴–۱۷۹)، [`src/lib/zones.ts`](../../../src/lib/zones.ts) (خطوط ۲۱۱–۳۱۸) | در خطای DB یا خالی بودن داده، مطالب نمایشی با متن‌های آنباکسینگ/تست آزمایشگاهی و نویسندگان و امتیازهای فرضی جایگزین می‌شوند. | پکیج ۳ و ۵ |
| **D-19** | بالا (High) | پیام‌های موفقیت گمراه‌کننده برای عملیات‌های ناپایدار | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx)، [`src/components/panel/VideoEditorStudio.tsx`](../../../src/components/panel/VideoEditorStudio.tsx) | نمایش پیام سبز «ذخیره شد ✓» و «روی سایت قرار گرفت ✓» در حالی که هیچ داده‌ای در پایگاه‌داده ثبت نشده است. | پکیج ۲، ۴ و ۷ |
| **D-20** | بالا (High) | ناکافی بودن تست‌های خودکار و ناهمخوانی تست E2E ادمین | [`tests/e2e/frontend.e2e.spec.ts`](../../../tests/e2e/frontend.e2e.spec.ts)، [`tests/e2e/admin.e2e.spec.ts`](../../../tests/e2e/admin.e2e.spec.ts) | تست فرانت فقط عنوان و کلمهٔ «بان‌لاگ» را چک می‌کند؛ تست ادمین دنبال عبارات انگلیسی `Dashboard` و `Users` در UI فارسی است؛ هیچ تست یکپارچه برای نشر واقعی، جایگاه‌ها، رسانه و آنالیتیکس نیست. | پکیج ۲ تا ۱۲ |
| **D-21** | بحرانی (Critical) | **نقص امنیتی جدید:** امکان ورود کاربران غیرفعال (`active: false`) به `/panel` | [`src/collections/Users.ts`](../../../src/collections/Users.ts) (خطوط ۱۸–۱۹) | شرط `active !== false` تنها در `access.admin` بررسی شده و در هوک `beforeLogin` نیست؛ بنابراین کاربر مسدودشده همچنان می‌تواند از `/api/users/login` نشست معتبر بگیرد و وارد `/panel` شود. | پکیج ۲ و ۸ |
| **D-22** | بالا (High) | **نقص جدید:** تنظیمات `SiteSettings` هرگز از `/panel` ذخیره نمی‌شود | [`src/components/panel/EditorialPanel.tsx`](../../../src/components/panel/EditorialPanel.tsx) (خط ۱۱۷۷)، [`src/globals/SiteSettings.ts`](../../../src/globals/SiteSettings.ts) | تغییر آدرس فروشگاه فقط `copy.storeUrl` را در state تغییر می‌دهد و هرگز به `/api/globals/site-settings` ارسال نمی‌شود. | پکیج ۲ و ۹ |
| **D-23** | متوسط (Medium) | **نقص جدید:** ناقص بودن فرم تماس و نبود مدیریت وضعیت پیام‌ها | [`src/components/suho/ContactAsciiFooter.tsx`](../../../src/components/suho/ContactAsciiFooter.tsx) (خط ۶۴)، [`src/collections/ContactMessages.ts`](../../../src/collections/ContactMessages.ts) | فرم فوتر فیلد `topic` را ارسال نمی‌کند و در `/panel` هیچ امکانی برای تغییر وضعیت (`new`/`read`/`replied`)، ارجاع مسئول یا ثبت پاسخ وجود ندارد. | پکیج ۱۱ |
| **D-24** | بالا (High) | **نقص جدید:** نبود باطل‌سازی فوری کش (`revalidatePath`) پس از انتشار | [`src/app/(frontend)/page.tsx`](../../../src/app/(frontend)/page.tsx)، [`src/app/(frontend)/news/[slug]/page.tsx`](../../../src/app/(frontend)/news/[slug]/page.tsx) | صفحات با `revalidate = 60` کش می‌شوند و پس از انتشار مقاله یا تغییر صفحه اول، باطل‌سازی فوری انجام نمی‌شود. | پکیج ۳ و ۴ |
| **D-25** | متوسط (Medium) | **نقص جدید:** نبود رد سریع انیمیشن برای بازدیدکنندگان تکراری و مصرف دائمی `rAF` | [`src/loader/Loader.tsx`](../../../src/loader/Loader.tsx) (خط ۷)، [`src/components/suho/TrustSection.tsx`](../../../src/components/suho/TrustSection.tsx)، [`src/components/suho/ContactAsciiFooter.tsx`](../../../src/components/suho/ContactAsciiFooter.tsx) | لودر در هر بار ورود حدود ۲.۵۵ ثانیه اجرا می‌شود و حلقه‌های `requestAnimationFrame` حتی در حالت خارج از دید یا `prefers-reduced-motion: reduce` متوقف نمی‌شوند. | پکیج ۵ و ۱۲ |
| **D-26** | بالا (High) | **نقص جدید:** نبود کامل زیرساخت سئو (SEO) و تنظیمات ایندکس‌پذیری | [`src/app/(frontend)/layout.tsx`](../../../src/app/(frontend)/layout.tsx)، [`next.config.ts`](../../../next.config.ts)، `public/` | هیچ `robots.ts`، `sitemap.ts`، فید RSS، هدر `X-Robots-Tag` پیش از لانچ، Canonical، OpenGraph، JSON-LD و مدیریت Redirect وجود ندارد. | پکیج ۱۰ |
| **D-27** | بالا (High) | **نقص جدید:** محدودیت رندر بلوک‌های حرفه‌ای تحریریه در `ArticleReader.tsx` | [`src/components/article/ArticleReader.tsx`](../../../src/components/article/ArticleReader.tsx) | صفحهٔ خواندن مقاله فاقد رندر جدول مشخصات فنی، جدول مقایسه، مزایا و معایب، معیارهای امتیازدهی، گالری لایت‌باکس، چند کارت محصول دیجیتال‌بان، لینک پروفایل نویسنده و بخش دیدگاه‌ها است. | پکیج ۶ و ۱۱ |

---

## ۳. فهرست قابلیت‌های شبیه‌سازی‌شده یا ناپایدار (Simulated / Non-Persistent)

1. مدیریت متون صفحه اول و ۱۷ کادر رسانه در `/panel` (صرفاً `useState` — با رفرش پاک می‌شود).
2. بارگذاری فایل روی کادرها و تدوینگر ویدیو (صرفاً `blob:` موقت بدون ذخیره در `/api/media`).
3. ویرایشگر عکس (فقط رشتهٔ CSS `filter` در حافظه — بدون پردازش `sharp`).
4. تدوینگر ویدیو ۴ لایه (`VideoEditorStudio.tsx` — بدون خروجی واقعی FFmpeg).
5. پیش‌نمایش زنده سایت (`db-pv-shell` — ماکاپ ایستا و جدا از رندر واقعی).
6. تمام آمارهای داشبورد و ارقام `TrustSection` (اعداد ثابت هاردکد).
7. لینک فروشگاه (`storeLinks`) و وضعیت `workflow` در فرم مقاله (به دلیل مغایرت اسکیما، ذخیره نمی‌شوند).
8. تنظیمات `SiteSettings` در `/panel` (ذخیره در state محلی به‌جای API).

---

## ۴. ساختار پیشنهادی نهایی ناوبری پنل مدیریت (۱۱ گروه کامل)

سایدبار جمع‌شونده (Collapsible)، دوحالته (تاریک و روشن)، با دکمهٔ همیشه‌دردسترس **«+ مطلب جدید»**، جست‌وجوی سریع **`Ctrl+K`**، مسیر راهنما (Breadcrumb)، منوی کشویی موبایل و فیلتر دسترسی سمت سرور و رابط کاربری:

| # | گروه اصلی | زیربخش‌های عملیاتی | نقش‌های مجاز |
|---|---|---|---|
| ۱ | **داشبورد** | نمای کلی · کارهای منتظر من · فعالیت‌های اخیر · تقویم انتشار | همهٔ اعضای تحریریه (براساس نقش) |
| ۲ | **مدیریت محتوا** | مطلب جدید · همه مطالب · پیش‌نویس‌ها · منتظر بررسی · نیازمند اصلاح · زمان‌بندی‌شده · منتشرشده · آرشیو · سطل زباله | نویسنده (مطالب خود)، ویراستار/سردبیر/مدیر (همه) |
| ۳ | **مدیریت صفحه اصلی** | ویرایش دیداری سایت · مدیریت بخش‌ها · مدیریت جایگاه‌ها · مطالب ویژه · اخبار داغ · کاروسل‌ها · ویدیوهای اصلی · ویدیوهای کوتاه · بخش‌های سینمایی · مدیریت هدر و فوتر | مالک، مدیر تحریریه، سردبیر |
| ۴ | **رسانه‌ها** | کتابخانه رسانه · بارگذاری فایل · تصاویر · ویدیوها · فایل‌های صوتی · ویرایشگر تصویر (Sharp) · تدوینگر ویدیو (FFmpeg) | مدیر رسانه، سردبیر، نویسنده (آپلود)، مالک |
| ۵ | **ساختار محتوا** | دسته‌بندی‌ها · زیردسته‌ها · برچسب‌ها · مجموعه مطالب · قالب‌های محتوا · منوهای سایت | مالک، مدیر تحریریه، سردبیر |
| ۶ | **تحریریه** | نویسندگان · ویراستاران · نقش‌ها و دسترسی‌ها · وظایف تحریریه · گردش کار مطالب · تاریخچه فعالیت‌ها | مالک، مدیر تحریریه |
| ۷ | **دیجیتال‌بان** | محصولات مرتبط · لینک‌های خرید · کارت‌های محصول · گزارش کلیک‌ها | مالک، مدیر تحریریه، سردبیر |
| ۸ | **تعامل با مخاطبان** | دیدگاه‌ها (تأیید اجباری) · پیام‌های تماس · مدیریت گزارش‌ها | ناظر دیدگاه‌ها، سردبیر، مالک |
| ۹ | **سئو** | وضعیت کلی سئو · مشکلات مطالب · تنظیمات متادیتا · نقشه سایت · تغییر مسیرها · وضعیت ایندکس‌پذیری | مسئول سئو، سردبیر، مالک |
| ۱۰ | **آمار و گزارش‌ها** | بازدیدها · عملکرد مطالب · عملکرد نویسندگان · عملکرد دسته‌بندی‌ها · عملکرد ویدیوها · ورودی به دیجیتال‌بان · جست‌وجوهای کاربران | مالک، مدیر تحریریه، سردبیر، مسئول سئو |
| ۱۱ | **تنظیمات** | اطلاعات سایت · برند و ظاهر · شبکه‌های اجتماعی · تنظیمات انتشار · تنظیمات رسانه · اعلان‌ها · تنظیمات امنیتی · وضعیت سیستم | مالک / مدیر کل |

---

## ۵. نقشهٔ توسعهٔ وب‌سایت عمومی (Public Website Expansion)

همهٔ صفحات عمومی با همان هویت بصری اصیل بان‌لاگ (فونت `Vazirmatn`، لوگوی رسمی جغد آبی، پالت تیره/کاغذی، خوانایی بالا و سئوی سرور-رندر) ساخته می‌شوند:
- `/` (صفحه اول سینمایی حفظ‌شده + اتصال به `homepage-layouts` + دکمهٔ ورود سریع برای بازدیدکنندگان تکراری)
- `/news` (آرشیو کامل اخبار و مطالب با صفحه‌بندی، فیلتر نوع محتوا، دسته و مرتب‌سازی)
- `/category/[...slug]` (آرشیو پویا و سلسله‌مراتبی دسته‌بندی‌ها و زیردسته‌ها)
- `/tag/[slug]` (آرشیو برچسب‌ها)
- `/author/[username]` (پروفایل کامل نویسنده و آرشیو مطالب او)
- `/search` (جست‌وجوی کامل با فیلتر و ثبت کوئری‌های بدون نتیجه در آنالیتیکس واقعی)
- `/videos` و `/shorts` (آرشیو ویدیوهای بلند و کوتاه ۹:۱۶)
- `/reviews`، `/comparisons`، `/guides`، `/gaming`، `/cinema`، `/tutorials`، `/featured`، `/collections/[slug]`
- `/news/[slug]` (صفحهٔ خواندن مقاله با همهٔ بلوک‌های غنی، کارت‌های دیجیتال‌بان و دیدگاه‌های تاییدشده)
- `/about`، `/team`، `/contact`، `/privacy`، `/terms` و `not-found.tsx` (۴۰۴ اختصاصی)
- `/sitemap.xml`، `/sitemap-articles.xml`، `/sitemap-videos.xml`، `/robots.txt`، `/rss.xml`

---

## ۶. معماری یکپارچه پایگاه‌داده (Payload CMS 3) و API

بدون ساخت CMS موازی، کل پنل `/panel`، پنل فنی `/admin` و وب‌سایت عمومی روی **Payload CMS 3** یکپارچه کار می‌کنند:
- **کالکشن‌های اصلی و جدید:** `users` (۸ نقش + هوک `beforeLogin` برای مسدودی فوری `active === false`)، `categories` (درختی با `parent`)، `tags`، `collections`، `content-templates`، `posts` (۱۴ نوع محتوا، فیلدهای شرطی هر قالب، بلوک‌های Lexical بدون افت ساختار، `workflowStatus` نه مرحله‌ای، `versions/autosave`، `digitalbanProducts`، `commentsEnabled` پیش‌فرض `true`)، `media` (با `originalMedia` و محافظت `beforeDelete`)، `media-jobs`، `homepage-layouts` (چیدمان پایدار صفحه اول با Draft/Published/Rollback و حالت دستی/خودکار/ترکیبی)، `editorial-tasks`، `editorial-notes`، `notifications`، `audit-logs`، `comments` (وضعیت پیش‌فرض `pending` تا تایید ناظر)، `redirects`، `analytics-events`، `analytics-daily` و `contact-messages`.
- **گلوبال‌ها:** `site-settings` (شامل `commentsDefaultEnabled: true`، `commentsRequireModeration: true` و `allowPublicIndexing: false` تا زمان صدور مجوز لانچ) و `navigation-menus`.
- **اندپوینت‌های اختصاصی API:** `/api/panel/posts/[id]/workflow`، `/api/panel/homepage/assign`، `/api/panel/media/edit-image` (Sharp)، `/api/panel/media/process-video` (FFmpeg)، `/api/panel/media/jobs/[id]`، `/api/analytics/collect`، `/api/panel/analytics/summary`، `/api/out/digitalban`، `/api/panel/seo/health`، `/api/cron/publish-scheduled`.
- **مسیر مهاجرت PostgreSQL:** حفظ کامل داده‌های فعلی SQLite بدون ریست، همراه با مستند و مسیر تست‌شدهٔ مهاجرت به `@payloadcms/db-postgres` در پکیج ۱۲.

---

## ۷. جهت‌گیری طراحی بصری و گالری اسکرین‌شات‌های واقعی پروتوتایپ پکیج ۱

- **پالت کنترل‌شده دوحالته (تاریک استودیویی + روشن تحریریه):** پس‌زمینهٔ `#080b11` / `#f3f6fb`، سطوح `#0f141e` / `#ffffff`، رنگ برند آبی جغد دیجیتال‌بان `#3b82f6`، بدون دکمه‌های ایموجی‌محور و با آیکون‌های خطی یکدست SVG.
- **پروتوتایپ تعاملی مستقل:** [`prototype/banlog-cms-prototype-p1.html`](./prototype/banlog-cms-prototype-p1.html) (حجم ۵۴۱ کیلوبایت، کاملاً آفلاین با فونت `Vazirmatn` و تصاویر واقعی بان‌لاگ).

### فهرست کامل ۲۰ اسکرین‌شات تمام‌کیفیت تهیه‌شده با Playwright
| نما / سناریو | ابعاد | لینک مستقیم تصویر در مخزن |
|---|---|---|
| داشبورد — حالت تاریک (دسکتاپ) | `1440×900` | [`01-dashboard-dark-1440x900.png`](./screenshots/01-dashboard-dark-1440x900.png) |
| داشبورد — حالت تاریک (فول‌اچ‌دی) | `1920×1080` | [`02-dashboard-dark-1920x1080.png`](./screenshots/02-dashboard-dark-1920x1080.png) |
| داشبورد — حالت روشن | `1440×900` | [`03-dashboard-light-1440x900.png`](./screenshots/03-dashboard-light-1440x900.png) |
| داشبورد — حالت خالی صفر واقعی (بدون آمار ساختگی) | `1440×900` | [`04-dashboard-empty-state-light-1440x900.png`](./screenshots/04-dashboard-empty-state-light-1440x900.png) |
| ویرایشگر مطلب — حالت تاریک | `1440×900` | [`05-article-editor-dark-1440x900.png`](./screenshots/05-article-editor-dark-1440x900.png) |
| ویرایشگر مطلب — حالت روشن | `1440×900` | [`06-article-editor-light-1440x900.png`](./screenshots/06-article-editor-light-1440x900.png) |
| ویرایشگر دیداری صفحه اصلی — حالت تاریک | `1440×900` | [`07-visual-homepage-editor-dark-1440x900.png`](./screenshots/07-visual-homepage-editor-dark-1440x900.png) |
| ویرایشگر دیداری صفحه اصلی — حالت روشن | `1440×900` | [`08-visual-homepage-editor-light-1440x900.png`](./screenshots/08-visual-homepage-editor-light-1440x900.png) |
| ویرایشگر دیداری صفحه اصلی — فول‌اچ‌دی | `1920×1080` | [`09-visual-homepage-editor-dark-1920x1080.png`](./screenshots/09-visual-homepage-editor-dark-1920x1080.png) |
| سایدبار ناوبری کاملاً بازشده (بخش بالایی — گروه‌های ۱ تا ۴) | `1440×900` | [`10-expanded-sidebar-navigation-1440x900.png`](./screenshots/10-expanded-sidebar-navigation-1440x900.png) |
| سایدبار ناوبری کاملاً بازشده (بخش پایینی — گروه‌های ۵ تا ۱۱) | `1440×900` | [`10b-expanded-sidebar-lower-groups-1440x900.png`](./screenshots/10b-expanded-sidebar-lower-groups-1440x900.png) |
| انتخاب نوع محتوا (منوی ۱۴ قالب تخصصی) | `1440×900` | [`11-content-type-selection-1440x900.png`](./screenshots/11-content-type-selection-1440x900.png) |
| انتخاب جایگاه‌های صفحه اصلی در ویرایشگر مطلب | `1440×900` | [`12-homepage-placement-selection-1440x900.png`](./screenshots/12-homepage-placement-selection-1440x900.png) |
| ساخت مطلب جدید مستقیم از روی یک کارت انتخاب‌شده در صفحه اصلی | `1440×900` | [`13-create-article-from-homepage-card-1440x900.png`](./screenshots/13-create-article-from-homepage-card-1440x900.png) |
| چیدمان تبلت — داشبورد | `1024×768` | [`14-tablet-dashboard-1024x768.png`](./screenshots/14-tablet-dashboard-1024x768.png) |
| چیدمان تبلت — ویرایشگر دیداری صفحه اصلی | `1024×768` | [`15-tablet-visual-editor-1024x768.png`](./screenshots/15-tablet-visual-editor-1024x768.png) |
| چیدمان موبایل — داشبورد | `390×844` | [`16-mobile-dashboard-390x844.png`](./screenshots/16-mobile-dashboard-390x844.png) |
| چیدمان موبایل — منوی کشویی ناوبری (۱۱ گروه) | `390×844` | [`17-mobile-sidebar-drawer-390x844.png`](./screenshots/17-mobile-sidebar-drawer-390x844.png) |
| چیدمان موبایل — ویرایشگر مطلب | `390×844` | [`18-mobile-article-editor-390x844.png`](./screenshots/18-mobile-article-editor-390x844.png) |
| چیدمان موبایل — ویرایشگر دیداری صفحه اصلی | `390×844` | [`19-mobile-visual-editor-390x844.png`](./screenshots/19-mobile-visual-editor-390x844.png) |

---

## ۸. وابستگی پکیج‌های ۱۲گانه و برنامهٔ حفظ وب‌سایت سینمایی

```mermaid
flowchart TD
  P1["پکیج ۱: ممیزی و پروتوتایپ (در انتظار تأیید طراحی)"] --> P2["پکیج ۲: بنیان پنل جدید و امنیت ورود"]
  P1 --> P3["پکیج ۳: سیستم نشر و ویرایشگر بلوکی"]
  P2 --> P3
  P3 --> P4["پکیج ۴: ویرایشگر دیداری صفحه اصلی (مسیر A و B)"]
  P3 --> P5["پکیج ۵: توسعه صفحات عمومی و آرشیوها"]
  P3 --> P6["پکیج ۶: تجربه خواندن مقاله و بلوک‌ها"]
  P2 --> P7["پکیج ۷: کتابخانه رسانه + Sharp + FFmpeg"]
  P7 --> P4
  P7 --> P6
  P3 --> P8["پکیج ۸: تحریریه، ۸ نقش، تقویم و Audit"]
  P3 --> P9["پکیج ۹: اتصال کامل و رهگیری کلیک دیجیتال‌بان"]
  P5 --> P10["پکیج ۱۰: سئو، اسکیما، سایت‌مپ و ایندکس‌پذیری"]
  P9 --> P11["پکیج ۱۱: آمار واقعی و دیدگاه‌های تاییدمحور"]
  P4 --> P12["پکیج ۱۲: ۱۲ سناریوی پذیرش، رگرسیون و تحویل"]
  P6 --> P12
  P8 --> P12
  P10 --> P12
  P11 --> P12
```

### برنامهٔ دقیق حفظ وب‌سایت سینمایی فعلی
1. تمام دارایی‌ها و صحنه‌های تأییدشده (لودر WebGL، دروازهٔ سه‌بعدی جغد `PhotorealStage`، حرکت دوربین `CameraRig`، کاروسل افقی، ریلزهای ۹:۱۶، اسپات‌لایت‌ها، داک پایین `BottomDock` و فوتر کهکشان ماتریکسی) **به‌طور کامل حفظ می‌شوند**.
2. ویرایشگر دیداری صفحه اول (پکیج ۴) لایهٔ داده (`homepage-layouts`) را از هستهٔ انیمیشن GSAP/Three.js جدا می‌کند تا هیچ ویرایش عادی نتواند تجربهٔ سینمایی را دچار شکستگی کند.
3. برای بازدیدکنندگان تکراری و کاربران دارای تنظیم `prefers-reduced-motion: reduce`، مسیر دسترسی سریع به اخبار و توقف حلقه‌های `rAF` خارج از دید اضافه می‌شود (پکیج ۵ و ۱۲) و رگرسیون تصویری پیش/پس از تغییرات ثبت خواهد شد.

---

## ۹. خروجی واقعی تست‌های مبنا و نتایج راستی‌آزمایی پروتوتایپ

### الف) خروجی واقعی تست‌های خط پایه روی مخزن (`6228097` / `feat/editorial-cms-platform`)
```text
$ npm run typecheck && npm run lint && npm run test:int

> banlog@1.0.0 typecheck
> tsc --noEmit
(Exit code: 0 — 0 TypeScript errors)

> banlog@1.0.0 lint
> cross-env NODE_OPTIONS=--no-deprecation eslint .
(Exit code: 0 — 0 errors, 0 warnings)

> banlog@1.0.0 test:int
> cross-env NODE_OPTIONS=--no-deprecation vitest run --config ./vitest.config.mts

 RUN  v4.0.18 /home/antigravity/omchizen1-creator/banlog
 ✓ tests/int/rbac.int.spec.ts (2 tests) 2405ms
   ✓ prevents a writer from publishing posts or self-approving workflow, while allowing an editor to publish 1582ms
 ✓ tests/int/api.int.spec.ts (1 test) 820ms

 Test Files  2 passed (2)
      Tests  3 passed (3)
   Duration  9.81s
```

### ب) خروجی واقعی راستی‌آزمایی Playwright روی پروتوتایپ مستقل (`prototype/banlog-cms-prototype-p1.html`)
```text
[CHECK] 01-dashboard-dark-1440x900: 1440x900 | scrollWidth=1440 | overflow=false | dir=rtl | theme=dark
[CHECK] 02-dashboard-dark-1920x1080: 1920x1080 | scrollWidth=1920 | overflow=false | dir=rtl | theme=dark
[CHECK] 03-dashboard-light-1440x900: 1440x900 | scrollWidth=1440 | overflow=false | dir=rtl | theme=light
[CHECK] 06-article-editor-light-1440x900: 1440x900 | scrollWidth=1440 | overflow=false | dir=rtl | theme=light
[CHECK] 05-article-editor-dark-1440x900: 1440x900 | scrollWidth=1440 | overflow=false | dir=rtl | theme=dark
[CHECK] Content types visible in picker: 14
[CHECK] 07-visual-homepage-editor-dark-1440x900: 1440x900 | scrollWidth=1440 | overflow=false | dir=rtl | theme=dark
[CHECK] 09-visual-homepage-editor-dark-1920x1080: 1920x1080 | scrollWidth=1920 | overflow=false | dir=rtl | theme=dark
[CHECK] 08-visual-homepage-editor-light-1440x900: 1440x900 | scrollWidth=1440 | overflow=false | dir=rtl | theme=light
[CHECK] Create-from-card slot binding banner visible: true
[CHECK] Sidebar groups: 11 total, 11 expanded
[CHECK] 14-tablet-dashboard-1024x768: 1024x768 | scrollWidth=1024 | overflow=false | dir=rtl | theme=dark
[CHECK] 15-tablet-visual-editor-1024x768: 1024x768 | scrollWidth=1024 | overflow=false | dir=rtl | theme=dark
[CHECK] 16-mobile-dashboard-390x844: 390x844 | scrollWidth=390 | overflow=false | dir=rtl | theme=dark
[CHECK] 18-mobile-article-editor-390x844: 390x844 | scrollWidth=390 | overflow=false | dir=rtl | theme=dark
[CHECK] 19-mobile-visual-editor-390x844: 390x844 | scrollWidth=390 | overflow=false | dir=rtl | theme=dark
[CHECK] Ctrl+K modal=true | Article preview modal=true | Total errors=0
ALL 20 SCREENSHOTS AND PROTOTYPE VERIFICATION CHECKS PASSED.
```
