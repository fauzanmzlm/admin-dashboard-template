import type { AuditEvent } from '@/lib/audit'
import { todayIso } from '@/lib/dates'

export const today = todayIso()

/** Example lines. Your server writes the real ones, and sends the newest first. */
export const startEvents: AuditEvent[] = [
  { id: '3', day: '2026-12-24', time: '13:40', who: 'Noor Haddad', did: 'Signed in', part: 'Account', thing: 'With a code from the phone', ip: '10.0.4.12', device: 'Windows, Edge' },
  { id: '2', day: '2026-12-23', time: '16:05', who: 'Sam Rivera', did: 'Changed', part: 'People', thing: 'Emeka Obi', to: '/team', changes: [{ name: 'Role', before: 'Viewer', after: 'Member' }], ip: '10.0.4.11', device: 'Mac, Chrome' },
  { id: '1', day: '2026-12-22', time: '11:31', who: 'Someone unknown', did: 'Refused', part: 'Account', thing: 'lena@example.com', note: 'Wrong password, five times.', ip: '203.0.113.77', device: 'Linux, Firefox' },
]
