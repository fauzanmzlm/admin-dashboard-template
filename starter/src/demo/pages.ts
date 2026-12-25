/** What the settings pages say about your company. */
export const about = { phone: '', job: '' }
export const quiet = 'Security alerts always come through.'
export const alerts = [
  { name: 'New sign-ups', email: true, app: true }, { name: 'Payments that fail', email: true, app: true }, { name: 'Someone mentions you', email: true, app: true }, { name: 'Weekly summary', email: true, app: false },
]
export const plan = {
  name: 'Team', price: '€39 a month, without VAT', to: '', people: 10, next: 'Next bill on 1 January.', bills: 'We also send them by email.',
  uses: [{ label: 'People', value: 60, detail: '6 of 10' }],
  closing: 'Everyone loses access today. After 30 days, all data is deleted for good.',
}

export type Bill = { id: string; date: string; what: string; amount: number; paid: boolean }
export const bills: Bill[] = [
  { id: 'B-1002', date: '2026-12-01', what: 'Team plan, December', amount: 39, paid: true },
  { id: 'B-1001', date: '2026-11-01', what: 'Team plan, November', amount: 39, paid: true },
]
