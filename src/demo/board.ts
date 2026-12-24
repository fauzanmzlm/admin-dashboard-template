export type Job = { id: string; name: string; column: string; due: string; who: string }
export const jobColumns = [
  { id: 'waiting', name: 'Waiting' }, { id: 'glazing', name: 'Glazing', most: 3 }, { id: 'kiln', name: 'In the kiln' }, { id: 'packing', name: 'Packing' },
]
export const workshopJobs: Job[] = [
  { id: 'j1', name: 'Nordhavn Bakery, 880 Belem star', column: 'waiting', due: '2027-01-22', who: 'Marta Sá' },
  { id: 'j2', name: 'Samples for the new green', column: 'waiting', due: '2027-01-05', who: 'Teresa Quintela' },
  { id: 'j3', name: 'Lagoa pool house, second load', column: 'glazing', due: '2027-01-15', who: 'Teresa Quintela' },
  { id: 'j4', name: 'Studio Oduya, 1,150 Tejo leaf', column: 'glazing', due: '2027-01-12', who: 'Inês Matos' },
  { id: 'j5', name: 'Hotel Brisa, last 725', column: 'kiln', due: '2026-12-29', who: 'Joost van Rijn' },
  { id: 'j6', name: 'Lagoa pool house, first load', column: 'packing', due: '2026-12-30', who: 'Rui Teles' },
]
