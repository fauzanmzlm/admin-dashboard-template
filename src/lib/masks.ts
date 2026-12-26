const digits = (s: string) => s.replace(/\D/g, '')

/** "0123456789" and "60123456789" become "+60 12-345 6789". Numbers of other countries go in groups of three. */
export function phone(typed: string) {
  const d = digits(typed).replace(/^0/, '60').slice(0, 12)
  if (!d.startsWith('60')) return d && `+${d.replace(/(.{3})(?=.)/g, '$1 ')}`
  const rest = d.slice(2)
  // Mobiles, Sabah and Sarawak have two digits in front, the other states one.
  const front = /^[18]/.test(rest) ? 2 : 1
  const last = rest.slice(front)
  const half = last.length > 7 ? 4 : 3
  return ['+60', [rest.slice(0, front), last.slice(0, half)].filter(Boolean).join('-'), last.slice(half)].filter(Boolean).join(' ')
}

/** "12345.678" becomes "12,345.67". */
export function amount(typed: string, places = 2) {
  const [whole = '', ...rest] = typed.replace(/[^\d.]/g, '').split('.')
  const grouped = whole.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+$)/g, ',')
  return rest.length && places ? `${grouped || '0'}.${rest.join('').slice(0, places)}` : grouped
}

/** A bank account in groups of four, so it is easy to check. */
export const account = (typed: string) => digits(typed).slice(0, 17).replace(/(.{4})(?=.)/g, '$1 ')

const counts = (s: string) => s.replace(/[^\p{L}\d]/gu, '').length

/**
 * Tidies what was typed, and works out where the cursor belongs.
 * Without this, the cursor would jump to the end whenever someone fixes a digit in the middle.
 */
export function retype(tidy: (typed: string) => string, before: string, typed: string, cursor: number, forward = false) {
  let value = tidy(typed)
  let at = cursor
  // Deleting a space or comma alone changes nothing, so take the character next to it.
  if (value === before && typed.length === before.length - 1) {
    typed = forward ? typed.slice(0, at) + typed.slice(at + 1) : typed.slice(0, Math.max(0, at - 1)) + typed.slice(at)
    if (!forward) at = Math.max(0, at - 1)
    value = tidy(typed)
  }
  if (at >= typed.length) return { value, cursor: value.length }
  const wanted = counts(typed.slice(0, at))
  let spot = 0
  while (spot < value.length && counts(value.slice(0, spot)) < wanted) spot++
  return { value, cursor: spot }
}
