import type { ContentFormat, EditorialPost, ZoneId } from './zones'

export type SectionId =
  | 'castle-entrance'
  | 'paper-world'
  | 'living-newspaper'
  | 'typewriter-desk'
  | 'gaming-crt-wall'
  | 'cinema-darkroom'
  | 'secret-archive'
  | 'multimedia-chapter'
  | 'story-galaxy'
  | 'ascii-owl-return'

export type SelectionMode = 'manual' | 'auto' | 'mixed'

export type PaperStoryTemplateId =
  | 'astronaut-visor'
  | 'floating-city'
  | 'surreal-whale'
  | 'neutral-manuscript'

export interface PaperStoryComposition {
  slotKey: string
  templateId: PaperStoryTemplateId
  faTemplateName: string
  sculptureSrc: string | null
  sculptureAlt: string
  /** Optional editorial accent halo color */
  accentHex: string
  /** Pin focal coordinates within the composition stage */
  pinLabel: string
  /** How this post was matched to its artwork (explicit, semantic, or neutral fallback) */
  matchReason: 'explicit' | 'semantic' | 'neutral-fallback'
  post: EditorialPost
}

export type PublicCategoryKey = 'all' | 'tech' | 'gaming' | 'cinema' | 'analysis' | 'video' | 'reviews'

export interface EditorialSectionContract {
  id: SectionId
  faName: string
  supportedFormats: ContentFormat[]
  defaultSelectionMode: SelectionMode
  maxItems: number
  supportsScheduling: boolean
  desktopLayout: string
  mobileLayout: string
  emptyBehavior: string
  stage: 1 | 2 | 3 | 4
}

/**
 * Unified CMS-ready section contract registry for all 10 BANLOG public environments.
 * Every public component binds to these stable IDs so the future Payload CMS panel
 * can manage placements, selection rules, visibility and scheduling without code edits.
 */
export const EDITORIAL_SECTION_CONTRACTS: EditorialSectionContract[] = [
  {
    id: 'castle-entrance',
    faName: 'بخش ۱ — قلعهٔ زندهٔ ورودی و جغد پنهان',
    supportedFormats: ['article', 'deep-analysis'],
    defaultSelectionMode: 'auto',
    maxItems: 3,
    supportsScheduling: false,
    desktopLayout: 'Living illustration 3D WebGL castle with Tehran day/night & seasonal variants + stationary hidden origami owl',
    mobileLayout: 'Adaptive DPR WebGL castle + immediate direct-entry controls',
    emptyBehavior: 'Displays atmospheric entrance copy without invented counts',
    stage: 1,
  },
  {
    id: 'paper-world',
    faName: 'بخش ۲ — جهانِ بین سطرها (تصویرسازی زندهٔ کاغذی)',
    supportedFormats: ['article', 'deep-analysis', 'gadget-review', 'video-feature'],
    defaultSelectionMode: 'mixed',
    maxItems: 3,
    supportsScheduling: true,
    desktopLayout: 'Cohesive day/night paper landscape + hidden Cobalt Origami Owl on crimson ribbon + living micro-animations + integrated manuscript headline',
    mobileLayout: 'Responsive layered living paper scene + integrated manuscript editorial sheet + touch stepper',
    emptyBehavior: 'Shows honest empty-archive state with link to /news',
    stage: 1,
  },
  {
    id: 'living-newspaper',
    faName: 'بخش ۳ — روزنامه‌ای که زنده است',
    supportedFormats: ['article', 'gadget-review'],
    defaultSelectionMode: 'auto',
    maxItems: 8,
    supportsScheduling: true,
    desktopLayout: 'Broadsheet folding Persian newspaper with hover-living imagery',
    mobileLayout: 'Single-column tactile newsprint stream with category filters',
    emptyBehavior: 'Honest empty-edition message',
    stage: 2,
  },
  {
    id: 'typewriter-desk',
    faName: 'بخش ۴ — از میز تحریریه (ماشین تحریر)',
    supportedFormats: ['deep-analysis', 'article'],
    defaultSelectionMode: 'mixed',
    maxItems: 5,
    supportsScheduling: true,
    desktopLayout: 'Atmospheric desk + mechanical typewriter paper progression',
    mobileLayout: 'Readable editorial sheet with immediate prev/next article controls',
    emptyBehavior: 'Hides typing sequence and links to analysis archive',
    stage: 2,
  },
  {
    id: 'gaming-crt-wall',
    faName: 'بخش ۵ — پشتِ صفحه (دیوار تلویزیون‌های گیمینگ)',
    supportedFormats: ['article', 'deep-analysis', 'video-feature', 'gadget-review'],
    defaultSelectionMode: 'mixed',
    maxItems: 6,
    supportsScheduling: true,
    desktopLayout: 'Curated vintage CRT wall + hidden origami owl on CRT + subtle analog animations',
    mobileLayout: 'Interactive CRT channel switcher + accessible article cards',
    emptyBehavior: 'Graceful standby screen message',
    stage: 3,
  },
  {
    id: 'cinema-darkroom',
    faName: 'بخش ۶ — اتاق ظهور (تاریک‌خانه سینما)',
    supportedFormats: ['deep-analysis', 'article', 'video-feature'],
    defaultSelectionMode: 'mixed',
    maxItems: 5,
    supportsScheduling: true,
    desktopLayout: 'Red-lit darkroom hanging film strips + developing print reveal',
    mobileLayout: 'Interactive film frame selector + spoiler-aware cards',
    emptyBehavior: 'Empty tray message linking to cinema archive',
    stage: 3,
  },
  {
    id: 'secret-archive',
    faName: 'بخش ۷ — پرونده‌های ویژه (آرشیو تحریریه)',
    supportedFormats: ['deep-analysis', 'article'],
    defaultSelectionMode: 'manual',
    maxItems: 6,
    supportsScheduling: true,
    desktopLayout: 'Interactive filing drawer folders for editorial collections',
    mobileLayout: 'Expandable folder dossier list',
    emptyBehavior: 'Shows empty archive drawer notice',
    stage: 3,
  },
  {
    id: 'multimedia-chapter',
    faName: 'بخش ۸ — تجربهٔ ویدیویی و چندرسانه‌ای',
    supportedFormats: ['video-feature', 'short-reel'],
    defaultSelectionMode: 'mixed',
    maxItems: 7,
    supportsScheduling: true,
    desktopLayout: 'Cinematic horizontal video feature track + 9:16 short-form table',
    mobileLayout: 'Swipeable video cards with real playback guards',
    emptyBehavior: 'Hides play controls when no real playable source exists',
    stage: 4,
  },
  {
    id: 'story-galaxy',
    faName: 'بخش ۹ — کهکشان مطالب',
    supportedFormats: ['article', 'deep-analysis', 'video-feature', 'gadget-review'],
    defaultSelectionMode: 'auto',
    maxItems: 24,
    supportsScheduling: false,
    desktopLayout: 'Clustered interactive star map + hidden owl on paper asteroid',
    mobileLayout: 'Lightweight constellation explorer + direct archive link',
    emptyBehavior: 'Direct link to /news archive',
    stage: 4,
  },
  {
    id: 'ascii-owl-return',
    faName: 'بخش ۱۰ — بازگشت جغد و فوتر تحریریه',
    supportedFormats: ['article'],
    defaultSelectionMode: 'manual',
    maxItems: 1,
    supportsScheduling: false,
    desktopLayout: 'Matrix/starfield ASCII owl resting footer + functional contact form',
    mobileLayout: 'Compact ASCII owl canvas + accessible footer links and form',
    emptyBehavior: 'Always renders navigation, legal links and contact form',
    stage: 4,
  },
]

interface PaperTemplateSpec {
  slotKey: string
  templateId: Exclude<PaperStoryTemplateId, 'neutral-manuscript'>
  faTemplateName: string
  sculptureSrc: string
  sculptureAlt: string
  accentHex: string
  pinLabel: string
  explicitTag: string
  keywords: string[]
}

const PAPER_TEMPLATE_SPECS: PaperTemplateSpec[] = [
  {
    slotKey: 'paper-world-astronaut',
    templateId: 'astronaut-visor',
    faTemplateName: 'فضانورد و بازتاب مریخ',
    sculptureSrc: '/assets/paper-world/astronaut.webp',
    sculptureAlt: 'مجسمهٔ کاغذی فضانورد با نقاب بازتابی بر فراز کوه‌های کاغذی',
    accentHex: '#e85d1a',
    pinLabel: 'فضا و فناوری پیشرفته',
    explicitTag: 'slot:astronaut',
    keywords: [
      'فضا', 'مریخ', 'هوش مصنوعی', 'تراشه', 'پردازنده', 'علم', 'اپل', 'مک', 'اینتل', 'انودیا', 'کوانتوم',
      'ai', 'space', 'mars', 'chip', 'm4', 'm5', 'neural', 'gpu', 'cpu',
    ],
  },
  {
    slotKey: 'paper-world-city',
    templateId: 'floating-city',
    faTemplateName: 'شهر معلق آینده',
    sculptureSrc: '/assets/paper-world/future-city.webp',
    sculptureAlt: 'جزیرهٔ شهری کاغذی معلق در آسمان آبی کبالت',
    accentHex: '#d61f18',
    pinLabel: 'نوآوری و سخت‌افزار',
    explicitTag: 'slot:city',
    keywords: [
      'شهر', 'آینده', 'نوآوری', 'نمایشگر', 'موبایل', 'لپ‌تاپ', 'هدفون', 'ساعت', 'گجت', 'سخت‌افزار', 'فناوری',
      'oled', 'qd-oled', 'display', 'hardware', 'gadget', 'laptop', 'phone', 'audio', 'watch',
    ],
  },
  {
    slotKey: 'paper-world-whale',
    templateId: 'surreal-whale',
    faTemplateName: 'نهنگ کاغذی و پرندگان اوریگامی',
    sculptureSrc: '/assets/paper-world/flying-whale.webp',
    sculptureAlt: 'نهنگ کاغذی حکاکی‌شده در حال پرواز میان پرندگان اوریگامی',
    accentHex: '#3b82f6',
    pinLabel: 'سینما، گیمینگ و داستان',
    explicitTag: 'slot:whale',
    keywords: [
      'سینما', 'فیلم', 'سریال', 'بازی', 'گیم', 'گیمینگ', 'کنسول', 'دستی', 'داستان', 'انیمیشن', 'تخیلی', 'نهنگ',
      'cinema', 'film', 'movie', 'game', 'gaming', 'console', 'handheld', 'sci-fi', 'scifi', 'dune',
    ],
  },
]

const NEUTRAL_TEMPLATE: Omit<PaperStoryComposition, 'post' | 'slotKey' | 'matchReason'> = {
  templateId: 'neutral-manuscript',
  faTemplateName: 'صفحهٔ تحریریه بان‌لاگ',
  sculptureSrc: null,
  sculptureAlt: 'برگهٔ دست‌نویس تحریریه بان‌لاگ',
  accentHex: '#1d4ed8',
  pinLabel: 'روایت تحریریه',
}

function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک')
}

function scorePostForTemplate(post: EditorialPost, spec: PaperTemplateSpec): { explicit: boolean; score: number } {
  const tags = (post.tags ?? []).map(normalizeForMatch)
  if (tags.includes(spec.explicitTag)) {
    return { explicit: true, score: 100 }
  }
  const haystack = normalizeForMatch(`${post.title} ${post.excerpt ?? ''} ${tags.join(' ')}`)
  let score = 0
  for (const kw of spec.keywords) {
    if (haystack.includes(normalizeForMatch(kw))) {
      score += 10
    }
  }
  if (spec.templateId === 'surreal-whale' && post.zone === 'observatory') score += 4
  if (spec.templateId === 'floating-city' && (post.zone === 'artifact-vault' || post.zone === 'explorers-camp')) score += 3
  if (spec.templateId === 'astronaut-visor' && post.format === 'deep-analysis') score += 3
  return { explicit: false, score }
}

/**
 * Semantic + explicit editorial artwork mapper for Section 02 («جهانِ بین سطرها»).
 * - Never restricts candidates to an arbitrary 12-post recency slice: older explicitly
 *   pinned (`slot:*`) or `featured` articles returned by indexed DB queries are always honored.
 * - Never blindly assigns unrelated articles to thematic illustrations based solely on index.
 * - Prevents duplicate placements and provides a clean `neutral-manuscript` fallback.
 */
export function resolvePaperWorldCompositions(posts: EditorialPost[]): PaperStoryComposition[] {
  if (!posts.length) return []

  // Deduplicate input posts while preserving explicit priority order (pinned/featured first)
  const seenInput = new Set<string>()
  const candidates: EditorialPost[] = []
  for (const p of posts) {
    if (!p || !p.slug || !p.title) continue
    const key = String(p.id)
    if (seenInput.has(key)) continue
    seenInput.add(key)
    candidates.push(p)
  }

  const usedPostIds = new Set<string>()
  const usedTemplates = new Set<string>()
  const result: PaperStoryComposition[] = []

  // Pass 1: Explicit CMS slot tag overrides (`slot:astronaut`, `slot:city`, `slot:whale`)
  for (const spec of PAPER_TEMPLATE_SPECS) {
    const match = candidates.find(
      (p) => !usedPostIds.has(String(p.id)) && scorePostForTemplate(p, spec).explicit,
    )
    if (match) {
      usedPostIds.add(String(match.id))
      usedTemplates.add(spec.templateId)
      result.push({
        slotKey: spec.slotKey,
        templateId: spec.templateId,
        faTemplateName: spec.faTemplateName,
        sculptureSrc: spec.sculptureSrc,
        sculptureAlt: spec.sculptureAlt,
        accentHex: spec.accentHex,
        pinLabel: spec.pinLabel,
        matchReason: 'explicit',
        post: match,
      })
    }
  }

  // Pass 2: Semantic compatibility scoring (featured posts receive priority boost)
  for (const spec of PAPER_TEMPLATE_SPECS) {
    if (usedTemplates.has(spec.templateId)) continue
    let bestPost: EditorialPost | null = null
    let bestScore = 0
    for (const p of candidates) {
      if (usedPostIds.has(String(p.id))) continue
      const { score } = scorePostForTemplate(p, spec)
      const effectiveScore = score + (p.featured ? 5 : 0)
      if (score >= 10 && effectiveScore > bestScore) {
        bestScore = effectiveScore
        bestPost = p
      }
    }
    if (bestPost) {
      usedPostIds.add(String(bestPost.id))
      usedTemplates.add(spec.templateId)
      result.push({
        slotKey: spec.slotKey,
        templateId: spec.templateId,
        faTemplateName: spec.faTemplateName,
        sculptureSrc: spec.sculptureSrc,
        sculptureAlt: spec.sculptureAlt,
        accentHex: spec.accentHex,
        pinLabel: spec.pinLabel,
        matchReason: 'semantic',
        post: bestPost,
      })
    }
  }

  // Pass 3: Neutral manuscript fallback for remaining slots (prioritizing featured posts)
  const remaining = [
    ...candidates.filter((p) => p.featured && !usedPostIds.has(String(p.id))),
    ...candidates.filter((p) => !p.featured && !usedPostIds.has(String(p.id))),
  ]
  for (const p of remaining) {
    if (result.length >= 3) break
    usedPostIds.add(String(p.id))
    result.push({
      slotKey: `paper-world-neutral-${result.length + 1}`,
      ...NEUTRAL_TEMPLATE,
      matchReason: 'neutral-fallback',
      post: p,
    })
  }

  return result.slice(0, 3)
}

/**
 * Semantic category filter definitions for public archive & navigation.
 * Separates editorial taxonomy (tech, gaming, cinema, analysis, video, reviews)
 * from visual homepage zones.
 */
export const PUBLIC_CATEGORY_RULES: Record<
  PublicCategoryKey,
  {
    label: string
    href: string
    zone?: ZoneId
    format?: ContentFormat
    keywords?: string[]
  }
> = {
  all: { label: 'همه مطالب', href: '/news' },
  tech: {
    label: 'فناوری',
    href: '/news?cat=tech',
    keywords: ['فناوری', 'اپل', 'موبایل', 'تراشه', 'پردازنده', 'هوش مصنوعی', 'oled', 'نمایشگر', 'لپ‌تاپ', 'سخت‌افزار', 'مک'],
  },
  gaming: {
    label: 'گیمینگ',
    href: '/news?cat=gaming',
    keywords: ['بازی', 'گیم', 'گیمینگ', 'کنسول', 'پلی‌استیشن', 'ایکس‌باکس', 'نینتندو', 'دستی', 'steam', 'handheld'],
  },
  cinema: {
    label: 'سینما',
    href: '/news?cat=cinema',
    keywords: ['سینما', 'فیلم', 'سریال', 'کارگردان', 'انیمیشن', 'تریلر', 'علمی‌تخیلی', 'نقد فیلم'],
  },
  analysis: {
    label: 'تحلیل',
    href: '/news?cat=analysis',
    format: 'deep-analysis',
  },
  video: {
    label: 'ویدیو',
    href: '/news?cat=video',
    format: 'video-feature',
  },
  reviews: {
    label: 'بررسی محصولات',
    href: '/news?cat=reviews',
    format: 'gadget-review',
  },
}

export const PUBLIC_NAV_CATEGORIES: {
  key: string
  label: string
  href: string
}[] = [
  { key: 'home', label: 'خانه', href: '/' },
  { key: 'latest', label: 'تازه‌ها', href: '/news' },
  { key: 'tech', label: 'فناوری', href: '/news?cat=tech' },
  { key: 'gaming', label: 'گیمینگ', href: '/news?cat=gaming' },
  { key: 'cinema', label: 'سینما', href: '/news?cat=cinema' },
  { key: 'analysis', label: 'تحلیل', href: '/news?cat=analysis' },
  { key: 'video', label: 'ویدیو', href: '/news?cat=video' },
  { key: 'archive', label: 'آرشیو', href: '/news?sort=all' },
]
