import { tr } from '@/lib/i18n'
import { holidaysIn } from '@/lib/malaysia'
import { states, yourState } from '@/malaysia'

export type CalendarId = 'kilns' | 'deliveries' | 'customers' | 'team' | 'holidays'
export const calendars: { id: CalendarId; name: string; colour: string; fixed?: boolean }[] = [
  { id: 'kilns', name: tr('Kilns'), colour: 'var(--chart-4)' },
  { id: 'deliveries', name: tr('Deliveries'), colour: 'var(--chart-3)' },
  { id: 'customers', name: tr('Customers'), colour: 'var(--chart-1)' },
  { id: 'team', name: tr('Team'), colour: 'var(--chart-2)' },
  // Comes from outside, so nobody can change it.
  { id: 'holidays', name: tr('Holidays in {state}', { state: states.find((s) => s.id === yourState)?.name }), colour: 'var(--edge)', fixed: true },
]
export type Repeat = 'daily' | 'workdays' | 'weekly' | 'monthly' | 'yearly'
export type CalendarEvent = {
  id: string
  title: string
  calendar: CalendarId
  day: string
  /** The last day, when it takes more than one. */
  last?: string
  /** Hours, such as 9.5 for 09:30. Without them it takes the whole day. */
  from?: number
  to?: number
  place?: string
  note?: string
  people: string[]
  repeat?: Repeat
  /** The last day it may repeat on. */
  ends?: string
  /** Days it leaves out. */
  skip?: string[]
}
/** Events people add often. Without hours, it takes the whole day. */
export type ReadyMade = { title: string; calendar: CalendarId; hours?: number; people?: string[]; place?: string }
export const readyMade: ReadyMade[] = [
  { title: tr('Meeting'), calendar: 'team', hours: 1 },
  { title: tr('Kiln check'), calendar: 'kilns', hours: 0.5, people: ['Suresh Kumar'] },
  { title: tr('Customer call'), calendar: 'customers', hours: 0.5 },
  { title: tr('Van pickup'), calendar: 'deliveries', hours: 0.5, people: ['Hafiz Osman'], place: tr('Yard') },
  { title: tr('Day off'), calendar: 'team' },
]
const aisyah = 'Aisyah Rahman'
const michelle = 'Michelle Tan'
const suresh = 'Suresh Kumar'
const farah = 'Farah Idris'
const hafiz = 'Hafiz Osman'
const everyone = [aisyah, michelle, suresh, farah, hafiz]

const holidays = holidaysIn(yourState).map((h): CalendarEvent => ({ id: `holiday-${h.day}-${h.name}`, title: tr(h.name), calendar: 'holidays', day: h.day, people: [], ...(h.moves && { note: tr('This date follows the moon, so it can still move.') }) }))

export const events: CalendarEvent[] = [
  { id: 'check', title: tr('Weekly check'), calendar: 'team', day: '2026-10-06', from: 11, to: 11.75, repeat: 'weekly', people: everyone, place: tr('Kitchen'), note: tr('What went wrong, what went well, what leaves this week.') },
  { id: 'clay', title: tr('Clay delivery'), calendar: 'deliveries', day: '2026-10-08', from: 9.5, to: 10, repeat: 'monthly', people: [hafiz], place: tr('Yard') },
  { id: 'elements', title: tr('Look over the kiln elements'), calendar: 'kilns', day: '2026-11-06', from: 16, to: 16.5, repeat: 'weekly', skip: ['2026-12-25', '2027-01-01'], people: [suresh] },
  ...holidays,
  { id: 'photos', title: tr('Showroom pictures, Kuala Lumpur'), calendar: 'customers', day: '2026-12-08', from: 10, to: 13, people: [farah], place: 'Kuala Lumpur' },
  { id: 'samples', title: tr('Samples to Bangkok'), calendar: 'deliveries', day: '2026-12-10', from: 14, to: 14.5, people: [hafiz] },
  { id: 'dinner', title: tr('Christmas dinner'), calendar: 'team', day: '2026-12-17', from: 19.5, to: 23, people: everyone, place: 'Kopitiam Dataran' },
  { id: 'tender', title: tr('Sireh for Studio Yusof'), calendar: 'kilns', day: '2026-12-14', last: '2026-12-16', people: [suresh, michelle], note: tr('Three loads at 1,180 °C.') },
  { id: 'unload', title: tr('Unload kiln 3'), calendar: 'kilns', day: '2026-12-23', from: 8, to: 9.5, people: [suresh, hafiz] },
  { id: 'interviews', title: tr('Interviews for the kiln job'), calendar: 'team', day: '2026-12-24', from: 15, to: 17, people: [aisyah, suresh], place: tr('Office') },
  { id: 'opens', title: tr('Kiln 3 opens'), calendar: 'kilns', day: '2026-12-24', from: 17, to: 17.5, people: [suresh] },
  { id: 'restart', title: tr('Restart kilns 1 and 2'), calendar: 'kilns', day: '2026-12-28', from: 9, to: 10.5, people: [suresh, hafiz] },
  { id: 'yusof', title: tr('Studio Yusof picks a glaze'), calendar: 'customers', day: '2026-12-28', from: 14, to: 15, people: ['Adam Yusof', michelle], place: tr('Showroom'), note: tr('Bring the three greens.') },
  { id: 'bayu', title: tr('Hotel Bayu leaves'), calendar: 'deliveries', day: '2026-12-29', from: 8, to: 8.5, people: [hafiz], place: tr('Yard'), note: tr('Four pallets. The driver uses the back gate.') },
  { id: 'glaze', title: tr('Glaze Lagun, second load'), calendar: 'kilns', day: '2026-12-29', from: 9, to: 12.5, people: [michelle] },
  { id: 'fire', title: tr('Fire Lagun'), calendar: 'kilns', day: '2026-12-30', from: 8, to: 13.5, people: [suresh] },
  { id: 'prices', title: tr('Prices for January'), calendar: 'team', day: '2026-12-30', from: 11, to: 12, people: everyone, place: tr('Kitchen') },
  { id: 'pack', title: tr('Pack samples'), calendar: 'deliveries', day: '2026-12-31', from: 9, to: 11, people: [hafiz] },
  { id: 'teresaoff', title: tr('Michelle is away'), calendar: 'team', day: '2026-12-30', last: '2027-01-03', people: [michelle] },
  { id: 'service', title: tr('Kiln 2 service'), calendar: 'kilns', day: '2027-01-04', from: 8, to: 12, people: [suresh], note: tr('New third element. The other kilns can keep firing.') },
  { id: 'green', title: tr('Test firing for the new green'), calendar: 'kilns', day: '2027-01-05', from: 10, to: 11, people: [michelle, suresh] },
  { id: 'pallets', title: tr('120 pallets arrive'), calendar: 'deliveries', day: '2027-01-07', from: 9, to: 9.5, people: [hafiz], place: tr('Yard') },
  { id: 'school', title: tr('School visit'), calendar: 'customers', day: '2027-01-07', from: 15, to: 16.5, people: [farah, aisyah, hafiz], note: tr('24 children and three adults, coming by tram.') },
  { id: 'interviews2', title: tr('Interviews, kiln operator'), calendar: 'team', day: '2027-01-11', from: 13, to: 14, people: [aisyah, suresh], place: tr('Office') },
  { id: 'northam', title: tr('Northam Bakery site call'), calendar: 'customers', day: '2027-01-13', from: 10, to: 10.75, people: [farah], place: tr('By video') },
  { id: 'fair', title: tr('Kuala Lumpur fair, stand 14'), calendar: 'customers', day: '2027-03-12', last: '2027-03-15', people: [farah, michelle], place: 'Kuala Lumpur' },
]
