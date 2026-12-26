import { mkdirSync, writeFileSync } from 'node:fs'
import { getSchema } from '@tiptap/core'
import { deleteSelection, joinBackward, splitBlock, toggleMark } from '@tiptap/pm/commands'
import type { Node } from '@tiptap/pm/model'
import { splitListItem } from '@tiptap/pm/schema-list'
import { type Command, EditorState, TextSelection } from '@tiptap/pm/state'
import { addRowAfter, deleteRow } from '@tiptap/pm/tables'
import { Transform } from '@tiptap/pm/transform'
import Zip from 'jszip'
import { describe, expect, test } from 'vitest'
import { reviewExtensions } from '@/lib/review/extensions'
import { changesOf } from '@/lib/review/marks'
import { settle, settled } from '@/lib/review/settle'
import { suggest } from '@/lib/review/track'
import { changeCase, nextCase, setCase } from '@/lib/writing/case'
import { type Picture, toWord } from '@/lib/writing/to-word'

const schema = getSchema(reviewExtensions())
const doc = (...content: object[]) => schema.nodeFromJSON({ type: 'doc', content })
const t = (text: string, ...marks: (string | object)[]) => ({ type: 'text', text, ...(marks.length && { marks: marks.map((m) => (typeof m === 'string' ? { type: m } : m)) }) })
const p = (...content: object[]) => ({ type: 'paragraph', content })
const h = (level: number, text: string) => ({ type: 'heading', attrs: { level }, content: [t(text)] })
const li = (...content: object[]) => ({ type: 'listItem', content })
const ul = (...content: object[]) => ({ type: 'bulletList', content })
const ol = (start: number, ...content: object[]) => ({ type: 'orderedList', attrs: { start }, content })
const td = (text: string, attrs = {}, type = 'tableCell') => ({ type, attrs, content: [p(t(text))] })
const tr = (...content: object[]) => ({ type: 'tableRow', content })
const picture = async (): Promise<Picture> => ({ type: 'png', data: Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0)), width: 1200, height: 600 })

describe('changing case', () => {
  test.each([
    ['lower', 'White TIN, 10 days', 'white tin, 10 days'],
    ['upper', 'white tin ß é', 'WHITE TIN SS É'],
    ['title', 'don’t stop at “the kiln” o\'clock', 'Don’t Stop At “The Kiln” O\'clock'],
    ['title', 'well-made WHITE tiles', 'Well-Made White Tiles'],
    ['sentence', 'WE FIRE TWICE. IS IT READY? yes', 'We fire twice. Is it ready? Yes'],
  ] as const)('%s: %s', (to, from, want) => expect(changeCase(from, to)).toBe(want))
  test('follows the letters of the language', () => {
    expect(changeCase('istanbul', 'upper', { lang: 'tr' })).toBe('İSTANBUL')
    expect(changeCase('ΟΔΟΣ', 'lower')).toBe('οδος'.replace(/σ$/, 'ς'))
  })
  test('goes round and comes back', () => {
    const seen = ['white tin']
    for (let i = 0; i < 3; i++) seen.push(changeCase(seen.at(-1) as string, nextCase(seen.at(-1) as string)))
    expect(new Set(seen.map((s) => s)).size).toBe(3)
    expect(seen.at(-1)).toBe(seen[0])
  })
  const state = (d: Node, from: number, to = from) => EditorState.create({ doc: d, selection: TextSelection.create(d, from, to) })
  test('keeps bold and links, also in the middle of a word', () => {
    const d = doc(p(t('white '), t('co', 'bold'), t('balt'), t(' tile', { type: 'link', attrs: { href: 'https://example.com' } })))
    const s = state(d, 1, d.content.size - 1)
    const after = s.apply(setCase(s, 'title') as NonNullable<ReturnType<typeof setCase>>)
    expect(after.doc.textContent).toBe('White Cobalt Tile')
    const marks: string[] = []
    after.doc.descendants((n) => void (n.isText && marks.push(`${n.text}:${n.marks.map((m) => m.type.name)}`)))
    expect(marks).toEqual(['White :', 'Co:bold', 'balt:', ' Tile:link'])
    expect(after.selection.empty).toBe(false)
  })
  test('takes the word at the cursor, and nothing when there is none', () => {
    const d = doc(p(t('white tin glaze')))
    const s = state(d, 9)
    expect(s.apply(setCase(s, 'upper') as NonNullable<ReturnType<typeof setCase>>).doc.textContent).toBe('white TIN glaze')
    const none = state(doc(p()), 1)
    expect(setCase(none, 'upper')?.docChanged ?? false).toBe(false)
  })
  test('becomes a suggestion', () => {
    const s = state(doc(p(t('white tin glaze'))), 7, 10)
    const after = s.apply(suggest(s, setCase(s, 'upper') as NonNullable<ReturnType<typeof setCase>>, { who: 'Aisyah', at: new Date('2026-12-24T14:24:00Z') }))
    expect(settled(after.doc, true).textContent).toBe('white TIN glaze')
    expect(settled(after.doc, false).textContent).toBe('white tin glaze')
  })
})

/** What Word would show after accepting or rejecting everything, line by line. */
function lines(xml: string, accept: boolean) {
  const gone = accept ? 'del' : 'ins'
  const out: string[] = []
  let line = ''
  const rows = xml.replace(/<w:p\/>/g, '<w:p></w:p>').replace(/<w:tr>(?:(?!<w:tr>).)*?<\/w:tr>/gs, (row) => (new RegExp(`<w:trPr>(?:(?!</w:trPr>).)*<w:${gone} `, 's').test(row) ? '' : row))
  for (const [, inside = ''] of rows.matchAll(/<w:p>(.*?)<\/w:p>/gs)) {
    const props = /<w:pPr>.*?<\/w:pPr>/s.exec(inside)?.[0] ?? ''
    const kept = inside.replace(props, '').replace(new RegExp(`<w:${gone} [^>]*[^/]>.*?</w:${gone}>`, 'gs'), '')
    line += [...kept.matchAll(/<w:(?:t|delText)(?: [^>]*)?>([^<]*)</g)].map((m) => m[1]).join('')
    if (new RegExp(`<w:rPr>.*?<w:${gone} [^>]*/>`, 's').test(props)) continue
    if (line.trim()) out.push(line)
    line = ''
  }
  if (line.trim()) out.push(line)
  return out
}
const plain = (d: Node) => {
  const out: string[] = []
  d.descendants((n) => { if (n.isTextblock && n.textContent.trim()) out.push(n.textContent) })
  return out
}
const open = async (blob: Blob) => {
  const zip = await Zip.loadAsync(await blob.arrayBuffer())
  return async (name: string) => (await zip.file(`word/${name}.xml`)?.async('string')) ?? ''
}
/** Files to look at in Word itself: KEEP=/some/folder npx vitest run writing */
const keep = async (name: string, blob: Blob) => {
  const to = process.env.KEEP
  if (!to) return
  mkdirSync(to, { recursive: true })
  writeFileSync(`${to}/${name}.docx`, Buffer.from(await blob.arrayBuffer()))
}

const everything = () => doc(
  h(1, 'Firing & glazing <plan>'), p(t('Plain '), t('bold', 'bold'), t(' both', 'bold', 'italic'), t(' under', 'underline'), t(' gone', 'strike'), t(' marked', 'highlight'), t(' code', 'code'), t(' site', { type: 'link', attrs: { href: 'https://example.com/a?b=1&c=2' } }), { type: 'hardBreak' }, t('next line')),
  ol(3, li(p(t('Third')), p(t('More about it')), ol(1, li(p(t('Deeper'))), li(p(t('And again'))))), li(p(t('Fourth')))),
  ol(1, li(p(t('A new list')))), ul(li(p(t('Dot')), ul(li(p(t('Deep dot')))))),
  { type: 'blockquote', content: [p(t('Quoted'))] }, { type: 'codeBlock', content: [t('one\n  two')] }, { type: 'horizontalRule' },
  { type: 'table', content: [tr(td('Tile', {}, 'tableHeader'), td('Kiln', {}, 'tableHeader'), td('Days', {}, 'tableHeader')), tr(td('Wide', { colspan: 2 }), td('Tall', { rowspan: 2 })), tr(td('a'), td('b'))] },
  { type: 'table', content: [tr(td('Next table'))] }, { type: 'image', attrs: { src: 'x', alt: 'A "blue" tile' } }, p(t('مرحبا بالعالم')), p(t('Bad \u0001letter')),
)

describe('saving for Word', () => {
  test('keeps headings, lists, tables, links and pictures', async () => {
    const { blob, lost } = await toWord(everything(), { title: 'Plan', picture })
    await keep('everything', blob)
    const read = await open(blob)
    const xml = await read('document')
    expect(lost).toEqual({ pictures: 0, layout: 0, comments: 0 })
    expect(lines(xml, true).map((l) => l.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'))).toEqual(expect.arrayContaining(['Firing & glazing <plan>', 'Third', 'Next table', 'Bad letter']))
    expect(xml).toContain('<w:gridSpan w:val="2"/>')
    expect(xml.match(/<w:vMerge /g)?.length).toBe(2)
    expect(xml).toContain('w:pStyle w:val="Heading1"')
    expect(await read('numbering')).toContain('<w:start w:val="3"/>')
    expect(xml).not.toMatch(/<w:(ins|del) /)
  })
  test('a picture that can’t be read is counted, not lost quietly', async () => {
    const { blob, lost } = await toWord(everything(), { title: 'Plan', picture: () => Promise.reject(new Error('gone')) })
    expect(lost.pictures).toBe(1)
    expect(await (await open(blob))('document')).toContain('[A &quot;blue&quot; tile]')
  })
  test('comments keep their replies, and say when their words are gone', async () => {
    const note = (id: string) => ({ type: 'comment', attrs: { id } })
    const d = doc(p(t('Ten '), t('days', note('a')), t(' at most')))
    const at = '2026-12-24T10:00:00.000Z'
    const { blob, lost } = await toWord(d, { title: 'x', changes: true, picture, threads: [
      { id: 'a', who: 'Rohana Hassan', at, text: 'Working days?', replies: [{ id: 'r', who: 'Aisyah', at, text: 'Yes' }], resolved: { who: 'Aisyah', at } },
      { id: 'b', who: 'Suresh', at, text: 'Lost', replies: [] },
    ] })
    await keep('comments', blob)
    const read = await open(blob)
    expect((await read('comments')).match(/<w:comment /g)?.length).toBe(2)
    expect(await read('commentsExtended')).toMatch(/w15:paraIdParent=/)
    expect(await read('commentsExtended')).toMatch(/w15:done="1"/)
    expect(await read('document')).toMatch(/commentRangeStart w:id="0".*days.*commentRangeEnd w:id="0"/s)
    expect(lost.comments).toBe(1)
  })

  test('changes by two people give the same text in Word, accepted or rejected', async () => {
    let seed = 7
    const random = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
    for (let round = 0; round < 200; round++) {
      let state = EditorState.create({ doc: doc(h(2, 'Supply terms'), p(t('The workshop sends '), t('tiles', 'bold'), t(' within ten days.')), p(t('Breakages are paid back.')), ul(li(p(t('White tin'))), li(p(t('Cobalt blue')))), { type: 'table', content: [tr(td('Tile'), td('Price')), tr(td('Kinta arc'), td('5.50')), tr(td('Sireh leaf'), td('6.70'))] }, p(t('A line between')), { type: 'horizontalRule' }, { type: 'image', attrs: { src: 'x' } }, p(t('Signed in Ipoh.'))) })
      for (let step = 0; step < 14; step++) {
        const who = ['Aisyah Rahman', 'Suresh Kumar'][random(2)] as string
        const [a, b] = [random(state.doc.content.size), random(14)]
        state = state.apply(state.tr.setSelection(TextSelection.between(state.doc.resolve(a), state.doc.resolve(Math.min(a + (random(3) ? b : 0), state.doc.content.size)))))
        const bold = schema.marks.bold
        const item = schema.nodes.listItem
        if (!bold || !item) throw new Error('missing')
        const command = ([(s, d) => (d?.(s.tr.insertText(` w${step}`)), true), deleteSelection, splitBlock, joinBackward, toggleMark(bold), addRowAfter, deleteRow, splitListItem(item), (s, d) => { const c = setCase(s, 'upper'); if (c) d?.(c); return !!c }] as Command[])[random(9)] as Command
        command(state, (change) => {
          try { change.doc.check() } catch { return }
          state = state.apply(change.docChanged ? suggest(state, change, { who, at: new Date('2026-12-24T14:24:00Z') }) : change)
        })
      }
      const layout = new Set<string>()
      state.doc.descendants((n) => void changesOf(n).forEach((c) => c.kind === 'layout' && layout.add(c.id)))
      const base = layout.size ? settle(new Transform(state.doc), true, layout).doc : state.doc
      const { blob } = await toWord(state.doc, { title: 'x', changes: true, picture })
      await keep(`random-${round}`, blob)
      const xml = await (await open(blob))('document')
      expect(lines(xml, true), `round ${round}, accepted`).toEqual(plain(settled(base, true)))
      expect(lines(xml, false), `round ${round}, rejected`).toEqual(plain(settled(base, false)))
    }
  }, 30_000)
})
