import { country, currencySign, locale, time, tr } from './i18n'

export const count = (n: number) => n.toLocaleString(locale)
export const money = (n: number) => n.toLocaleString(locale, { style: 'currency', currency: country.currency, maximumFractionDigits: 0 })
/** With cents, for anything someone pays. */
export const price = (n: number) => n.toLocaleString(locale, { style: 'currency', currency: country.currency })
/** What someone pays in cash. Malaysia rounds the total to 5 sen, for example. Cards and transfers pay the exact amount. */
export const cash = (n: number) => (country.cash ? Math.round(Math.round(n * 100) / (country.cash * 100)) * country.cash : n)
export const day = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short' })
export { currencySign, time }
/** 14.4 becomes "14:24", or "2:24 pm" where people write it that way. */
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
  return tr('{x} {x2} than {than}', { x: unit === 'money' ? money(gap) : count(gap), x2: now > before ? tr('more') : tr('fewer'), than }).replace(/^(€.*) fewer/, '$1 less')
}
export const amount = (n: number, unit?: 'money' | 'percent') => (unit === 'money' ? money(n) : unit === 'percent' ? `${n}%` : count(n))
