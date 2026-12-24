const digits = (s: string) => s.replace(/\D/g, '')

/** "351912345678" becomes "+351 912 345 678". */
export function phone(typed: string) {
  const d = digits(typed).slice(0, 12)
  return d && `+${[d.slice(0, 3), d.slice(3, 6), d.slice(6, 9), d.slice(9)].filter(Boolean).join(' ')}`
}

/** "12345.678" becomes "12,345.67". */
export function amount(typed: string, places = 2) {
  const [whole = '', ...rest] = typed.replace(/[^\d.]/g, '').split('.')
  const grouped = whole.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+$)/g, ',')
  return rest.length && places ? `${grouped || '0'}.${rest.join('').slice(0, places)}` : grouped
}

/** Capitals in groups of four, as printed on a bank statement. */
export const iban = (typed: string) => typed.toUpperCase().replace(/[^A-Z\d]/g, '').slice(0, 34).replace(/(.{4})(?=.)/g, '$1 ')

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
