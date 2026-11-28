/**
 * Date helpers that work on local calendar days ("YYYY-MM-DD").
 * Comparing whole days (not timestamps) keeps Today / Overdue correct around midnight
 * and across time zones.
 */

const pad = (n: number) => String(n).padStart(2, '0')

/** Today's local date as "YYYY-MM-DD". */
export function toISODate(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parts(iso: string): [number, number, number] {
  const [y, m, d] = iso.split('-').map(Number)
  return [y, m, d]
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = parts(from)
  const [ty, tm, td] = parts(to)
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000)
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = parts(iso)
  const date = new Date(Date.UTC(y, m - 1, d + days))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

/** "Sun 29 Nov", adding the year only when it differs from today's. */
export function shortDate(iso: string, today: string): string {
  const [y, m, d] = parts(iso)
  const sameYear = y === parts(today)[0]
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: sameYear ? undefined : 'numeric',
    timeZone: 'UTC',
  }).replace(',', '')
}

/** "Thursday, 26 November" for the header. */
export function longDate(iso: string): string {
  const [y, m, d] = parts(iso)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

/** Human label for a due date relative to today: "2 days overdue", "Today", "Tomorrow", "Sun 29 Nov". */
export function dueLabel(due: string, today: string): string {
  const diff = daysBetween(today, due)
  if (diff < -1) return `${-diff} days overdue`
  if (diff === -1) return '1 day overdue'
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return shortDate(due, today)
}

/** "Good morning" / "Good afternoon" / "Good evening". */
export function greeting(date: Date = new Date()): string {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}
