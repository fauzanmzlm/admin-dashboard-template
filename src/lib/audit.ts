import { startEvents } from '@/demo/audit'
import { createStore } from './store'

export type Did = 'Added' | 'Changed' | 'Deleted' | 'Decided' | 'Downloaded' | 'Signed in' | 'Refused'
export type AuditEvent = {
  id: string
  day: string
  time: string
  who: string
  did: Did
  /** What it was done to, and where to find it. */
  thing: string
  to?: string
  part: string
  /** Every value that changed, with the old one and the new one. */
  changes?: { name: string; before?: string; after?: string }[]
  note?: string
  ip: string
  device: string
}

/** Newest first. There is no way to change or remove a line, and your server should not offer one either. */
export const audit = createStore<AuditEvent[]>(startEvents)
let last = 5000

/** Adds a line for something that just happened here. A real log is written by your server, which can't be skipped. */
export const record = (event: Omit<AuditEvent, 'id' | 'ip' | 'device'>) =>
  audit.set((all) => [{ ...event, id: String(++last), ip: '10.0.4.18', device: 'Mac, Chrome' }, ...all])
