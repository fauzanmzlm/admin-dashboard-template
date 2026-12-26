import type { ReactNode } from 'react'

export type Control =
  | { name: string; label: string; kind: 'pick'; options: string[]; start: string }
  | { name: string; label: string; kind: 'flag'; start: boolean }
  | { name: string; label: string; kind: 'text'; start: string }
export type Values = Record<string, string | boolean>

/** The live example at the top of a page. */
export type Bench = { controls: Control[]; /** Gives the example the whole width, with the settings above it. */ wide?: boolean; show: (v: Values) => ReactNode; code: (v: Values) => string }

/** One way a control can look. `like` holds it as if someone were pointing at it or had tabbed to it. */
export type State = { name: string; show: ReactNode; like?: 'pointed' | 'focused' }

export type Page = {
  /** When to use it, and when to pick something else. */
  when: string
  bench?: Bench
  /** Name, what it does, and what happens when it is left out. */
  options?: [name: string, does: string, otherwise?: string][]
  /** Shown side by side, in light and dark. */
  states?: State[]
  /** The keys, and what they do. */
  keys?: [keys: string[], does: string][]
  /** Which functions in the file to show, in order. `wide` drops the centring. */
  examples: { show: string; title: string; note?: string; wide?: boolean; /** Starts a new part of the page above this example. */ part?: { title: string; note: string } }[]
}

export const pick = (name: string, label: string, options: string[], start = options[0] ?? ''): Control => ({ name, label, kind: 'pick', options, start })
export const flag = (name: string, label: string, start = false): Control => ({ name, label, kind: 'flag', start })
export const text = (name: string, label: string, start: string): Control => ({ name, label, kind: 'text', start })

/** Writes only the props that differ from the default, the way you would by hand. */
export function props(v: Values, defaults: Values = {}) {
  return Object.entries(v)
    .filter(([key, value]) => value !== defaults[key] && value !== '' && value !== false)
    .map(([key, value]) => (value === true ? ` ${key}` : ` ${key}=${/["{}]/.test(String(value)) ? `{${JSON.stringify(value)}}` : `"${value}"`}`))
    .join('')
}
