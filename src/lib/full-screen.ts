import { useSyncExternalStore } from 'react'
import { toast } from '@/ui/toast'

const listen = (tell: () => void) => {
  document.addEventListener('fullscreenchange', tell)
  return () => document.removeEventListener('fullscreenchange', tell)
}

/** iPhones only let videos fill the screen, so there is nothing to offer there. */
export const canFill = () => 'requestFullscreen' in document.documentElement

export const useFullScreen = () => useSyncExternalStore(listen, () => document.fullscreenElement !== null)

/** Fills the screen with the whole app, or goes back. Browsers only allow it from a click or a key press. */
export async function toggleFullScreen() {
  try {
    await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }))
  } catch {
    // A page inside another page needs that page's permission. The browser's own shortcut always works.
    toast('Full screen isn’t allowed here', { id: 'full-screen', bad: true, detail: `Press ${/Mac/.test(navigator.userAgent) ? 'Control, Command and F' : 'F11'} instead.` })
  }
}
