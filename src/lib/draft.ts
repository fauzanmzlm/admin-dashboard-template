import { useEffect, useRef, useState } from 'react'

const read = <T,>(key: string): T | undefined => {
  try {
    const text = localStorage.getItem(key)
    return text ? JSON.parse(text) : undefined
  } catch {
    return undefined
  }
}

/**
 * Keeps a half-finished form on this device, so a reload or a closed tab loses nothing.
 * Never use it for passwords or card numbers, because anyone who uses the device can read it.
 */
export function useDraft<T extends object>(name: string, start: T) {
  const key = `draft-${name}`
  const [found] = useState(() => read<Partial<T>>(key))
  const [value, setValue] = useState<T>(() => ({ ...start, ...found }))
  const [state, setState] = useState<'untouched' | 'restored' | 'saving' | 'saved' | 'failed'>(found ? 'restored' : 'untouched')
  const waiting = useRef<T>(undefined)

  const write = () => {
    if (!waiting.current) return
    try {
      localStorage.setItem(key, JSON.stringify(waiting.current))
      setState('saved')
    } catch {
      setState('failed')
    }
    waiting.current = undefined
  }
  const save = useRef(write)
  useEffect(() => {
    save.current = write
  })
  // Saves after a pause in the typing, and at once when the page is left.
  useEffect(() => {
    if (state !== 'saving') return
    const timer = setTimeout(() => save.current(), 500)
    return () => clearTimeout(timer)
  }, [state, value])
  useEffect(() => {
    const leave = () => save.current()
    addEventListener('pagehide', leave)
    return () => {
      removeEventListener('pagehide', leave)
      leave()
    }
  }, [])

  return {
    value,
    state,
    set(part: Partial<T>) {
      const next = { ...(waiting.current ?? value), ...part }
      waiting.current = next
      setValue(next)
      setState('saving')
    },
    /** Forgets the draft. Call it once the form is sent. */
    clear() {
      waiting.current = undefined
      try {
        localStorage.removeItem(key)
      } catch {
        // Nothing was kept.
      }
      setValue(start)
      setState('untouched')
    },
  }
}

/** Says whether a half-finished form is waiting on this device. */
export const hasDraft = (name: string) => read(`draft-${name}`) !== undefined
