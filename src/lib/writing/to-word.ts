import type { Mark, Node } from '@tiptap/pm/model'
import type * as Docx from 'docx'
import { changesOf, findChange, idOf, looks, readId, type Was } from '@/lib/review/marks'
import { settle, settled } from '@/lib/review/settle'
import type { Thread } from '@/lib/review/types'
import { Transform } from '@tiptap/pm/transform'

export type Picture = { type: 'png' | 'jpg' | 'gif' | 'bmp'; data: ArrayBuffer | Uint8Array; width: number; height: number }
type Options = {
  title: string
  /** Kept as Word's own comments. Only used together with `changes`. */
  threads?: Thread[]
  /** Keeps suggested changes as Word's tracked changes. Without it, the file is a clean copy with every change accepted. */
  changes?: boolean
  /** The language Word checks the spelling in, such as "en-GB". */
  language?: string
  /** Gets a picture ready. Tests give their own, because a browser is needed to read one. */
  picture?: (src: string) => Promise<Picture>
}
/** What Word can't hold, so people can be told. */
export type Lost = { pictures: number; layout: number; comments: number }
type Stamp = { id: number; author: string; date: string }
type Around = { quote?: boolean; list?: { reference: string; level: number }; indent?: number; head?: boolean; added?: string; removed?: string }

const rtl = /[\u0590-\u08FF\uFB1D-\uFEFC]/
/** The first letter decides which way a line runs. */
const runsBack = (text: string) => rtl.test(/\p{L}/u.exec(text)?.[0] ?? '')
/** The text is this wide on A4 with Word's usual margins: in twips for tables, and in pixels for pictures. */
const wide = { twips: 9026, pixels: 601 }
/** Word refuses a file with these in it. */
// oxlint-disable-next-line no-control-regex
const legal = (text: string) => text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')

/** Makes a Word file from a document in the editor. */
export async function toWord(source: Node, { title, threads = [], changes = false, language = 'en-GB', picture = readPicture }: Options): Promise<{ blob: Blob; lost: Lost }> {
  const w = await import('docx')
  const lost: Lost = { pictures: 0, layout: 0, comments: 0 }
  let doc = source
  if (!changes) doc = settled(source, true)
  else {
    // Word has no way to say "these lines became a list", so those changes are saved as accepted.
    const layout = new Set<string>()
    source.descendants((n) => void changesOf(n).forEach((c) => c.kind === 'layout' && layout.add(c.id)))
    lost.layout = layout.size
    if (layout.size) doc = settle(new Transform(source), true, layout).doc
  }

  const pictures = new Map<string, Picture | undefined>()
  doc.descendants((n) => void (n.type.name === 'image' && pictures.set(String(n.attrs.src), undefined)))
  await Promise.all([...pictures.keys()].map(async (src) => pictures.set(src, await picture(src).catch(() => undefined))))

  let count = 0
  const stamp = (id: string | undefined): Stamp | undefined => {
    if (!id) return
    const { who, at } = readId(id)
    return { id: ++count, author: legal(who), date: at.replace(/\.\d+Z$/, 'Z') }
  }

  // Word keeps the line break with the line before it, and the editor with the line after.
  const breaks = new Map<Node, { added?: string; removed?: string }>()
  let above: { line?: Node; fresh: boolean; gone: boolean }[] = []
  const findBreaks = (parent: Node, isNew: boolean, isGone: boolean) => parent.forEach((n) => {
    // A line that comes or goes whole takes its own break with it, so the line before keeps its break.
    const fresh = isNew || !!findChange(n, 'added')
    const gone = isGone || !!findChange(n, 'removed')
    if (n.type.spec.tableRole) above = []
    if (n.isBlock && n.isLeaf) return void above.push({ fresh, gone })
    if (!n.isTextblock) {
      findBreaks(n, fresh, gone)
      if (n.type.spec.tableRole) above = []
      return
    }
    const added = fresh ? undefined : findChange(n, 'split')?.id
    const removed = gone ? undefined : findChange(n, 'join')?.id
    // It joins the nearest line that stays, past the ones that come or go whole.
    for (const [id, kind, passing] of [[added, 'added', 'fresh'], [removed, 'removed', 'gone']] as const) {
      if (!id) continue
      for (const a of above.toReversed()) {
        if (a.line) breaks.set(a.line, { ...breaks.get(a.line), [kind]: id })
        if (!a[passing]) break
      }
    }
    above.push({ line: n, fresh, gone })
  })
  findBreaks(doc, false, false)

  /** One person added these words and another took them out. */
  class AddedThenRemoved extends w.InsertedTextRun {
    constructor(added: Stamp, run: Docx.DeletedTextRun) {
      super(added)
      this.root[this.root.length - 1] = run
    }
  }

  const comments: Docx.ICommentOptions[] = []
  const starts = new Map<number, number[]>()
  const ends = new Map<number, number[]>()
  if (changes) {
    const places = new Map<string, [number, number]>()
    doc.descendants((n, pos) => {
      if (!n.isInline) return
      for (const m of n.marks) {
        const id = m.attrs.id as string | undefined
        if (id) places.set(id, [places.get(id)?.[0] ?? pos, pos])
      }
    })
    const say = (id: number, who: string, at: string, text: string, more: Partial<Docx.ICommentOptions>): Docx.ICommentOptions => ({
      id, author: legal(who), initials: who.split(/\s+/).map((p) => p[0]).join('').slice(0, 3), date: new Date(at), ...more,
      children: legal(text).split('\n').map((line) => new w.Paragraph({ children: [new w.TextRun({ text: line })] })),
    })
    for (const t of threads) {
      const [main, ...replies] = t.text ? [{ ...t, text: t.text }, ...t.replies] : t.replies
      if (!main) continue
      const place = places.get(t.id)
      if (!place) {
        lost.comments += 1
        continue
      }
      const first = comments.length
      const resolved = t.resolved ? true : undefined
      comments.push(say(first, main.who, main.at, main.text, { resolved }))
      for (const r of replies) comments.push(say(comments.length, r.who, r.at, r.text, { parentId: first, resolved }))
      const ids = comments.slice(first).map((c) => c.id)
      starts.set(place[0], [...(starts.get(place[0]) ?? []), ...ids])
      ends.set(place[1], [...(ends.get(place[1]) ?? []), ...ids])
    }
  }

  const numbers: { reference: string; levels: Docx.ILevelsOptions[] }[] = []
  const levels = (start: number, at: number) =>
    Array.from({ length: 9 }, (_, level): Docx.ILevelsOptions => ({
      level, format: w.LevelFormat.DECIMAL, text: `%${level + 1}.`, alignment: w.AlignmentType.START, start: level === at ? start : 1,
      style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
    }))

  const styled = (marks: readonly Mark[]): Docx.IRunPropertiesOptions => {
    const has = (name: string) => marks.some((m) => m.type.name === name)
    return {
      ...(has('bold') && { bold: true }), ...(has('italic') && { italics: true }), ...(has('underline') && { underline: {} }), ...(has('strike') && { strike: true }),
      ...(has('highlight') && { highlight: 'yellow' as const }), ...(has('code') ? { style: 'CodeText' } : has('link') && { style: 'Hyperlink' }),
    }
  }

  const words = (node: Node, pos: number, around: Around): Docx.ParagraphChild[] => {
    const out: Docx.ParagraphChild[] = []
    const back = runsBack(node.textContent)
    node.forEach((child, offset) => {
      const at = pos + 1 + offset
      for (const id of starts.get(at) ?? []) out.push(new w.CommentRangeStart(id))
      const restyled = child.marks.find((m) => m.type.name === 'restyled')
      const was = restyled && stamp(restyled.attrs.id as string)
      const look: Docx.IRunPropertiesOptions = {
        ...styled(looks(child.marks)),
        ...(back && rtl.test(child.text ?? '') && { rightToLeft: true }),
        ...(was && restyled && { revision: { ...styled((restyled.attrs.was as unknown[]).map((m) => node.type.schema.markFromJSON(m))), ...was } }),
      }
      const added = changes ? stamp(idOf(child.marks, 'added') ?? around.added) : undefined
      const removed = changes ? stamp(idOf(child.marks, 'removed') ?? around.removed) : undefined
      const pieces: Docx.IRunOptions[] = child.isText ? legal(child.text ?? '').split('\n').map((text, i) => ({ ...look, text, ...(i && { break: 1 }) })) : child.type.name === 'hardBreak' ? [{ ...look, break: 1 }] : []
      const runs = pieces.map((p) =>
        removed && added ? new AddedThenRemoved(added, new w.DeletedTextRun({ ...p, ...removed }))
        : removed ? new w.DeletedTextRun({ ...p, ...removed })
        : added ? new w.InsertedTextRun({ ...p, ...added })
        : new w.TextRun(p))
      const href = address(child.marks.find((m) => m.type.name === 'link')?.attrs.href)
      if (href && runs.length) out.push(new w.ExternalHyperlink({ link: href, children: runs }))
      else out.push(...runs)
      for (const id of ends.get(at) ?? []) out.push(new w.CommentRangeEnd(id), new w.TextRun({ children: [new w.CommentReference(id)] }))
    })
    return out
  }

  const kindOf = (type: string, attrs: Record<string, unknown>, around: Around): Docx.IParagraphOptions => ({
    ...(type === 'heading' ? { heading: w.HeadingLevel[`HEADING_${Number(attrs.level) || 1}` as 'HEADING_1'] } : type === 'codeBlock' ? { style: 'Code' } : around.head !== undefined ? { style: around.head ? 'TableHeading' : 'TableText' } : around.quote ? { style: 'Quote' } : {}),
    ...(attrs.textAlign === 'center' ? { alignment: w.AlignmentType.CENTER } : attrs.textAlign === 'end' ? { alignment: w.AlignmentType.RIGHT } : {}),
  })

  // A table has no space of its own below it, so the line after it gets some.
  let afterTable = false
  const paragraph = (node: Node, pos: number, around: Around) => {
    const gap = afterTable && node.type.name !== 'heading'
    afterTable = false
    const line = breaks.get(node)
    const added = changes ? stamp(around.added ?? line?.added) : undefined
    const removed = changes ? stamp(around.removed ?? line?.removed) : undefined
    const restyled = findChange(node, 'restyled') as { id: string; was: Was } | undefined
    const was = changes && restyled ? stamp(restyled.id) : undefined
    return new w.Paragraph({
      ...kindOf(node.type.name, node.attrs, around),
      ...(gap && { spacing: { before: 140 } }),
      ...(around.list && { numbering: around.list }), ...(around.indent && { indent: { left: around.indent } }),
      ...(runsBack(node.textContent) && { bidirectional: true }),
      ...((added || removed) && { run: { ...(added && { insertion: added }), ...(removed && { deletion: removed }) } }),
      ...(was && restyled && { revision: { ...kindOf(restyled.was.type, restyled.was.attrs, around), ...was } }),
      children: words(node, pos, around),
    })
  }

  const blocks = (parent: Node, start: number, around: Around): (Docx.Paragraph | Docx.Table)[] => {
    const out: (Docx.Paragraph | Docx.Table)[] = []
    parent.forEach((node, offset) => {
      const pos = start + offset
      const inside: Around = { ...around, added: findChange(node, 'added')?.id ?? around.added, removed: findChange(node, 'removed')?.id ?? around.removed }
      const name = node.type.name
      if (node.isTextblock) out.push(paragraph(node, pos, inside))
      else if (name === 'bulletList' || name === 'orderedList') {
        const level = Math.min(8, around.list ? around.list.level + 1 : around.indent ? Math.round(around.indent / 720) : 0)
        let reference = 'dots'
        if (name === 'orderedList') {
          reference = `numbers-${numbers.length}`
          numbers.push({ reference, levels: levels(Number(node.attrs.start) || 1, level) })
        }
        node.forEach((item, at) => {
          const change: Around = { ...inside, added: findChange(item, 'added')?.id ?? inside.added, removed: findChange(item, 'removed')?.id ?? inside.removed }
          item.forEach((child, i, n) => {
            // Only the first line of an item gets the number. What follows lines up below it.
            const own: Around = n === 0 && child.isTextblock ? { ...change, indent: undefined, list: { reference, level } } : { ...change, list: undefined, indent: 720 * (level + 1) }
            out.push(...one(child, pos + 1 + at + 1 + i, own))
          })
        })
      } else if (name === 'blockquote') out.push(...blocks(node, pos + 1, { ...inside, quote: true }))
      else if (name === 'image') out.push(image(node, inside))
      else if (name === 'horizontalRule') out.push(new w.Paragraph({ thematicBreak: true, children: [], ...(changes && (inside.added || inside.removed) && { run: { ...(inside.added && { insertion: stamp(inside.added) }), ...(inside.removed && { deletion: stamp(inside.removed) }) } }) }))
      else if (name === 'table') out.push(table(node, pos, inside))
      else if (node.childCount) out.push(...blocks(node, pos + 1, inside))
    })
    return out
  }
  /** One block on its own, at its place in the document. */
  const one = (node: Node, pos: number, around: Around) => {
    const out: (Docx.Paragraph | Docx.Table)[] = []
    const holder = { forEach: (f: (n: Node, offset: number) => void) => f(node, 0) } as unknown as Node
    out.push(...blocks(holder, pos, around))
    return out
  }

  const image = (node: Node, around: Around) => {
    const found = pictures.get(String(node.attrs.src))
    const alt = legal(String(node.attrs.alt ?? ''))
    const [added, removed] = changes ? [stamp(around.added), stamp(around.removed)] : []
    if (!found) {
      lost.pictures += 1
      return new w.Paragraph({ children: alt ? [new w.TextRun({ text: `[${alt}]`, italics: true })] : [] })
    }
    const room = wide.pixels - (around.indent ?? 0) / 15
    const scale = Math.min(1, room / found.width)
    const gap = afterTable
    afterTable = false
    return new w.Paragraph({
      ...(around.indent && { indent: { left: around.indent } }),
      ...(gap && { spacing: { before: 140 } }),
      ...((added || removed) && { run: { ...(added && { insertion: { ...added, id: ++count } }), ...(removed && { deletion: { ...removed, id: ++count } }) } }),
      children: [new w.ImageRun({
        type: found.type, data: found.data, transformation: { width: Math.max(1, Math.round(found.width * scale)), height: Math.max(1, Math.round(found.height * scale)) },
        altText: { name: alt || 'Picture', description: alt, title: '' }, ...(added && { insertion: added }), ...(removed && { deletion: removed }),
      })],
    })
  }

  const table = (node: Node, pos: number, around: Around) => {
    afterTable = false
    let columns = 1
    node.forEach((row) => {
      let n = 0
      row.forEach((cell) => { n += Number(cell.attrs.colspan) || 1 })
      columns = Math.max(columns, n)
    })
    const rows: Docx.TableRow[] = []
    let heads = true
    node.forEach((row, offset) => {
      const change: Around = { added: findChange(row, 'added')?.id ?? around.added, removed: findChange(row, 'removed')?.id ?? around.removed }
      heads &&= row.childCount > 0 && row.content.content.every((c) => c.type.name === 'tableHeader')
      const cells: Docx.TableCell[] = []
      row.forEach((cell, at) => {
        const head = cell.type.name === 'tableHeader'
        afterTable = false
        const children = blocks(cell, pos + 1 + offset + 1 + at + 1, { ...change, head })
        // Word calls a file damaged when a cell doesn't end with a line of text.
        if (!children.length || children.at(-1) instanceof w.Table) children.push(new w.Paragraph({}))
        cells.push(new w.TableCell({ children, columnSpan: Number(cell.attrs.colspan) || 1, rowSpan: Number(cell.attrs.rowspan) || 1, ...(head && { shading: { fill: 'F1F3F7' } }) }))
      })
      const [added, removed] = changes ? [stamp(change.added), stamp(change.removed)] : []
      rows.push(new w.TableRow({ children: cells, ...(heads && { tableHeader: true }), ...(added && { insertion: added }), ...(removed && { deletion: removed }) }))
    })
    afterTable = true
    const width = wide.twips - (around.indent ?? 0)
    return new w.Table({
      rows, columnWidths: Array.from({ length: columns }, () => Math.floor(width / columns)), width: { size: width, type: w.WidthType.DXA },
      ...(around.indent && { indent: { size: around.indent, type: w.WidthType.DXA } }),
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
    })
  }

  const body: (Docx.Paragraph | Docx.Table)[] = []
  for (const block of blocks(doc, 0, {})) {
    // Two tables without a line between them would become one.
    if (block instanceof w.Table && body.at(-1) instanceof w.Table) body.push(new w.Paragraph({}))
    body.push(block)
  }
  if (!body.length || body.at(-1) instanceof w.Table) body.push(new w.Paragraph({}))

  const heading = (size: number, above: number) => ({ run: { size, bold: true, color: '111827', font: 'Calibri' }, paragraph: { spacing: { before: above, after: 100 }, keepNext: true } })
  const file = new w.Document({
    title: legal(title), creator: '', numbering: { config: [{ reference: 'dots', levels: levels(1, 0).map((l) => ({ ...l, format: w.LevelFormat.BULLET, text: ['•', '◦', '▪'][l.level % 3] })) }, ...numbers] },
    ...(comments.length && { comments: { children: comments } }),
    styles: {
      default: {
        document: { run: { font: 'Calibri', size: 22, language: { value: language } }, paragraph: { spacing: { after: 140, line: 276 } } },
        heading1: heading(36, 320), heading2: heading(28, 280), heading3: heading(24, 240), heading4: heading(22, 200), heading5: heading(22, 200), heading6: heading(22, 200),
      },
      paragraphStyles: [
        { id: 'Quote', name: 'Quote', basedOn: 'Normal', run: { color: '475063' }, paragraph: { indent: { left: 360 }, border: { left: { style: 'single', size: 12, space: 10, color: 'B9C0CC' } } } },
        { id: 'Code', name: 'Code', basedOn: 'Normal', run: { font: 'Consolas', size: 20, noProof: true }, paragraph: { shading: { fill: 'F1F3F7' }, spacing: { line: 252 } } },
        { id: 'TableText', name: 'Table text', basedOn: 'Normal', paragraph: { spacing: { after: 0 } } },
        { id: 'TableHeading', name: 'Table heading', basedOn: 'Normal', run: { bold: true }, paragraph: { spacing: { after: 0 } } },
      ],
      characterStyles: [{ id: 'CodeText', name: 'Code text', run: { font: 'Consolas', size: 20, noProof: true, shading: { fill: 'F1F3F7' } } }],
    },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 } } }, children: body }],
  })
  return { blob: await w.Packer.toBlob(file), lost }
}

function address(href: unknown) {
  if (typeof href !== 'string' || !href) return
  try {
    const url = new URL(href, globalThis.location?.href ?? 'https://example.com')
    return /^(https?|mailto|tel|ftp):$/.test(url.protocol) ? url.href : undefined
  } catch {
    return
  }
}

const kinds: Record<string, Picture['type']> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/bmp': 'bmp' }
/** Word can't show every kind that a browser can, so the others are drawn again as PNG. */
async function readPicture(src: string): Promise<Picture> {
  const answer = await fetch(src)
  if (!answer.ok) throw new Error(`Picture not found: ${answer.status}`)
  const blob = await answer.blob()
  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const [width, height] = [img.naturalWidth || 600, img.naturalHeight || 400]
    const type = kinds[blob.type]
    if (type) return { type, data: await blob.arrayBuffer(), width, height }
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')?.drawImage(img, 0, 0, width, height)
    const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
    if (!png) throw new Error('This picture can’t be drawn')
    return { type: 'png', data: await png.arrayBuffer(), width, height }
  } finally {
    URL.revokeObjectURL(url)
  }
}
