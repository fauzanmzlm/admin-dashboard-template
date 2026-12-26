import { expect, test } from 'vitest'
import { hsvToHex, toHsv } from '../src/lib/colour'
import { amount } from '../src/lib/masks'
import { mentioned } from '../src/ui/mention-field'
import { readMoney } from '../src/ui/money-field'
import { readPhone } from '../src/ui/phone-field'

test('a phone number is stored one way, and only when it is real', () => {
  expect(readPhone({ country: 'MY', number: '012-345 6789' })).toBe('+60123456789')
  expect(readPhone({ country: 'GB', number: '020 7946 0958' })).toBe('+442079460958')
  expect(readPhone({ country: 'MY', number: '012-345' })).toBeUndefined()
  expect(readPhone({ country: 'MY', number: '' })).toBeUndefined()
})

test('money becomes a number, and yen have no cents', () => {
  expect(readMoney({ currency: 'MYR', amount: '1,240.50' })).toBe(1240.5)
  expect(readMoney({ currency: 'MYR', amount: '' })).toBeUndefined()
  expect(amount('186000.75', 0)).toBe('186,000')
  expect(amount('12.999')).toBe('12.99')
})

test('mixing a colour and back gives the same colour', () => {
  for (const c of ['#1f3fb5', '#ffffff', '#000000', '#85b59b', '#ff0000', '#8a3a22']) expect(hsvToHex(toHsv(c))).toBe(c)
})

test('finds who is named in a text', () => {
  const people = [{ name: 'Farah Idris' }, { name: 'Hafiz Osman' }]
  expect(mentioned('Ask @Farah Idris about it', people)).toEqual([people[0]])
  expect(mentioned('Ask Farah Idris about it', people)).toEqual([])
})
