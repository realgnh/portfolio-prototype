/**
 * Astronomical moon phase helpers for the Cairo local-time card on Contact.
 * Uses the mean synodic month from the J2000 reference New Moon epoch.
 */

const SYNODIC_DAYS = 29.53058867
const SYNODIC_MS = SYNODIC_DAYS * 86_400_000
const NEW_MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14, 0)

export type MoonPhaseInfo = {
  /** Normalized cycle position in [0, 1): 0 = New Moon, 0.25 = First Quarter, 0.5 = Full Moon, 0.75 = Last Quarter. */
  phase: number
  /** Percentage of the lunar disc illuminated (0–100). */
  illumination: number
  /** Standard astronomical phase name. */
  name: string
}

const PHASE_NAMES = [
  'New Moon',
  'Waxing Crescent',
  'First Quarter',
  'Waxing Gibbous',
  'Full Moon',
  'Waning Gibbous',
  'Last Quarter',
  'Waning Crescent',
] as const

export function getMoonPhase(date: Date = new Date()): MoonPhaseInfo {
  const delta = date.getTime() - NEW_MOON_EPOCH
  const phase = (((delta % SYNODIC_MS) + SYNODIC_MS) % SYNODIC_MS) / SYNODIC_MS
  const illumination = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100)
  const index = Math.floor(phase * 8 + 0.5) % 8
  return { phase, illumination, name: PHASE_NAMES[index] }
}

/**
 * Builds an SVG path for the illuminated portion of a lunar disc centered at `(cx, cy)` with radius `r`.
 * Returns `{ kind: 'none' }` for New Moon (draw only the dim disc) and `{ kind: 'full' }` for Full Moon (draw a full circle).
 */
export function moonLitShape(phase: number, r = 6, cx = 8, cy = 8): { kind: 'none' | 'full' } | { kind: 'path'; d: string } {
  const cos = Math.cos(phase * 2 * Math.PI)
  if (cos > 0.985) return { kind: 'none' }
  if (cos < -0.985) return { kind: 'full' }

  const waxing = phase < 0.5
  const topY = cy - r
  const bottomY = cy + r
  const outerSweep = waxing ? 1 : 0
  const rx = Math.abs(cos) * r
  const gibbous = cos < 0
  const innerSweep = waxing ? (gibbous ? 1 : 0) : (gibbous ? 0 : 1)

  const terminator = rx < 0.08
    ? `L ${cx} ${topY}`
    : `A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${topY}`

  return {
    kind: 'path',
    d: `M ${cx} ${topY} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${bottomY} ${terminator} Z`,
  }
}
