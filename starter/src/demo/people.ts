export type Person = { id: string; name: string; email: string; team: string; joined: string }
export const teams = ['Sales', 'Support', 'Product']

export const people: Person[] = [
  { id: 'p1', name: 'Sam Rivera', email: 'sam@example.com', team: 'Product', joined: '2025-02-03' },
  { id: 'p2', name: 'Noor Haddad', email: 'noor@example.com', team: 'Support', joined: '2025-04-14' },
  { id: 'p3', name: 'Lena Fischer', email: 'lena@example.com', team: 'Sales', joined: '2025-09-01' },
  { id: 'p4', name: 'Tan Wei Ming', email: 'weiming@example.com', team: 'Sales', joined: '2026-01-12' },
  { id: 'p5', name: 'Priya Nair', email: 'priya@example.com', team: 'Product', joined: '2026-05-18' },
  { id: 'p6', name: 'Emeka Obi', email: 'emeka@example.com', team: 'Support', joined: '2026-10-05' },
]

export const figures = [
  { name: 'Visitors', value: 12840, before: 11960 },
  { name: 'Sign-ups', value: 412, before: 367 },
  { name: 'Cancelled', value: 18, before: 23, good: 'down' as const },
]

export const signUps = [
  { month: 'Jul', now: 241 }, { month: 'Aug', now: 228 }, { month: 'Sep', now: 296 }, { month: 'Oct', now: 331 }, { month: 'Nov', now: 367 }, { month: 'Dec', now: 412 },
]
