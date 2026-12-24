export type Plan = { name: string; words: string; month: number; year: number; has: string[]; button: string; main?: boolean }
/** `year` is the price for each month when someone pays for a year. */
export const plans: Plan[] = [
  { name: 'Bench', words: 'For one person and one kiln', month: 0, year: 0, button: 'Start for free', has: ['1 kiln', '20 orders a month', 'Firing schedule', 'Help by email'] },
  { name: 'Workshop', words: 'For a small team', month: 39, year: 32, button: 'Try it for 14 days', main: true, has: ['4 kilns', 'Orders without a limit', 'Up to 10 people', 'Invoices and payments', 'Help by chat, on workdays'] },
  { name: 'Factory', words: 'For more than one place', month: 129, year: 108, button: 'Try it for 14 days', has: ['Kilns without a limit', 'People without a limit', 'Stock across places', 'Connect your own systems', 'Help by phone, every day'] },
]
export const compare: { group: string; rows: [string, string | boolean, string | boolean, string | boolean][] }[] = [
  { group: 'Work', rows: [['Kilns', '1', '4', 'No limit'], ['Orders each month', '20', 'No limit', 'No limit'], ['Firing schedule', true, true, true], ['Stock', false, 'One place', 'Every place']] },
  { group: 'Money', rows: [['Invoices', false, true, true], ['Card payments', false, true, true], ['Your own numbering', false, false, true]] },
  { group: 'People', rows: [['Who can sign in', '1', '10', 'No limit'], ['Roles', false, true, true], ['History of changes', '7 days', '1 year', 'Kept forever']] },
]
export const pricingQuestions = [
  { title: 'What happens after the 14 days?', body: 'You choose a plan or move to Bench, which is free. Nothing is deleted, and we never charge without asking.' },
  { title: 'Can I change plans later?', body: 'Yes, at any time. Going up starts at once, and you only pay the difference. Going down starts with your next bill.' },
  { title: 'Do prices include VAT?', body: 'No. We add the VAT of your country, or none if you give us a valid VAT number from another EU country.' },
  { title: 'Can I take my data with me?', body: 'Yes. Export orders, customers and firings as files whenever you like, also on the free plan.' },
]

/** What the settings pages say about this company. */
export const about = { phone: '+351 220 000 118', job: 'I plan every firing and keep orders on time.' }
export const quiet = 'Kiln alarms always come through.'
export const alerts = [
  { name: 'New orders', email: true, app: true }, { name: 'Payments that fail', email: true, app: true }, { name: 'A kiln finishes', email: false, app: true }, { name: 'Someone mentions you', email: true, app: true }, { name: 'Weekly summary', email: true, app: false },
]
export const plan = {
  name: 'Workshop', price: '€39 a month, without VAT', to: '/pricing', people: 10, next: 'Next bill on 1 January.', bills: 'We also send them to nuno@metadata.example.',
  uses: [{ label: 'Kilns', value: 100, detail: '4 of 4' }, { label: 'People', value: 70, detail: '7 of 10' }],
  closing: 'Seven people lose access today. After 30 days, orders, customers and firings are deleted for good.',
}

export type Bill = { id: string; date: string; what: string; amount: number; paid: boolean }
export const bills: Bill[] = [
  { id: 'AZ-1184', date: '2026-12-01', what: 'Workshop plan, December', amount: 39, paid: true },
  { id: 'AZ-1131', date: '2026-11-01', what: 'Workshop plan, November', amount: 39, paid: true },
  { id: 'AZ-1077', date: '2026-10-01', what: 'Workshop plan, October', amount: 39, paid: true },
  { id: 'AZ-1020', date: '2026-09-01', what: 'Workshop plan, September', amount: 39, paid: true },
]

export type Role = 'Owner' | 'Manager' | 'Maker' | 'Viewer'
export const roles: { value: Role; label: Role; can: string }[] = [
  { value: 'Owner', label: 'Owner', can: 'Everything, also billing and closing the account' },
  { value: 'Manager', label: 'Manager', can: 'Orders, prices, people and firings' },
  { value: 'Maker', label: 'Maker', can: 'Plan firings and update orders' },
  { value: 'Viewer', label: 'Viewer', can: 'Look at everything, change nothing' },
]
export type Member = { name: string; email: string; role: Role; seen: string; waiting?: boolean }
export const members: Member[] = [
  { name: 'Inês Matos', email: 'ines@metadata.example', role: 'Owner', seen: 'Now' },
  { name: 'Teresa Quintela', email: 'teresa@metadata.example', role: 'Manager', seen: 'Today, 13:40' },
  { name: 'Joost van Rijn', email: 'joost@metadata.example', role: 'Maker', seen: 'Today, 12:05' },
  { name: 'Marta Sá', email: 'marta@metadata.example', role: 'Manager', seen: 'Yesterday' },
  { name: 'Rui Teles', email: 'rui@metadata.example', role: 'Maker', seen: 'Yesterday' },
  { name: 'Nuno Faria', email: 'nuno@metadata.example', role: 'Viewer', seen: '21 December' },
  { name: 'Ana Reis', email: 'ana@metadata.example', role: 'Maker', seen: 'Invited today', waiting: true },
]

export const helpTopics: { name: string; words: string; articles: { title: string; body: string }[] }[] = [
  { name: 'Getting started', words: 'Set up your workshop', articles: [
    { title: 'Add your kilns', body: 'Open the dashboard and choose Schedule firing. The first time, we ask for the size and the highest heat of each kiln.' },
    { title: 'Bring in your customers', body: 'Save your list as a CSV file with a name and an email in each row, then drop it on the customers page.' },
    { title: 'Invite your team', body: 'Go to Settings, then Team. Everyone gets an email with a link that works for seven days.' },
  ] },
  { name: 'Firing', words: 'Plan and follow the kilns', articles: [
    { title: 'Move a planned firing', body: 'Open it on the schedule and choose another start. We warn you if it would overlap with something else.' },
    { title: 'A firing took longer than planned', body: 'Change the end time when you unload. The next firings in that kiln move with it, and you can undo that.' },
  ] },
  { name: 'Orders and money', words: 'Invoices, payments and refunds', articles: [
    { title: 'Send an invoice again', body: 'Open the order and choose Send invoice. The customer gets the same number, so nothing is counted twice.' },
    { title: 'Give money back', body: 'Open the order, choose Refund, and pick the tiles that came back. Banks take three to five days.' },
    { title: 'A payment was refused', body: 'Send the customer a new link from the order. Most refusals are a card limit, and a second try works.' },
  ] },
  { name: 'Your account', words: 'Passwords, people and plans', articles: [
    { title: 'Change who can see prices', body: 'Prices are visible to owners and managers. Give someone the Maker role to hide them.' },
    { title: 'Close your account', body: 'Only an owner can do this, under Settings, Billing. We keep your data for 30 days in case you change your mind.' },
  ] },
]
