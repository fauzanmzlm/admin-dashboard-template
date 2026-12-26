import { tr } from '@/lib/i18n'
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
  { name: 'Aisyah Rahman', email: 'aisyah@metadata.example', role: 'owner', state: 'Active', seen: tr('Now'), joined: '2019-03-04', code: true, devices: [{ id: 'a', name: 'Mac, Chrome', where: 'Ipoh', seen: tr('Now') }, { id: 'b', name: 'iPhone', where: 'Ipoh', seen: tr('Today, 08:12') }] },
  { name: 'Michelle Tan', email: 'michelle@metadata.example', role: 'manager', state: 'Active', seen: tr('Today, 13:40'), joined: '2019-09-16', code: true, devices: [{ id: 'a', name: 'Windows, Edge', where: 'Ipoh', seen: tr('Today, 13:40') }] },
  { name: 'Suresh Kumar', email: 'suresh@metadata.example', role: 'maker', state: 'Active', seen: tr('Today, 12:05'), joined: '2021-02-01', code: false, devices: [{ id: 'a', name: tr('Android tablet'), where: tr('Ipoh, kiln room'), seen: tr('Today, 12:05') }, { id: 'b', name: tr('Android phone'), where: 'Chiang Mai', seen: tr('2 December') }] },
  { name: 'Farah Idris', email: 'farah@metadata.example', role: 'manager', state: 'Active', seen: tr('Yesterday, 17:52'), joined: '2020-06-08', code: true, devices: [{ id: 'a', name: 'Mac, Safari', where: 'Kuala Lumpur', seen: tr('Yesterday, 17:52') }] },
  { name: 'Hafiz Osman', email: 'hafiz@metadata.example', role: 'maker', state: 'Active', seen: tr('Yesterday, 16:30'), joined: '2023-01-09', code: false, devices: [{ id: 'a', name: tr('Android phone'), where: 'Ipoh', seen: tr('Yesterday, 16:30') }] },
  { name: 'Daniel Lim', email: 'daniel@metadata.example', role: 'viewer', state: 'Paused', seen: tr('21 December'), joined: '2024-05-13', code: false, devices: [] },
  { name: 'Priya Nair', email: 'priya@metadata.example', role: 'maker', state: 'Invited', seen: tr('Not yet'), joined: '2026-12-24', code: false, devices: [] },
])
/** Everyone who can be given work. */
export const working = () => people.get().filter((p) => p.state === 'Active')

/** Changes the people, and gives back a way to undo it. */
export function change(next: (all: Person[]) => Person[]) {
  const before = people.get()
  people.set(next)
  return () => people.set(() => before)
}
