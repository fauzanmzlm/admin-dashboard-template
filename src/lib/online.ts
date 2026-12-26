import { useSyncExternalStore } from 'react'

/** Lets you see the "no internet" design without switching your own connection off. */
let pretend = false
const listeners = new Set<() => void>()
const tell = () => {
  for (const each of listeners) each()
}

const listen = (each: () => void) => {
  listeners.add(each)
  addEventListener('online', each)
  addEventListener('offline', each)
  return () => {
    listeners.delete(each)
    removeEventListener('online', each)
    removeEventListener('offline', each)
  }
}

/** False as soon as the device loses its connection. True doesn't promise that your server answers. */
export const useOnline = () => useSyncExternalStore(listen, () => navigator.onLine && !pretend)

export function pretendOffline(seconds: number) {
  pretend = true
  tell()
  setTimeout(() => {
    pretend = false
    tell()
  }, seconds * 1000)
}
