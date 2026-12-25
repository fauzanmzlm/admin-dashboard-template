import { here, tr } from '@/lib/i18n'
import { land } from './names'
import { orders } from './data'
import type { TileId } from './tiles'

const late = orders.filter((o) => o.status === 'Payment late').reduce((sum, o) => sum + o.total, 0)

/** `good` says which way is good news. Leave it out when neither is. */
export type Figure = { name: string; value: number; before: number; unit?: 'money' | 'percent'; good?: 'up' | 'down'; to?: string; link?: string }
export const figures: Figure[] = [
  { name: tr('Sales'), value: 331874, before: 317411, unit: 'money', good: 'up', to: '/', link: tr('See production') },
  { name: tr('Orders'), value: 148, before: 142, good: 'up', to: '/orders', link: tr('See all orders') },
  { name: tr('Customers'), value: 312, before: 303, good: 'up', to: '/widgets/activity', link: tr('See activity') },
  { name: tr('Money owed'), value: late, before: late - 1860, unit: 'money', good: 'down', to: '/orders', link: tr('See late payments') },
]
export const workshop: Figure[] = [
  { name: tr('Tiles fired'), value: 61000, before: 58000, good: 'up' },
  { name: tr('Firings'), value: 118, before: 121 },
  { name: tr('Broken'), value: 1.8, before: 2.3, unit: 'percent', good: 'down' },
  { name: tr('Kiln use'), value: 86, before: 81, unit: 'percent', good: 'up' },
  { name: tr('Days to ship'), value: 6, before: 6, good: 'down' },
]

export type Trend = { name: string; weeks: number[]; good: 'up' | 'down' }
export const trends: Trend[] = [
  { name: tr('Samples sent'), weeks: [62, 58, 66, 71, 64, 73, 78, 74, 81, 86, 83, 92], good: 'up' },
  { name: tr('Quotes'), weeks: [41, 44, 39, 46, 48, 43, 40, 42, 38, 41, 37, 36], good: 'up' },
  { name: tr('Orders won'), weeks: [22, 25, 24, 23, 27, 29, 26, 31, 30, 33, 32, 35], good: 'up' },
]

export type Visit = { date: string; time: string; title: string; people: string[] }
export const upcoming: Visit[] = [
  { date: '2026-12-28', time: tr('09:00 to 10:30'), title: tr('Restart kilns 1 and 2'), people: [tr('Joost van Rijn'), tr('Rui Teles')] },
  { date: '2026-12-28', time: tr('14:00 to 15:00'), title: tr('Studio Oduya picks a glaze'), people: [tr('Ade Oduya'), tr('Teresa Quintela')] },
  { date: '2026-12-29', time: tr('08:00 to 08:30'), title: tr('Hotel Brisa delivery leaves'), people: [tr('Rui Teles')] },
  { date: '2026-12-30', time: tr('11:00 to 12:00'), title: tr('Price list for January'), people: [tr('Inês Matos'), tr('Teresa Quintela'), tr('Marta Sá'), tr('Joost van Rijn'), tr('Rui Teles')] },
  { date: '2027-01-04', time: tr('08:00 to 12:00'), title: tr('Kiln 2 service'), people: [tr('Joost van Rijn')] },
  { date: '2027-01-05', time: tr('10:00 to 11:00'), title: tr('Test firing for the new green'), people: [tr('Teresa Quintela'), tr('Joost van Rijn')] },
  { date: '2027-01-07', time: tr('15:00 to 16:30'), title: tr('School visit to the workshop'), people: [tr('Marta Sá'), tr('Inês Matos'), tr('Rui Teles')] },
  { date: '2027-01-08', time: tr('09:30 to 10:00'), title: tr('Clay delivery'), people: [tr('Rui Teles')] },
  { date: '2027-01-11', time: tr('13:00 to 14:00'), title: tr('Interviews, kiln operator'), people: [tr('Inês Matos'), tr('Joost van Rijn')] },
  { date: '2027-01-13', time: tr('10:00 to 10:45'), title: tr('Nordhavn Bakery site call'), people: [tr('Marta Sá')] },
]

export type Task = { id: string; title: string; due: string; done?: boolean }
export const tasks: Task[] = [
  { id: 't1', title: tr('Send the Lagoa pool samples'), due: '2026-12-24', done: true },
  { id: 't2', title: tr('Call Greta Lindqvist about the payment'), due: '2026-12-24' },
  { id: 't3', title: tr('Order cobalt for January'), due: '2026-12-28' },
  { id: 't4', title: tr('Photograph the new green under daylight'), due: '2026-12-29' },
  { id: 't5', title: tr('Book the kiln 2 service'), due: '2026-12-30' },
]

export type Happening = { id: string; kind: 'order' | 'fire' | 'person' | 'problem'; title: string; words: string; when: string; who?: string; art?: TileId[] }
export const happenings: Happening[] = [
  { id: 'h1', kind: 'order', title: tr('Studio Oduya placed an order'), words: tr('1,150 Tejo leaf for a courtyard'), when: tr('Today, 14:02') },
  { id: 'h2', kind: 'fire', title: tr('Kiln 4 started'), words: tr('Rossio ring, ready at 21:30'), when: tr('Today, 12:00') },
  { id: 'h3', kind: 'person', who: tr('Teresa Quintela'), title: tr('Teresa Quintela added the winter collection'), words: tr('Three patterns, on sale from 4 January'), when: tr('Yesterday, 17:20'), art: ['belem', 'tejo', 'rossio'] },
  { id: 'h4', kind: 'problem', title: tr('A payment was refused'), words: tr('Greta Lindqvist, €571'), when: tr('Yesterday, 10:15') },
]

export type Project = { name: string; tile: TileId; done: number; firing: number; waiting: number; due: string }
export const projects: Project[] = [
  { name: tr('Hotel Brisa lobby'), tile: 'rossio', done: 2175, firing: 725, waiting: 0, due: '2026-12-29' },
  { name: tr('Lagoa pool house'), tile: 'alfama', done: 1400, firing: 900, waiting: 2100, due: '2027-01-15' },
  { name: tr('Nordhavn Bakery'), tile: 'belem', done: 0, firing: 320, waiting: 880, due: '2027-01-22' },
]

export type Job = { id: string; title: string; team: string; place: string; hours: string; pay: string; closes: string }
export const jobs: Job[] = [
  { id: 'j1', title: tr('Kiln operator'), team: tr('Workshop'), place: tr('Porto'), hours: tr('Full time'), pay: tr('€24,000 to €28,000'), closes: '2027-01-08' },
  { id: 'j2', title: tr('Glaze designer'), team: tr('Design'), place: tr('Porto or home'), hours: tr('Full time'), pay: tr('€30,000 to €36,000'), closes: '2027-01-15' },
  { id: 'j3', title: tr('Showroom assistant'), team: tr('Sales'), place: tr('Lisbon'), hours: tr('Weekends'), pay: tr('€11 an hour'), closes: '2027-01-20' },
]

export type Person = { name: string; role: string; place: string; since: number; does: string; online?: boolean }
export const team: Person[] = [
  { name: tr('Inês Matos'), role: tr('Workshop lead'), place: tr('Porto'), since: 2014, does: tr('Plans every firing and keeps orders on time.'), online: true },
  { name: tr('Teresa Quintela'), role: tr('Glaze designer'), place: tr('Porto'), since: 2017, does: tr('Mixes the glazes and draws the patterns.'), online: true },
  { name: tr('Joost van Rijn'), role: tr('Kiln technician'), place: tr('Porto'), since: 2019, does: tr('Looks after the four kilns.') },
  { name: tr('Marta Sá'), role: tr('Sales'), place: tr('Lisbon'), since: 2021, does: tr('Works with architects and hotels.'), online: true },
  { name: tr('Rui Teles'), role: tr('Packing and delivery'), place: tr('Porto'), since: 2022, does: tr('Gets every pallet there in one piece.') },
  { name: tr('Beatriz Lobo'), role: tr('Showroom'), place: tr('Lisbon'), since: 2020, does: tr('Helps visitors choose, and posts the samples.'), online: true },
  { name: tr('Nuno Faria'), role: tr('Accounts'), place: tr('Porto'), since: 2016, does: tr('Sends the invoices and chases the late ones.') },
]

export type Country = { name: string; short?: string; visitors: number; month: number; year: number }
/** Names match the maps. `month` and `year` count orders. */
export const countries: Country[] = [
  { name: land('Portugal'), visitors: 412, month: 46, year: 498 },
  { name: land('United Kingdom'), visitors: 268, month: 31, year: 340 },
  { name: land('Spain'), visitors: 194, month: 22, year: 261 },
  { name: land('France'), visitors: 171, month: 18, year: 205 },
  { name: land('Netherlands'), visitors: 96, month: 14, year: 172 },
  { name: land('Sweden'), visitors: 71, month: 9, year: 88 },
  { name: 'United States of America', short: land('United States'), visitors: 143, month: 5, year: 61 },
  { name: land('Brazil'), visitors: 88, month: 2, year: 24 },
  { name: land('Japan'), visitors: 39, month: 1, year: 17 },
]

export type Region = { name: string; sales: number; countries: string[] }
export const regions: Region[] = here.country === 'MY' ? [
  { name: tr('Malaysia and Singapore'), sales: 142700, countries: ['Malaysia', 'Singapore'] },
  { name: tr('Indonesia and Brunei'), sales: 76300, countries: ['Indonesia', 'Brunei'] },
  { name: tr('Mainland Southeast Asia'), sales: 69700, countries: ['Thailand', 'Vietnam', 'Cambodia', 'Laos', 'Myanmar'] },
  { name: tr('Philippines'), sales: 29900, countries: ['Philippines'] },
  { name: tr('East Asia'), sales: 13274, countries: ['Japan', 'South Korea', 'Taiwan', 'China'] },
] : [
  { name: tr('Iberia'), sales: 142700, countries: ['Portugal', 'Spain'] },
  { name: tr('UK and Ireland'), sales: 76300, countries: ['United Kingdom', 'Ireland'] },
  { name: tr('France and Benelux'), sales: 69700, countries: ['France', 'Belgium', 'Netherlands', 'Luxembourg'] },
  { name: tr('Nordics'), sales: 29900, countries: ['Sweden', 'Denmark', 'Norway', 'Finland', 'Åland'] },
  { name: tr('Germany and Austria'), sales: 13274, countries: ['Germany', 'Austria'] },
]

/** Finished tiles in the warehouse. */
export const stock: { tile: TileId; count: number }[] = [
  { tile: 'alfama', count: 4120 }, { tile: 'belem', count: 2650 }, { tile: 'plain', count: 2400 },
  { tile: 'rossio', count: 1310 }, { tile: 'forno', count: 980 }, { tile: 'tejo', count: 860 },
]

/** Orders by weekday, for each hour from 08:00 to 19:00. */
export const busy: { day: string; hours: number[] }[] = [
  { day: tr('Monday'), hours: [3, 8, 14, 12, 7, 4, 9, 11, 8, 5, 3, 2] },
  { day: tr('Tuesday'), hours: [4, 9, 16, 13, 8, 5, 10, 12, 9, 6, 3, 1] },
  { day: tr('Wednesday'), hours: [2, 7, 11, 12, 6, 4, 9, 10, 7, 5, 4, 2] },
  { day: tr('Thursday'), hours: [3, 8, 12, 10, 7, 5, 11, 13, 9, 6, 4, 3] },
  { day: tr('Friday'), hours: [4, 7, 10, 9, 5, 3, 6, 5, 4, 2, 1, 1] },
  { day: tr('Saturday'), hours: [0, 1, 3, 4, 3, 2, 2, 1, 1, 0, 1, 0] },
  { day: tr('Sunday'), hours: [0, 0, 1, 1, 1, 0, 2, 2, 3, 4, 5, 3] },
]

/** Tiles sold in December. */
export const sellers: { tile: TileId; sold: number }[] = [
  { tile: 'alfama', sold: 20740 }, { tile: 'belem', sold: 13420 }, { tile: 'tejo', sold: 10980 }, { tile: 'rossio', sold: 8540 }, { tile: 'forno', sold: 7320 },
]
