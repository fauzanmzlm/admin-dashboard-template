import { tr } from '@/lib/i18n'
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
  { date: '2026-12-28', time: tr('09:00 to 10:30'), title: tr('Restart kilns 1 and 2'), people: ['Suresh Kumar', 'Hafiz Osman'] },
  { date: '2026-12-28', time: tr('14:00 to 15:00'), title: tr('Studio Yusof picks a glaze'), people: ['Adam Yusof', 'Michelle Tan'] },
  { date: '2026-12-29', time: tr('08:00 to 08:30'), title: tr('Hotel Bayu delivery leaves'), people: ['Hafiz Osman'] },
  { date: '2026-12-30', time: tr('11:00 to 12:00'), title: tr('Price list for January'), people: ['Aisyah Rahman', 'Michelle Tan', 'Farah Idris', 'Suresh Kumar', 'Hafiz Osman'] },
  { date: '2027-01-04', time: tr('08:00 to 12:00'), title: tr('Kiln 2 service'), people: ['Suresh Kumar'] },
  { date: '2027-01-05', time: tr('10:00 to 11:00'), title: tr('Test firing for the new green'), people: ['Michelle Tan', 'Suresh Kumar'] },
  { date: '2027-01-07', time: tr('15:00 to 16:30'), title: tr('School visit to the workshop'), people: ['Farah Idris', 'Aisyah Rahman', 'Hafiz Osman'] },
  { date: '2027-01-08', time: tr('09:30 to 10:00'), title: tr('Clay delivery'), people: ['Hafiz Osman'] },
  { date: '2027-01-11', time: tr('13:00 to 14:00'), title: tr('Interviews, kiln operator'), people: ['Aisyah Rahman', 'Suresh Kumar'] },
  { date: '2027-01-13', time: tr('10:00 to 10:45'), title: tr('Northam Bakery site call'), people: ['Farah Idris'] },
]

export type Task = { id: string; title: string; due: string; done?: boolean }
export const tasks: Task[] = [
  { id: 't1', title: tr('Send the Lagun pool samples'), due: '2026-12-24', done: true },
  { id: 't2', title: tr('Call Linh Tran about the payment'), due: '2026-12-24' },
  { id: 't3', title: tr('Order cobalt for January'), due: '2026-12-28' },
  { id: 't4', title: tr('Photograph the new green under daylight'), due: '2026-12-29' },
  { id: 't5', title: tr('Book the kiln 2 service'), due: '2026-12-30' },
]

export type Happening = { id: string; kind: 'order' | 'fire' | 'person' | 'problem'; title: string; words: string; when: string; who?: string; art?: TileId[] }
export const happenings: Happening[] = [
  { id: 'h1', kind: 'order', title: tr('Studio Yusof placed an order'), words: tr('1,150 Sireh leaf for a courtyard'), when: tr('Today, 14:02') },
  { id: 'h2', kind: 'fire', title: tr('Kiln 4 started'), words: tr('Telaga ring, ready at 21:30'), when: tr('Today, 12:00') },
  { id: 'h3', kind: 'person', who: 'Michelle Tan', title: tr('Michelle Tan added the new collection'), words: tr('Three patterns, on sale from 4 January'), when: tr('Yesterday, 17:20'), art: ['kenanga', 'sireh', 'telaga'] },
  { id: 'h4', kind: 'problem', title: tr('A payment was refused'), words: 'Linh Tran, RM571', when: tr('Yesterday, 10:15') },
]

export type Project = { name: string; tile: TileId; done: number; firing: number; waiting: number; due: string }
export const projects: Project[] = [
  { name: tr('Hotel Bayu lobby'), tile: 'telaga', done: 2175, firing: 725, waiting: 0, due: '2026-12-29' },
  { name: 'Lagun pool house', tile: 'kinta', done: 1400, firing: 900, waiting: 2100, due: '2027-01-15' },
  { name: 'Northam Bakery', tile: 'kenanga', done: 0, firing: 320, waiting: 880, due: '2027-01-22' },
]

export type Job = { id: string; title: string; team: string; place: string; hours: string; pay: string; closes: string }
export const jobs: Job[] = [
  { id: 'j1', title: tr('Kiln operator'), team: tr('Workshop'), place: 'Ipoh', hours: tr('Full time'), pay: tr('RM24,000 to RM28,000'), closes: '2027-01-08' },
  { id: 'j2', title: tr('Glaze designer'), team: tr('Design'), place: tr('Ipoh or home'), hours: tr('Full time'), pay: tr('RM30,000 to RM36,000'), closes: '2027-01-15' },
  { id: 'j3', title: tr('Showroom assistant'), team: tr('Sales'), place: 'Kuala Lumpur', hours: tr('Weekends'), pay: tr('RM11 an hour'), closes: '2027-01-20' },
]

export type Person = { name: string; role: string; place: string; since: number; does: string; online?: boolean }
export const team: Person[] = [
  { name: 'Aisyah Rahman', role: tr('Workshop lead'), place: 'Ipoh', since: 2014, does: tr('Plans every firing and keeps orders on time.'), online: true },
  { name: 'Michelle Tan', role: tr('Glaze designer'), place: 'Ipoh', since: 2017, does: tr('Mixes the glazes and draws the patterns.'), online: true },
  { name: 'Suresh Kumar', role: tr('Kiln technician'), place: 'Ipoh', since: 2019, does: tr('Looks after the four kilns.') },
  { name: 'Farah Idris', role: tr('Sales'), place: 'Kuala Lumpur', since: 2021, does: tr('Works with architects and hotels.'), online: true },
  { name: 'Hafiz Osman', role: tr('Packing and delivery'), place: 'Ipoh', since: 2022, does: tr('Gets every pallet there in one piece.') },
  { name: 'Zulaikha Noor', role: tr('Showroom'), place: 'Kuala Lumpur', since: 2020, does: tr('Helps visitors choose, and posts the samples.'), online: true },
  { name: 'Daniel Lim', role: tr('Accounts'), place: 'Ipoh', since: 2016, does: tr('Sends the invoices and chases the late ones.') },
]

export type Country = { name: string; short?: string; visitors: number; month: number; year: number }
/** Names match the maps. `month` and `year` count orders. */
export const countries: Country[] = [
  { name: 'Malaysia', visitors: 412, month: 46, year: 498 },
  { name: 'Singapore', visitors: 268, month: 31, year: 340 },
  { name: 'Indonesia', visitors: 194, month: 22, year: 261 },
  { name: 'Brunei', visitors: 171, month: 18, year: 205 },
  { name: 'Thailand', visitors: 96, month: 14, year: 172 },
  { name: 'Vietnam', visitors: 71, month: 9, year: 88 },
  { name: 'Australia', visitors: 143, month: 5, year: 61 },
  { name: 'India', visitors: 88, month: 2, year: 24 },
  { name: 'South Korea', visitors: 39, month: 1, year: 17 },
]

export type Region = { name: string; sales: number; countries: string[] }
export const regions: Region[] = [
  { name: tr('Malaysia and Singapore'), sales: 142700, countries: ['Malaysia', 'Singapore'] },
  { name: tr('Indonesia and Brunei'), sales: 76300, countries: ['Indonesia', 'Brunei'] },
  { name: tr('Mainland Southeast Asia'), sales: 69700, countries: ['Thailand', 'Vietnam', 'Cambodia', 'Laos', 'Myanmar'] },
  { name: tr('Philippines'), sales: 29900, countries: ['Philippines'] },
  { name: tr('East Asia'), sales: 13274, countries: ['Japan', 'South Korea', 'Taiwan', 'China'] },
]

/** Finished tiles in the warehouse. */
export const stock: { tile: TileId; count: number }[] = [
  { tile: 'kinta', count: 4120 }, { tile: 'kenanga', count: 2650 }, { tile: 'plain', count: 2400 },
  { tile: 'telaga', count: 1310 }, { tile: 'senja', count: 980 }, { tile: 'sireh', count: 860 },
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
  { tile: 'kinta', sold: 20740 }, { tile: 'kenanga', sold: 13420 }, { tile: 'sireh', sold: 10980 }, { tile: 'telaga', sold: 8540 }, { tile: 'senja', sold: 7320 },
]
