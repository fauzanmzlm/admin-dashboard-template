import { expect, test } from 'vitest'
import { birthdayOf, holidaysIn, mykad, stateOf } from '@/lib/malaysia'

test('a postcode says the state', () => {
  expect(stateOf('30000')).toBe('perak')
  expect(stateOf('50480')).toBe('kuala-lumpur')
  expect(stateOf('62000')).toBe('putrajaya')
  expect(stateOf('87000')).toBe('labuan')
  expect(stateOf('14290')).toBe('kedah')
  expect(stateOf('14300')).toBe('pulau-pinang')
  expect(stateOf('3000')).toBeUndefined()
  expect(stateOf('99999')).toBeUndefined()
})

test('a MyKad number is tidied, and gives the birthday', () => {
  expect(mykad('900214 08 5432 99')).toBe('900214-08-5432')
  expect(mykad('9002')).toBe('9002')
  expect(birthdayOf('900214-08-5432', '2026-12-24')).toBe('1990-02-14')
  // Old enough for a card this century, and not yet.
  expect(birthdayOf('141224-08-5432', '2026-12-24')).toBe('2014-12-24')
  expect(birthdayOf('141225-08-5432', '2026-12-24')).toBe('1914-12-25')
  expect(birthdayOf('901414-08-5432', '2026-12-24')).toBeUndefined()
  expect(birthdayOf('900214-18-5432', '2026-12-24')).toBeUndefined()
  expect(birthdayOf('900214', '2026-12-24')).toBeUndefined()
})

test('each state has its own holidays', () => {
  const names = (state: string) => holidaysIn(state).map((h) => h.name)
  expect(names('sarawak')).toContain('Gawai Dayak')
  expect(names('sarawak')).not.toContain('Deepavali')
  expect(names('kedah')).not.toContain('New Year\'s Day')
  expect(names('johor')).toContain('Hari Raya Puasa')
  expect(holidaysIn('perak').find((h) => h.name === 'Deepavali')?.moves).toBe(true)
})
