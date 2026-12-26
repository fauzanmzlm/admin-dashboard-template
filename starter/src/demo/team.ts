import { createStore } from '@/lib/store'

export type PersonState = 'Active' | 'Invited' | 'Paused'
export type Device = { id: string; name: string; where: string; seen: string }
export type Person = {
  name: string
  email: string
  /** The id of a role in src/access.ts. */
  role: string
  state: PersonState
  seen: string
  joined: string
  /** Signs in with a code from their phone as well. */
  code: boolean
  devices: Device[]
}

export const people = createStore<Person[]>([
  { name: 'Sam Rivera', email: 'sam@example.com', role: 'owner', state: 'Active', seen: 'Now', joined: '2025-02-03', code: true, devices: [{ id: 'a', name: 'Mac, Chrome', where: 'Kuala Lumpur', seen: 'Now' }] },
  { name: 'Noor Haddad', email: 'noor@example.com', role: 'manager', state: 'Active', seen: 'Today, 13:40', joined: '2025-04-14', code: true, devices: [{ id: 'a', name: 'Windows, Edge', where: 'Jurong', seen: 'Today, 13:40' }] },
  { name: 'Lena Fischer', email: 'lena@example.com', role: 'member', state: 'Active', seen: 'Yesterday', joined: '2025-09-01', code: false, devices: [] },
])
/** Everyone who can be given work. */
export const working = () => people.get().filter((p) => p.state === 'Active')

/** Changes the people, and gives back a way to undo it. */
export function change(next: (all: Person[]) => Person[]) {
  const before = people.get()
  people.set(next)
  return () => people.set(() => before)
}
