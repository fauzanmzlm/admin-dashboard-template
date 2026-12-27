import { execFileSync } from 'node:child_process'
import { expect, test } from 'vitest'

test('every text has its Malay', () => {
  expect(execFileSync('node', ['scripts/find-words.mjs'], { encoding: 'utf8' })).toContain('ms.ts: nothing missing')
})
