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

export type PaperStoryTemplateId = 'astronaut-visor' | 'floating-city' | 'surreal-whale'

export interface PaperStoryComposition {
  slotKey: string
  templateId: PaperStoryTemplateId
  faTemplateName: string
  sculptureSrc: string
  sculptureAlt: string
  /** Optional editorial accent halo color */
  accentHex: string
  /** Pin focal coordinates within the composition stage */
  pinLabel: string
  post: EditorialPost
}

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
    faName: 'بخش ۱ — قلعهٔ ورودی و راهنمای جغد',
    supportedFormats: ['article', 'deep-analysis'],
    defaultSelectionMode: 'auto',
    maxItems: 3,
    supportsScheduling: false,
    desktopLayout: '3D WebGL depth-displaced castle + articulated Living Owl spline',
    mobileLayout: 'Adaptive DPR WebGL castle + immediate direct-entry controls',
    emptyBehavior: 'Displays atmospheric entrance copy without invented counts',
    stage: 1,
  },
  {
    id: 'paper-world',
    faName: 'بخش ۲ — جهانِ بین سطرها (جهان کاغذی)',
    supportedFormats: ['article', 'deep-analysis', 'gadget-review', 'video-feature'],
    defaultSelectionMode: 'mixed',
    maxItems: 3,
    supportsScheduling: true,
    desktopLayout: 'Depth-layered manuscript cliffs + 3D crimson ribbon + Cobalt Origami Owl + 3 sculptural story templates',
    mobileLayout: 'Layered cobalt stage + active sculptural story card + touch stepper',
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
    desktopLayout: 'Curated vintage CRT wall + pixel-art owl channel hopping',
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
    desktopLayout: 'Clustered interactive star map + luminous constellation owl',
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

const PAPER_TEMPLATES: Omit<PaperStoryComposition, 'post'>[] = [
  {
    slotKey: 'paper-world-slot-1',
    templateId: 'astronaut-visor',
    faTemplateName: 'فضانورد و بازتاب مریخ',
    sculptureSrc: '/assets/paper-world/astronaut.webp',
    sculptureAlt: 'مجسمهٔ کاغذی فضانورد با نقاب بازتابی بر فراز کوه‌های کاغذی',
    accentHex: '#e85d1a',
    pinLabel: 'داستان اول',
  },
  {
    slotKey: 'paper-world-slot-2',
    templateId: 'floating-city',
    faTemplateName: 'شهر معلق آینده',
    sculptureSrc: '/assets/paper-world/future-city.webp',
    sculptureAlt: 'جزیرهٔ شهری کاغذی معلق در آسمان آبی کبالت',
    accentHex: '#d61f18',
    pinLabel: 'داستان دوم',
  },
  {
    slotKey: 'paper-world-slot-3',
    templateId: 'surreal-whale',
    faTemplateName: 'نهنگ کاغذی و پرندگان اوریگامی',
    sculptureSrc: '/assets/paper-world/flying-whale.webp',
    sculptureAlt: 'نهنگ کاغذی حکاکی‌شده در حال پرواز میان پرندگان اوریگامی',
    accentHex: '#3b82f6',
    pinLabel: 'داستان سوم',
  },
]

/**
 * Binds real CMS posts into reusable sculptural Paper World story templates.
 * Never fabricates posts when the CMS returns an empty set.
 */
export function resolvePaperWorldCompositions(posts: EditorialPost[]): PaperStoryComposition[] {
  return posts.slice(0, PAPER_TEMPLATES.length).map((post, idx) => ({
    ...PAPER_TEMPLATES[idx],
    post,
  }))
}

export const PUBLIC_NAV_CATEGORIES: {
  key: string
  label: string
  href: string
  zone?: ZoneId
  format?: ContentFormat
}[] = [
  { key: 'home', label: 'خانه', href: '/' },
  { key: 'latest', label: 'تازه‌ها', href: '/news' },
  { key: 'tech', label: 'فناوری', href: '/news?cat=tech', zone: 'owl-tower' },
  { key: 'gaming', label: 'گیمینگ', href: '/news?cat=gaming', zone: 'explorers-camp' },
  { key: 'cinema', label: 'سینما', href: '/news?cat=cinema', zone: 'observatory' },
  { key: 'analysis', label: 'تحلیل', href: '/news?cat=analysis', format: 'deep-analysis' },
  { key: 'video', label: 'ویدیو', href: '/news?cat=video', format: 'video-feature' },
  { key: 'archive', label: 'آرشیو', href: '/news?sort=all' },
]
