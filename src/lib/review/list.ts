import type { Mark, Node } from '@tiptap/pm/model'
import { tr } from '@/lib/i18n'
import { changesOf, looks, readId } from './marks'

export type Change = { id: string; who: string; at: string; /** Where it starts in the document. */ pos: number; added: string; removed: string; /** Everything that isn't words, such as "Made bold". */ notes: string[] }

const markNames: Record<string, string> = { bold: 'bold', italic: 'italic', underline: 'underlined', strike: tr('struck through'), code: 'code', highlight: 'highlighted', link: tr('a link') }
const blockNames: Record<string, string> = { paragraph: 'line', heading: tr('heading'), codeBlock: tr('code block'), blockquote: 'quote', bulletList: 'list', orderedList: tr('numbered list'), listItem: tr('list item'), horizontalRule: tr('dividing line'), image: 'picture', table: 'table', tableRow: 'row', tableCell: 'column', tableHeader: 'column' }
const sides: Record<string, string> = { center: tr('Centred'), end: tr('Moved to the end side'), start: tr('Moved to the start side') }

function restyled(now: readonly Mark[], was: { type: string }[]) {
  const names = now.map((m) => m.type.name)
  const before = was.map((m) => m.type)
  return [
    ...names.filter((n) => !before.includes(n)).map((n) => tr('Made {markNames}', { markNames: markNames[n] ?? n })),
    ...before.filter((n) => !names.includes(n)).map((n) => tr('No longer {markNames}', { markNames: markNames[n] ?? n })),
    ...(names.includes('link') && before.includes('link') ? [tr('Changed where the link goes')] : []),
  ]
}

function reblocked(node: Node, was: { type: string; attrs: Record<string, unknown> }) {
  const notes: string[] = []
  if (node.type.name !== was.type || node.attrs.level !== was.attrs.level) notes.push(node.type.name === 'heading' ? tr('Made a heading {level}', { level: String(node.attrs.level) }) : node.type.name === 'paragraph' ? tr('Made plain text') : tr('Made a {blockNames}', { blockNames: blockNames[node.type.name] ?? 'block' }))
  const side = String(node.attrs.textAlign ?? 'start')
  if (side !== String(was.attrs.textAlign ?? 'start')) notes.push(sides[side] ?? tr('Moved'))
  return notes
}

/** Every open change, in the order of the document. */
export function listChanges(doc: Node): Change[] {
  const all = new Map<string, Change>()
  const get = (id: string, pos: number) => {
    const found = all.get(id)
    if (found) return found
    const made: Change = { id, ...readId(id), pos, added: '', removed: '', notes: [] }
    all.set(id, made)
    return made
  }
  const note = (c: Change, words: string) => void (c.notes.includes(words) || c.notes.push(words))
  let block = -1
  const last = new Map<string, number>()
  doc.descendants((node, pos) => {
    if (node.isInline) {
      for (const mark of node.marks) {
        const id = mark.attrs.id as string
        const { name } = mark.type
        if (name === 'restyled') for (const n of restyled(looks(node.marks), mark.attrs.was as { type: string }[])) note(get(id, pos), n)
        if (name !== 'added' && name !== 'removed') continue
        const c = get(id, pos)
        const key = `${name}${id}`
        // Words from two lines need a space between them.
        c[name] += `${last.has(key) && last.get(key) !== block ? ' ' : ''}${node.text ?? ''}`
        last.set(key, block)
      }
      return false
    }
    if (node.isTextblock) block = pos
    for (const change of changesOf(node)) {
      const c = get(change.id, pos)
      const name = blockNames[node.type.name] ?? 'block'
      if (change.kind === 'added' && !(node.isTextblock && node.content.size)) note(c, tr('New {name}', { name }))
      if (change.kind === 'removed') {
        if (node.isTextblock && node.content.size) c.removed += `${c.removed ? ' ' : ''}${node.textContent}`
        else note(c, tr('Took out a {name}', { name }))
      }
      if (change.kind === 'split') note(c, tr('New line'))
      if (change.kind === 'join') note(c, tr('Joined two lines'))
      if (change.kind === 'restyled') for (const n of reblocked(node, change.was)) note(c, n)
      if (change.kind === 'layout') note(c, tr('Changed the layout'))
    }
    return true
  })
  return [...all.values()]
}

/** Comment ids that still have words in the document, with where they start. */
export function commentPlaces(doc: Node) {
  const places = new Map<string, number>()
  doc.descendants((node, pos) => {
    for (const m of node.marks) if (m.type.name === 'comment' && !places.has(m.attrs.id as string)) places.set(m.attrs.id as string, pos)
  })
  return places
}
