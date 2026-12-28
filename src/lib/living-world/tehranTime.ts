export type DayPhase =
  | 'pre-dawn'
  | 'sunrise'
  | 'morning'
  | 'midday'
  | 'afternoon'
  | 'golden-hour'
  | 'sunset'
  | 'twilight'
  | 'night'
  | 'midnight'

export interface TehranSolarState {
  phase: DayPhase
  faLabel: string
  /** Tehran local decimal hour (0..24) */
  tehranHour: number
  /** Formatted HH:MM in Tehran time */
  tehranTimeLabel: string
  sunriseHour: number
  sunsetHour: number
  /** Solar elevation angle in degrees (-90..90) */
  solarElevationDeg: number
  /** Blend weights summing to ~1 for real daylight / twilight / night artwork layers */
  dayWeight: number
  twilightWeight: number
  nightWeight: number
  /** Physically motivated environmental parameters (0..1) */
  torchIntensity: number
  windowGlow: number
  starVisibility: number
  fogDensity: number
  birdActivity: number
  /** Subtle ambient light tint matching the current solar phase */
  owlTintCss: string
  /** Paper-world night layer blend (0 = bright cobalt day, 1 = starry midnight) */
  paperNightBlend: number
}

// Tehran geographical reference (35.6892° N, 51.3890° E, Iran Standard Time UTC+03:30)
const TEHRAN_LAT_DEG = 35.6892
const TEHRAN_LON_DEG = 51.389
const TEHRAN_UTC_OFFSET_HOURS = 3.5

const DEG2RAD = Math.PI / 180
const RAD2DEG = 180 / Math.PI

const PHASE_FA_LABELS: Record<DayPhase, string> = {
  'pre-dawn': 'سپیده‌دم',
  sunrise: 'طلوع آفتاب',
  morning: 'صبح',
  midday: 'نیمروز',
  afternoon: 'بعدازظهر',
  'golden-hour': 'ساعت طلایی',
  sunset: 'غروب آفتاب',
  twilight: 'گرگ‌ومیش',
  night: 'شب',
  midnight: 'نیمه‌شب',
}

/**
 * Extracts Tehran local date components & decimal hour without requesting visitor geolocation.
 */
export function getTehranDateParts(date: Date = new Date()): {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  decimalHour: number
  dayOfYear: number
} {
  // Iran abolished DST in 2022 and permanently uses UTC+03:30; use Intl Asia/Tehran first for accuracy.
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(date)

    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
    const year = get('year')
    const month = get('month')
    const day = get('day')
    const hour = get('hour') % 24
    const minute = get('minute')
    const startOfYear = Date.UTC(year, 0, 0)
    const currentDay = Date.UTC(year, month - 1, day)
    const dayOfYear = Math.max(1, Math.min(366, Math.round((currentDay - startOfYear) / 86400000)))
    return { year, month, day, hour, minute, decimalHour: hour + minute / 60, dayOfYear }
  } catch {
    const shifted = new Date(date.getTime() + TEHRAN_UTC_OFFSET_HOURS * 3600000)
    const year = shifted.getUTCFullYear()
    const month = shifted.getUTCMonth() + 1
    const day = shifted.getUTCDate()
    const hour = shifted.getUTCHours()
    const minute = shifted.getUTCMinutes()
    const dayOfYear = Math.max(
      1,
      Math.min(366, Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86400000)),
    )
    return { year, month, day, hour, minute, decimalHour: hour + minute / 60, dayOfYear }
  }
}

/**
 * Computes Tehran sunrise and sunset decimal hours using NOAA solar declination & hour angle.
 */
export function computeTehranSunriseSunset(dayOfYear: number): {
  sunriseHour: number
  sunsetHour: number
  declinationRad: number
} {
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1)
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma)

  const eqTimeMin =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma))

  const latRad = TEHRAN_LAT_DEG * DEG2RAD
  const zenithRad = 90.833 * DEG2RAD
  const cosHa =
    Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)) - Math.tan(latRad) * Math.tan(decl)
  const haDeg = Math.acos(Math.max(-1, Math.min(1, cosHa))) * RAD2DEG

  const solarNoonMin = 720 - 4 * TEHRAN_LON_DEG - eqTimeMin + TEHRAN_UTC_OFFSET_HOURS * 60
  const sunriseHour = (solarNoonMin - haDeg * 4) / 60
  const sunsetHour = (solarNoonMin + haDeg * 4) / 60
  return { sunriseHour, sunsetHour, declinationRad: decl }
}

/**
 * Preset hour mapping for manual time preview / QA / future CMS time-preview control.
 */
export const DAY_PHASE_PREVIEW_HOURS: Record<DayPhase, number> = {
  'pre-dawn': 5.1,
  sunrise: 6.3,
  morning: 9.2,
  midday: 12.8,
  afternoon: 15.6,
  'golden-hour': 17.2,
  sunset: 18.1,
  twilight: 19.1,
  night: 21.4,
  midnight: 0.4,
}

export function resolvePhaseFromQuery(raw: string | null | undefined): DayPhase | null {
  if (!raw) return null
  const v = raw.toLowerCase().trim()
  if (v === 'daylight' || v === 'day') return 'midday'
  if (v in DAY_PHASE_PREVIEW_HOURS) return v as DayPhase
  return null
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/**
 * Computes full Tehran living-world solar state for a given Date (or preview phase override).
 */
export function computeTehranSolarState(
  date: Date = new Date(),
  overridePhase?: DayPhase | null,
): TehranSolarState {
  const parts = getTehranDateParts(date)
  const { sunriseHour, sunsetHour, declinationRad } = computeTehranSunriseSunset(parts.dayOfYear)

  let tehranHour = parts.decimalHour
  if (overridePhase) {
    // Anchor sunrise/sunset preview dynamically to actual date's sunrise/sunset
    if (overridePhase === 'pre-dawn') tehranHour = sunriseHour - 0.85
    else if (overridePhase === 'sunrise') tehranHour = sunriseHour + 0.12
    else if (overridePhase === 'morning') tehranHour = sunriseHour + 2.4
    else if (overridePhase === 'midday') tehranHour = (sunriseHour + sunsetHour) * 0.5
    else if (overridePhase === 'afternoon') tehranHour = sunsetHour - 2.6
    else if (overridePhase === 'golden-hour') tehranHour = sunsetHour - 0.85
    else if (overridePhase === 'sunset') tehranHour = sunsetHour - 0.1
    else if (overridePhase === 'twilight') tehranHour = sunsetHour + 0.72
    else if (overridePhase === 'night') tehranHour = Math.min(22.5, sunsetHour + 2.8)
    else tehranHour = 0.35
  }

  tehranHour = ((tehranHour % 24) + 24) % 24
  const hh = Math.floor(tehranHour)
  const mm = Math.floor((tehranHour - hh) * 60)
  const tehranTimeLabel = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`

  // Solar elevation approximation relative to Tehran solar noon
  const solarNoon = (sunriseHour + sunsetHour) * 0.5
  const hourAngleRad = (tehranHour - solarNoon) * 15 * DEG2RAD
  const latRad = TEHRAN_LAT_DEG * DEG2RAD
  const sinElev =
    Math.sin(latRad) * Math.sin(declinationRad) +
    Math.cos(latRad) * Math.cos(declinationRad) * Math.cos(hourAngleRad)
  const solarElevationDeg = Math.asin(Math.max(-1, Math.min(1, sinElev))) * RAD2DEG

  // Determine exact 10-band phase
  let phase: DayPhase = overridePhase ?? 'night'
  if (!overridePhase) {
    if (tehranHour >= sunriseHour - 1.1 && tehranHour < sunriseHour - 0.25) phase = 'pre-dawn'
    else if (tehranHour >= sunriseHour - 0.25 && tehranHour < sunriseHour + 0.65) phase = 'sunrise'
    else if (tehranHour >= sunriseHour + 0.65 && tehranHour < solarNoon - 1.4) phase = 'morning'
    else if (tehranHour >= solarNoon - 1.4 && tehranHour < solarNoon + 1.8) phase = 'midday'
    else if (tehranHour >= solarNoon + 1.8 && tehranHour < sunsetHour - 1.15) phase = 'afternoon'
    else if (tehranHour >= sunsetHour - 1.15 && tehranHour < sunsetHour - 0.3) phase = 'golden-hour'
    else if (tehranHour >= sunsetHour - 0.3 && tehranHour < sunsetHour + 0.4) phase = 'sunset'
    else if (tehranHour >= sunsetHour + 0.4 && tehranHour < sunsetHour + 1.25) phase = 'twilight'
    else if (tehranHour >= 23.0 || tehranHour < 3.2) phase = 'midnight'
    else phase = 'night'
  }

  // Smooth continuous blend weights for aligned Daylight / Twilight / Night artwork
  const dayFactor = smoothstep(-2, 14, solarElevationDeg)
  const twilightPeak = Math.exp(-Math.pow((solarElevationDeg - 2.5) / 7.5, 2))
  const nightFactor = 1 - smoothstep(-10, 4, solarElevationDeg)

  const sum = dayFactor + twilightPeak * 0.95 + nightFactor + 0.0001
  const dayWeight = clamp01(dayFactor / sum)
  const twilightWeight = clamp01((twilightPeak * 0.95) / sum)
  const nightWeight = clamp01(nightFactor / sum)

  const torchIntensity = clamp01(0.18 + nightWeight * 0.82 + twilightWeight * 0.68)
  const windowGlow = clamp01(nightWeight * 0.95 + twilightWeight * 0.62)
  const starVisibility = clamp01(smoothstep(-3, -12, solarElevationDeg))
  const fogDensity = clamp01(0.32 + twilightWeight * 0.28 + (phase === 'pre-dawn' ? 0.3 : 0))
  const birdActivity = clamp01(dayWeight * 0.9 + twilightWeight * 0.55 + 0.08)
  const paperNightBlend = clamp01(nightWeight * 0.96 + (phase === 'twilight' ? 0.48 : 0))

  // Environmental color response for the stationary Origami Owl
  let owlTintCss = 'brightness(1) saturate(1)'
  if (nightWeight > 0.65) {
    owlTintCss = 'brightness(0.76) contrast(1.06) saturate(0.92) hue-rotate(-4deg)'
  } else if (twilightWeight > 0.36) {
    owlTintCss = 'brightness(0.94) saturate(1.06) sepia(0.14)'
  } else if (dayWeight > 0.55) {
    owlTintCss = 'brightness(1.04) saturate(1.05)'
  }

  return {
    phase,
    faLabel: PHASE_FA_LABELS[phase],
    tehranHour,
    tehranTimeLabel,
    sunriseHour,
    sunsetHour,
    solarElevationDeg,
    dayWeight,
    twilightWeight,
    nightWeight,
    torchIntensity,
    windowGlow,
    starVisibility,
    fogDensity,
    birdActivity,
    owlTintCss,
    paperNightBlend,
  }
}
