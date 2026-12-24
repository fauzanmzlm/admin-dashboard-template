import type { Mark, Node } from '@tiptap/pm/model'

/**
 * What a tracked change says about a whole block. Text carries the marks `added`, `removed` and `restyled` instead.
 * - `added` and `removed`: the whole block, such as a picture, a table or a row.
 * - `split` and `join`: only the line break before this block is new, or taken out.
 * - `restyled`: another kind of block, or another alignment. `was` holds the old one.
 * - `layout`: anything else, such as turning lines into a list. The first block of the group holds what was there.
 */
type Simple<K> = { id: string; kind: K }
export type Was = { type: string; attrs: Record<string, unknown> }
export type BlockChange = Simple<'added'> | Simple<'removed'> | Simple<'split'> | Simple<'join'> | (Simple<'restyled'> & { was: Was }) | (Simple<'layout'> & { was?: unknown[]; /** The words in the group right after the change, to notice later edits. */ words?: string })

export const changesOf = (node: Node): BlockChange[] => (node.attrs.changes as BlockChange[] | null) ?? []
export const withChanges = (node: Node, changes: BlockChange[]) => ({ ...node.attrs, changes: changes.length ? changes : null })
export const findChange = <K extends BlockChange['kind']>(node: Node, kind: K) => changesOf(node).find((c): c is Extract<BlockChange, { kind: K }> => c.kind === kind)

/** Marks that belong to reviewing, not to how the text looks. */
export const reviewMarks = new Set(['added', 'removed', 'restyled', 'comment'])
export const looks = (marks: readonly Mark[]) => marks.filter((m) => !reviewMarks.has(m.type.name))
export const idOf = (marks: readonly Mark[], name: string) => marks.find((m) => m.type.name === name)?.attrs.id as string | undefined

let count = 0
/** An id also says who made the change and when, so a saved document needs nothing else beside it. */
export const newId = (who: string, at: Date) => `${who}|${at.toISOString()}|${(count++).toString(36)}`
export const readId = (id: string) => {
  const [who = '', at = ''] = id.split('|')
  return { who, at }
}
export const isBy = (id: string | undefined, who: string) => id !== undefined && readId(id).who === who

/** Cells keep what is inside them, so a line break never reaches across one. */
const walls = (doc: Node, pos: number) => {
  const $pos = doc.resolve(pos)
  for (let d = $pos.depth; d > 0; d--) if ($pos.node(d).type.spec.isolating || $pos.node(d).type.spec.tableRole) return $pos.before(d)
  return -1
}

/** Where the text block before this one ends, if a line break is all that sits between them. */
export function endBefore(doc: Node, pos: number): number | undefined {
  let end: number | undefined
  let blocked = false
  doc.nodesBetween(0, pos, (node, at) => {
    if (at >= pos) return false
    if (node.isTextblock) {
      end = at + node.nodeSize - 1
      blocked = false
      return false
    }
    if (node.isBlock && node.isLeaf) blocked = true
    return true
  })
  return end === undefined || blocked || walls(doc, end) !== walls(doc, pos + 1) ? undefined : end
}

/** The words without what is only suggested. */
export function firmText(nodes: readonly Node[]) {
  let text = ''
  for (const top of nodes) top.descendants((node) => void (node.isText && !idOf(node.marks, 'added') && (text += node.text)))
  return text
}
