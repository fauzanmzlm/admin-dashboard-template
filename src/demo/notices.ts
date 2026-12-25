import type { NoticeKind } from '@/lib/notices'
import type { Notice } from '@/ui/notices'
import { now, today } from './data'
import { hhmm } from '@/lib/format'
import { tr } from '@/lib/i18n'

/** With a real server, use the time of the person's own clock. */
export const rightNow = () => ({ day: today, time: hhmm(now) })

export const kinds: NoticeKind[] = [
  { id: 'orders', name: tr('New orders'), group: tr('Orders'), ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'packed', name: tr('Orders packed and sent'), group: tr('Orders'), ways: { app: true, email: false, phone: false }, often: 'now' },
  { id: 'payments', name: tr('Payments'), group: tr('Payments'), ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'alarms', name: tr('Kiln alarms'), group: tr('Production'), always: true, ways: { app: true, email: true, phone: true }, often: 'now' },
  { id: 'firings', name: tr('A kiln finishes'), group: tr('Production'), ways: { app: true, email: false, phone: false }, often: 'now' },
  { id: 'mentions', name: tr('Someone mentions you'), group: tr('Team'), ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'requests', name: tr('Requests from the team'), group: tr('Team'), ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'summary', name: tr('Weekly summary'), group: tr('Reports'), ways: { app: true, email: true, phone: false }, often: 'daily' },
]

const packed = { kind: 'packed', tone: 'done', to: '/orders', fold: { id: 'packed', many: tr('orders packed') } } as const
const leave = [{ label: tr('Decline'), said: tr('Declined') }, { label: tr('Approve'), said: tr('Approved') }]

export const startNotices: Notice[] = [
  { id: 'n1', title: tr('Studio Oduya placed an order'), words: tr('1,150 Tejo leaf for a courtyard'), day: '2026-12-24', time: '14:02', who: tr('Ade Oduya'), kind: 'orders', to: '/orders' },
  { id: 'n2', title: tr('Kiln 4 will finish early'), words: tr('Rossio ring should be ready at 21:10'), day: '2026-12-24', time: '13:45', kind: 'firings', to: '/' },
  { id: 'n6', title: tr('Rui Teles asks for a day off'), words: tr('Monday 28 December'), day: '2026-12-24', time: '11:20', who: tr('Rui Teles'), kind: 'requests', to: '/calendar', ask: leave },
  { id: 'n7', title: tr('Order 48204 is packed'), words: tr('Two boxes, ready for the courier'), day: '2026-12-24', time: '10:48', read: true, ...packed },
  { id: 'n8', title: tr('Order 48203 is packed'), words: tr('One box, ready for the courier'), day: '2026-12-24', time: '10:31', read: true, ...packed },
  { id: 'n9', title: tr('Order 48201 is packed'), words: tr('Four boxes, ready for the courier'), day: '2026-12-24', time: '10:12', read: true, ...packed },
  { id: 'n10', title: tr('Order 48198 is packed'), words: tr('One box, ready for the courier'), day: '2026-12-24', time: '09:54', read: true, ...packed },
  { id: 'n3', title: tr('Payment refused'), words: tr('Greta Lindqvist, €571'), day: '2026-12-23', time: '10:15', tone: 'problem', kind: 'payments', to: '/invoices' },
  { id: 'n4', title: tr('Teresa asked for your opinion'), words: tr('Which green goes with Tejo leaf?'), day: '2026-12-23', time: '09:30', who: tr('Teresa Quintela'), kind: 'mentions', to: '/chat', read: true, saved: true },
  { id: 'n5', title: tr('Hotel Brisa delivery is booked'), words: tr('Leaves on 29 December at 08:00'), day: '2026-12-22', time: '16:20', tone: 'done', kind: 'packed', to: tr('/customers/hotel-brisa'), read: true },
  { id: 'n11', title: tr('Kiln 2 got too hot'), words: tr('It passed 1,200 °C for six minutes'), day: '2026-12-22', time: '03:12', tone: 'problem', kind: 'alarms', to: '/', read: true, saved: true },
  { id: 'n12', title: tr('Joost mentioned you in Supply terms'), words: tr('Can we promise three weeks here?'), day: '2026-12-21', time: '15:40', who: tr('Joost van Rijn'), kind: 'mentions', to: '/documents', read: true },
  { id: 'n13', title: tr('Your weekly summary is ready'), words: tr('Orders, firings and money from 14 to 20 December'), day: '2026-12-21', time: '07:30', kind: 'summary', to: '/sales', read: true },
  { id: 'n14', title: tr('Hotel Brisa paid an invoice'), words: tr('The money is in your account'), day: '2026-12-18', time: '12:05', tone: 'done', kind: 'payments', to: '/invoices', read: true },
  { id: 'n15', title: tr('Marta shared the price list for 2027'), words: tr('You can change it until 31 December'), day: '2026-12-17', time: '16:52', who: tr('Marta Sá'), kind: 'mentions', to: '/files', read: true, later: { day: '2026-12-28', time: '08:00' } },
  { id: 'n16', title: tr('Kessler Bäder placed an order'), words: tr('640 Belem star for a bathroom shop'), day: '2026-12-16', time: '09:18', who: tr('Jonas Kessler'), kind: 'orders', to: '/orders', read: true },
  { id: 'n17', title: tr('Your weekly summary is ready'), words: tr('Orders, firings and money from 7 to 13 December'), day: '2026-12-14', time: '07:30', kind: 'summary', to: '/sales', read: true, done: true },
  { id: 'n18', title: tr('Ana Reis was invited to the team'), words: tr('As a maker'), day: '2026-12-11', time: '14:26', kind: 'requests', to: '/team', read: true, done: true },
]
