import { expect, test } from 'vitest'
import { answered, blankQuestion, mark, muddled, problems, type Question, score, shuffle } from '../src/lib/exam'

const choices = ['a', 'b', 'c', 'd'].map((id) => ({ id, text: id.toUpperCase() }))
const base = { id: 'q', text: 'Why?', points: 2 }
const many: Question = { ...base, kind: 'many', choices, right: ['a', 'b'] }

test('marks each kind of question', () => {
  expect(mark({ ...base, kind: 'one', choices, right: 'b' }, 'b')).toBe(2)
  expect(mark({ ...base, kind: 'truth', right: false }, false)).toBe(2)
  expect(mark({ ...base, kind: 'number', right: 1180, off: 10, unit: '' }, '1172,5')).toBe(2)
  expect(mark({ ...base, kind: 'number', right: 1180, off: 10, unit: '' }, '1169')).toBe(0)
  expect(mark({ ...base, kind: 'number', right: 5, off: 0, unit: '' }, 'five')).toBe(0)
  expect(mark({ ...base, kind: 'short', right: ['Malmö'] }, '  malmo. ')).toBe(2)
  expect(mark({ ...base, kind: 'order', choices }, ['a', 'b', 'c', 'd'])).toBe(2)
  expect(mark({ ...base, kind: 'order', choices }, ['b', 'a', 'c', 'd'])).toBe(0)
  expect(mark({ ...base, kind: 'match', pairs: [{ id: '1', left: 'x', right: 'X' }, { id: '2', left: 'y', right: 'Y' }] }, { 1: 'X', 2: 'X' })).toBe(1)
  expect(mark({ ...base, kind: 'long', model: '' }, 'Because')).toBeUndefined()
})

test('ticking everything earns nothing, and part of it earns part', () => {
  expect(mark(many, ['a', 'b', 'c', 'd'])).toBe(0)
  expect(mark(many, ['a'])).toBe(1)
  expect(mark(many, ['a', 'b', 'c'])).toBe(1)
  expect(mark(many, ['c'])).toBe(0)
})

test('an unanswered written question gets no points without asking a person', () => {
  const long: Question = { ...base, id: 'l', kind: 'long', model: '' }
  expect(score([long], {})).toMatchObject({ points: 0, percent: 0, waiting: [] })
  expect(score([many, long], { q: ['a', 'b'], l: 'Because' })).toMatchObject({ points: 2, most: 4, percent: 50, waiting: [long] })
  expect(score([many, long], { q: ['a', 'b'], l: 'Because' }, { l: 1.5 })).toMatchObject({ points: 3.5, waiting: [] })
})

test('a false answer still counts as answered', () => {
  expect(answered({ ...base, kind: 'truth', right: true }, false)).toBe(true)
  expect(answered({ ...base, kind: 'truth', right: true }, undefined)).toBe(false)
})

test('mixing is the same each time, loses nothing, and is never already right', () => {
  expect(shuffle(choices, 'one')).toEqual(shuffle(choices, 'one'))
  for (let i = 0; i < 200; i++) {
    const mixed = muddled(choices.slice(0, 2), `seed${i}`)
    expect(mixed.map((c) => c.id)).toEqual(['b', 'a'])
    expect(shuffle(choices, `${i}`).map((c) => c.id).sort()).toEqual(['a', 'b', 'c', 'd'])
  }
})

test('says what a question still needs, and keeps choices when the kind changes', () => {
  const one = blankQuestion('one')
  expect(problems(one)).toContain('Write the question')
  expect(problems({ ...base, kind: 'one', choices, right: '' })).toEqual(['Mark the right answer'])
  expect(problems({ ...base, kind: 'one', choices: [...choices, { id: 'e', text: 'a' }], right: 'a' })).toEqual(['Two choices are the same'])
  expect(blankQuestion('one', many)).toMatchObject({ text: 'Why?', points: 2, right: 'a', choices })
})
