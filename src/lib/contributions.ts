/**
 * GitHub contribution calendar ("42 contributions in the last year" + the green squares).
 * GitHub has no public API for it, so we read the same HTML fragment github.com uses:
 * https://github.com/users/<login>/contributions. Browsers can't fetch it directly (CORS),
 * so functions/api/github-contributions.ts (live site) and vite.config.ts (npm run dev) do.
 */
export type ContributionDay = { date: string; count: number; level: number }
/** `year` is null for "the last year" (rolling 12 months), otherwise the calendar year shown. */
export type Contributions = { total: number; days: ContributionDay[]; year?: number | null }

const TOOLTIP_RE = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|\d[\d,]*) contributions?/g
const DAY_CELL_RE = /<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g
const DATE_ATTR_RE = /data-date="([^"]+)"/
const LEVEL_ATTR_RE = /data-level="(\d)"/
const ID_ATTR_RE = /\bid="([^"]+)"/
const TOTAL_RE = /([\d,]+)\s+contributions?\s+in\s+(?:the\s+last\s+year|\d{4})/

/** Parses the contributions HTML into a total and one entry per day (oldest first). */
export function parseContributions(html: string): Contributions {
  const counts = new Map<string, number>()
  for (const match of html.matchAll(TOOLTIP_RE)) {
    counts.set(match[1], match[2] === 'No' ? 0 : Number(match[2].replace(/,/g, '')))
  }
  const days: ContributionDay[] = []
  for (const [tag] of html.matchAll(DAY_CELL_RE)) {
    const date = tag.match(DATE_ATTR_RE)?.[1]
    const level = Number(tag.match(LEVEL_ATTR_RE)?.[1] ?? 0)
    const id = tag.match(ID_ATTR_RE)?.[1] ?? ''
    if (date) days.push({ date, level, count: counts.get(id) ?? (level ? 1 : 0) })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
  const totalText = html.match(TOTAL_RE)?.[1]
  const total = totalText ? Number(totalText.replace(/,/g, '')) : days.reduce((sum, day) => sum + day.count, 0)
  return { total, days }
}

/** GitHub usernames: letters, digits and single hyphens, up to 39 characters. */
export function isValidLogin(login: string) {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(login)
}

/** A calendar year GitHub can have data for (accounts exist from 2008). */
export function isValidYear(year: number) {
  return Number.isInteger(year) && year >= 2008 && year <= new Date().getUTCFullYear()
}

/**
 * Fetches and parses the calendar from github.com (server side only: function or dev server).
 * Without `year` it's the rolling last year; with `year` it's that calendar year.
 */
export async function fetchContributions(login: string, year?: number): Promise<Contributions> {
  const range = year ? `?from=${year}-01-01&to=${year}-12-31` : ''
  const signal = typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(8000) : undefined
  const response = await fetch(`https://github.com/users/${login}/contributions${range}`, {
    headers: { 'User-Agent': 'portfolio-contributions', Accept: 'text/html' },
    signal,
  })
  if (!response.ok) throw new Error(`GitHub ${response.status}`)
  return { ...parseContributions(await response.text()), year: year ?? null }
}
