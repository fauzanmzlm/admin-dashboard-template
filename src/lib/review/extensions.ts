import { Extension, Mark, mergeAttributes } from '@tiptap/core'
import { Highlight } from '@tiptap/extension-highlight'
import { Image } from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { TextAlign } from '@tiptap/extension-text-align'
import { type Fragment, Slice } from '@tiptap/pm/model'
import { Plugin, TextSelection } from '@tiptap/pm/state'
import { StarterKit } from '@tiptap/starter-kit'
import { tr } from '@/lib/i18n'
import { changesOf, readId } from './marks'
import { clean, suggest } from './track'

const colour = (id: unknown, people: string[]) => String((Math.max(0, people.indexOf(readId(String(id)).who)) % 4) + 1)

const reviewMark = (name: string, tag: string, people: string[], more?: Record<string, { default: unknown }>) =>
  Mark.create({
    name,
    inclusive: false,
    // Other marks may sit on the same words.
    excludes: name === 'comment' ? '' : name,
    addAttributes: () => ({
      id: { default: null, parseHTML: (el: HTMLElement) => el.dataset.id ?? null, renderHTML: ({ id }: { id: string }) => ({ 'data-id': id, 'data-person': colour(id, people) }) },
      ...Object.fromEntries(Object.entries(more ?? {}).map(([key, { default: start }]) => [key, { default: start, parseHTML: (el: HTMLElement) => JSON.parse(el.dataset[key] ?? 'null') ?? start, renderHTML: (a: Record<string, unknown>) => ({ [`data-${key}`]: JSON.stringify(a[key]) }) }])),
    }),
    // Before plain strike-through, which also reads <del>.
    parseHTML: () => [{ tag: `${tag}[data-id]`, priority: 100 }],
    renderHTML: ({ HTMLAttributes }) => [tag, mergeAttributes(HTMLAttributes), 0],
  })

const blocks = ['paragraph', 'heading', 'codeBlock', 'blockquote', 'bulletList', 'orderedList', 'listItem', 'horizontalRule', 'image', 'table', 'tableRow', 'tableCell', 'tableHeader']

type Options = {
  /** Everyone who can change the text. Their place in the list picks their colour. */
  people?: string[]
  /** Read on every edit. Gives the person whose edits are suggestions, or nothing when edits count at once. */
  author?: () => string | undefined
  now?: () => Date
}

/** Everything a document with tracked changes and comments can hold. */
export const reviewExtensions = ({ people = [], author, now = () => new Date() }: Options = {}) => [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, defaultProtocol: 'https' }, trailingNode: false }),
  TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['start', 'center', 'end'], defaultAlignment: null }),
  Highlight,
  Image.configure({ allowBase64: true }),
  TableKit.configure({ table: { resizable: false } }),
  reviewMark('added', 'ins', people),
  reviewMark('removed', 'del', people),
  reviewMark('restyled', 'u-restyled', people, { was: { default: [] } }),
  reviewMark('comment', 'u-comment', people),
  Extension.create({
    name: tr('review'),
    addGlobalAttributes: () => [
      {
        types: blocks,
        attributes: {
          changes: {
            default: null,
            keepOnSplit: false,
            parseHTML: (el) => JSON.parse(el.dataset.changes ?? 'null') as unknown,
            renderHTML: ({ changes }: { changes?: { id: string; kind: string }[] | null }) => {
              const last = changes?.at(-1)
              return last ? { 'data-changes': JSON.stringify(changes), 'data-kind': [...new Set(changes?.map((c) => c.kind))].join(' '), 'data-id': last.id, 'data-person': colour(last.id, people) } : {}
            },
          },
        },
      },
    ],
    dispatchTransaction({ transaction, next }) {
      const who = author?.()
      const skip = !who || !transaction.docChanged || transaction.getMeta('history$') || transaction.getMeta('settled')
      next(skip ? transaction : suggest(this.editor.state, transaction, { who, at: now() }))
    },
    addProseMirrorPlugins: () => [
      new Plugin({
        props: {
          transformPasted: (slice) => new Slice(clean(withoutRemoved(slice.content)), slice.openStart, slice.openEnd),
          // Crossed-out text is already gone for the person deleting, so step over it.
          handleKeyDown(view, event) {
            const { selection, doc, tr } = view.state
            const back = event.key === 'Backspace'
            if (!author?.() || !selection.empty || (!back && event.key !== 'Delete')) return false
            let pos = selection.from
            for (;;) {
              const next = back ? doc.resolve(pos).nodeBefore : doc.resolve(pos).nodeAfter
              if (!next?.marks.some((m) => m.type.name === 'removed')) break
              pos += back ? -next.nodeSize : next.nodeSize
            }
            if (pos !== selection.from) view.dispatch(tr.setSelection(TextSelection.create(doc, pos)))
            return false
          },
        },
      }),
    ],
  }),
]

function withoutRemoved(content: Fragment): Fragment {
  let out = content
  for (let i = out.childCount - 1; i >= 0; i--) {
    const node = out.child(i)
    if (node.isText && node.marks.some((m) => m.type.name === 'removed')) out = out.cut(0, before(out, i)).append(out.cut(before(out, i) + node.nodeSize))
    else if (!node.isText) out = out.replaceChild(i, changesOf(node).length ? node.type.create({ ...node.attrs, changes: null }, withoutRemoved(node.content), node.marks) : node.copy(withoutRemoved(node.content)))
  }
  return out
}
const before = (content: Fragment, index: number) => {
  let pos = 0
  for (let i = 0; i < index; i++) pos += content.child(i).nodeSize
  return pos
}
