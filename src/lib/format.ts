import { locale, time, tr } from './i18n'

export const count = (n: number) => n.toLocaleString(locale)
/** "RM6,820", without the space that browsers put after RM. */
const ringgit = (n: number, sen: number) => n.toLocaleString(locale, { style: 'currency', currency: 'MYR', minimumFractionDigits: sen, maximumFractionDigits: sen }).replace(/\u00a0/g, '')
export const money = (n: number) => ringgit(n, 0)
/** With sen, for anything someone pays. */
export const price = (n: number) => ringgit(n, 2)
/** What someone pays in cash, rounded to 5 sen. Cards and transfers pay the exact amount. */
export const cash = (n: number) => Math.round(Math.round(n * 100) / 5) / 20
export const day = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short' })
export { time }
/** 14.4 becomes "2:24 pm". */
export const clock = (hours: number) => time(hhmm(hours))
/** 14.4 becomes "14:24" everywhere. For saving, and for how long something takes. */
export const hhmm = (hours: number) => {
  const minutes = Math.round(hours * 60)
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}
/** "9 more than November", or "the same as November" */
export const difference = (now: number, before: number, unit: 'money' | 'percent' | undefined, than: string) => {
  const gap = Math.abs(now - before)
  if (!gap) return tr('the same as {than}', { than })
  if (unit === 'percent') return tr('{gap} points {x} than {than}', { gap: Number(gap.toFixed(1)), x: now > before ? tr('higher') : tr('lower'), than })
  return tr('{x} {x2} than {than}', { x: unit === 'money' ? money(gap) : count(gap), x2: now > before ? tr('more') : tr('fewer'), than }).replace(/^(RM.*) fewer/, '$1 less')
}
export const amount = (n: number, unit?: 'money' | 'percent') => (unit === 'money' ? money(n) : unit === 'percent' ? `${n}%` : count(n))
