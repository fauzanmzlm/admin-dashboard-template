import type { JSONContent } from '@tiptap/react'
import { locale, tr } from '@/lib/i18n'

export type Reply = { id: string; who: string; at: string; text: string }
/** A comment on some words, or the talk about a change. Then `id` is the change's own id and `text` is empty. */
export type Thread = Reply & { quote?: string; replies: Reply[]; resolved?: { who: string; at: string } }
export type Version = { id: string; name: string; who: string; at: string; content: JSONContent | string }
export type Reviewed = { content: JSONContent | string; threads: Thread[]; versions: Version[] }

/** `edit` can do everything. `suggest` leaves changes for others to accept. `comment` can only read and comment. */
export type Role = 'edit' | 'suggest' | 'comment'
export type Reviewer = { name: string; can: Role; note?: string }
export type Mode = 'edit' | 'suggest' | 'view'

const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
/** "Today, 14:05" or "22 Dec, 10:12" */
export function when(at: string, now: Date) {
  const d = new Date(at)
  return `${d.toDateString() === now.toDateString() ? tr('Today') : date.format(d)}, ${time.format(d)}`
}
