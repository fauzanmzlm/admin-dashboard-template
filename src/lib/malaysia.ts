/** Things that only Malaysia has: postcodes that say the state, MyKad numbers and public holidays. */
import { countries } from '@/countries'

const digits = (typed: string) => typed.replace(/\D/g, '')

/** [first postcode, last postcode, state]. The first match counts, so small places come before the state around them. */
const ranges: [number, number, string][] = [
  [14290, 14290, 'kedah'], [14390, 14390, 'kedah'], [34950, 34950, 'kedah'],
  [1000, 2999, 'perlis'], [5000, 9999, 'kedah'], [10000, 14999, 'pulau-pinang'], [15000, 18999, 'kelantan'], [20000, 24999, 'terengganu'], [25000, 28999, 'pahang'],
  [30000, 36999, 'perak'], [39000, 39999, 'pahang'], [40000, 48999, 'selangor'], [49000, 49999, 'pahang'], [50000, 60999, 'kuala-lumpur'], [62000, 62999, 'putrajaya'],
  [63000, 68999, 'selangor'], [69000, 69999, 'pahang'], [70000, 73999, 'negeri-sembilan'], [75000, 78999, 'melaka'], [79000, 86999, 'johor'], [87000, 87999, 'labuan'],
  [88000, 91999, 'sabah'], [93000, 98999, 'sarawak'],
]
export const postcode = (typed: string) => digits(typed).slice(0, 5)
/** The state a postcode is most likely in. A few towns near a border differ, so let people change it. */
export function stateOf(code: string) {
  if (!/^\d{5}$/.test(code)) return
  const n = Number(code)
  return ranges.find(([from, to]) => n >= from && n <= to)?.[2]
}

/** "900214085432" becomes "900214-08-5432". */
export function mykad(typed: string) {
  const d = digits(typed).slice(0, 12)
  return [d.slice(0, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join('-')
}

/** The birthday in a MyKad number, or nothing when the number can't be real. MyKad is for people of 12 and older. */
export function birthdayOf(number: string, today: string) {
  const d = digits(number)
  if (d.length !== 12) return
  const [year, month, day] = [d.slice(0, 2), d.slice(2, 4), d.slice(4, 6)]
  // The number holds two digits of the year. Take this century only when the person would be old enough.
  const recent = `20${year}-${month}-${day}`
  const birthday = `${Number(today.slice(0, 4)) - 12}${today.slice(4)}` >= recent ? recent : `19${year}-${month}-${day}`
  const date = new Date(`${birthday}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== birthday) return
  // 00 and 17 to 20 were never given to a place.
  const place = Number(d.slice(6, 8))
  return place === 0 || (place > 16 && place < 21) ? undefined : birthday
}

export type Holiday = { day: string; name: string; /** It follows the moon, so the date can still move. */ moves?: boolean }
const every = countries.MY.states.map((s) => s.id)
const but = (...left: string[]) => every.filter((s) => !left.includes(s))
const [territories, east, borneo] = [['kuala-lumpur', 'labuan', 'putrajaya'], ['kelantan', 'terengganu'], ['sabah', 'sarawak']]
/** Checked in December 2026 against the published list for 2027. Add each new year here, or load it from your server. */
const list: [day: string, name: string, states: string[], moves?: 'moves'][] = [
  ['2026-12-25', 'Christmas Day', every],
  ['2027-01-01', 'New Year\'s Day', but('johor', 'kedah', 'kelantan', 'perlis', 'terengganu')],
  ['2027-01-06', 'Israk and Mikraj', ['kedah', 'negeri-sembilan', 'perlis', 'terengganu'], 'moves'],
  ['2027-01-14', 'Birthday of the Yang di-Pertuan Besar', ['negeri-sembilan']],
  ['2027-01-22', 'Thaipusam', ['kuala-lumpur', 'putrajaya', 'negeri-sembilan', 'perak', 'pulau-pinang', 'selangor']],
  ['2027-02-01', 'Federal Territory Day', territories],
  ['2027-02-06', 'Chinese New Year', every],
  ['2027-02-07', 'Chinese New Year, second day', every],
  ['2027-02-08', 'First day of Ramadan', ['johor', 'kedah'], 'moves'],
  ['2027-02-20', 'Declaration of Independence Day', ['melaka']],
  ['2027-02-24', 'Nuzul Al-Quran', [...territories, 'kelantan', 'pahang', 'perak', 'pulau-pinang', 'selangor'], 'moves'],
  ['2027-03-04', 'Coronation day of the Sultan of Terengganu', ['terengganu']],
  ['2027-03-10', 'Hari Raya Puasa', every, 'moves'],
  ['2027-03-11', 'Hari Raya Puasa, second day', every, 'moves'],
  ['2027-03-12', 'Hari Raya Puasa, third day', ['melaka'], 'moves'],
  ['2027-03-23', 'Birthday of the Sultan of Johor', ['johor']],
  ['2027-03-26', 'Good Friday', borneo],
  ['2027-03-30', 'Birthday of the Governor of Sabah', ['sabah']],
  ['2027-05-01', 'Labour Day', every],
  ['2027-05-16', 'Day of Arafah', east, 'moves'],
  ['2027-05-17', 'Hari Raya Qurban', every, 'moves'],
  ['2027-05-17', 'Birthday of the Raja of Perlis', ['perlis']],
  ['2027-05-18', 'Hari Raya Qurban, second day', [...east, 'kedah', 'perlis'], 'moves'],
  ['2027-05-20', 'Wesak Day', every],
  ['2027-05-22', 'Hari Hol of Sultan Ahmad Shah', ['pahang']],
  ['2027-05-30', 'Harvest Festival', ['labuan', 'sabah']],
  ['2027-05-31', 'Harvest Festival, second day', ['labuan', 'sabah']],
  ['2027-06-01', 'Gawai Dayak', ['sarawak']],
  ['2027-06-02', 'Gawai Dayak, second day', ['sarawak']],
  ['2027-06-06', 'Awal Muharram', every, 'moves'],
  ['2027-06-07', 'Birthday of the Yang di-Pertuan Agong', every],
  ['2027-06-20', 'Birthday of the Sultan of Kedah', ['kedah']],
  ['2027-07-07', 'George Town World Heritage Day', ['pulau-pinang']],
  ['2027-07-10', 'Birthday of the Governor of Penang', ['pulau-pinang']],
  ['2027-07-11', 'Hari Hol of Sultan Iskandar', ['johor'], 'moves'],
  ['2027-07-22', 'Sarawak Day', ['sarawak']],
  ['2027-07-30', 'Birthday of the Sultan of Pahang', ['pahang']],
  ['2027-08-15', 'Birthday of the Prophet Muhammad', every, 'moves'],
  ['2027-08-24', 'Birthday of the Governor of Melaka', ['melaka']],
  ['2027-08-31', 'National Day', every],
  ['2027-09-16', 'Malaysia Day', every],
  ['2027-09-29', 'Birthday of the Sultan of Kelantan', ['kelantan']],
  ['2027-09-30', 'Birthday of the Sultan of Kelantan, second day', ['kelantan']],
  ['2027-10-09', 'Birthday of the Governor of Sarawak', ['sarawak']],
  ['2027-10-28', 'Deepavali', but('sarawak'), 'moves'],
  ['2027-11-05', 'Birthday of the Sultan of Perak', ['perak']],
  ['2027-12-11', 'Birthday of the Sultan of Selangor', ['selangor']],
  ['2027-12-24', 'Christmas Eve', ['sabah']],
  ['2027-12-25', 'Christmas Day', every],
  ['2027-12-26', 'Israk and Mikraj', ['kedah', 'negeri-sembilan', 'perak', 'perlis', 'terengganu'], 'moves'],
]
/** The public holidays of one state, in English. Wrap the names in `tr` to show them. */
export const holidaysIn = (state?: string): Holiday[] => list.filter(([, , states]) => states.includes(state ?? 'kuala-lumpur')).map(([day, name, , moves]) => ({ day, name, moves: !!moves }))
