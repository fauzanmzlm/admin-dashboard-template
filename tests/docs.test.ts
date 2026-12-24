import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { base, forms } from '../src/pages/docs/list'
import { snippet } from '../src/pages/docs/snippet'
import { pageList } from '../src/ui/bits'

const source = `import { useState } from 'react'
import { A, B } from '@/ui/a'
import type { Page } from '../types'

export const page: Page = { when: 'Two uses' }

const words = ['one']

function Helper() {
  return <B>{words}</B>
}

export function One() {
  return <A />
}

export function Two() {
  const [x] = useState(0)
  return <Helper key={x} />
}`

test('an example takes only what it uses', () => {
  expect(snippet(source, 'One')).toBe(`import { A } from '@/ui/a'\n\nexport function One() {\n  return <A />\n}`)
  const two = snippet(source, 'Two')
  expect(two).toContain("import { B } from '@/ui/a'")
  expect(two).toContain('const words')
  expect(two).not.toContain('Page')
})

test('every menu entry has a page, and every page is in the menu', () => {
  for (const [section, entries] of [['base', base], ['forms', forms]] as const)
    expect(readdirSync(`src/pages/docs/${section}`).sort()).toEqual(entries.map((e) => `${e.slug}.tsx`).sort())
})

test('every example shown exists and stands alone without the page types', () => {
  for (const section of ['base', 'forms'])
    for (const file of readdirSync(`src/pages/docs/${section}`)) {
      const text = readFileSync(`src/pages/docs/${section}/${file}`, 'utf8')
      for (const [, name] of text.matchAll(/show: '(\w+)'/g)) {
        expect(text, `${file} ${name}`).toContain(`export function ${name}(`)
        expect(snippet(text, name ?? ''), `${file} ${name}`).not.toContain('../types')
      }
    }
})

test('page numbers keep the ends and the pages nearby', () => {
  expect(pageList(1, 12)).toEqual([1, 2, 3, 4, null, 12])
  expect(pageList(6, 12)).toEqual([1, null, 5, 6, 7, null, 12])
  expect(pageList(1, 1)).toEqual([1])
})
