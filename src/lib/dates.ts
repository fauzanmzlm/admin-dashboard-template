import { here, locale, tr, weekend } from './i18n'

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
  const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
  return (day: string) => format.format(at(day))
}
export const shortDate = write({ day: 'numeric', month: 'short', year: 'numeric' })
export const monthName = write({ month: 'long', year: 'numeric' })
export const dayName = write({ weekday: 'long' })

export type Period = 'week' | 'month' | 'quarter' | 'year'
const long = { month: 1, quarter: 3, year: 12 }

/** The first day of the week, month, quarter or year that a day is in. */
export function startOf(day: string, unit: Period) {
  if (unit === 'week') return addDays(day, -weekday(day))
  const month = Number(day.slice(5, 7)) - 1
  return addMonths(monthOf(day), -(month % long[unit]))
}
export const addPeriods = (day: string, unit: Period, n: number) => (unit === 'week' ? addDays(day, n * 7) : addMonths(day, n * long[unit]))
export const endOf = (day: string, unit: Period) => addDays(addPeriods(startOf(day, unit), unit, 1), -1)
export const quarterOf = (day: string) => Math.ceil(Number(day.slice(5, 7)) / 3)

/** Weeks start on Monday, and week 1 is the one with the first Thursday of the year. */
export function weekNumber(day: string) {
  const thursday = addDays(day, 3 - weekday(day))
  return Math.floor(daysBetween(`${thursday.slice(0, 4)}-01-01`, thursday) / 7) + 1
}

export function periodName(day: string, unit: Period) {
  if (unit === 'week') return tr('Week {day}, {day2} to {day3}', { day: weekNumber(day), day2: shortDate(startOf(day, unit)), day3: shortDate(endOf(day, unit)) })
  if (unit === 'quarter') return tr('Q{n} {year}', { n: quarterOf(day), year: day.slice(0, 4) })
  return unit === 'year' ? day.slice(0, 4) : monthName(day)
}

/** Reads "9", "930", "9:30", "9.30 pm", "9:30 PTG" and "21h30". Returns "09:30", or undefined for anything else. */
export function readTime(typed: string) {
  const found = /^(\d{1,2})(?:[:.h ]?(\d{2}))?h? ?([ap])?\.?m?\.?$/.exec(typed.trim().toLowerCase().replace(/\s+/g, ' ').replace(/pg$/, 'am').replace(/ptg$/, 'pm'))
  if (!found) return
  const [, h = '', m = '00', half] = found
  let hours = Number(h)
  if (half && (hours < 1 || hours > 12)) return
  if (half) hours = (hours % 12) + (half === 'p' ? 12 : 0)
  if (hours > 23 || Number(m) > 59) return
  return `${String(hours).padStart(2, '0')}:${m}`
}

/** Put together by hand, because browsers disagree about the comma. */
export const longDate = (day: string) => `${dayName(day)} ${Number(day.slice(8))} ${monthName(day)}`
/** A day off where this person is: Saturday and Sunday, or Friday and Saturday in Kedah, Kelantan and Terengganu. */
export const isWeekend = (day: string) => weekend.includes(weekday(day))

/** Today where the person is. */
export function todayIso() {
  const d = new Date()
  return iso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())))
}

const english = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const own = english.map((_, i) => new Date(Date.UTC(2026, i, 1)).toLocaleDateString(here.language, { month: 'long', timeZone: 'UTC' }).toLowerCase())
/** "Dec", "December", and the same in the chosen language. */
const monthNumber = (typed: string) => (english.indexOf(typed.slice(0, 3)) + 1 || own.findIndex((m) => m.startsWith(typed)) + 1)

/** Reads "28/12/2026", "28.12.26", "28 Dec" and "2026-12-28", with the day first. Returns undefined for anything else. */
export function readDate(typed: string, today: string) {
  const parts = typed.trim().toLowerCase().split(/[\s./,-]+/).filter(Boolean)
  if (parts.length < 2 || parts.length > 3) return
  if (/^\d{4}$/.test(parts[0] ?? '')) parts.reverse()
  const [d = '', m = '', y] = parts
  const month = /^\d+$/.test(m) ? Number(m) : m.length > 2 ? monthNumber(m) : 0
  if (!/^\d{1,2}$/.test(d) || (y && !/^(\d{2}|\d{4})$/.test(y))) return
  const year = y ? (y.length === 2 ? `20${y}` : y) : today.slice(0, 4)
  const day = `${year}-${String(month).padStart(2, '0')}-${d.padStart(2, '0')}`
  const date = at(day)
  // Rules out 31 February, which would roll over into March.
  if (Number.isNaN(date.getTime()) || iso(date) !== day) return
  return day
}
