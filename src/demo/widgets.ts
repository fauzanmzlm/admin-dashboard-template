import { orders } from './data'
import type { TileId } from './tiles'

const late = orders.filter((o) => o.status === 'Payment late').reduce((sum, o) => sum + o.total, 0)

/** `good` says which way is good news. Leave it out when neither is. */
export type Figure = { name: string; value: number; before: number; unit?: 'money' | 'percent'; good?: 'up' | 'down'; to?: string; link?: string }
export const figures: Figure[] = [
  { name: 'Sales', value: 331874, before: 317411, unit: 'money', good: 'up', to: '/', link: 'See production' },
  { name: 'Orders', value: 148, before: 142, good: 'up', to: '/orders', link: 'See all orders' },
  { name: 'Customers', value: 312, before: 303, good: 'up', to: '/widgets/activity', link: 'See activity' },
  { name: 'Money owed', value: late, before: late - 1860, unit: 'money', good: 'down', to: '/orders', link: 'See late payments' },
]
export const workshop: Figure[] = [
  { name: 'Tiles fired', value: 61000, before: 58000, good: 'up' },
  { name: 'Firings', value: 118, before: 121 },
  { name: 'Broken', value: 1.8, before: 2.3, unit: 'percent', good: 'down' },
  { name: 'Kiln use', value: 86, before: 81, unit: 'percent', good: 'up' },
  { name: 'Days to ship', value: 6, before: 6, good: 'down' },
]

export type Trend = { name: string; weeks: number[]; good: 'up' | 'down' }
export const trends: Trend[] = [
  { name: 'Samples sent', weeks: [62, 58, 66, 71, 64, 73, 78, 74, 81, 86, 83, 92], good: 'up' },
  { name: 'Quotes', weeks: [41, 44, 39, 46, 48, 43, 40, 42, 38, 41, 37, 36], good: 'up' },
  { name: 'Orders won', weeks: [22, 25, 24, 23, 27, 29, 26, 31, 30, 33, 32, 35], good: 'up' },
]

export type Visit = { date: string; time: string; title: string; people: string[] }
export const upcoming: Visit[] = [
  { date: '2026-12-28', time: '09:00 to 10:30', title: 'Restart kilns 1 and 2', people: ['Joost van Rijn', 'Rui Teles'] },
  { date: '2026-12-28', time: '14:00 to 15:00', title: 'Studio Oduya picks a glaze', people: ['Ade Oduya', 'Teresa Quintela'] },
  { date: '2026-12-29', time: '08:00 to 08:30', title: 'Hotel Brisa delivery leaves', people: ['Rui Teles'] },
  { date: '2026-12-30', time: '11:00 to 12:00', title: 'Price list for January', people: ['Inês Matos', 'Teresa Quintela', 'Marta Sá', 'Joost van Rijn', 'Rui Teles'] },
  { date: '2027-01-04', time: '08:00 to 12:00', title: 'Kiln 2 service', people: ['Joost van Rijn'] },
  { date: '2027-01-05', time: '10:00 to 11:00', title: 'Test firing for the new green', people: ['Teresa Quintela', 'Joost van Rijn'] },
  { date: '2027-01-07', time: '15:00 to 16:30', title: 'School visit to the workshop', people: ['Marta Sá', 'Inês Matos', 'Rui Teles'] },
  { date: '2027-01-08', time: '09:30 to 10:00', title: 'Clay delivery', people: ['Rui Teles'] },
  { date: '2027-01-11', time: '13:00 to 14:00', title: 'Interviews, kiln operator', people: ['Inês Matos', 'Joost van Rijn'] },
  { date: '2027-01-13', time: '10:00 to 10:45', title: 'Nordhavn Bakery site call', people: ['Marta Sá'] },
]

export type Task = { id: string; title: string; due: string; done?: boolean }
export const tasks: Task[] = [
  { id: 't1', title: 'Send the Lagoa pool samples', due: '2026-12-24', done: true },
  { id: 't2', title: 'Call Greta Lindqvist about the payment', due: '2026-12-24' },
  { id: 't3', title: 'Order cobalt for January', due: '2026-12-28' },
  { id: 't4', title: 'Photograph the new green under daylight', due: '2026-12-29' },
  { id: 't5', title: 'Book the kiln 2 service', due: '2026-12-30' },
]

export type Happening = { id: string; kind: 'order' | 'fire' | 'person' | 'problem'; title: string; words: string; when: string; who?: string; art?: TileId[] }
export const happenings: Happening[] = [
  { id: 'h1', kind: 'order', title: 'Studio Oduya placed an order', words: '1,150 Tejo leaf for a courtyard', when: 'Today, 14:02' },
  { id: 'h2', kind: 'fire', title: 'Kiln 4 started', words: 'Rossio ring, ready at 21:30', when: 'Today, 12:00' },
  { id: 'h3', kind: 'person', who: 'Teresa Quintela', title: 'Teresa Quintela added the winter collection', words: 'Three patterns, on sale from 4 January', when: 'Yesterday, 17:20', art: ['belem', 'tejo', 'rossio'] },
  { id: 'h4', kind: 'problem', title: 'A payment was refused', words: 'Greta Lindqvist, €571', when: 'Yesterday, 10:15' },
]

export type Project = { name: string; tile: TileId; done: number; firing: number; waiting: number; due: string }
export const projects: Project[] = [
  { name: 'Hotel Brisa lobby', tile: 'rossio', done: 2175, firing: 725, waiting: 0, due: '2026-12-29' },
  { name: 'Lagoa pool house', tile: 'alfama', done: 1400, firing: 900, waiting: 2100, due: '2027-01-15' },
  { name: 'Nordhavn Bakery', tile: 'belem', done: 0, firing: 320, waiting: 880, due: '2027-01-22' },
]

export type Job = { id: string; title: string; team: string; place: string; hours: string; pay: string; closes: string }
export const jobs: Job[] = [
  { id: 'j1', title: 'Kiln operator', team: 'Workshop', place: 'Porto', hours: 'Full time', pay: '€24,000 to €28,000', closes: '2027-01-08' },
  { id: 'j2', title: 'Glaze designer', team: 'Design', place: 'Porto or home', hours: 'Full time', pay: '€30,000 to €36,000', closes: '2027-01-15' },
  { id: 'j3', title: 'Showroom assistant', team: 'Sales', place: 'Lisbon', hours: 'Weekends', pay: '€11 an hour', closes: '2027-01-20' },
]

export type Person = { name: string; role: string; place: string; since: number; does: string; online?: boolean }
export const team: Person[] = [
  { name: 'Inês Matos', role: 'Workshop lead', place: 'Porto', since: 2014, does: 'Plans every firing and keeps orders on time.', online: true },
  { name: 'Teresa Quintela', role: 'Glaze designer', place: 'Porto', since: 2017, does: 'Mixes the glazes and draws the patterns.', online: true },
  { name: 'Joost van Rijn', role: 'Kiln technician', place: 'Porto', since: 2019, does: 'Looks after the four kilns.' },
  { name: 'Marta Sá', role: 'Sales', place: 'Lisbon', since: 2021, does: 'Works with architects and hotels.', online: true },
  { name: 'Rui Teles', role: 'Packing and delivery', place: 'Porto', since: 2022, does: 'Gets every pallet there in one piece.' },
  { name: 'Beatriz Lobo', role: 'Showroom', place: 'Lisbon', since: 2020, does: 'Helps visitors choose, and posts the samples.', online: true },
  { name: 'Nuno Faria', role: 'Accounts', place: 'Porto', since: 2016, does: 'Sends the invoices and chases the late ones.' },
]

export type Country = { name: string; short?: string; visitors: number; month: number; year: number }
/** Names match the maps. `month` and `year` count orders. */
export const countries: Country[] = [
  { name: 'Portugal', visitors: 412, month: 46, year: 498 },
  { name: 'United Kingdom', visitors: 268, month: 31, year: 340 },
  { name: 'Spain', visitors: 194, month: 22, year: 261 },
  { name: 'France', visitors: 171, month: 18, year: 205 },
  { name: 'Netherlands', visitors: 96, month: 14, year: 172 },
  { name: 'Sweden', visitors: 71, month: 9, year: 88 },
  { name: 'United States of America', short: 'United States', visitors: 143, month: 5, year: 61 },
  { name: 'Brazil', visitors: 88, month: 2, year: 24 },
  { name: 'Japan', visitors: 39, month: 1, year: 17 },
]

export type Region = { name: string; sales: number; countries: string[] }
export const regions: Region[] = [
  { name: 'Iberia', sales: 142700, countries: ['Portugal', 'Spain'] },
  { name: 'UK and Ireland', sales: 76300, countries: ['United Kingdom', 'Ireland'] },
  { name: 'France and Benelux', sales: 69700, countries: ['France', 'Belgium', 'Netherlands', 'Luxembourg'] },
  { name: 'Nordics', sales: 29900, countries: ['Sweden', 'Denmark', 'Norway', 'Finland', 'Åland'] },
  { name: 'Germany and Austria', sales: 13274, countries: ['Germany', 'Austria'] },
]

/** Finished tiles in the warehouse. */
export const stock: { tile: TileId; count: number }[] = [
  { tile: 'alfama', count: 4120 }, { tile: 'belem', count: 2650 }, { tile: 'plain', count: 2400 },
  { tile: 'rossio', count: 1310 }, { tile: 'forno', count: 980 }, { tile: 'tejo', count: 860 },
]

/** Orders by weekday, for each hour from 08:00 to 19:00. */
export const busy: { day: string; hours: number[] }[] = [
  { day: 'Monday', hours: [3, 8, 14, 12, 7, 4, 9, 11, 8, 5, 3, 2] },
  { day: 'Tuesday', hours: [4, 9, 16, 13, 8, 5, 10, 12, 9, 6, 3, 1] },
  { day: 'Wednesday', hours: [2, 7, 11, 12, 6, 4, 9, 10, 7, 5, 4, 2] },
  { day: 'Thursday', hours: [3, 8, 12, 10, 7, 5, 11, 13, 9, 6, 4, 3] },
  { day: 'Friday', hours: [4, 7, 10, 9, 5, 3, 6, 5, 4, 2, 1, 1] },
  { day: 'Saturday', hours: [0, 1, 3, 4, 3, 2, 2, 1, 1, 0, 1, 0] },
  { day: 'Sunday', hours: [0, 0, 1, 1, 1, 0, 2, 2, 3, 4, 5, 3] },
]

/** Tiles sold in December. */
export const sellers: { tile: TileId; sold: number }[] = [
  { tile: 'alfama', sold: 20740 }, { tile: 'belem', sold: 13420 }, { tile: 'tejo', sold: 10980 }, { tile: 'rossio', sold: 8540 }, { tile: 'forno', sold: 7320 },
]
