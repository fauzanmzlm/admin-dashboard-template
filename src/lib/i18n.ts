import { firstLanguage, type LanguageId, languages, states, yourState } from '@/malaysia'

/**
 * Words and dates. Wrap anything people read in `tr`, and add its translation to src/languages.
 * Changing the language loads the page again, so every file can use it without waiting or listening.
 */
const KEY = 'language'

/** What the window itself remembers through a reload, even where the browser blocks storage. */
export const inWindow = {
  get(): { language?: string; page?: string } {
    try {
      return JSON.parse(globalThis.window?.name || '{}') ?? {}
    } catch {
      return {}
    }
  },
  set(patch: { language?: LanguageId; page?: string }) {
    window.name = JSON.stringify({ ...inWindow.get(), ...patch })
  },
}

function load(): LanguageId {
  let saved: string | null | undefined
  try {
    // An earlier version kept the language together with a country.
    saved = localStorage.getItem(KEY) ?? JSON.parse(localStorage.getItem('language-and-country') ?? '{}').language
  } catch {
    saved = inWindow.get().language
  }
  return languages.find((l) => l.id === saved)?.id ?? firstLanguage
}

export const language = load()
/** Days off. Monday is 0. */
export const weekend = states.find((s) => s.id === yourState)?.weekend ?? [5, 6]
/** For Intl, "ms-MY" or "en-MY". */
export const locale = `${language}-MY`

export function changeLanguage(next: LanguageId) {
  try {
    localStorage.setItem(KEY, next)
  } catch {
    inWindow.set({ language: next })
  }
  location.reload()
}

export type Words = Record<string, string>
let words: Words = {}

/** Fetches the words of the chosen language. Nothing else may load before it. */
export async function readyWords() {
  document.documentElement.lang = language
  // Found here rather than above, so that tests can read this file outside Vite.
  const files = import.meta.glob<{ default: Words }>('../languages/*.ts')
  if (language !== 'en') words = (await files[`../languages/${language}.ts`]?.())?.default ?? {}
}

/** "14:24" becomes "2:24 pm", or "2:24 PTG" in Malay. */
export const time = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm
  return new Date(Date.UTC(2026, 0, 1, h % 24, m)).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' })
}

/** Texts hold times as 14:24, so they are easy to find and change. People see them with am and pm. */
const read = new Map<string, string>()
const timed = (text: string) => {
  const known = read.get(text)
  if (known !== undefined) return known
  const found = (words[text] ?? text).replace(/\b([01]\d|2[0-3]):[0-5]\d\b/g, time)
  read.set(text, found)
  return found
}

/**
 * tr('{n} orders moved', { n: 3 })
 * English is the key, so a text without a translation still reads well.
 */
export function tr(text: string, values?: Record<string, string | number | undefined>) {
  const found = timed(text)
  return values ? found.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key] ?? '') : whole)) : found
}
