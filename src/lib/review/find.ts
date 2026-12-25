import { Extension } from '@tiptap/core'
import type { Node } from '@tiptap/pm/model'
import { type EditorState, Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { tr } from '@/lib/i18n'

export type Match = { from: number; to: number }
type Finding = { query: string; at: number; matches: Match[] }
const key = new PluginKey<Finding>('find')
const plain = (text: string) => text.toLowerCase()

/** Finds words in what people read, so crossed-out words don't count. */
export function findAll(doc: Node, query: string): Match[] {
  const found: Match[] = []
  if (!query) return found
  doc.descendants((block, start) => {
    if (!block.isTextblock) return true
    let text = ''
    const places: number[] = []
    block.forEach((child, offset) => {
      if (child.marks.some((m) => m.type.name === 'removed')) return
      const words = child.text ?? '\u0000'
      for (let i = 0; i < words.length; i++) places.push(start + 1 + offset + i)
      text += words
    })
    for (let i = plain(text).indexOf(plain(query)); i >= 0; i = plain(text).indexOf(plain(query), i + query.length)) found.push({ from: places[i] ?? 0, to: (places[i + query.length - 1] ?? 0) + 1 })
    return false
  })
  return found
}

export const finding = (state: EditorState) => key.getState(state) ?? { query: '', at: 0, matches: [] }
/** Pass to `tr.setMeta(...)` to look for something else, or to move to another match. */
export const lookFor = (next: { query?: string; at?: number }) => [key, next] as const

export const Find = Extension.create({
  name: tr('find'),
  addProseMirrorPlugins: () => [
    new Plugin<Finding>({
      key,
      state: {
        init: () => ({ query: '', at: 0, matches: [] }),
        apply(tr, old, _, state) {
          const next = tr.getMeta(key) as { query?: string; at?: number } | undefined
          if (!next && !tr.docChanged) return old
          const query = next?.query ?? old.query
          const matches = findAll(state.doc, query)
          const at = next?.at ?? (next?.query === undefined ? old.at : 0)
          return { query, matches, at: matches.length ? ((at % matches.length) + matches.length) % matches.length : 0 }
        },
      },
      props: {
        decorations(state) {
          const { matches, at } = finding(state)
          return DecorationSet.create(state.doc, matches.map((m, i) => Decoration.inline(m.from, m.to, { class: i === at ? 'found found-here' : 'found' })))
        },
      },
    }),
  ],
})
