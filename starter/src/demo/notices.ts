import { addDays, todayIso } from '@/lib/dates'
import type { NoticeKind } from '@/lib/notices'
import type { Notice } from '@/ui/notices'

export const rightNow = () => ({ day: todayIso(), time: new Date().toTimeString().slice(0, 5) })

/** What people can be told about. Change these to fit your app. */
export const kinds: NoticeKind[] = [
  { id: 'sign-ups', name: 'New sign-ups', group: 'People', ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'payments', name: 'Payments that fail', group: 'Payments', ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'mentions', name: 'Someone mentions you', group: 'People', ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'summary', name: 'Weekly summary', group: 'Reports', ways: { app: false, email: true, phone: false }, often: 'daily' },
  { id: 'security', name: 'Security', group: 'Security', always: true, ways: { app: true, email: true, phone: true }, often: 'now' },
]

export const startNotices: Notice[] = [
  { id: 'n1', title: 'Emeka Obi joined your team', words: 'Say hello in Support', day: todayIso(), time: '09:12', who: 'Emeka Obi', kind: 'sign-ups', to: '/people' },
  { id: 'n2', title: 'Your weekly summary is ready', words: '412 people signed up this month', day: addDays(todayIso(), -1), time: '08:00', kind: 'summary', to: '/' },
]
