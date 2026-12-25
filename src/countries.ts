/**
 * The countries and languages people can choose. They are separate, so someone can read English and pay in ringgit.
 * Add a country here and it shows up in Settings. For a language, also add its words in src/languages.
 */
export const languages = [
  { id: 'en', name: 'English' },
  { id: 'ms', name: 'Bahasa Melayu' },
] as const
export type LanguageId = (typeof languages)[number]['id']

/** Days of the week, where Monday is 0. */
type Days = number[]
export type State = { id: string; name: string; weekend?: Days }
export type TaxRate = { rate: number; name: string }
export type Country = {
  name: string
  currency: string
  /** For phone numbers, without the plus. */
  dial: string
  /** Shows 2:05 pm instead of 14:05. */
  twelveHours?: boolean
  weekend: Days
  tax: { name: string; number: string; rates: TaxRate[]; usual: number }
  /** The smallest coin, when cash is rounded to it. */
  cash?: number
  states?: State[]
}

const thursdayIsLast: Days = [4, 5]

export const countries = {
  PT: {
    name: 'Portugal', currency: 'EUR', dial: '351', weekend: [5, 6],
    tax: { name: 'VAT', number: 'VAT number', usual: 23, rates: [{ rate: 23, name: '23%, normal' }, { rate: 13, name: '13%' }, { rate: 6, name: '6%' }, { rate: 0, name: '0%, buyer pays it' }] },
  },
  MY: {
    name: 'Malaysia', currency: 'MYR', dial: '60', weekend: [5, 6], twelveHours: true, cash: 0.05,
    // Checked in December 2026. Rates change, so ask the customs department (Kastam) or your accountant before you go live.
    tax: {
      name: 'SST', number: 'SST number', usual: 10,
      rates: [{ rate: 10, name: '10%, sales tax' }, { rate: 5, name: '5%, sales tax' }, { rate: 8, name: '8%, service tax' }, { rate: 6, name: '6%, service tax' }, { rate: 0, name: '0%, exempt' }],
    },
    states: [
      { id: 'johor', name: 'Johor' },
      { id: 'kedah', name: 'Kedah', weekend: thursdayIsLast },
      { id: 'kelantan', name: 'Kelantan', weekend: thursdayIsLast },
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
      { id: 'terengganu', name: 'Terengganu', weekend: thursdayIsLast },
    ],
  },
} satisfies Record<string, Country>
export type CountryId = keyof typeof countries

/** What people see before they choose. */
export const first: { language: LanguageId; country: CountryId; state?: string } = { language: 'en', country: 'PT' }
