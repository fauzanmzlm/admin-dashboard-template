import { useSyncExternalStore } from 'react'

/** Shared data that stays while someone moves between pages. Swap `set` for calls to your server. */
export function createStore<T>(start: T) {
  let value = start
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: (now: T) => T) {
      value = next(value)
      for (const tell of listeners) tell()
    },
    use: () =>
      useSyncExternalStore(
        (tell) => {
          listeners.add(tell)
          return () => void listeners.delete(tell)
        },
        () => value,
      ),
  }
}
