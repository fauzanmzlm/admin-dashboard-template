import { expect, test } from 'vitest'
import { toCsv } from '../src/lib/csv'

test('quotes what needs it and disarms formulas', () => {
  expect(toCsv([['Name', 'Total'], ['Wong, "Finch"', 12], ['=SUM(A1)', -3]])).toBe(`Name,Total\r\n"Wong, ""Finch""",12\r\n'=SUM(A1),-3`)
})
