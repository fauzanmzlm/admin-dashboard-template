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
  { name: tr('Inês Matos'), email: tr('ines@metadata.example'), role: 'owner', state: 'Active', seen: tr('Now'), joined: '2019-03-04', code: true, devices: [{ id: 'a', name: 'Mac, Chrome', where: tr('Porto'), seen: tr('Now') }, { id: 'b', name: 'iPhone', where: tr('Porto'), seen: tr('Today, 08:12') }] },
  { name: tr('Teresa Quintela'), email: tr('teresa@metadata.example'), role: 'manager', state: 'Active', seen: tr('Today, 13:40'), joined: '2019-09-16', code: true, devices: [{ id: 'a', name: 'Windows, Edge', where: tr('Porto'), seen: tr('Today, 13:40') }] },
  { name: tr('Joost van Rijn'), email: tr('joost@metadata.example'), role: 'maker', state: 'Active', seen: tr('Today, 12:05'), joined: '2021-02-01', code: false, devices: [{ id: 'a', name: tr('Android tablet'), where: tr('Porto, kiln room'), seen: tr('Today, 12:05') }, { id: 'b', name: tr('Android phone'), where: tr('Utrecht'), seen: tr('2 December') }] },
  { name: tr('Marta Sá'), email: tr('marta@metadata.example'), role: 'manager', state: 'Active', seen: tr('Yesterday, 17:52'), joined: '2020-06-08', code: true, devices: [{ id: 'a', name: 'Mac, Safari', where: tr('Lisbon'), seen: tr('Yesterday, 17:52') }] },
  { name: tr('Rui Teles'), email: tr('rui@metadata.example'), role: 'maker', state: 'Active', seen: tr('Yesterday, 16:30'), joined: '2023-01-09', code: false, devices: [{ id: 'a', name: tr('Android phone'), where: tr('Porto'), seen: tr('Yesterday, 16:30') }] },
  { name: tr('Nuno Faria'), email: tr('nuno@metadata.example'), role: 'viewer', state: 'Paused', seen: tr('21 December'), joined: '2024-05-13', code: false, devices: [] },
  { name: tr('Ana Reis'), email: tr('ana@metadata.example'), role: 'maker', state: 'Invited', seen: tr('Not yet'), joined: '2026-12-24', code: false, devices: [] },
])
/** Everyone who can be given work. */
export const working = () => people.get().filter((p) => p.state === 'Active')

/** Changes the people, and gives back a way to undo it. */
export function change(next: (all: Person[]) => Person[]) {
  const before = people.get()
  people.set(next)
  return () => people.set(() => before)
}
