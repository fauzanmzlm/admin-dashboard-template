import { matchPath } from 'react-router'
import { areas, startRoles } from '@/access'
import { me } from '@/brand'
import { tr } from '@/lib/i18n'
import { createStore } from './store'

export type Action = 'see' | 'add' | 'change' | 'delete' | 'approve'
export const actions: { id: Action; name: string }[] = [{ id: 'see', name: tr('See') }, { id: 'add', name: tr('Add') }, { id: 'change', name: tr('Change') }, { id: 'delete', name: tr('Delete') }, { id: 'approve', name: tr('Approve') }]

export type Area = {
  id: string
  name: string
  group: string
  /** Every address that starts with one of these belongs to it. */
  pages: string[]
  actions: Action[]
  /** Pages that need more than seeing, such as a form for something new. */
  forms?: Partial<Record<Action, string>>
}
export type Rights = Record<string, Action[]>
export type Role = { id: string; name: string; about: string; rights: Rights; /** Can do everything, and can't be changed. */ all?: boolean }

export const roles = createStore(startRoles)
/** Someone looking at the app the way another role sees it. */
const trying = createStore<string | undefined>(undefined)
export const tryRole = (id?: string) => trying.set(() => id)

export const allows = (role: Role | undefined, area: string, action: Action = 'see') => !!role && (!!role.all || !!role.rights[area]?.includes(action))

/** What an address needs, or nothing when it is open to everyone. */
export function needs(path: string): { area: Area; action: Action } | undefined {
  const fits = areas.flatMap((area) => area.pages.filter((p) => path === p || path.startsWith(`${p}/`)).map((p) => ({ area, length: p.length })))
  // The longest one wins, so /team/roles is not taken for /team.
  const area = fits.sort((a, b) => b.length - a.length)[0]?.area
  if (!area) return
  const form = actions.find(({ id }) => area.forms?.[id] && matchPath(area.forms[id], path))
  return { area, action: form?.id ?? 'see' }
}
export const opens = (role: Role | undefined, path: string) => {
  const need = needs(path)
  return !need || allows(role, need.area.id, need.action)
}

/** Adds or takes away one thing. Nobody can change what they can't see, so those two go together. */
export function tick(rights: Rights, area: Area, action: Action, on: boolean): Rights {
  const now = rights[area.id] ?? []
  const next = on ? new Set([...now, action, 'see' as const]) : new Set(action === 'see' ? [] : now.filter((a) => a !== action))
  return { ...rights, [area.id]: area.actions.filter((a) => next.has(a)) }
}

/** "Everything", "See, change" or "Nothing". */
export function inWords(role: Role, area: Area) {
  const has = area.actions.filter((a) => allows(role, area.id, a))
  if (!has.length) return tr('Nothing')
  if (has.length === area.actions.length && has.length > 1) return tr('Everything')
  return actions.filter((a) => has.includes(a.id)).map((a, i) => (i ? a.name.toLowerCase() : a.name)).join(', ')
}

/**
 * What the person who is signed in can do. It hides what they can't use, which is only for comfort.
 * Your server has to check every request itself, because anyone can change what runs in their browser.
 */
export function useAccess() {
  const all = roles.use()
  const tried = trying.use()
  const preview = all.find((r) => r.id === tried)
  const role = preview ?? all.find((r) => r.id === me.role)
  return {
    role,
    /** True while they look at the app as another role. */
    preview: !!preview,
    can: (area: string, action: Action = 'see') => allows(role, area, action),
    opens: (path: string) => opens(role, path),
  }
}
