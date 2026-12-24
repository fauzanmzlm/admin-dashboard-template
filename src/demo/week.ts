import type { Plan } from '@/ui/week'

export type { Plan }
export const weekPlans: Plan[] = [
  { id: 'w1', title: 'Restart kilns 1 and 2', day: '2026-12-28', from: 9, to: 10.5, colour: 'var(--chart-4)', aside: 'With Joost and Rui' },
  { id: 'w2', title: 'Studio Oduya picks a glaze', day: '2026-12-28', from: 14, to: 15, aside: 'Bring the three greens.' },
  { id: 'w3', title: 'Hotel Brisa leaves', day: '2026-12-29', from: 8, to: 8.5, colour: 'var(--chart-3)', aside: 'Four pallets, van from the yard' },
  { id: 'w4', title: 'Glaze Lagoa, second load', day: '2026-12-29', from: 9, to: 12.5, colour: 'var(--chart-2)' },
  { id: 'w5', title: 'Weekly check', day: '2026-12-29', from: 11, to: 11.75 },
  { id: 'w6', title: 'Prices for January', day: '2026-12-30', from: 11, to: 12, aside: 'Everyone, in the kitchen' },
  { id: 'w7', title: 'Fire Lagoa', day: '2026-12-30', from: 8, to: 13.5, colour: 'var(--chart-4)' },
  { id: 'w8', title: 'Pack samples', day: '2026-12-31', from: 9, to: 11, colour: 'var(--chart-3)' },
  { id: 'w9', title: 'Interviews for the kiln job', day: '2026-12-24', from: 15, to: 17 },
  { id: 'w10', title: 'Unload kiln 3', day: '2026-12-23', from: 8, to: 9.5, colour: 'var(--chart-4)' },
  { id: 'w11', title: 'Kiln 2 service', day: '2027-01-04', from: 8, to: 12, colour: 'var(--chart-4)' },
  { id: 'w12', title: 'Test firing for the new green', day: '2027-01-05', from: 10, to: 11 },
]
