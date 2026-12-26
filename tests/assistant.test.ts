import { afterEach, expect, test, vi } from 'vitest'
import { answer, replyTo, starters, talks } from '../src/demo/assistant'
import { stream } from '../src/lib/api'
import { join, type Message, type Part, settle } from '../src/lib/assistant'

const empty: Message = { id: 'a', who: 'assistant', text: '', state: 'writing' }
const signal = () => new AbortController().signal
afterEach(() => vi.unstubAllGlobals())

test('pieces become one answer', () => {
  const parts: Part[] = [{ kind: 'step', text: 'Looked' }, { kind: 'text', text: 'Hello ' }, { kind: 'text', text: 'there' }, { kind: 'source', source: { name: 'A', to: '/a' } }, { kind: 'source', source: { name: 'A', to: '/a' } }]
  expect(parts.reduce(join, empty)).toMatchObject({ text: 'Hello there', steps: ['Looked'], sources: [{ to: '/a' }] })
  expect(join(empty, { kind: 'later' } as unknown as Part)).toEqual(empty)
})
test('half-written text never looks broken', () => {
  expect(settle('It is **very la')).toBe('It is **very la**')
  expect(settle('It is **very ')).toBe('It is **very**')
  expect(settle('It is **')).toBe('It is ')
  expect(settle('It is *')).toBe('It is ')
  expect(settle('**Done** and')).toBe('**Done** and')
  expect(settle('**Done**')).toBe('**Done**')
  expect(settle('See [the inv')).toBe('See ')
  expect(settle('See [the invoice](/inv')).toBe('See ')
  expect(settle('See [the invoice](/invoices)')).toBe('See [the invoice](/invoices)')
})
test('the demo knows its own questions', () => {
  for (const q of starters) expect(replyTo(q).steps.length, q).toBeGreaterThan(0)
  for (const t of talks.get()) expect(t.messages[1]?.steps?.length, t.name).toBeGreaterThan(0)
  // Every follow-up has a real answer as well.
  for (const q of starters) for (const n of replyTo(q).next ?? []) expect(replyTo(n).steps.length, n).toBeGreaterThan(0)
  expect(replyTo('What is love?').text).toContain('I am an example')
})
test('it does not tell what a role may not see', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  let text = ''
  for await (const p of answer({ model: 'quick', messages: [{ who: 'you', text: 'Who still has to pay us?' }] }, signal(), (a) => a !== 'invoices')) {
    if (p.kind === 'text') text += p.text
    expect(['table', 'source', 'step']).not.toContain(p.kind)
  }
  expect(text).toContain("Your role can't see invoices")
}, 15_000)

const reply = (pieces: Uint8Array[], status = 200) => vi.fn(async () => new Response(new ReadableStream({ start(c) { for (const p of pieces) c.enqueue(p); c.close() } }), { status }))
test('a real answer survives being cut anywhere, also inside a letter', async () => {
  const bytes = new TextEncoder().encode('{"kind":"text","text":"Olá Aisyah"}\n\n{"kind":"text","text":" 🙂"}')
  for (let cut = 1; cut < bytes.length; cut++) {
    vi.stubGlobal('fetch', reply([bytes.slice(0, cut), bytes.slice(cut)]))
    const got: Part[] = []
    for await (const p of stream<Part>('/assistant', {}, signal())) got.push(p)
    expect(got).toEqual([{ kind: 'text', text: 'Olá Aisyah' }, { kind: 'text', text: ' 🙂' }])
  }
})
test('a refusal from the server is a failure, not an empty answer', async () => {
  vi.stubGlobal('fetch', reply([], 500))
  await expect(stream('/assistant', {}, signal()).next()).rejects.toThrow('500')
})
