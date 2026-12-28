export type PersianSeason = 'spring' | 'summer' | 'autumn' | 'winter'
export type SpecialOccasion = 'none' | 'nowruz' | 'yalda' | 'christmas'

export interface SeasonalEnvironmentState {
  season: PersianSeason
  faSeasonLabel: string
  persianMonth: number
  persianDay: number
  occasion: SpecialOccasion
  faOccasionLabel: string | null
  particleKind: 'petals' | 'fireflies' | 'leaves' | 'snow'
  particleColor: string
  particleCount: number
}

const SEASON_LABELS: Record<PersianSeason, string> = {
  spring: 'بهار',
  summer: 'تابستان',
  autumn: 'پاییز',
  winter: 'زمستان',
}

const OCCASION_LABELS: Record<SpecialOccasion, string | null> = {
  none: null,
  nowruz: 'نوروز',
  yalda: 'شب یلدا',
  christmas: 'کریسمس',
}

function toAsciiDigits(str: string): string {
  return str
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
}

/**
 * Extracts Persian (Jalali) month (1..12) and day (1..31) in Asia/Tehran timezone.
 */
export function getPersianCalendarParts(date: Date = new Date()): {
  persianMonth: number
  persianDay: number
  gregorianMonth: number
  gregorianDay: number
} {
  const gParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tehran',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date)
  const gregorianMonth = Number(gParts.find((p) => p.type === 'month')?.value ?? date.getUTCMonth() + 1)
  const gregorianDay = Number(gParts.find((p) => p.type === 'day')?.value ?? date.getUTCDate())

  try {
    const pParts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      timeZone: 'Asia/Tehran',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date)
    const m = Number(toAsciiDigits(pParts.find((p) => p.type === 'month')?.value ?? '0'))
    const d = Number(toAsciiDigits(pParts.find((p) => p.type === 'day')?.value ?? '0'))
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return { persianMonth: m, persianDay: d, gregorianMonth, gregorianDay }
    }
  } catch {
    // fallback approximation below
  }

  // Fallback mapping from Gregorian month/day if Persian ICU calendar is absent
  const approxMonth = ((gregorianMonth + 8) % 12) + 1
  return { persianMonth: approxMonth, persianDay: gregorianDay, gregorianMonth, gregorianDay }
}

export function resolveSeasonFromQuery(raw: string | null | undefined): PersianSeason | null {
  if (!raw) return null
  const v = raw.toLowerCase().trim()
  if (v === 'spring' || v === 'summer' || v === 'autumn' || v === 'winter') return v
  return null
}

export function resolveOccasionFromQuery(raw: string | null | undefined): SpecialOccasion | null {
  if (!raw) return null
  const v = raw.toLowerCase().trim()
  if (v === 'none' || v === 'nowruz' || v === 'yalda' || v === 'christmas') return v
  return null
}

export function computeSeasonalState(
  date: Date = new Date(),
  overrideSeason?: PersianSeason | null,
  overrideOccasion?: SpecialOccasion | null,
): SeasonalEnvironmentState {
  const { persianMonth, persianDay, gregorianMonth, gregorianDay } = getPersianCalendarParts(date)

  let season: PersianSeason = overrideSeason ?? 'winter'
  if (!overrideSeason) {
    if (persianMonth >= 1 && persianMonth <= 3) season = 'spring'
    else if (persianMonth >= 4 && persianMonth <= 6) season = 'summer'
    else if (persianMonth >= 7 && persianMonth <= 9) season = 'autumn'
    else season = 'winter'
  }

  let occasion: SpecialOccasion = overrideOccasion ?? 'none'
  if (!overrideOccasion) {
    if (persianMonth === 1 && persianDay <= 13) occasion = 'nowruz'
    else if ((persianMonth === 9 && persianDay === 30) || (persianMonth === 10 && persianDay === 1))
      occasion = 'yalda'
    else if (gregorianMonth === 12 && gregorianDay >= 24 && gregorianDay <= 26) occasion = 'christmas'
  }

  const particleMap: Record<
    PersianSeason,
    { kind: SeasonalEnvironmentState['particleKind']; color: string; count: number }
  > = {
    spring: { kind: 'petals', color: '#fbcfe8', count: 24 },
    summer: { kind: 'fireflies', color: '#fde68a', count: 16 },
    autumn: { kind: 'leaves', color: '#f97316', count: 22 },
    winter: { kind: 'snow', color: '#e2e8f0', count: 34 },
  }

  const pm = particleMap[season]
  return {
    season,
    faSeasonLabel: SEASON_LABELS[season],
    persianMonth,
    persianDay,
    occasion,
    faOccasionLabel: OCCASION_LABELS[occasion],
    particleKind: pm.kind,
    particleColor: pm.color,
    particleCount: pm.count,
  }
}
