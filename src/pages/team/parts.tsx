import { type Person, type PersonState, change, people } from '@/demo/team'
import { roles } from '@/lib/access'
import { todayIso } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Badge } from '@/ui/badge'
import { toast } from '@/ui/toast'

const tones: Record<PersonState, 'good' | 'warn' | 'plain'> = { Active: 'good', Invited: 'warn', Paused: 'plain' }
export const StateMark = ({ state }: { state: PersonState }) => <Badge dot tone={tones[state]}>{tr(state)}</Badge>

export const roleName = (id: string) => roles.get().find((r) => r.id === id)?.name ?? tr('No role')
/** Owners look after themselves, so nobody can lock the last one out. */
export const fixed = (p: Person) => !!roles.get().find((r) => r.id === p.role)?.all
export const these = (list: Person[]) => (list.length === 1 ? (list[0]?.name ?? '') : tr('{n} people', { n: list.length }))

function edit(list: Person[], part: Partial<Person>) {
  const emails = new Set(list.map((p) => p.email))
  return change((all) => all.map((p) => (emails.has(p.email) ? { ...p, ...part } : p)))
}
const may = (list: Person[]) => list.filter((p) => !fixed(p))

export function giveRole(list: Person[], role: string) {
  const some = may(list)
  if (some.length) toast(tr('{some} {x} now {role}', { some: these(some), x: some.length === 1 ? tr('is') : tr('are'), role: roleName(role) }), { undo: edit(some, { role }) })
}
export function pause(list: Person[], paused: boolean) {
  const some = may(list).filter((p) => p.state === (paused ? tr('Active') : tr('Paused')))
  if (!some.length) return toast(tr('Nothing to change'), { detail: paused ? tr('Only people who are active can be paused.') : tr('Nobody here is paused.') })
  toast(`${these(some)} ${paused ? tr('can’t sign in any more') : tr('can sign in again')}`, { undo: edit(some, paused ? { state: 'Paused', devices: [] } : { state: 'Active' }) })
}
export function remove(list: Person[]) {
  const emails = new Set(may(list).map((p) => p.email))
  if (emails.size) toast(tr('{list} removed from the team', { list: these(may(list)) }), { undo: change((all) => all.filter((p) => !emails.has(p.email))) })
}
export const signOut = (p: Person, device: string) => toast(tr('Signed out of {name}', { name: p.devices.find((d) => d.id === device)?.name ?? tr('the device') }), { undo: edit([p], { devices: p.devices.filter((d) => d.id !== device) }) })
export const inviteAgain = (p: Person) => toast(tr('Invite sent again'), { detail: p.email })

export const taken = (email: string) => people.get().some((p) => p.email.toLowerCase() === email.toLowerCase())
export function invite(emails: string[], role: string) {
  const undo = change((all) => [...all, ...emails.map((email): Person => ({ name: email.split('@')[0] ?? email, email, role, state: 'Invited', seen: tr('Not yet'), joined: todayIso(), code: false, devices: [] }))])
  toast(emails.length === 1 ? tr('Invite sent') : tr('{n} invites sent', { n: emails.length }), { undo })
}
