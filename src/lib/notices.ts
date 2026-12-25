import { kinds, rightNow, startNotices } from '@/demo/notices'
import { tr } from '@/lib/i18n'
import { type Moment, type Notice, patched } from '@/ui/notices'
import { toast } from '@/ui/toast'
import { useAccess } from './access'
import { addDays, weekday } from './dates'
import { presence } from './presence'
import { createStore } from './store'

export type Often = 'now' | 'daily' | 'never'
export type Ways = { app: boolean; email: boolean; phone: boolean }
export type NoticeKind = {
  id: string
  /** What happens, such as "New orders". */
  name: string
  /** What people filter by, such as "Orders". */
  group: string
  /** Can't be turned off, and comes through in quiet hours. */
  always?: boolean
  ways: Ways
  often: Often
}
export type Quiet = { on: boolean; from: string; to: string; /** Days that are quiet from morning to night. Monday is 0. */ days: number[] }

/** Shared by the bell and the page. Your server fills it. */
export const notices = createStore<Notice[]>(startNotices)
/** What each person wants to hear about. Your server needs it too, because it sends the emails. */
export const wishes = createStore(Object.fromEntries(kinds.map((k) => [k.id, { ...k.ways, often: k.often }])) as Record<string, Ways & { often: Often }>)
export const quiet = createStore<Quiet>({ on: true, from: '19:00', to: '07:30', days: [6] })

/** Only the ones that lead somewhere this person may go. */
export function useNotices() {
  const { opens } = useAccess()
  return notices.use().filter((n) => !n.to || opens(n.to))
}

/** Changes some of them, and gives back a way to undo it. */
export function change(ids: string[], patch: Partial<Notice>) {
  const before = new Map(notices.get().filter((n) => ids.includes(n.id)).map((n) => [n.id, n]))
  notices.set((all) => patched(all, ids, patch))
  return () => notices.set((all) => all.map((n) => before.get(n.id) ?? n))
}

export function wish(kind: string, patch: Partial<Ways & { often: Often }>) {
  const before = wishes.get()
  wishes.set((all) => ({ ...all, [kind]: { app: true, email: false, phone: false, often: 'now', ...all[kind], ...patch } }))
  return () => wishes.set(() => before)
}

/** Quiet hours can go past midnight, such as 19:00 to 07:30. */
export function isQuiet({ on, from, to, days }: Quiet, { day, time }: Moment) {
  if (!on) return false
  if (days.includes(weekday(day))) return true
  return from <= to ? time >= from && time < to : time >= from || time < to
}

/** Call it when your server sends something new. It joins the list, and a message appears unless people asked for quiet. */
export function arrive(notice: Notice) {
  const kind = kinds.find((k) => k.id === notice.kind)
  const want = wishes.get()[notice.kind ?? '']
  if (!kind?.always && want && (want.often === 'never' || !want.app)) return false
  notices.set((all) => [notice, ...all.filter((n) => n.id !== notice.id)])
  if (kind?.always || (want?.often !== 'daily' && presence.get() !== 'busy' && !isQuiet(quiet.get(), notice))) toast(notice.title, { detail: notice.words, bad: notice.tone === 'problem' })
  return true
}

/** Times to be reminded, seen from now. */
export function laterThan({ day, time }: Moment): { label: string; at: Moment }[] {
  const hour = Number(time.slice(0, 2))
  const monday = addDays(day, 7 - weekday(day))
  return [
    ...(hour < 23 ? [{ label: tr('In an hour'), at: { day, time: `${String(hour + 1).padStart(2, '0')}${time.slice(2)}` } }] : []),
    ...(hour < 17 ? [{ label: tr('This evening'), at: { day, time: '18:00' } }] : []),
    { label: tr('Tomorrow morning'), at: { day: addDays(day, 1), time: '08:00' } },
    // On a Sunday, tomorrow is Monday already.
    ...(weekday(day) < 6 ? [{ label: tr('Monday morning'), at: { day: monday, time: '08:00' } }] : []),
  ]
}

export { kinds, rightNow }
