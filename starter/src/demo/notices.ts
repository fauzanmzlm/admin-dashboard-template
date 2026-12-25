import { tr } from '@/lib/i18n'
import { addDays, todayIso } from '@/lib/dates'
import type { NoticeKind } from '@/lib/notices'
import type { Notice } from '@/ui/notices'

export const rightNow = () => ({ day: todayIso(), time: new Date().toTimeString().slice(0, 5) })

/** What people can be told about. Change these to fit your app. */
export const kinds: NoticeKind[] = [
  { id: 'sign-ups', name: tr('New sign-ups'), group: tr('People'), ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'payments', name: tr('Payments that fail'), group: tr('Payments'), ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'mentions', name: tr('Someone mentions you'), group: tr('People'), ways: { app: true, email: true, phone: false }, often: 'now' },
  { id: 'summary', name: tr('Weekly summary'), group: tr('Reports'), ways: { app: false, email: true, phone: false }, often: 'daily' },
  { id: 'security', name: tr('Security'), group: tr('Security'), always: true, ways: { app: true, email: true, phone: true }, often: 'now' },
]

export const startNotices: Notice[] = [
  { id: 'n1', title: tr('Emeka Obi joined your team'), words: tr('Say hello in Support'), day: todayIso(), time: '09:12', who: 'Emeka Obi', kind: 'sign-ups', to: '/people' },
  { id: 'n2', title: tr('Your weekly summary is ready'), words: tr('412 people signed up this month'), day: addDays(todayIso(), -1), time: '08:00', kind: 'summary', to: '/' },
]
