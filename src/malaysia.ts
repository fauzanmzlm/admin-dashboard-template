/**
 * What this template knows about Malaysia, in one place: the languages, your state, SST and the states.
 * Everything else reads it from here.
 */
export const languages = [
  { id: 'ms', name: 'Bahasa Melayu' },
  { id: 'en', name: 'English' },
] as const
export type LanguageId = (typeof languages)[number]['id']
/** What people see before they choose. */
export const firstLanguage: LanguageId = 'ms'

/** Days of the week, where Monday is 0. */
type Days = number[]
const friday: Days = [4, 5]

export const states: { id: string; name: string; weekend?: Days }[] = [
  { id: 'johor', name: 'Johor' },
  { id: 'kedah', name: 'Kedah', weekend: friday },
  { id: 'kelantan', name: 'Kelantan', weekend: friday },
  { id: 'kuala-lumpur', name: 'Kuala Lumpur' },
  { id: 'labuan', name: 'Labuan' },
  { id: 'melaka', name: 'Melaka' },
  { id: 'negeri-sembilan', name: 'Negeri Sembilan' },
  { id: 'pahang', name: 'Pahang' },
  { id: 'perak', name: 'Perak' },
  { id: 'perlis', name: 'Perlis' },
  { id: 'pulau-pinang', name: 'Pulau Pinang' },
  { id: 'putrajaya', name: 'Putrajaya' },
  { id: 'sabah', name: 'Sabah' },
  { id: 'sarawak', name: 'Sarawak' },
  { id: 'selangor', name: 'Selangor' },
  { id: 'terengganu', name: 'Terengganu', weekend: friday },
]

/** Where your system is used. It sets the weekend and the state holidays, so Kedah gets Friday and Saturday off. */
export const yourState = 'kuala-lumpur'

/** Checked in December 2026. Rates change, so ask the customs department (Kastam) or your accountant before you go live. */
export const sst = {
  usual: 10,
  rates: [{ rate: 10, name: '10%, sales tax' }, { rate: 5, name: '5%, sales tax' }, { rate: 8, name: '8%, service tax' }, { rate: 6, name: '6%, service tax' }, { rate: 0, name: '0%, exempt' }],
}
