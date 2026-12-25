import { createStore } from '@/lib/store'
import type { TileId } from './tiles'

export const stages = [
  { id: 'planned', name: 'Planned', colour: 'var(--edge)' },
  { id: 'doing', name: 'Doing', colour: 'var(--chart-1)', most: 4 },
  { id: 'checking', name: 'Checking', colour: 'var(--chart-2)' },
  { id: 'done', name: 'Done', colour: 'var(--chart-3)' },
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

const [ines, teresa, joost, marta, rui] = ['Inês Matos', 'Teresa Quintela', 'Joost van Rijn', 'Marta Sá', 'Rui Teles']

export const projects = createStore<Project[]>([
  { id: 'hotel-brisa-terrace', code: 'HB', name: 'Hotel Brisa terrace', about: 'Tiles for the roof terrace and the bar, made in two loads and laid before Easter.', tile: 'rossio', lead: marta, due: '2027-02-12', state: 'Active', customer: 'hotel-brisa' },
  { id: 'spring-collection', code: 'SC', name: 'Spring collection', about: 'Three new patterns and a green glaze, ready to show at the fair in Lisbon.', tile: 'tejo', lead: teresa, due: '2027-03-05', state: 'Active' },
  { id: 'kiln-2', code: 'KI', name: 'New lining for kiln 2', about: 'The lining is ten years old and loses heat. Kilns 1 and 3 take over for two weeks.', tile: 'forno', lead: joost, due: '2027-01-29', state: 'Active' },
  { id: 'lisbon-showroom', code: 'LS', name: 'Lisbon showroom', about: 'A second wall of samples and a table for drawing floors together.', tile: 'belem', lead: ines, due: '2027-04-30', state: 'Paused' },
  { id: 'price-list', code: 'PL', name: 'Price list for 2027', about: 'New prices, checked and printed before the holidays.', tile: 'alfama', lead: ines, due: '2026-12-18', state: 'Finished' },
])

let n = 0
const task = (project: string, id: string, name: string, column: Stage, who: string | undefined, from: string, to: string, more: Partial<Task> = {}): Task => ({ id, project, name, about: '', column, who, urgency: 'Normal', from, to, after: [], steps: [], files: [], remarks: [], ...more })
const steps = (done: number, ...names: string[]) => names.map((name, i) => ({ id: `s${++n}`, name, done: i < done }))

export const tasks = createStore<Task[]>([
  task('hotel-brisa-terrace', 'HB-1', 'Measure the terrace', 'done', marta, '2026-12-02', '2026-12-03', { files: [{ id: 'f1', name: 'Terrace measurements.pdf', size: 412_000 }] }),
  task('hotel-brisa-terrace', 'HB-2', 'Agree on the pattern', 'done', marta, '2026-12-04', '2026-12-10', { after: ['HB-1'] }),
  task('hotel-brisa-terrace', 'HB-3', 'Glaze test for salt and sun', 'checking', teresa, '2026-12-11', '2026-12-22', {
    urgency: 'High', after: ['HB-2'], about: 'The terrace is 200 metres from the sea. Rita wants to be sure that the blue stays blue.\n\nPut six pieces in the salt bath for ten days and compare them with six that stayed dry.',
    steps: steps(3, 'Fire twelve pieces', 'Put six in the salt bath', 'Take pictures on day 5', 'Compare on day 10', 'Send the result to Rita'),
    files: [{ id: 'f2', name: 'Salt bath day 5.jpg', size: 2_840_000 }, { id: 'f3', name: 'Glaze recipe 14.xlsx', size: 38_000 }],
    remarks: [
      { id: 'r1', who: teresa, at: '2026-12-16T16:20:00', text: 'Day 5, no change in colour. Two edges feel a little rough, so I will look at those again.' },
      { id: 'r2', who: marta, at: '2026-12-17T09:05:00', text: '@Teresa Quintela Rita asked if we can show her a wet tile too. They clean the terrace every morning.' },
      { id: 'r3', who: teresa, at: '2026-12-22T17:40:00', text: 'moved it to Checking', log: true },
    ],
  }),
  task('hotel-brisa-terrace', 'HB-4', 'Order clay for both loads', 'doing', rui, '2026-12-21', '2026-12-29', { after: ['HB-2'], steps: steps(1, 'Ask two suppliers', 'Compare the price per tonne', 'Place the order') }),
  task('hotel-brisa-terrace', 'HB-5', 'First load, 1,400 pieces', 'planned', joost, '2027-01-04', '2027-01-13', { urgency: 'High', after: ['HB-3', 'HB-4'], steps: steps(0, 'Press', 'Dry for four days', 'Glaze', 'Fire at 1,120 °C') }),
  task('hotel-brisa-terrace', 'HB-6', 'Second load, 1,250 pieces', 'planned', joost, '2027-01-14', '2027-01-25', { after: ['HB-5'] }),
  task('hotel-brisa-terrace', 'HB-7', 'Plan the days for laying', 'doing', marta, '2026-12-23', '2026-12-30', { about: 'The bar stays open, so the terrace has to be done in two halves.' }),
  task('hotel-brisa-terrace', 'HB-8', 'Pack and deliver', 'planned', rui, '2027-01-26', '2027-01-29', { after: ['HB-6'] }),
  task('hotel-brisa-terrace', 'HB-9', 'Lay the first half', 'planned', undefined, '2027-02-01', '2027-02-05', { after: ['HB-7', 'HB-8'] }),
  task('hotel-brisa-terrace', 'HB-10', 'Lay the second half', 'planned', undefined, '2027-02-08', '2027-02-12', { after: ['HB-9'] }),

  task('spring-collection', 'SC-1', 'Choose three patterns out of nine', 'done', teresa, '2026-12-01', '2026-12-09'),
  task('spring-collection', 'SC-2', 'Find a green that doesn’t run', 'doing', teresa, '2026-12-10', '2026-12-23', { urgency: 'High', about: 'The last test ran at 1,180 °C. Try it 40 degrees lower and with less copper.', steps: steps(2, 'Test at 1,160 °C', 'Test at 1,140 °C', 'Less copper', 'Check it on a wall') }),
  task('spring-collection', 'SC-3', 'Cut the stamps', 'doing', rui, '2026-12-17', '2027-01-06', { after: ['SC-1'] }),
  task('spring-collection', 'SC-4', 'Names for the new tiles', 'checking', ines, '2026-12-14', '2026-12-28', { urgency: 'Low' }),
  task('spring-collection', 'SC-5', 'Sample boxes', 'planned', rui, '2027-01-11', '2027-01-29', { after: ['SC-2', 'SC-3'] }),
  task('spring-collection', 'SC-6', 'Pictures for the website', 'planned', marta, '2027-02-01', '2027-02-10', { after: ['SC-5'] }),
  task('spring-collection', 'SC-7', 'Stand for the fair', 'planned', ines, '2027-02-08', '2027-03-04', { after: ['SC-5'] }),

  task('kiln-2', 'KI-1', 'Get three quotes', 'done', joost, '2026-12-01', '2026-12-11'),
  task('kiln-2', 'KI-2', 'Choose a builder', 'checking', ines, '2026-12-14', '2026-12-21', { urgency: 'High', after: ['KI-1'], about: 'The cheapest one can only start in March, and then we miss the summer orders.' }),
  task('kiln-2', 'KI-3', 'Move firings to kilns 1 and 3', 'doing', joost, '2026-12-22', '2027-01-08'),
  task('kiln-2', 'KI-4', 'Take out the old lining', 'planned', undefined, '2027-01-11', '2027-01-13', { after: ['KI-2', 'KI-3'] }),
  task('kiln-2', 'KI-5', 'Build the new lining', 'planned', undefined, '2027-01-13', '2027-01-22', { after: ['KI-4'] }),
  task('kiln-2', 'KI-6', 'Slow test firing', 'planned', joost, '2027-01-25', '2027-01-28', { after: ['KI-5'] }),

  task('lisbon-showroom', 'LS-1', 'Measure the wall', 'done', marta, '2026-11-23', '2026-11-24'),
  task('lisbon-showroom', 'LS-2', 'Draw the sample wall', 'planned', ines, '2027-02-15', '2027-02-26', { after: ['LS-1'] }),
  task('lisbon-showroom', 'LS-3', 'Find a carpenter', 'planned', undefined, '2027-03-01', '2027-03-12'),

  task('price-list', 'PL-1', 'Work out the new costs', 'done', ines, '2026-12-01', '2026-12-08'),
  task('price-list', 'PL-2', 'Set the prices', 'done', ines, '2026-12-09', '2026-12-11', { after: ['PL-1'] }),
  task('price-list', 'PL-3', 'Check the list twice', 'done', teresa, '2026-12-14', '2026-12-15', { after: ['PL-2'] }),
  task('price-list', 'PL-4', 'Print 300 copies', 'done', rui, '2026-12-16', '2026-12-18', { after: ['PL-3'] }),
])
