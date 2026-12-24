export const count = (n: number) => n.toLocaleString('en-GB')
export const money = (n: number) =>
  n.toLocaleString('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
/** With cents, for anything someone pays. */
export const price = (n: number) => n.toLocaleString('en-GB', { style: 'currency', currency: 'EUR' })
export const day = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
/** 14.4 becomes "14:24" */
export const clock = (hours: number) => {
  const minutes = Math.round(hours * 60)
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}
/** "9 more than November", or "the same as November" */
export const difference = (now: number, before: number, unit: 'money' | 'percent' | undefined, than: string) => {
  const gap = Math.abs(now - before)
  if (!gap) return `the same as ${than}`
  if (unit === 'percent') return `${Number(gap.toFixed(1))} points ${now > before ? 'higher' : 'lower'} than ${than}`
  return `${unit === 'money' ? money(gap) : count(gap)} ${now > before ? 'more' : 'fewer'} than ${than}`.replace(/^(€.*) fewer/, '$1 less')
}
export const amount = (n: number, unit?: 'money' | 'percent') => (unit === 'money' ? money(n) : unit === 'percent' ? `${n}%` : count(n))
