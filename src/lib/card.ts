import { useState } from 'react'

export type Card = { number: string; name: string; expiry: string; code: string }
export type Problems = Partial<Record<keyof Card, string>>

const digits = (s: string) => s.replace(/\D/g, '')
/** Puts a space after every four digits. */
export const spaced = (s: string) => digits(s).slice(0, 19).replace(/(.{4})(?=.)/g, '$1 ')
/** Turns "828" into "08/28". */
export function slashed(s: string) {
  let d = digits(s)
  if (/^[2-9]/.test(d)) d = `0${d}`
  d = d.slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

/** The check digit that every card number carries. It catches most typing mistakes. */
export function adds(number: string) {
  const sum = [...digits(number)].reverse().reduce((total, c, i) => {
    const n = Number(c) * (i % 2 ? 2 : 1)
    return total + (n > 9 ? n - 9 : n)
  }, 0)
  return digits(number).length >= 13 && sum > 0 && sum % 10 === 0
}

export function check(card: Card, today = new Date()): Problems {
  const problems: Problems = {}
  if (!adds(card.number)) problems.number = card.number ? 'Check the number, a digit looks wrong' : 'Enter the card number'
  if (!card.name.trim()) problems.name = 'Enter the name on the card'
  const [month = 0, year = 0] = card.expiry.split('/').map(Number)
  if (!/^\d\d\/\d\d$/.test(card.expiry) || month < 1 || month > 12) problems.expiry = 'Use month and year, such as 08/28'
  // A card works until the last day of its month.
  else if (new Date(2000 + year, month, 1) <= today) problems.expiry = 'This card has run out'
  if (!/^\d{3,4}$/.test(card.code)) problems.code = 'Enter the 3 or 4 digits'
  return problems
}

const blank: Card = { number: '', name: '', expiry: '', code: '' }

/**
 * Holds what is typed in a card form, and checks it. Nothing is sent or saved.
 * In a real shop, use your payment provider's own card fields, so card numbers never reach your server.
 */
export function useCard() {
  const [card, setCard] = useState(blank)
  const [problems, setProblems] = useState<Problems>({})
  const tidy = { number: spaced, name: (s: string) => s, expiry: slashed, code: (s: string) => digits(s).slice(0, 4) }
  const field = (key: keyof Card) => ({
    value: card[key],
    error: problems[key],
    onValueChange: (typed: string) => {
      // Let people delete the slash or space that was added for them.
      const value = typed.length < card[key].length ? typed : tidy[key](typed)
      setCard((c) => ({ ...c, [key]: value }))
      setProblems((p) => ({ ...p, [key]: undefined }))
    },
  })
  /** Returns true when everything is right. */
  const done = () => {
    const found = check(card)
    setProblems(found)
    return !Object.keys(found).length
  }
  return { card, problems, field, done, clear: () => setCard(blank) }
}
