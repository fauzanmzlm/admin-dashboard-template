import { tr } from '@/lib/i18n'

export type Job = { id: string; name: string; column: string; due: string; who: string }
export const jobColumns = [
  { id: 'waiting', name: tr('Waiting') }, { id: 'glazing', name: tr('Glazing'), most: 3 }, { id: 'kiln', name: tr('In the kiln') }, { id: 'packing', name: tr('Packing') },
]
export const workshopJobs: Job[] = [
  { id: 'j1', name: tr('Northam Bakery, 880 Kenanga star'), column: 'waiting', due: '2027-01-22', who: 'Farah Idris' },
  { id: 'j2', name: tr('Samples for the new green'), column: 'waiting', due: '2027-01-05', who: 'Michelle Tan' },
  { id: 'j3', name: tr('Lagun pool house, second load'), column: 'glazing', due: '2027-01-15', who: 'Michelle Tan' },
  { id: 'j4', name: tr('Studio Yusof, 1,150 Sireh leaf'), column: 'glazing', due: '2027-01-12', who: 'Aisyah Rahman' },
  { id: 'j5', name: tr('Hotel Bayu, last 725'), column: 'kiln', due: '2026-12-29', who: 'Suresh Kumar' },
  { id: 'j6', name: tr('Lagun pool house, first load'), column: 'packing', due: '2026-12-30', who: 'Hafiz Osman' },
]
