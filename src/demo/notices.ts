import type { NoticeKind } from '@/lib/notices'
import type { Notice } from '@/ui/notices'
import { now, today } from './data'
import { clock } from '@/lib/format'

/** With a real server, use the time of the person's own clock. */
export const rightNow = () => ({ day: today, time: clock(now) })

export const kinds: NoticeKind[] = [
  { id: 'orders', name: 'New orders', group: 'Orders', ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'packed', name: 'Orders packed and sent', group: 'Orders', ways: { app: true, email: false, phone: false }, often: 'now' },
  { id: 'payments', name: 'Payments', group: 'Payments', ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'alarms', name: 'Kiln alarms', group: 'Production', always: true, ways: { app: true, email: true, phone: true }, often: 'now' },
  { id: 'firings', name: 'A kiln finishes', group: 'Production', ways: { app: true, email: false, phone: false }, often: 'now' },
  { id: 'mentions', name: 'Someone mentions you', group: 'Team', ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'requests', name: 'Requests from the team', group: 'Team', ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'summary', name: 'Weekly summary', group: 'Reports', ways: { app: true, email: true, phone: false }, often: 'daily' },
]

const packed = { kind: 'packed', tone: 'done', to: '/orders', fold: { id: 'packed', many: 'orders packed' } } as const
const leave = [{ label: 'Decline', said: 'Declined' }, { label: 'Approve', said: 'Approved' }]

export const startNotices: Notice[] = [
  { id: 'n1', title: 'Studio Oduya placed an order', words: '1,150 Tejo leaf for a courtyard', day: '2026-12-24', time: '14:02', who: 'Ade Oduya', kind: 'orders', to: '/orders' },
  { id: 'n2', title: 'Kiln 4 will finish early', words: 'Rossio ring should be ready at 21:10', day: '2026-12-24', time: '13:45', kind: 'firings', to: '/' },
  { id: 'n6', title: 'Rui Teles asks for a day off', words: 'Monday 28 December', day: '2026-12-24', time: '11:20', who: 'Rui Teles', kind: 'requests', to: '/calendar', ask: leave },
  { id: 'n7', title: 'Order 48204 is packed', words: 'Two boxes, ready for the courier', day: '2026-12-24', time: '10:48', read: true, ...packed },
  { id: 'n8', title: 'Order 48203 is packed', words: 'One box, ready for the courier', day: '2026-12-24', time: '10:31', read: true, ...packed },
  { id: 'n9', title: 'Order 48201 is packed', words: 'Four boxes, ready for the courier', day: '2026-12-24', time: '10:12', read: true, ...packed },
  { id: 'n10', title: 'Order 48198 is packed', words: 'One box, ready for the courier', day: '2026-12-24', time: '09:54', read: true, ...packed },
  { id: 'n3', title: 'Payment refused', words: 'Greta Lindqvist, €571', day: '2026-12-23', time: '10:15', tone: 'problem', kind: 'payments', to: '/invoices' },
  { id: 'n4', title: 'Teresa asked for your opinion', words: 'Which green goes with Tejo leaf?', day: '2026-12-23', time: '09:30', who: 'Teresa Quintela', kind: 'mentions', to: '/chat', read: true, saved: true },
  { id: 'n5', title: 'Hotel Brisa delivery is booked', words: 'Leaves on 29 December at 08:00', day: '2026-12-22', time: '16:20', tone: 'done', kind: 'packed', to: '/customers/hotel-brisa', read: true },
  { id: 'n11', title: 'Kiln 2 got too hot', words: 'It passed 1,200 °C for six minutes', day: '2026-12-22', time: '03:12', tone: 'problem', kind: 'alarms', to: '/', read: true, saved: true },
  { id: 'n12', title: 'Joost mentioned you in Supply terms', words: 'Can we promise three weeks here?', day: '2026-12-21', time: '15:40', who: 'Joost van Rijn', kind: 'mentions', to: '/documents', read: true },
  { id: 'n13', title: 'Your weekly summary is ready', words: 'Orders, firings and money from 14 to 20 December', day: '2026-12-21', time: '07:30', kind: 'summary', to: '/sales', read: true },
  { id: 'n14', title: 'Hotel Brisa paid an invoice', words: 'The money is in your account', day: '2026-12-18', time: '12:05', tone: 'done', kind: 'payments', to: '/invoices', read: true },
  { id: 'n15', title: 'Marta shared the price list for 2027', words: 'You can change it until 31 December', day: '2026-12-17', time: '16:52', who: 'Marta Sá', kind: 'mentions', to: '/files', read: true, later: { day: '2026-12-28', time: '08:00' } },
  { id: 'n16', title: 'Kessler Bäder placed an order', words: '640 Belem star for a bathroom shop', day: '2026-12-16', time: '09:18', who: 'Jonas Kessler', kind: 'orders', to: '/orders', read: true },
  { id: 'n17', title: 'Your weekly summary is ready', words: 'Orders, firings and money from 7 to 13 December', day: '2026-12-14', time: '07:30', kind: 'summary', to: '/sales', read: true, done: true },
  { id: 'n18', title: 'Ana Reis was invited to the team', words: 'As a maker', day: '2026-12-11', time: '14:26', kind: 'requests', to: '/team', read: true, done: true },
]
