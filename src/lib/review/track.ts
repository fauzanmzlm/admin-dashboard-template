import { Fragment, type Mark, type Node, Slice } from '@tiptap/pm/model'
import { type EditorState, NodeSelection, Selection, TextSelection, type Transaction } from '@tiptap/pm/state'
import { AddMarkStep, AttrStep, RemoveMarkStep, ReplaceAroundStep, ReplaceStep } from '@tiptap/pm/transform'
import { type BlockChange, changesOf, endBefore, findChange, firmText, idOf, isBy, looks, newId, reviewMarks, withChanges } from './marks'

class CannotFollow extends Error {}
type Author = { who: string; at: Date }

const setChanges = (tr: Transaction, pos: number, changes: BlockChange[]) => {
  const node = tr.doc.nodeAt(pos)
  if (node) tr.setNodeAttribute(pos, 'changes', withChanges(node, changes).changes)
}

/** True inside a block this person added as a whole. */
function insideOwn(doc: Node, pos: number, who: string) {
  const $pos = doc.resolve(pos)
  for (let d = $pos.depth; d > 0; d--) if (isBy(findChange($pos.node(d), 'added')?.id, who)) return true
  return false
}

function insideNew(doc: Node, pos: number) {
  const $pos = doc.resolve(pos)
  for (let d = $pos.depth; d > 0; d--) if (findChange($pos.node(d), 'added')) return true
  return false
}

/** Writing on from one's own change continues that change, instead of starting one for each letter. */
function idNear(doc: Node, from: number, to: number, who: string): string | undefined {
  const near: (string | undefined)[] = []
  for (const node of [doc.resolve(from).nodeBefore, doc.resolve(to).nodeAfter])
    if (node?.isInline) near.push(idOf(node.marks, 'added'), idOf(node.marks, 'removed'))
  const block = doc.resolve(from).parent
  if (block.isTextblock && !doc.resolve(from).parentOffset) near.push(...changesOf(block).filter((c) => c.kind === 'split').map((c) => c.id))
  return near.find((id) => isBy(id, who))
}

/** Copies must not bring the review marks of the place they came from. */
export function clean(content: Fragment, keepComments = false): Fragment {
  const out: Node[] = []
  content.forEach((node) => {
    const marks = node.marks.filter((m) => !reviewMarks.has(m.type.name) || (keepComments && m.type.name === 'comment'))
    if (node.isText) return void out.push(node.mark(marks))
    out.push(node.type.create('changes' in node.attrs ? { ...node.attrs, changes: null } : node.attrs, clean(node.content, keepComments), marks))
  })
  return Fragment.from(out)
}

/** Crosses out instead of taking away. What this person added themselves really goes. */
function strike(tr: Transaction, from: number, to: number, id: string, who: string, textOnly = false) {
  const { removed } = tr.doc.type.schema.marks
  if (!removed || from >= to) return
  const mark: [number, number][] = []
  const blocks: [number, BlockChange[]][] = []
  const gone: [number, number][] = []
  const breaks: number[] = []
  tr.doc.nodesBetween(from, to, (node, pos) => {
    const end = pos + node.nodeSize
    if (node.isInline) {
      const part: [number, number] = [Math.max(pos, from), Math.min(end, to)]
      if (isBy(idOf(node.marks, 'added'), who)) gone.push(part)
      else if (!idOf(node.marks, 'removed')) mark.push(part)
      return false
    }
    if (pos >= from && end <= to && !textOnly) {
      if ((isBy(findChange(node, 'added')?.id, who) || insideOwn(tr.doc, pos, who)) && !findChange(node, 'layout')) gone.push([pos, end])
      else if (!findChange(node, 'removed')) blocks.push([pos, [...changesOf(node), { id, kind: 'removed' }]])
      return false
    }
    if (node.type.spec.tableRole && node.type.spec.tableRole !== 'table' && pos >= from) throw new CannotFollow()
    if (node.isTextblock && pos >= from && end > to) {
      const before = endBefore(tr.doc, pos)
      if (before === undefined) return true
      if (isBy(findChange(node, 'split')?.id, who) && !findChange(node, 'join')) breaks.push(pos)
      else if (!findChange(node, 'join')) blocks.push([pos, [...changesOf(node), { id, kind: 'join' }]])
    }
    return true
  })
  for (const [a, b] of mark) tr.addMark(a, b, removed.create({ id }))
  for (const [pos, changes] of blocks) setChanges(tr, pos, changes)
  // From the end, so that earlier places stay right.
  const steps = tr.steps.length
  for (const [a, b] of gone.sort((x, y) => y[0] - x[0])) tr.delete(a, b)
  for (const pos of breaks.reverse()) {
    const now = tr.mapping.slice(steps).map(pos)
    const before = endBefore(tr.doc, now)
    const node = tr.doc.nodeAt(now)
    if (before === undefined || !node) continue
    // A copy must not get lost with the block that holds it, and older text must not move into a new block, or it would go when that block is rejected.
    const older = node.content.content.some((child) => !isBy(idOf(child.marks, 'added'), who))
    if (findChange(node, 'layout') || (older && insideNew(tr.doc, before))) setChanges(tr, now, [...changesOf(node), { id, kind: 'join' }])
    else tr.delete(before, now + 1)
  }
}

function markNew(tr: Transaction, from: number, to: number, id: string) {
  const { added } = tr.doc.type.schema.marks
  if (!added) return
  const texts: [number, number][] = []
  const blocks: [number, BlockChange[]][] = []
  const $from = tr.doc.resolve(from)
  const inText = $from.parent.isTextblock
  let done = 0
  tr.doc.nodesBetween(from, to, (node, pos) => {
    const end = pos + node.nodeSize
    if (node.isInline) {
      texts.push([Math.max(pos, from), Math.min(end, to)])
      return false
    }
    // Text in a new block is marked too, in case it later joins the line before.
    if (pos < from || pos < done) return true
    if (end <= to) {
      blocks.push([pos, [{ id, kind: 'added' }]])
      done = end
      return true
    }
    if (node.type.spec.tableRole) throw new CannotFollow()
    // Both halves of a new block are new, and both halves of a crossed-out one are crossed out. A copy covers both too.
    const depth = tr.doc.resolve(pos).depth + 1
    const half = depth <= $from.depth ? changesOf($from.node(depth)).flatMap((c): BlockChange[] => (c.kind === 'added' || c.kind === 'removed' ? [c] : c.kind === 'layout' ? [{ id: c.id, kind: 'layout' }] : [])) : []
    if (node.isTextblock) blocks.push([pos, inText || endBefore(tr.doc, pos) !== undefined ? [...half, { id, kind: 'split' }] : half])
    else if (half.length) blocks.push([pos, half])
    return true
  })
  for (const [a, b] of texts) tr.addMark(a, b, added.create({ id }))
  for (const [pos, changes] of blocks) setChanges(tr, pos, changes)
}

const sameMarks = (a: readonly Mark[], b: readonly Mark[]) => a.length === b.length && a.every((m) => b.some((n) => n.eq(m)))

function restyleText(tr: Transaction, from: number, to: number, step: AddMarkStep | RemoveMarkStep, author: Author, fresh: () => string) {
  const { schema } = tr.doc.type
  const { restyled } = schema.marks
  const act = () => (step instanceof AddMarkStep ? tr.addMark(from, to, step.mark) : tr.removeMark(from, to, step.mark))
  if (!restyled || reviewMarks.has(step.mark.type.name)) return void act()
  const parts: { from: number; to: number; was: readonly Mark[]; id?: string }[] = []
  tr.doc.nodesBetween(from, to, (node, pos) => {
    if (!node.isInline) return true
    const before = node.marks.find((m) => m.type === restyled)
    const was = before ? (before.attrs.was as unknown[]).map((m) => schema.markFromJSON(m)) : looks(node.marks)
    if (!isBy(idOf(node.marks, 'added'), author.who) ) parts.push({ from: Math.max(pos, from), to: Math.min(pos + node.nodeSize, to), was, id: before?.attrs.id as string | undefined })
    return false
  })
  act()
  const id = parts.find((p) => isBy(p.id, author.who))?.id ?? fresh()
  for (const p of parts) {
    const now = looks(tr.doc.nodeAt(p.from)?.marks ?? [])
    tr.removeMark(p.from, p.to, restyled)
    if (!sameMarks(now, p.was)) tr.addMark(p.from, p.to, restyled.create({ id, was: p.was.map((m) => m.toJSON() as unknown) }))
  }
}

const sameLook = (type: string, a: Record<string, unknown>, was: { type: string; attrs: Record<string, unknown> }) =>
  type === was.type && Object.keys({ ...a, ...was.attrs }).every((k) => k === 'changes' || JSON.stringify(a[k] ?? null) === JSON.stringify(was.attrs[k] ?? null))

function restyleBlock(tr: Transaction, pos: number, next: Node, author: Author, fresh: () => string) {
  const node = tr.doc.nodeAt(pos)
  if (!node?.isTextblock || !next.isTextblock || (node.type.spec.code ?? false) !== (next.type.spec.code ?? false)) throw new CannotFollow()
  const before = findChange(node, 'restyled')
  const { changes: _, ...attrs } = node.attrs
  const was = before?.was ?? { type: node.type.name, attrs }
  let changes: BlockChange[] = changesOf(node).filter((c) => c.kind !== 'restyled')
  const own = insideOwn(tr.doc, pos, author.who) || changes.some((c) => (c.kind === 'added' || c.kind === 'split') && isBy(c.id, author.who))
  if (!own && !sameLook(next.type.name, next.attrs, was)) changes = [...changes, { id: before && isBy(before.id, author.who) ? before.id : fresh(), kind: 'restyled', was }]
  tr.setNodeMarkup(pos, next.type, { ...next.attrs, changes: changes.length ? changes : null })
}

/** A copied block can end up inside another, such as a list. Its note then belongs to the new outer block. */
const withoutCopies = (content: Fragment): Fragment =>
  Fragment.from(content.content.map((node) => (node.isInline || node.isLeaf ? node : node.type.create(findChange(node, 'layout') ? withChanges(node, changesOf(node).filter((c) => c.kind !== 'layout')) : node.attrs, withoutCopies(node.content), node.marks))))

/** For anything the finer marks can't describe: keep a copy of the blocks as they were. */
function keepCopy(state: EditorState, plain: Transaction, author: Author) {
  const old = state.doc
  const next = plain.doc
  const least = Math.min(old.childCount, next.childCount)
  let a = 0
  while (a < least && old.child(a).eq(next.child(a))) a++
  let z = 0
  while (z < least - a && old.child(old.childCount - 1 - z).eq(next.child(next.childCount - 1 - z))) z++
  // A block has to be left to hold the copy.
  if (next.childCount - z <= a) {
    if (a > 0) a--
    else z--
  }
  // Groups that were already copied stay whole.
  const group = (i: number) => (i >= 0 && i < old.childCount ? findChange(old.child(i), 'layout')?.id : undefined)
  for (let i = a; i < old.childCount - z; i++) {
    const id = group(i)
    if (!id) continue
    for (let j = 0; j < a; j++) if (group(j) === id) [a, i] = [j, j]
    for (let j = old.childCount - 1; j >= old.childCount - z; j--) if (group(j) === id) z = old.childCount - 1 - j
  }
  const was: unknown[] = []
  let id: string | undefined
  for (let i = a; i < old.childCount - z; i++) {
    const node = old.child(i)
    const copied = findChange(node, 'layout')
    if (copied && isBy(copied.id, author.who)) id ??= copied.id
    if (copied?.was) was.push(...copied.was)
    else if (!copied) was.push(node.toJSON())
  }
  id ??= newId(author.who, author.at)
  const blocks: Node[] = []
  const words = firmText(next.content.content.slice(a, next.childCount - z))
  for (let i = a; i < next.childCount - z; i++) {
    const node = next.child(i)
    const rest = changesOf(node).filter((c) => c.kind !== 'layout')
    blocks.push(node.type.create(withChanges(node, [...rest, i === a ? { id, kind: 'layout', was, words } : { id, kind: 'layout' }]), withoutCopies(node.content), node.marks))
  }
  const start = (doc: Node, index: number) => {
    let pos = 0
    for (let i = 0; i < index; i++) pos += doc.child(i).nodeSize
    return pos
  }
  const tr = state.tr.replaceWith(start(old, a), start(old, old.childCount - z), blocks)
  return tr.setSelection(Selection.fromJSON(tr.doc, plain.selection.toJSON()))
}

function follow(state: EditorState, plain: Transaction, author: Author) {
  const tr = state.tr
  let made: string | undefined
  const fresh = () => (made ??= newId(author.who, author.at))
  // Crossed-out text stays, so places after it lie further on than in the plain result.
  let kept: { at: number; size: number }[] = []
  const place = (pos: number, after: boolean) => kept.reduce((p, k) => (k.at < pos || (k.at === pos && after) ? p + k.size : p), pos)
  let after = true

  plain.steps.forEach((step, i) => {
    const before = plain.docs[i]
    if (step instanceof AddMarkStep || step instanceof RemoveMarkStep) return restyleText(tr, place(step.from, true), place(step.to, false), step, author, fresh)
    if (step instanceof AttrStep) {
      const node = before?.nodeAt(step.pos)
      if (!node?.isTextblock) throw new CannotFollow()
      return restyleBlock(tr, place(step.pos, true), node.type.create({ ...node.attrs, [step.attr]: step.value as unknown }), author, fresh)
    }
    if (step instanceof ReplaceAroundStep) {
      const next = step.slice.content.firstChild
      const old = before?.nodeAt(step.from)
      const whole = step.insert === 1 && step.slice.size === 2 && step.gapFrom === step.from + 1 && step.gapTo === step.to - 1 && old?.nodeSize === step.to - step.from
      if (!whole || !next) throw new CannotFollow()
      return restyleBlock(tr, place(step.from, true), next, author, fresh)
    }
    if (!(step instanceof ReplaceStep) || !before) throw new CannotFollow()

    const { slice } = step
    const from = place(step.from, true)
    const to = step.from === step.to ? from : Math.max(from, place(step.to, false))
    const $from = tr.doc.resolve(from)
    const $to = tr.doc.resolve(to)
    const inText = $from.parent.isTextblock && $to.parent.isTextblock
    const between = !$from.parent.isTextblock && $from.sameParent($to)
    if (!inText && !between && slice.size) throw new CannotFollow()
    const together = $from.sameParent($to)
    const id = idNear(tr.doc, from, to, author.who) ?? fresh()

    // Emptying a table cell swaps its lines for one empty line. Crossing out the text says the same.
    const only = slice.content.childCount === 1 ? slice.content.firstChild : null
    const emptied = between && from < to && !slice.openStart && !!only?.isTextblock && !only.content.size
    const steps = tr.steps.length
    strike(tr, from, to, id, author.who, emptied)
    const left = tr.mapping.slice(steps).map(to, 1) - from
    if (emptied) {
      kept = [...kept.map((k) => ({ ...k, at: step.getMap().map(k.at) })), { at: step.from + 1, size: left - slice.size }]
      after = false
      return
    }
    const at = together ? from + left : from
    if (slice.size) {
      const size = tr.doc.content.size
      tr.replace(at, at, new Slice(clean(slice.content, step.from === step.to), slice.openStart, slice.openEnd))
      if (tr.doc.content.size - size !== slice.size) throw new CannotFollow()
      markNew(tr, at, at + slice.size, id)
    }
    kept = [...kept.map((k) => ({ ...k, at: step.getMap().map(k.at) })), { at: together ? step.from : step.from + slice.size, size: left }]
    // The cursor goes past what was typed, before what Backspace took, and after what Delete took.
    const { from: cursor, empty } = state.selection
    after = slice.size ? together : empty && cursor === step.from
  })

  const { selection } = plain
  if (selection instanceof NodeSelection) {
    const pos = place(selection.from, true)
    tr.setSelection(tr.doc.nodeAt(pos) && NodeSelection.isSelectable(tr.doc.nodeAt(pos) as Node) ? NodeSelection.create(tr.doc, pos) : Selection.near(tr.doc.resolve(pos)))
  } else tr.setSelection(TextSelection.between(tr.doc.resolve(place(selection.anchor, after)), tr.doc.resolve(place(selection.head, after))))
  return tr
}

const changesTable = (tr: Transaction) => tr.steps.some((s, i) => {
  const at = s instanceof AttrStep ? s.pos : s instanceof ReplaceAroundStep ? s.from : -1
  return at >= 0 && !!tr.docs[i]?.nodeAt(at)?.type.spec.tableRole
})

/** Turns an edit into a suggestion: the same edit, with everything it touched marked so it can be undone on its own. */
export function suggest(state: EditorState, plain: Transaction, author: Author): Transaction {
  if (!plain.docChanged) return plain
  let tr: Transaction
  try {
    if (changesTable(plain)) throw new CannotFollow()
    tr = follow(state, plain, author)
    tr.doc.check()
  } catch {
    tr = keepCopy(state, plain, author)
  }
  if (plain.storedMarksSet) tr.setStoredMarks(plain.storedMarks)
  if (plain.scrolledIntoView) tr.scrollIntoView()
  // Plugins read their own notes from here, such as the undo history.
  const notes = (plain as unknown as { meta: Record<string, unknown> }).meta
  for (const [key, value] of Object.entries(notes)) if (key !== 'uiEvent' || value) tr.setMeta(key, value)
  return tr
}
