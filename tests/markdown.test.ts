import { describe, expect, test } from 'vitest'
import { hold, middle, scaleOf } from '../src/lib/crop'
import { readInline, readMarkdown } from '../src/lib/markdown'
import { linesAround } from '../src/lib/typing'
import { readPairs, toRecord } from '../src/ui/pairs-field'

describe('markdown', () => {
  const t = (text: string) => ({ kind: 'text', text })
  test('marks inside a line, one in another', () => {
    expect(readInline('a **b _c_** `*d*`')).toEqual([t('a '), { kind: 'strong', inside: [t('b '), { kind: 'em', inside: [t('c')] }] }, t(' '), { kind: 'code', text: '*d*' }])
    expect(readInline('snake_case_name and 2 * 3 * 4')).toEqual([t('snake_case_name and 2 * 3 * 4')])
    expect(readInline('see https://a.example/b.')).toEqual([t('see '), { kind: 'link', href: 'https://a.example/b', inside: [t('https://a.example/b')] }, t('.')])
  })
  test('a link that would run code stays plain words', () => {
    for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:x', 'data:text/html,x', '//evil.example', 'vbscript:x']) expect(readInline(`[go](${bad})`).some((i) => i.kind === 'link')).toBe(false)
    expect(readMarkdown('<img src=x onerror=alert(1)>')).toEqual([{ kind: 'text', lines: [[t('<img src=x onerror=alert(1)>')]] }])
  })
  test('lists, one in another, with ticks and a start number', () => {
    expect(readMarkdown('3. a\n   - [x] b\n   - [ ] c\n4. d')).toEqual([
      { kind: 'list', ordered: true, from: 3, items: [
        { inside: [t('a')], done: undefined, more: [{ kind: 'list', ordered: false, from: 1, items: [{ inside: [t('b')], done: true, more: [] }, { inside: [t('c')], done: false, more: [] }] }] },
        { inside: [t('d')], done: undefined, more: [] },
      ] },
    ])
  })
  test('headings, quotes, code and lines', () => {
    expect(readMarkdown('# A\ntext\n> - q\n---\n```js\n# not a heading\n```').map((b) => b.kind)).toEqual(['heading', 'text', 'quote', 'line', 'code'])
  })
  test('odd input always ends', () => {
    let seed = 7
    const pick = (s: string) => s[(seed = (seed * 48271) % 2147483647) % s.length]
    for (let n = 0; n < 3000; n++) readMarkdown(Array.from({ length: 60 }, () => pick('#-*_`>[]()1. \n\tab~')).join(''))
  })
})

test('pairs are read from pasted lines', () => {
  expect(readPairs('# note\nCOLOUR=blue\nexport KEY="a=b"\nSize: 14 cm\nheat\t980\n"json": "yes",\nnothing')).toEqual([['COLOUR', 'blue'], ['KEY', 'a=b'], ['Size', '14 cm'], ['heat', '980'], ['json', 'yes']])
  expect(toRecord([{ id: '1', name: ' a ', value: 'b' }, { id: '2', name: '', value: 'c' }])).toEqual({ a: 'b' })
})

test('a picture always fills its frame', () => {
  const tall = { width: 300, height: 900 }
  expect(scaleOf(tall, 1, middle).scale).toBeCloseTo(1 / 300)
  expect(hold(tall, 1, { ...middle, x: 5, y: 5 })).toMatchObject({ x: 0, y: 1 })
  expect(hold(tall, 1, { ...middle, turn: 1, x: -5, y: 5 })).toMatchObject({ x: -1, y: 0 })
  expect(hold(tall, 1, { ...middle, zoom: 2, x: 5 }).x).toBeCloseTo(0.5)
})

test('the lines a selection touches', () => {
  expect(linesAround('ab\ncd\nef', 4, 4)).toEqual([3, 5])
  expect(linesAround('ab\ncd\nef', 0, 3)).toEqual([0, 2])
  expect(linesAround('ab\ncd\nef', 1, 7)).toEqual([0, 8])
})
