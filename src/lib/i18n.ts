import { type Country, countries, type CountryId, first, type LanguageId, languages } from '@/countries'

/**
 * Words and country. Wrap anything people read in `tr`, and add its translation to src/languages.
 * Changing either one loads the page again, so every file can use them without waiting or listening.
 */
export type Place = { language: LanguageId; country: CountryId; state?: string }

const KEY = 'language-and-country'

/** What the window itself remembers through a reload, even where the browser blocks storage. */
export const inWindow = {
  get(): { place?: Partial<Place>; page?: string } {
    try {
      return JSON.parse(globalThis.window?.name || '{}') ?? {}
    } catch {
      return {}
    }
  },
  set(patch: { place?: Place; page?: string }) {
    window.name = JSON.stringify({ ...inWindow.get(), ...patch })
  },
}

function load(): Place {
  let saved: Partial<Place> = {}
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    saved = inWindow.get().place ?? {}
  }
  const country = saved.country && saved.country in countries ? saved.country : first.country
  const states: Country['states'] = (countries[country] as Country).states
  return {
    language: languages.find((l) => l.id === saved.language)?.id ?? first.language,
    country,
    state: states && (states.find((s) => s.id === saved.state)?.id ?? states.find((s) => s.id === first.state)?.id ?? 'kuala-lumpur'),
  }
}

export const here = load()
export const country: Country = countries[here.country]
export const state = country.states?.find((s) => s.id === here.state)
/** Days off where this person is. Monday is 0. */
export const weekend = state?.weekend ?? country.weekend
/** For Intl, such as "ms-MY". English in Europe is British English. */
export const locale = here.language === 'en' && here.country === 'PT' ? 'en-GB' : `${here.language}-${here.country}`

export function changePlace(patch: Partial<Place>) {
  const next = { ...here, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    inWindow.set({ place: next })
  }
  location.reload()
}

export type Words = Record<string, string>
let words: Words = {}

/** Fetches the words of the chosen language. Nothing else may load before it. */
export async function readyWords() {
  document.documentElement.lang = here.language
  // Found here rather than above, so that tests can read this file outside Vite.
  const files = import.meta.glob<{ default: Words }>('../languages/*.ts')
  if (here.language !== 'en') words = (await files[`../languages/${here.language}.ts`]?.())?.default ?? {}
}

/** "€", "RM". */
export const currencySign = new Intl.NumberFormat(locale, { style: 'currency', currency: country.currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? country.currency

/** "14:24", or "2:24 pm" where people write it that way. */
export const time = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number)
  if (!country.twelveHours || Number.isNaN(h) || Number.isNaN(m)) return hhmm
  return new Date(Date.UTC(2026, 0, 1, h % 24, m)).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' })
}

/** Texts are written for Portugal. Elsewhere, amounts, times and the name of the tax change with the country. */
const abroad = here.country !== 'PT'
const fitted = new Map<string, string>()
const fit = (text: string) =>
  text.replace(/€(?=\d)/g, `${currencySign}\u00a0`).replaceAll('€', currencySign).replace(/\bVAT\b/g, country.tax.name)
    .replace(/\b([01]\d|2[0-3]):[0-5]\d\b/g, time)
let rename = (text: string) => text
/** The demo gives its people and cities local names with this. */
export const setNames = (names: (text: string) => string) => { rename = names }

/**
 * tr('{n} orders moved', { n: 3 })
 * English is the key, so a text without a translation still reads well.
 */
export function tr(text: string, values?: Record<string, string | number | undefined>) {
  let found = words[text] ?? text
  if (abroad) {
    const kept = fitted.get(text)
    if (kept === undefined) fitted.set(text, (found = rename(fit(found))))
    else found = kept
  }
  return values ? found.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key] ?? '') : whole)) : found
}
