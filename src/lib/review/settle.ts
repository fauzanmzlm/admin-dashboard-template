import type { Node } from '@tiptap/pm/model'
import { Transform } from '@tiptap/pm/transform'
import { type BlockChange, changesOf, endBefore, findChange, firmText, looks, withChanges } from './marks'

/** Takes a whole block out, and the list or quote around it when nothing else is in there. */
function drop(tr: Transform, pos: number) {
  let $pos = tr.doc.resolve(pos)
  let end = pos + (tr.doc.nodeAt(pos)?.nodeSize ?? 0)
  while ($pos.depth && $pos.parent.childCount === 1 && !/cell/.test(String($pos.parent.type.spec.tableRole))) {
    pos = $pos.before()
    end = $pos.after()
    $pos = tr.doc.resolve(pos)
  }
  const { paragraph } = tr.doc.type.schema.nodes
  if ($pos.parent.childCount === 1 && paragraph) tr.replaceWith(pos, end, paragraph.create())
  else tr.delete(pos, end)
}

const setChanges = (tr: Transform, pos: number, node: Node, changes: BlockChange[]) => tr.setNodeAttribute(pos, 'changes', withChanges(node, changes).changes)

/** Accepts or rejects the given changes, or every one without `ids`. */
export function settle<T extends Transform>(tr: T, accept: boolean, ids?: Set<string>): T {
  const { schema } = tr.doc.type
  const { added, removed, restyled } = schema.marks
  const mine = (id: unknown) => typeof id === 'string' && (!ids || ids.has(id))
  const blocks = (test: (node: Node) => boolean) => {
    const found: number[] = []
    tr.doc.descendants((node, pos) => {
      if (node.isInline) return false
      if (test(node)) found.push(pos)
      return true
    })
    return found.reverse()
  }

  // Copies first: rejecting one brings back everything it replaced, with whatever was put in between since.
  for (;;) {
    let group: { id: string; from: number; to: number; was?: unknown[]; at: [number, Node][] } | undefined
    tr.doc.forEach((node, pos) => {
      const c = findChange(node, 'layout')
      if (!c || !mine(c.id) || (group && group.id !== c.id)) return
      group ??= { id: c.id, from: pos, to: pos, at: [] }
      group.to = pos + node.nodeSize
      group.was ??= c.was
      group.at.push([pos, node])
    })
    if (!group) break
    if (!accept && group.was) tr.replaceWith(group.from, group.to, group.was.map((json) => schema.nodeFromJSON(json)))
    else for (const [pos, node] of group.at) setChanges(tr, pos, node, changesOf(node).filter((c) => c.kind !== 'layout'))
  }
  // Someone may have put a copied block inside another one since.
  for (const pos of blocks((n) => mine(findChange(n, 'layout')?.id))) {
    const node = tr.doc.nodeAt(pos)
    if (node) setChanges(tr, pos, node, changesOf(node).filter((c) => c.kind !== 'layout'))
  }

  for (const pos of blocks((n) => mine(findChange(n, 'restyled')?.id))) {
    const node = tr.doc.nodeAt(pos)
    const change = node && findChange(node, 'restyled')
    if (!node || !change) continue
    const rest = changesOf(node).filter((c) => c !== change)
    if (accept) setChanges(tr, pos, node, rest)
    else tr.setNodeMarkup(pos, schema.nodes[change.was.type], { ...change.was.attrs, changes: rest.length ? rest : null })
  }

  const texts: [number, Node][] = []
  tr.doc.descendants((node, pos) => void (node.isInline && texts.push([pos, node])))
  for (const [pos, node] of texts.reverse()) {
    const end = pos + node.nodeSize
    const has = (type: typeof added) => type && node.marks.find((m) => m.type === type && mine(m.attrs.id))
    if (has(accept ? removed : added)) {
      tr.delete(pos, end)
      continue
    }
    for (const type of [added, removed]) if (type && has(type)) tr.removeMark(pos, end, type)
    const change = has(restyled)
    if (!change || !restyled) continue
    tr.removeMark(pos, end, restyled)
    if (accept) continue
    for (const m of looks(node.marks)) tr.removeMark(pos, end, m)
    for (const m of change.attrs.was as unknown[]) tr.addMark(pos, end, schema.markFromJSON(m))
  }

  const steps = tr.steps.length
  for (const old of blocks((n) => changesOf(n).some((c) => (c.kind === 'added' || c.kind === 'removed') && mine(c.id)))) {
    // Taking out the last item takes the list around it too, which may be next in line here.
    const { pos, deletedAfter } = tr.mapping.slice(steps).mapResult(old)
    const node = deletedAfter ? null : tr.doc.nodeAt(pos)
    if (!node) continue
    if (changesOf(node).some((c) => c.kind === (accept ? 'removed' : 'added') && mine(c.id))) drop(tr, pos)
    else setChanges(tr, pos, node, changesOf(node).filter((c) => !((c.kind === 'added' || c.kind === 'removed') && mine(c.id))))
  }

  for (const pos of blocks((n) => changesOf(n).some((c) => (c.kind === 'split' || c.kind === 'join') && mine(c.id)))) {
    const node = tr.doc.nodeAt(pos)
    if (!node) continue
    const before = endBefore(tr.doc, pos)
    const joins = changesOf(node).some((c) => c.kind === (accept ? 'join' : 'split') && mine(c.id))
    setChanges(tr, pos, node, changesOf(node).filter((c) => !((c.kind === 'split' || c.kind === 'join') && mine(c.id))))
    if (before === undefined || !joins) continue
    // Bold text can't move into a code block as it is.
    const into = tr.doc.resolve(before).parent.type
    const clearing = tr.steps.length
    tr.clearIncompatible(pos, into)
    const start = tr.mapping.slice(clearing).map(pos + 1, -1)
    tr.delete(before, start)
  }
  return tr
}

export const settled = (doc: Node, accept: boolean) => settle(new Transform(doc), accept).doc

/** True when rejecting would also take out words that were written, or accepted, after the change. */
export function losesWords(doc: Node, ids?: Set<string>) {
  const groups = new Map<string, { words?: string; nodes: Node[] }>()
  doc.forEach((node) => {
    const c = findChange(node, 'layout')
    if (!c || (ids && !ids.has(c.id))) return
    const g = groups.get(c.id) ?? { nodes: [] }
    g.words ??= c.words
    g.nodes.push(node)
    groups.set(c.id, g)
  })
  return [...groups.values()].some((g) => g.words !== undefined && firmText(g.nodes) !== g.words)
}
