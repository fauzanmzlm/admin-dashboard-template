import { tr } from '@/lib/i18n'

export type Job = { id: string; name: string; column: string; due: string; who: string }
export const jobColumns = [
  { id: 'waiting', name: tr('Waiting') }, { id: 'glazing', name: tr('Glazing'), most: 3 }, { id: 'kiln', name: tr('In the kiln') }, { id: 'packing', name: tr('Packing') },
]
export const workshopJobs: Job[] = [
  { id: 'j1', name: tr('Nordhavn Bakery, 880 Belem star'), column: 'waiting', due: '2027-01-22', who: tr('Marta Sá') },
  { id: 'j2', name: tr('Samples for the new green'), column: 'waiting', due: '2027-01-05', who: tr('Teresa Quintela') },
  { id: 'j3', name: tr('Lagoa pool house, second load'), column: 'glazing', due: '2027-01-15', who: tr('Teresa Quintela') },
  { id: 'j4', name: tr('Studio Oduya, 1,150 Tejo leaf'), column: 'glazing', due: '2027-01-12', who: tr('Inês Matos') },
  { id: 'j5', name: tr('Hotel Brisa, last 725'), column: 'kiln', due: '2026-12-29', who: tr('Joost van Rijn') },
  { id: 'j6', name: tr('Lagoa pool house, first load'), column: 'packing', due: '2026-12-30', who: tr('Rui Teles') },
]
