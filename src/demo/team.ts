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
  { name: 'Inês Matos', email: 'ines@metadata.example', role: 'owner', state: 'Active', seen: 'Now', joined: '2019-03-04', code: true, devices: [{ id: 'a', name: 'Mac, Chrome', where: 'Porto', seen: 'Now' }, { id: 'b', name: 'iPhone', where: 'Porto', seen: 'Today, 08:12' }] },
  { name: 'Teresa Quintela', email: 'teresa@metadata.example', role: 'manager', state: 'Active', seen: 'Today, 13:40', joined: '2019-09-16', code: true, devices: [{ id: 'a', name: 'Windows, Edge', where: 'Porto', seen: 'Today, 13:40' }] },
  { name: 'Joost van Rijn', email: 'joost@metadata.example', role: 'maker', state: 'Active', seen: 'Today, 12:05', joined: '2021-02-01', code: false, devices: [{ id: 'a', name: 'Android tablet', where: 'Porto, kiln room', seen: 'Today, 12:05' }, { id: 'b', name: 'Android phone', where: 'Utrecht', seen: '2 December' }] },
  { name: 'Marta Sá', email: 'marta@metadata.example', role: 'manager', state: 'Active', seen: 'Yesterday, 17:52', joined: '2020-06-08', code: true, devices: [{ id: 'a', name: 'Mac, Safari', where: 'Lisbon', seen: 'Yesterday, 17:52' }] },
  { name: 'Rui Teles', email: 'rui@metadata.example', role: 'maker', state: 'Active', seen: 'Yesterday, 16:30', joined: '2023-01-09', code: false, devices: [{ id: 'a', name: 'Android phone', where: 'Porto', seen: 'Yesterday, 16:30' }] },
  { name: 'Nuno Faria', email: 'nuno@metadata.example', role: 'viewer', state: 'Paused', seen: '21 December', joined: '2024-05-13', code: false, devices: [] },
  { name: 'Ana Reis', email: 'ana@metadata.example', role: 'maker', state: 'Invited', seen: 'Not yet', joined: '2026-12-24', code: false, devices: [] },
])
/** Everyone who can be given work. */
export const working = () => people.get().filter((p) => p.state === 'Active')

/** Changes the people, and gives back a way to undo it. */
export function change(next: (all: Person[]) => Person[]) {
  const before = people.get()
  people.set(next)
  return () => people.set(() => before)
}
