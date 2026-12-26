import { getSchema } from '@tiptap/core'
import { chainCommands, createParagraphNear, deleteSelection, joinBackward, joinForward, liftEmptyBlock, newlineInCode, selectNodeBackward, setBlockType, splitBlock, toggleMark, wrapIn } from '@tiptap/pm/commands'
import { Fragment, type Node, Slice } from '@tiptap/pm/model'
import { liftListItem, sinkListItem, splitListItem, wrapInList } from '@tiptap/pm/schema-list'
import { type Command, EditorState, TextSelection } from '@tiptap/pm/state'
import { addColumnAfter, addRowAfter, deleteColumn, deleteRow, deleteTable, mergeCells } from '@tiptap/pm/tables'
import { describe, expect, test } from 'vitest'
import { compare } from '@/lib/review/compare'
import { reviewExtensions } from '@/lib/review/extensions'
import { settle, settled } from '@/lib/review/settle'
import { suggest } from '@/lib/review/track'

const schema = getSchema(reviewExtensions())
const n = schema.nodes as Record<string, NonNullable<(typeof schema.nodes)[string]>>
const m = schema.marks as Record<string, NonNullable<(typeof schema.marks)[string]>>
const node = (name: string) => n[name] as NonNullable<(typeof schema.nodes)[string]>
const mark = (name: string) => m[name] as NonNullable<(typeof schema.marks)[string]>
const p = (text = '') => node('paragraph').create(null, text ? schema.text(text) : null)
const li = (...all: Node[]) => node('listItem').create(null, all)
const cell = (text: string) => node('tableCell').create(null, p(text))
const at = new Date('2026-12-24T14:24:00Z')

const start = () =>
  node('doc').create(null, [
    node('heading').create({ level: 2 }, schema.text('Supply terms')),
    p('The workshop sends tiles within ten days.'),
    p('Breakages are paid back.'),
    node('bulletList').create(null, [li(p('White tin')), li(p('Cobalt blue'), node('bulletList').create(null, [li(p('Two coats'))])), li(p('Ochre'))]),
    node('horizontalRule').create(),
    node('table').create(null, [node('tableRow').create(null, [cell('Tile'), cell('Price')]), node('tableRow').create(null, [cell('Kinta arc'), cell('5.50')])]),
    node('blockquote').create(null, p('Kept for ten years.')),
    p('Signed in Ipoh.'),
  ])

function editor(doc = start(), who = 'Aisyah Rahman') {
  let state = EditorState.create({ doc })
  const ed = {
    who,
    get state() { return state },
    run(command: Command) {
      // Some library commands stop on odd random selections by themselves.
      try { command(state, () => {}) } catch { return false }
      return command(state, (tr) => {
        // Random selections can make a table command break the table by itself. That isn't ours to follow.
        try { tr.doc.check() } catch { return }
        state = state.apply(tr.docChanged ? suggest(state, tr, { who: ed.who, at }) : tr)
      })
    },
    select(from: number, to = from) { state = state.apply(state.tr.setSelection(TextSelection.between(state.doc.resolve(from), state.doc.resolve(to)))) },
    type(text: string) { for (const c of text) ed.run((s, d) => (d?.(s.tr.insertText(c)), true)) },
    find(text: string) {
      let found = -1
      state.doc.descendants((x, pos) => { if (found < 0 && x.isText && x.text?.includes(text)) found = pos + x.text.indexOf(text) })
      if (found < 0) throw new Error(`No "${text}"`)
      return found
    },
  }
  return ed
}
const enter = chainCommands(newlineInCode, splitListItem(node('listItem')), createParagraphNear, liftEmptyBlock, splitBlock)
const back: Command = chainCommands(deleteSelection, joinBackward, selectNodeBackward, (s, d) => {
  if (!s.selection.empty || !s.selection.$from.parentOffset) return false
  d?.(s.tr.delete(s.selection.from - 1, s.selection.from))
  return true
})
/** Each block with its changes, for reading a failure. */
const outline = (doc: Node) => {
  const lines: string[] = []
  doc.descendants((x, pos) => { if (x.isBlock) lines.push(`${pos} ${x.type.name} ${x.isTextblock ? x.content : ''} ${JSON.stringify((x.attrs.changes as { id: string; kind: string }[] | null)?.map((c) => `${c.kind}:${c.id[0]}${c.id.split('|')[2]}`) ?? '')}`) })
  return lines.join('\n')
}
const text = (doc: Node) => doc.textBetween(0, doc.content.size, '\n')

describe('one change at a time', () => {
  test('typing joins into one change, and replacing keeps the old word', () => {
    const e = editor()
    const pos = e.find('ten days')
    e.select(pos, pos + 3)
    e.type('five')
    const ids = new Set<unknown>()
    e.state.doc.descendants((x) => x.marks.forEach((k) => ids.add(k.attrs.id)))
    expect(ids.size).toBe(1)
    expect(text(settled(e.state.doc, true))).toContain('within five days')
    expect(settled(e.state.doc, false).eq(start())).toBe(true)
  })
  test('two people keep their own changes', () => {
    const e = editor()
    e.select(e.find('sends') + 5)
    e.type(' blue')
    e.who = 'Suresh Kumar'
    e.type(' wall')
    const suresh = new Set<string>()
    e.state.doc.descendants((x) => x.marks.forEach((k) => String(k.attrs.id).startsWith('Suresh') && suresh.add(String(k.attrs.id))))
    const tr = settle(e.state.tr, false, suresh)
    expect(text(settled(tr.doc, true))).toContain('sends blue tiles')
  })
  test('accepting one formatting change leaves the others open', () => {
    const e = editor()
    for (const word of ['workshop', 'Breakages']) {
      e.select(e.find(word), e.find(word) + word.length)
      e.run(toggleMark(mark('bold')))
    }
    const first = e.state.doc.nodeAt(e.find('workshop'))?.marks.find((k) => k.type.name === 'restyled')?.attrs.id as string
    const tr = settle(e.state.tr, true, new Set([first]))
    expect(tr.doc.nodeAt(e.find('Breakages'))?.marks.map((k) => k.type.name)).toContain('restyled')
    expect(settled(tr.doc, false).nodeAt(e.find('workshop'))?.marks.map((k) => k.type.name)).toEqual(['bold'])
  })
  test('bold and back again is no change', () => {
    const e = editor()
    e.select(e.find('workshop'), e.find('workshop') + 8)
    e.run(toggleMark(mark('bold')))
    e.run(toggleMark(mark('bold')))
    expect(e.state.doc.eq(start())).toBe(true)
  })
  test('Enter, and Backspace straight after, leave nothing behind', () => {
    const e = editor()
    e.select(e.find('sends'))
    e.run(enter)
    expect(e.state.doc.childCount).toBe(start().childCount + 1)
    e.run(back)
    expect(e.state.doc.eq(start())).toBe(true)
  })
  test('rows, columns and whole tables', () => {
    for (const command of [addRowAfter, addColumnAfter, deleteRow, deleteColumn, deleteTable] as Command[]) {
      const plain = editor()
      let state = plain.state.apply(plain.state.tr.setSelection(TextSelection.create(plain.state.doc, plain.find('Kinta'))))
      command(state, (tr) => { state = state.apply(tr) })
      const e = editor()
      e.select(e.find('Kinta'))
      e.run(command)
      expect(settled(e.state.doc, true).toJSON()).toEqual(state.doc.toJSON())
      expect(settled(e.state.doc, false).toJSON()).toEqual(start().toJSON())
    }
  })
})

describe('comparing versions', () => {
  const next = node('doc').create(null, [start().child(0), p('The workshop sends blue tiles within ten days.'), p('A new line.'), ...start().content.content.slice(3)])
  test('shows both sides, and gives back either one', () => {
    const seen = compare(start(), next)
    expect(text(settled(seen, true))).toBe(text(next))
    expect(text(settled(seen, false))).toBe(text(start()))
  })
  test('finds nothing between two copies', () => expect(compare(start(), start()).eq(start())).toBe(true))
})

/** The same small random numbers every time. */
const random = (seed: number) => () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff
  return seed / 0x7fffffff
}

describe('any mix of edits', () => {
  const commands: Record<string, Command> = {
    enter,
    back,
    forward: chainCommands(deleteSelection, joinForward),
    bold: toggleMark(mark('bold')),
    italic: toggleMark(mark('italic')),
    heading: setBlockType(node('heading'), { level: 3 }),
    plain: setBlockType(node('paragraph')),
    code: setBlockType(node('codeBlock')),
    bullets: wrapInList(node('bulletList')),
    quote: wrapIn(node('blockquote')),
    lift: liftListItem(node('listItem')),
    sink: sinkListItem(node('listItem')),
    rule: (s, d) => (d?.(s.tr.replaceSelectionWith(node('horizontalRule').create())), true),
    row: addRowAfter,
    column: addColumnAfter,
    lessRow: deleteRow,
    lessColumn: deleteColumn,
    merge: mergeCells,
    paste: (s, d) => (d?.(s.tr.replaceSelection(new Slice(Fragment.from([p('First line'), p('middle'), p('last')]), 1, 1))), true),
    pasteList: (s, d) => (d?.(s.tr.replaceSelection(new Slice(Fragment.from(node('bulletList').create(null, [li(p('one')), li(p('two'))])), 3, 3))), true),
  }
  const names = Object.keys(commands)

  // Set REVIEW_SEED to try other edits than usual.
  const first = Number(process.env.REVIEW_SEED ?? 1)
  test('rejecting everything always brings back the start, and accepting leaves no marks', () => {
    for (let seed = first; seed < first + 400; seed++) {
      const next = random(seed)
      const pick = (max: number) => Math.floor(next() * max)
      const begin = start()
      const e = editor(begin)
      const done: string[] = []
      for (let i = 0; i < 8; i++) {
        const from = pick(e.state.doc.content.size)
        const to = next() < 0.5 ? from : Math.min(e.state.doc.content.size, from + pick(60))
        e.who = next() < 0.6 ? 'Aisyah Rahman' : 'Suresh Kumar'
        e.select(from, to)
        const name = next() < 0.35 ? 'type' : (names[pick(names.length)] as string)
        done.push(`${name}@${e.state.selection.from}-${e.state.selection.to}`)
        const old = e.state.doc
        if (name === 'type') e.type('new')
        else e.run(commands[name] as Command)
        e.state.doc.check()
        const rejected = settled(e.state.doc, false)
        const accepted = settled(e.state.doc, true)
        accepted.check()
        const left = /"type":"(added|removed|restyled)"|"kind"/.test(JSON.stringify(accepted.toJSON()))
        if (rejected.eq(begin) && !left) continue
        const say = `seed ${seed}: ${done.join(', ')}\n${outline(old)}\n---\n${outline(e.state.doc)}\n---\n`
        expect(left, say).toBe(false)
        expect(rejected.toString(), say).toBe(begin.toString())
        expect(rejected.toJSON(), say).toEqual(begin.toJSON())
      }
    }
  }, 60_000)

  test('accepting one edit gives what the edit would have done', () => {
    let same = 0
    const off: string[] = []
    for (let seed = 1; seed <= 1000; seed++) {
      const next = random(seed * 7)
      const from = Math.floor(next() * start().content.size)
      const to = next() < 0.4 ? from : Math.min(start().content.size, from + Math.floor(next() * 60))
      const name = names[Math.floor(next() * names.length)] as string
      const e = editor()
      e.select(from, to)
      let state = e.state
      commands[name]?.(state, (tr) => { state = state.apply(tr) })
      const range = `${name}@${e.state.selection.from}-${e.state.selection.to}`
      e.run(commands[name] as Command)
      if (text(settled(e.state.doc, true)).replace(/\n+/g, '\n').trim() === text(state.doc).replace(/\n+/g, '\n').trim()) same++
      else off.push(range)
    }
    expect(off.slice(0, 12), `${off.length} of ${same + off.length} differ`).toEqual([])
  })
})
