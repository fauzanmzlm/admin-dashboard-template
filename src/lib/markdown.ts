/** Reads the everyday parts of Markdown into plain data. It never makes HTML, so what people type can't run on your page. */
export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'strong' | 'em' | 'del'; inside: Inline[] }
  | { kind: 'link'; href: string; inside: Inline[] }
export type Item = { inside: Inline[]; done?: boolean; more: Block[] }
export type Block =
  | { kind: 'heading'; level: 1 | 2 | 3; inside: Inline[] }
  | { kind: 'text'; lines: Inline[][] }
  | { kind: 'code'; text: string }
  | { kind: 'quote'; blocks: Block[] }
  | { kind: 'list'; ordered: boolean; from: number; items: Item[] }
  | { kind: 'line' }

/** Only links that go somewhere safe. */
export const safeLink = (href: string) => (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href) ? href : undefined)

const marks = /(?<code>`+)(?<inCode>[^`][\s\S]*?)\k<code>(?!`)|\[(?<name>[^\]\n]+)\]\((?<href>[^\s)]+)\)|\*\*(?<strong>\S(?:[\s\S]*?\S)?)\*\*|~~(?<del>\S(?:[\s\S]*?\S)?)~~|(?<![\p{L}\p{N}])_(?<em>\S(?:[^_]*?\S)?)_(?![\p{L}\p{N}])|\*(?<em2>[^\s*](?:[^*]*?[^\s*])?)\*|(?<url>https?:\/\/[^\s<>]*[^\s<>.,;:!?)'"])|\\(?<plain>[\\`*_~[\]#>-])/u

export function readInline(text: string): Inline[] {
  const found = marks.exec(text)
  if (!found?.groups) return text ? [{ kind: 'text', text }] : []
  const { inCode, name, href = '', strong, del, em, em2, url, plain } = found.groups
  const slant = em ?? em2
  const one: Inline =
    inCode !== undefined ? { kind: 'code', text: inCode }
    : name !== undefined ? (safeLink(href) ? { kind: 'link', href, inside: readInline(name) } : { kind: 'text', text: name })
    : strong !== undefined ? { kind: 'strong', inside: readInline(strong) }
    : del !== undefined ? { kind: 'del', inside: readInline(del) }
    : slant !== undefined ? { kind: 'em', inside: readInline(slant) }
    : url !== undefined ? { kind: 'link', href: url, inside: [{ kind: 'text', text: url }] }
    : { kind: 'text', text: plain ?? found[0] }
  const before = text.slice(0, found.index)
  return [...(before ? [{ kind: 'text', text: before } as Inline] : []), one, ...readInline(text.slice(found.index + found[0].length))]
}

const heading = /^(#{1,3})\s+(.+?)\s*#*$/
const bullet = /^( *)([-*+]|\d{1,9}[.)])\s+(.*)$/
const fence = /^```/
const rule = /^(?:-{3,}|\*{3,}|_{3,})\s*$/

export function readMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').replaceAll('\t', '    ').split('\n')
  const out: Block[] = []
  let i = 0
  const now = () => lines[i] ?? ''
  while (i < lines.length) {
    const line = now()
    const head = heading.exec(line)
    const start = bullet.exec(line)
    if (!line.trim()) i++
    else if (fence.test(line)) {
      const from = ++i
      while (i < lines.length && !fence.test(now())) i++
      out.push({ kind: 'code', text: lines.slice(from, i++).join('\n') })
    } else if (head) {
      out.push({ kind: 'heading', level: (head[1]?.length ?? 1) as 1 | 2 | 3, inside: readInline(head[2] ?? '') })
      i++
    } else if (rule.test(line)) {
      out.push({ kind: 'line' })
      i++
    } else if (line.startsWith('>')) {
      const from = i
      while (i < lines.length && now().startsWith('>')) i++
      out.push({ kind: 'quote', blocks: readMarkdown(lines.slice(from, i).map((l) => l.replace(/^> ?/, '')).join('\n')) })
    } else if (start) {
      const depth = start[1]?.length ?? 0
      const ordered = /\d/.test(start[2] ?? '')
      const items: Item[] = []
      while (i < lines.length) {
        const next = bullet.exec(now())
        if (!next || (next[1]?.length ?? 0) !== depth || /\d/.test(next[2] ?? '') !== ordered) break
        const words = next[3] ?? ''
        const task = /^\[([ xX])\]\s+(.*)$/.exec(words)
        i++
        // Anything further in belongs to this item.
        const from = i
        while (i < lines.length && now().trim() && /^ */.exec(now())![0].length > depth) i++
        const further = lines.slice(from, i)
        const shift = Math.min(...further.map((l) => /^ */.exec(l)![0].length))
        items.push({ inside: readInline(task?.[2] ?? words), done: task ? task[1] !== ' ' : undefined, more: further.length ? readMarkdown(further.map((l) => l.slice(shift)).join('\n')) : [] })
      }
      out.push({ kind: 'list', ordered, from: Number.parseInt(start[2] ?? '', 10) || 1, items })
    } else {
      const from = i
      i++
      while (i < lines.length && now().trim() && !heading.test(now()) && !bullet.test(now()) && !fence.test(now()) && !rule.test(now()) && !now().startsWith('>')) i++
      out.push({ kind: 'text', lines: lines.slice(from, i).map((l) => readInline(l.trim())) })
    }
  }
  return out
}
