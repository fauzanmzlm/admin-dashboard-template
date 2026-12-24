/** Dates are plain "2026-12-28" strings, worked out in UTC, so no time zone can move them by a day. */
const at = (iso: string) => new Date(`${iso}T00:00:00Z`)
const iso = (d: Date) => d.toISOString().slice(0, 10)

export const addDays = (from: string, n: number) => {
  const d = at(from)
  d.setUTCDate(d.getUTCDate() + n)
  return iso(d)
}

/** Keeps the day where it can: a month after 31 January is 28 February. */
export function addMonths(from: string, n: number) {
  const d = at(from)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + n)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return iso(d)
}

/** Monday is 0. */
export const weekday = (day: string) => (at(day).getUTCDay() + 6) % 7
export const monthOf = (day: string) => `${day.slice(0, 7)}-01`
export const daysBetween = (from: string, to: string) => Math.round((at(to).getTime() - at(from).getTime()) / 864e5)

/** The weeks of a month. Days outside it are null. */
export function weeks(month: string): (string | null)[][] {
  const first = monthOf(month)
  const count = daysBetween(first, addMonths(first, 1))
  const cells: (string | null)[] = [...Array<null>(weekday(first)).fill(null), ...Array.from({ length: count }, (_, i) => addDays(first, i))]
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))
}

const write = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' })
  return (day: string) => format.format(at(day))
}
export const shortDate = write({ day: 'numeric', month: 'short', year: 'numeric' })
export const monthName = write({ month: 'long', year: 'numeric' })
export const dayName = write({ weekday: 'long' })

/** Put together by hand, because browsers disagree about the comma. */
export const longDate = (day: string) => `${dayName(day)} ${Number(day.slice(8))} ${monthName(day)}`

/** Today where the person is. */
export function todayIso() {
  const d = new Date()
  return iso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())))
}

const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** Reads "28/12/2026", "28.12.26", "28 Dec" and "2026-12-28", with the day first. Returns undefined for anything else. */
export function readDate(typed: string, today: string) {
  const parts = typed.trim().toLowerCase().split(/[\s./,-]+/).filter(Boolean)
  if (parts.length < 2 || parts.length > 3) return
  if (/^\d{4}$/.test(parts[0] ?? '')) parts.reverse()
  const [d = '', m = '', y] = parts
  const month = /^\d+$/.test(m) ? Number(m) : m.length > 2 ? months.indexOf(m.slice(0, 3)) + 1 : 0
  if (!/^\d{1,2}$/.test(d) || (y && !/^(\d{2}|\d{4})$/.test(y))) return
  const year = y ? (y.length === 2 ? `20${y}` : y) : today.slice(0, 4)
  const day = `${year}-${String(month).padStart(2, '0')}-${d.padStart(2, '0')}`
  const date = at(day)
  // Rules out 31 February, which would roll over into March.
  if (Number.isNaN(date.getTime()) || iso(date) !== day) return
  return day
}
