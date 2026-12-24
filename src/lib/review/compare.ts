import type { Node } from '@tiptap/pm/model'
import { withChanges } from './marks'
import { clean } from './track'

type Step<T> = { old?: T; next?: T }

/** Lines two lists up, keeping as much as possible in both. */
export function align<T>(old: readonly T[], next: readonly T[], same: (a: T, b: T) => boolean): Step<T>[] {
  const table = Array.from({ length: old.length + 1 }, () => new Uint32Array(next.length + 1))
  const at = (i: number, j: number) => table[i]?.[j] ?? 0
  for (let i = old.length - 1; i >= 0; i--)
    for (let j = next.length - 1; j >= 0; j--) (table[i] as Uint32Array)[j] = same(old[i] as T, next[j] as T) ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1))
  const steps: Step<T>[] = []
  let [i, j] = [0, 0]
  while (i < old.length || j < next.length) {
    if (i < old.length && j < next.length && same(old[i] as T, next[j] as T)) steps.push({ old: old[i++], next: next[j++] })
    else if (j >= next.length || (i < old.length && at(i + 1, j) >= at(i, j + 1))) steps.push({ old: old[i++] })
    else steps.push({ next: next[j++] })
  }
  return steps
}

const words = (node: Node) => {
  const parts: Node[] = []
  node.forEach((child) => {
    if (child.isText) for (const word of child.text?.match(/\s+|[^\s]+/g) ?? []) parts.push(child.type.schema.text(word, child.marks))
    else parts.push(child)
  })
  return parts
}
const key = (id: string) => ({ id })
/** Marks a whole block, and the words in it. */
function whole(node: Node, kind: 'added' | 'removed', id: string, outer = true): Node {
  const mark = node.type.schema.marks[kind]
  if (node.isInline) return mark ? node.mark(mark.create(key(id)).addToSet(node.marks)) : node
  const content = node.isLeaf ? node.content : fragment(node, node.content.content.map((child) => whole(child, kind, id, false)))
  return node.type.create(outer && 'changes' in node.attrs ? withChanges(node, [{ id, kind }]) : node.attrs, content, node.marks)
}

/** One document that shows what was taken out of `old` and what is new in `next`. Settle both first. Comments don't count. */
export const compare = (old: Node, next: Node) => merge(old.copy(clean(old.content)), next.copy(clean(next.content)), 'Compare||0')

function merge(old: Node, next: Node, id: string): Node {
  const { added, removed } = next.type.schema.marks
  if (!added || !removed) return next
  if (next.isTextblock) {
    const out = align(words(old), words(next), (a, b) => a.eq(b)).map((s) => (s.next && s.old ? s.next : s.next ? s.next.mark(added.create(key(id)).addToSet(s.next.marks)) : (s.old as Node).mark(removed.create(key(id)).addToSet((s.old as Node).marks))))
    return next.copy(fragment(next, out))
  }
  if (next.isLeaf) return next
  const steps = align(old.content.content, next.content.content, (a, b) => a.eq(b))
  const out: Node[] = []
  for (let i = 0; i < steps.length; ) {
    const step = steps[i] as Step<Node>
    if (step.old && step.next) {
      out.push(step.next)
      i++
      continue
    }
    // A run of differences: blocks of one kind are compared inside, in order.
    const gone: Node[] = []
    const came: Node[] = []
    for (; i < steps.length && !(steps[i]?.old && steps[i]?.next); i++) {
      const s = steps[i]
      if (s?.old) gone.push(s.old)
      if (s?.next) came.push(s.next)
    }
    for (const pair of align(gone, came, alike)) out.push(pair.old && pair.next ? merge(pair.old, pair.next, id) : pair.next ? whole(pair.next, 'added', id) : whole(pair.old as Node, 'removed', id))
  }
  return next.copy(fragment(next, out))
}

const fragment = (like: Node, nodes: Node[]) => nodes.reduce((all, node) => all.addToEnd(node), like.content.cut(0, 0))

/** Close enough to show as one block with changes in it. */
function alike(a: Node, b: Node) {
  if (a.type !== b.type || a.isLeaf) return false
  const [x, y] = [a, b].map((n) => new Set(n.textContent.toLowerCase().match(/\p{L}+/gu)))
  if (!x?.size || !y?.size) return x?.size === y?.size
  return [...x].filter((w) => y.has(w)).length / Math.max(x.size, y.size) > 0.3
}
