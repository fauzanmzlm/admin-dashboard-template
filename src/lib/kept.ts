import { useState } from 'react'
import { useSearchParams } from 'react-router'

/** Remembers a small choice on this device, such as a folded section. Without a name, only until the page is left. */
export function useKept(name: string | undefined, start: boolean) {
  const key = name && `kept-${name}`
  const [value, setValue] = useState(() => {
    try {
      const found = key && localStorage.getItem(key)
      return found ? found === 'yes' : start
    } catch {
      return start
    }
  })
  const set = (next: boolean) => {
    setValue(next)
    try {
      if (key) localStorage.setItem(key, next ? 'yes' : 'no')
    } catch {
      // The browser keeps nothing, so it lasts until a reload.
    }
  }
  return [value, set] as const
}

/**
 * Keeps a choice in the address, such as `?tab=invoices`, so a reload or a shared link opens the same thing.
 * The first choice is the usual one, and leaves the address clean.
 */
export function useInLink<T extends string>(name: string, choices: readonly T[]) {
  const [params, setParams] = useSearchParams()
  const asked = params.get(name)
  const value = choices.find((c) => c === asked) ?? (choices[0] as T)
  const set = (next: T) =>
    setParams((now) => {
      const all = new URLSearchParams(now)
      if (next === choices[0]) all.delete(name)
      else all.set(name, next)
      return all
    }, { replace: true, preventScrollReset: true })
  return [value, set] as const
}
