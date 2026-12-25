import { type Person, type PersonState, change, people } from '@/demo/team'
import { roles } from '@/lib/access'
import { todayIso } from '@/lib/dates'
import { Badge } from '@/ui/badge'
import { toast } from '@/ui/toast'

const tones: Record<PersonState, 'good' | 'warn' | 'plain'> = { Active: 'good', Invited: 'warn', Paused: 'plain' }
export const StateMark = ({ state }: { state: PersonState }) => <Badge dot tone={tones[state]}>{state}</Badge>

export const roleName = (id: string) => roles.get().find((r) => r.id === id)?.name ?? 'No role'
/** Owners look after themselves, so nobody can lock the last one out. */
export const fixed = (p: Person) => !!roles.get().find((r) => r.id === p.role)?.all
export const these = (list: Person[]) => (list.length === 1 ? (list[0]?.name ?? '') : `${list.length} people`)

function edit(list: Person[], part: Partial<Person>) {
  const emails = new Set(list.map((p) => p.email))
  return change((all) => all.map((p) => (emails.has(p.email) ? { ...p, ...part } : p)))
}
const may = (list: Person[]) => list.filter((p) => !fixed(p))

export function giveRole(list: Person[], role: string) {
  const some = may(list)
  if (some.length) toast(`${these(some)} ${some.length === 1 ? 'is' : 'are'} now ${roleName(role)}`, { undo: edit(some, { role }) })
}
export function pause(list: Person[], paused: boolean) {
  const some = may(list).filter((p) => p.state === (paused ? 'Active' : 'Paused'))
  if (!some.length) return toast('Nothing to change', { detail: paused ? 'Only people who are active can be paused.' : 'Nobody here is paused.' })
  toast(`${these(some)} ${paused ? 'can’t sign in any more' : 'can sign in again'}`, { undo: edit(some, paused ? { state: 'Paused', devices: [] } : { state: 'Active' }) })
}
export function remove(list: Person[]) {
  const emails = new Set(may(list).map((p) => p.email))
  if (emails.size) toast(`${these(may(list))} removed from the team`, { undo: change((all) => all.filter((p) => !emails.has(p.email))) })
}
export const signOut = (p: Person, device: string) => toast(`Signed out of ${p.devices.find((d) => d.id === device)?.name ?? 'the device'}`, { undo: edit([p], { devices: p.devices.filter((d) => d.id !== device) }) })
export const inviteAgain = (p: Person) => toast('Invite sent again', { detail: p.email })

export const taken = (email: string) => people.get().some((p) => p.email.toLowerCase() === email.toLowerCase())
export function invite(emails: string[], role: string) {
  const undo = change((all) => [...all, ...emails.map((email): Person => ({ name: email.split('@')[0] ?? email, email, role, state: 'Invited', seen: 'Not yet', joined: todayIso(), code: false, devices: [] }))])
  toast(emails.length === 1 ? 'Invite sent' : `${emails.length} invites sent`, { undo })
}
