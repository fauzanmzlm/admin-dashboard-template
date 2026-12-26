import { tr } from '@/lib/i18n'
import type { Plan } from '@/ui/week'

export type { Plan }
export const weekPlans: Plan[] = [
  { id: 'w1', title: tr('Restart kilns 1 and 2'), day: '2026-12-28', from: 9, to: 10.5, colour: 'var(--chart-4)', aside: tr('With Suresh and Hafiz') },
  { id: 'w2', title: tr('Studio Yusof picks a glaze'), day: '2026-12-28', from: 14, to: 15, aside: tr('Bring the three greens.') },
  { id: 'w3', title: tr('Hotel Bayu leaves'), day: '2026-12-29', from: 8, to: 8.5, colour: 'var(--chart-3)', aside: tr('Four pallets, van from the yard') },
  { id: 'w4', title: tr('Glaze Lagun, second load'), day: '2026-12-29', from: 9, to: 12.5, colour: 'var(--chart-2)' },
  { id: 'w5', title: tr('Weekly check'), day: '2026-12-29', from: 11, to: 11.75 },
  { id: 'w6', title: tr('Prices for January'), day: '2026-12-30', from: 11, to: 12, aside: tr('Everyone, in the kitchen') },
  { id: 'w7', title: tr('Fire Lagun'), day: '2026-12-30', from: 8, to: 13.5, colour: 'var(--chart-4)' },
  { id: 'w8', title: tr('Pack samples'), day: '2026-12-31', from: 9, to: 11, colour: 'var(--chart-3)' },
  { id: 'w9', title: tr('Interviews for the kiln job'), day: '2026-12-24', from: 15, to: 17 },
  { id: 'w10', title: tr('Unload kiln 3'), day: '2026-12-23', from: 8, to: 9.5, colour: 'var(--chart-4)' },
  { id: 'w11', title: tr('Kiln 2 service'), day: '2027-01-04', from: 8, to: 12, colour: 'var(--chart-4)' },
  { id: 'w12', title: tr('Test firing for the new green'), day: '2027-01-05', from: 10, to: 11 },
]
