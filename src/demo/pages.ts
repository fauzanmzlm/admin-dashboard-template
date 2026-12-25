import { tr } from '@/lib/i18n'

export type Plan = { name: string; words: string; month: number; year: number; has: string[]; button: string; main?: boolean }
/** `year` is the price for each month when someone pays for a year. */
export const plans: Plan[] = [
  { name: tr('Bench'), words: tr('For one person and one kiln'), month: 0, year: 0, button: tr('Start for free'), has: [tr('1 kiln'), tr('20 orders a month'), tr('Firing schedule'), tr('Help by email')] },
  { name: tr('Workshop'), words: tr('For a small team'), month: 39, year: 32, button: tr('Try it for 14 days'), main: true, has: [tr('4 kilns'), tr('Orders without a limit'), tr('Up to 10 people'), tr('Invoices and payments'), tr('Help by chat, on workdays')] },
  { name: tr('Factory'), words: tr('For more than one place'), month: 129, year: 108, button: tr('Try it for 14 days'), has: [tr('Kilns without a limit'), tr('People without a limit'), tr('Stock across places'), tr('Connect your own systems'), tr('Help by phone, every day')] },
]
export const compare: { group: string; rows: [string, string | boolean, string | boolean, string | boolean][] }[] = [
  { group: tr('Work'), rows: [[tr('Kilns'), '1', '4', tr('No limit')], [tr('Orders each month'), '20', tr('No limit'), tr('No limit')], [tr('Firing schedule'), true, true, true], [tr('Stock'), false, tr('One place'), tr('Every place')]] },
  { group: tr('Money'), rows: [[tr('Invoices'), false, true, true], [tr('Card payments'), false, true, true], [tr('Your own numbering'), false, false, true]] },
  { group: tr('People'), rows: [[tr('Who can sign in'), '1', '10', tr('No limit')], [tr('Roles'), false, true, true], [tr('History of changes'), '7 days', '1 year', tr('Kept forever')]] },
]
export const pricingQuestions = [
  { title: tr('What happens after the 14 days?'), body: tr('You choose a plan or move to Bench, which is free. Nothing is deleted, and we never charge without asking.') },
  { title: tr('Can I change plans later?'), body: tr('Yes, at any time. Going up starts at once, and you only pay the difference. Going down starts with your next bill.') },
  { title: tr('Do prices include VAT?'), body: tr('No. We add the VAT of your country, or none if you give us a valid VAT number from another EU country.') },
  { title: tr('Can I take my data with me?'), body: tr('Yes. Export orders, customers and firings as files whenever you like, also on the free plan.') },
]

/** What the settings pages say about this company. */
export const about = { phone: tr('+351 220 000 118'), job: tr('I plan every firing and keep orders on time.') }
export const quiet = tr('Kiln alarms always come through.')
export const plan = {
  name: tr('Workshop'), price: tr('€39 a month, without VAT'), to: '/pricing', people: 10, next: tr('Next bill on 1 January.'), bills: tr('We also send them to nuno@metadata.example.'),
  uses: [{ label: tr('Kilns'), value: 100, detail: tr('4 of 4') }, { label: tr('People'), value: 70, detail: tr('7 of 10') }],
  closing: tr('Seven people lose access today. After 30 days, orders, customers and firings are deleted for good.'),
}

export type Bill = { id: string; date: string; what: string; amount: number; paid: boolean }
export const bills: Bill[] = [
  { id: 'AZ-1184', date: '2026-12-01', what: tr('Workshop plan, December'), amount: 39, paid: true },
  { id: 'AZ-1131', date: '2026-11-01', what: tr('Workshop plan, November'), amount: 39, paid: true },
  { id: 'AZ-1077', date: '2026-10-01', what: tr('Workshop plan, October'), amount: 39, paid: true },
  { id: 'AZ-1020', date: '2026-09-01', what: tr('Workshop plan, September'), amount: 39, paid: true },
]

export const helpTopics: { name: string; words: string; articles: { title: string; body: string }[] }[] = [
  { name: tr('Getting started'), words: tr('Set up your workshop'), articles: [
    { title: tr('Add your kilns'), body: tr('Open the dashboard and choose Schedule firing. The first time, we ask for the size and the highest heat of each kiln.') },
    { title: tr('Bring in your customers'), body: tr('Save your list as a CSV file with a name and an email in each row, then drop it on the customers page.') },
    { title: tr('Invite your team'), body: tr('Go to Settings, then Team. Everyone gets an email with a link that works for seven days.') },
  ] },
  { name: tr('Firing'), words: tr('Plan and follow the kilns'), articles: [
    { title: tr('Move a planned firing'), body: tr('Open it on the schedule and choose another start. We warn you if it would overlap with something else.') },
    { title: tr('A firing took longer than planned'), body: tr('Change the end time when you unload. The next firings in that kiln move with it, and you can undo that.') },
  ] },
  { name: tr('Orders and money'), words: tr('Invoices, payments and refunds'), articles: [
    { title: tr('Send an invoice again'), body: tr('Open the order and choose Send invoice. The customer gets the same number, so nothing is counted twice.') },
    { title: tr('Give money back'), body: tr('Open the order, choose Refund, and pick the tiles that came back. Banks take three to five days.') },
    { title: tr('A payment was refused'), body: tr('Send the customer a new link from the order. Most refusals are a card limit, and a second try works.') },
  ] },
  { name: tr('Your account'), words: tr('Passwords, people and plans'), articles: [
    { title: tr('Change who can see prices'), body: tr('Prices are visible to owners and managers. Give someone the Maker role to hide them.') },
    { title: tr('Close your account'), body: tr('Only an owner can do this, under Settings, Billing. We keep your data for 30 days in case you change your mind.') },
  ] },
]
