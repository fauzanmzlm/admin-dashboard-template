import { expect, test } from 'vitest'
import { refuse, sift } from '@/lib/uploads'

const file = (name: string, size = 1000) => ({ name, size })
const rules = { types: ['.png', '.pdf'], limit: 2, many: true, most: 3 }

test('the wrong kind and size are refused, whatever the case of the ending', () => {
  expect(refuse(file('a.PNG'), rules)).toBeUndefined()
  expect(refuse(file('a.exe'), rules)).toBe('Choose a .png or .pdf file')
  expect(refuse(file('a.pdf', 2_500_000), rules)).toBe('This is 2.5 MB. The most is 2 MB.')
})
test('the same file is added once, but a new version of it counts', () => {
  expect(sift([file('a.png'), file('a.png'), file('a.png', 5)], [], rules).fresh).toHaveLength(2)
  expect(sift([file('a.png')], [file('a.png')], rules)).toEqual({ fresh: [], notes: ['a.png is here already.'] })
})
test('files past the most are left out', () => {
  const { fresh, notes } = sift([file('b.png'), file('c.png'), file('d.png')], [file('a.png')], rules)
  expect(fresh.map((f) => f.name)).toEqual(['b.png', 'c.png'])
  expect(notes).toEqual(['3 files is the most, so 1 was left out.'])
})
test('one file only takes the first', () => expect(sift([file('a.png'), file('b.png')], [], { ...rules, many: false }).fresh).toHaveLength(1))
