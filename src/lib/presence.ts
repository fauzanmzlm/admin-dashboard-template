import { tr } from '@/lib/i18n'
import { createStore } from './store'

export type Presence = 'available' | 'busy' | 'away'
export const presences: { id: Presence; name: string; dot: string }[] = [
  { id: 'available', name: tr('Available'), dot: 'bg-good' },
  { id: 'busy', name: tr('Busy'), dot: 'bg-bad' },
  { id: 'away', name: tr('Away'), dot: 'bg-panel ring-2 ring-inset ring-ink-3' },
]

const key = 'presence'
function read(): Presence {
  try {
    return presences.find((p) => p.id === localStorage.getItem(key))?.id ?? 'available'
  } catch {
    return 'available'
  }
}

/** What the person signed in says about themselves. Send it to your server, so other people see it too. */
export const presence = createStore(read())
export function setPresence(id: Presence) {
  presence.set(() => id)
  try {
    localStorage.setItem(key, id)
  } catch {
    // The browser keeps nothing, so it lasts until a reload.
  }
}
