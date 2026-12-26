import { describe, expect, test } from 'vitest'
import { readCsv, toCsv } from '@/lib/csv'
import { countRules, meets, type Rule, type RuleGroup, type Test } from '@/lib/rules'
import { guess } from '@/ui/import-window'

const kinds = { name: 'words', total: 'number', placed: 'date', city: 'choice' } as const
const kind = (id: string) => kinds[id as keyof typeof kinds]
const row: Record<string, string | number> = { name: 'Hotel Bayu', total: 1200, placed: '2026-12-20', city: 'Ipoh' }
const ask = (group: RuleGroup, r = row) => meets(group, { kind, value: (id) => r[id] ?? '', today: '2026-12-24' })
const rule = (column: string, t: Test, value?: string, more: Partial<Rule> = {}): Rule => ({ id: `${column}-${t}`, column, test: t, value, ...more })
const all = (...rules: RuleGroup['rules']): RuleGroup => ({ id: 'g', match: 'all', rules })
const any = (...rules: RuleGroup['rules']): RuleGroup => ({ id: 'h', match: 'any', rules })

describe('rules', () => {
  test.each<[Rule, boolean]>([
    [rule('name', 'has', 'bayu'), true], [rule('name', 'hasNot', 'BAYU'), false], [rule('name', 'starts', 'hotel'), true], [rule('name', 'is', 'hotel'), false], [rule('name', 'filled'), true], [rule('name', 'empty'), false],
    [rule('total', 'from', 'RM1,200'), true], [rule('total', 'to', '1199'), false], [rule('total', 'between', '2000', { to: '1000' }), true], [rule('total', 'isNot', '1200'), false],
    [rule('placed', 'last', '4'), false], [rule('placed', 'last', '5'), true], [rule('placed', 'is', '2026-12-20'), true], [rule('placed', 'between', '2026-12-01', { to: '2026-12-19' }), false],
    [rule('city', 'any', undefined, { any: ['Ipoh', 'Johor Bahru'] }), true], [rule('city', 'none', undefined, { any: ['Ipoh'] }), false],
  ])('%o', (r, answer) => expect(ask(all(r))).toBe(answer))

  test('groups mix and with or', () => {
    const late = all(rule('total', 'from', '5000'), rule('name', 'has', 'hotel'))
    expect(ask(any(late, rule('city', 'any', undefined, { any: ['Ipoh'] })))).toBe(true)
    expect(ask(any(late, rule('city', 'any', undefined, { any: ['Johor Bahru'] })))).toBe(false)
  })
  test('unfinished rules are left out', () => {
    const half = any(rule('total', 'from', ''), rule('total', 'between', '1'), rule('city', 'any'), rule('gone', 'has', 'x'), all())
    expect(countRules(half, kind)).toBe(0)
    expect(ask(half)).toBe(true)
  })
  test('an empty cell never passes a number or date test', () => {
    expect(ask(all(rule('placed', 'to', '2030-01-01')), { ...row, placed: '' })).toBe(false)
    expect(ask(all(rule('total', 'to', '5')), { ...row, total: '' })).toBe(false)
  })
})

describe('csv files', () => {
  test('quotes, line breaks and doubled quotes', () => expect(readCsv('a,b\r\n"x, y","say ""hi""\nthere"\r\n\r\n')).toEqual([['a', 'b'], ['x, y', 'say "hi"\nthere']]))
  test('semicolons, tabs and the mark Excel puts first', () => {
    expect(readCsv('\uFEFFname;price\nTile;1,50')).toEqual([['name', 'price'], ['Tile', '1,50']])
    expect(readCsv('name\tprice\nTile, blue\t2')).toEqual([['name', 'price'], ['Tile, blue', '2']])
  })
  test('what is saved reads back the same', () => {
    const rows = [['a', 'b'], ['one;two', 'three, "four"']]
    expect(readCsv(toCsv(rows))).toEqual(rows)
    expect(readCsv(toCsv(rows, ';'))).toEqual(rows)
  })
  test('columns are matched by name, and none is used twice', () => {
    const fields = [{ id: 'name', name: 'Name', same: ['company'] }, { id: 'email', name: 'Email' }, { id: 'owner', name: 'Owner' }]
    expect(guess(fields, ['E-mail address', 'Company name', 'Notes'])).toEqual({ email: 0, name: 1 })
  })
})
