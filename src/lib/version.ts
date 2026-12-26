import { tr } from './i18n'
import { toast } from '@/ui/toast'

/** Built files have a new name when they change, so another name means another version is online. */
const entry = (html: Document) => html.querySelector('script[type=module][src]')?.getAttribute('src') ?? undefined

export const newVersion = () =>
  toast(tr('A new version is ready'), { id: 'version', stay: true, detail: tr('Save your work, then reload to get it.'), action: { label: tr('Reload'), run: () => location.reload() } })

/** Looks for a newer version now and then, and when someone comes back to the tab. Returns a way to stop. */
export function watchVersion(minutes = 10) {
  const mine = entry(document)
  if (!import.meta.env.PROD || import.meta.env.MODE === 'preview' || !mine) return () => {}
  let last = Date.now()
  const look = async () => {
    last = Date.now()
    try {
      const answer = await fetch(import.meta.env.BASE_URL, { cache: 'no-store', headers: { Accept: 'text/html' } })
      if (!answer.ok) return
      const theirs = entry(new DOMParser().parseFromString(await answer.text(), 'text/html'))
      if (theirs && theirs !== mine) {
        stop()
        newVersion()
      }
    } catch {
      // No connection. The next look may do better.
    }
  }
  const back = () => {
    if (document.visibilityState === 'visible' && Date.now() - last > 60_000) void look()
  }
  const timer = setInterval(() => void look(), minutes * 60_000)
  document.addEventListener('visibilitychange', back)
  const stop = () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', back)
  }
  return stop
}
