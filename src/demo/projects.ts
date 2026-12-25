import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import type { TileId } from './tiles'

export const stages = [
  { id: 'planned', name: tr('Planned'), colour: 'var(--edge)' },
  { id: 'doing', name: tr('Doing'), colour: 'var(--chart-1)', most: 4 },
  { id: 'checking', name: tr('Checking'), colour: 'var(--chart-2)' },
  { id: 'done', name: tr('Done'), colour: 'var(--chart-3)' },
]
export type Stage = 'planned' | 'doing' | 'checking' | 'done'
export const urgencies = ['High', 'Normal', 'Low'] as const
export type Urgency = (typeof urgencies)[number]

export type Remark = { id: string; who: string; at: string; text: string; /** Written by the app, such as "moved it to Done". */ log?: boolean }
export type Task = {
  id: string
  project: string
  name: string
  about: string
  column: Stage
  who?: string
  urgency: Urgency
  from: string
  to: string
  after: string[]
  steps: { id: string; name: string; done: boolean }[]
  files: { id: string; name: string; size?: number }[]
  remarks: Remark[]
}
export type ProjectState = 'Active' | 'Paused' | 'Finished'
export type Project = { id: string; /** Starts the number of every task, such as HB-3. */ code: string; name: string; about: string; tile: TileId; lead: string; due: string; state: ProjectState; customer?: string }

const [ines, teresa, joost, marta, rui] = [tr('Inês Matos'), tr('Teresa Quintela'), tr('Joost van Rijn'), tr('Marta Sá'), tr('Rui Teles')]

export const projects = createStore<Project[]>([
  { id: tr('hotel-brisa-terrace'), code: 'HB', name: tr('Hotel Brisa terrace'), about: tr('Tiles for the roof terrace and the bar, made in two loads and laid before Easter.'), tile: 'rossio', lead: marta, due: '2027-02-12', state: 'Active', customer: tr('hotel-brisa') },
  { id: 'spring-collection', code: 'SC', name: tr('Spring collection'), about: tr('Three new patterns and a green glaze, ready to show at the fair in Lisbon.'), tile: 'tejo', lead: teresa, due: '2027-03-05', state: 'Active' },
  { id: 'kiln-2', code: 'KI', name: tr('New lining for kiln 2'), about: tr('The lining is ten years old and loses heat. Kilns 1 and 3 take over for two weeks.'), tile: 'forno', lead: joost, due: '2027-01-29', state: 'Active' },
  { id: 'lisbon-showroom', code: 'LS', name: tr('Lisbon showroom'), about: tr('A second wall of samples and a table for drawing floors together.'), tile: 'belem', lead: ines, due: '2027-04-30', state: 'Paused' },
  { id: 'price-list', code: 'PL', name: tr('Price list for 2027'), about: tr('New prices, checked and printed before the holidays.'), tile: 'alfama', lead: ines, due: '2026-12-18', state: 'Finished' },
])

let n = 0
const task = (project: string, id: string, name: string, column: Stage, who: string | undefined, from: string, to: string, more: Partial<Task> = {}): Task => ({ id, project, name, about: '', column, who, urgency: 'Normal', from, to, after: [], steps: [], files: [], remarks: [], ...more })
const steps = (done: number, ...names: string[]) => names.map((name, i) => ({ id: `s${++n}`, name, done: i < done }))

export const tasks = createStore<Task[]>([
  task(tr('hotel-brisa-terrace'), 'HB-1', tr('Measure the terrace'), 'done', marta, '2026-12-02', '2026-12-03', { files: [{ id: 'f1', name: 'Terrace measurements.pdf', size: 412_000 }] }),
  task(tr('hotel-brisa-terrace'), 'HB-2', tr('Agree on the pattern'), 'done', marta, '2026-12-04', '2026-12-10', { after: ['HB-1'] }),
  task(tr('hotel-brisa-terrace'), 'HB-3', tr('Glaze test for salt and sun'), 'checking', teresa, '2026-12-11', '2026-12-22', {
    urgency: 'High', after: ['HB-2'], about: tr('The terrace is 200 metres from the sea. Rita wants to be sure that the blue stays blue.\n\nPut six pieces in the salt bath for ten days and compare them with six that stayed dry.'),
    steps: steps(3, tr('Fire twelve pieces'), tr('Put six in the salt bath'), tr('Take pictures on day 5'), tr('Compare on day 10'), tr('Send the result to Rita')),
    files: [{ id: 'f2', name: 'Salt bath day 5.jpg', size: 2_840_000 }, { id: 'f3', name: 'Glaze recipe 14.xlsx', size: 38_000 }],
    remarks: [
      { id: 'r1', who: teresa, at: '2026-12-16T16:20:00', text: tr('Day 5, no change in colour. Two edges feel a little rough, so I will look at those again.') },
      { id: 'r2', who: marta, at: '2026-12-17T09:05:00', text: tr('@Teresa Quintela Rita asked if we can show her a wet tile too. They clean the terrace every morning.') },
      { id: 'r3', who: teresa, at: '2026-12-22T17:40:00', text: tr('moved it to Checking'), log: true },
    ],
  }),
  task(tr('hotel-brisa-terrace'), 'HB-4', tr('Order clay for both loads'), 'doing', rui, '2026-12-21', '2026-12-29', { after: ['HB-2'], steps: steps(1, tr('Ask two suppliers'), tr('Compare the price per tonne'), tr('Place the order')) }),
  task(tr('hotel-brisa-terrace'), 'HB-5', tr('First load, 1,400 pieces'), 'planned', joost, '2027-01-04', '2027-01-13', { urgency: 'High', after: ['HB-3', 'HB-4'], steps: steps(0, tr('Press'), tr('Dry for four days'), tr('Glaze'), tr('Fire at 1,120 °C')) }),
  task(tr('hotel-brisa-terrace'), 'HB-6', tr('Second load, 1,250 pieces'), 'planned', joost, '2027-01-14', '2027-01-25', { after: ['HB-5'] }),
  task(tr('hotel-brisa-terrace'), 'HB-7', tr('Plan the days for laying'), 'doing', marta, '2026-12-23', '2026-12-30', { about: tr('The bar stays open, so the terrace has to be done in two halves.') }),
  task(tr('hotel-brisa-terrace'), 'HB-8', tr('Pack and deliver'), 'planned', rui, '2027-01-26', '2027-01-29', { after: ['HB-6'] }),
  task(tr('hotel-brisa-terrace'), 'HB-9', tr('Lay the first half'), 'planned', undefined, '2027-02-01', '2027-02-05', { after: ['HB-7', 'HB-8'] }),
  task(tr('hotel-brisa-terrace'), 'HB-10', tr('Lay the second half'), 'planned', undefined, '2027-02-08', '2027-02-12', { after: ['HB-9'] }),

  task('spring-collection', 'SC-1', tr('Choose three patterns out of nine'), 'done', teresa, '2026-12-01', '2026-12-09'),
  task('spring-collection', 'SC-2', tr('Find a green that doesn’t run'), 'doing', teresa, '2026-12-10', '2026-12-23', { urgency: 'High', about: tr('The last test ran at 1,180 °C. Try it 40 degrees lower and with less copper.'), steps: steps(2, tr('Test at 1,160 °C'), tr('Test at 1,140 °C'), tr('Less copper'), tr('Check it on a wall')) }),
  task('spring-collection', 'SC-3', tr('Cut the stamps'), 'doing', rui, '2026-12-17', '2027-01-06', { after: ['SC-1'] }),
  task('spring-collection', 'SC-4', tr('Names for the new tiles'), 'checking', ines, '2026-12-14', '2026-12-28', { urgency: 'Low' }),
  task('spring-collection', 'SC-5', tr('Sample boxes'), 'planned', rui, '2027-01-11', '2027-01-29', { after: ['SC-2', 'SC-3'] }),
  task('spring-collection', 'SC-6', tr('Pictures for the website'), 'planned', marta, '2027-02-01', '2027-02-10', { after: ['SC-5'] }),
  task('spring-collection', 'SC-7', tr('Stand for the fair'), 'planned', ines, '2027-02-08', '2027-03-04', { after: ['SC-5'] }),

  task('kiln-2', 'KI-1', tr('Get three quotes'), 'done', joost, '2026-12-01', '2026-12-11'),
  task('kiln-2', 'KI-2', tr('Choose a builder'), 'checking', ines, '2026-12-14', '2026-12-21', { urgency: 'High', after: ['KI-1'], about: tr('The cheapest one can only start in March, and then we miss the summer orders.') }),
  task('kiln-2', 'KI-3', tr('Move firings to kilns 1 and 3'), 'doing', joost, '2026-12-22', '2027-01-08'),
  task('kiln-2', 'KI-4', tr('Take out the old lining'), 'planned', undefined, '2027-01-11', '2027-01-13', { after: ['KI-2', 'KI-3'] }),
  task('kiln-2', 'KI-5', tr('Build the new lining'), 'planned', undefined, '2027-01-13', '2027-01-22', { after: ['KI-4'] }),
  task('kiln-2', 'KI-6', tr('Slow test firing'), 'planned', joost, '2027-01-25', '2027-01-28', { after: ['KI-5'] }),

  task('lisbon-showroom', 'LS-1', tr('Measure the wall'), 'done', marta, '2026-11-23', '2026-11-24'),
  task('lisbon-showroom', 'LS-2', tr('Draw the sample wall'), 'planned', ines, '2027-02-15', '2027-02-26', { after: ['LS-1'] }),
  task('lisbon-showroom', 'LS-3', tr('Find a carpenter'), 'planned', undefined, '2027-03-01', '2027-03-12'),

  task('price-list', 'PL-1', tr('Work out the new costs'), 'done', ines, '2026-12-01', '2026-12-08'),
  task('price-list', 'PL-2', tr('Set the prices'), 'done', ines, '2026-12-09', '2026-12-11', { after: ['PL-1'] }),
  task('price-list', 'PL-3', tr('Check the list twice'), 'done', teresa, '2026-12-14', '2026-12-15', { after: ['PL-2'] }),
  task('price-list', 'PL-4', tr('Print 300 copies'), 'done', rui, '2026-12-16', '2026-12-18', { after: ['PL-3'] }),
])
