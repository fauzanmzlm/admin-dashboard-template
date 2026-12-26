import { tr } from '@/lib/i18n'

/** Why a file can't be read, in words for the person who chose it. */
export class CannotRead extends Error {}
export type Brought = { html: string; /** What the file had that the text can't hold. */ left: string[] }
type Options = {
  /** The largest file to read, in megabytes. */
  most?: number
  /** Puts a picture on your server and gives back its address. Without it, pictures are kept inside the text. */
  savePicture?: (picture: Blob) => Promise<string>
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
const deep = (level: number, kind: string) => `${Array.from({ length: level - 1 }, () => 'ul|ol > li > ').join('')}${kind} > li:fresh`
const styles = [
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Quote'] => blockquote > p:fresh",
  "p[style-name='Intense Quote'] => blockquote > p:fresh",
  "p[style-name='Code'] => pre:separator('\\n')",
  "r[style-name='Code text'] => code",
  'u => u',
  'highlight => mark',
  ...[6, 7, 8, 9].flatMap((n) => [`p:unordered-list(${n}) => ${deep(n, 'ul')}`, `p:ordered-list(${n}) => ${deep(n, 'ol')}`]),
]
const shown = /^image\/(png|jpeg|gif|webp|bmp|svg\+xml)$/

/** Reads a Word file in the browser. Nothing is uploaded. Fonts, colours and page layout are left out on purpose. */
export async function fromWord(file: Blob & { name?: string }, { most = 20, savePicture }: Options = {}): Promise<Brought> {
  if (file.size > most * 1024 * 1024) throw new CannotRead(tr('This file is larger than {most} MB.', { most }))
  const data = await file.arrayBuffer()
  const head = [...new Uint8Array(data.slice(0, 4))].map((b) => b.toString(16).padStart(2, '0')).join('')
  // Old Word files and files with a password start the same way.
  if (head === 'd0cf11e0') throw new CannotRead(tr('This is an older .doc file, or it has a password. Open it in Word, save it as .docx without a password, and try again.'))
  const damaged = tr('This is not a Word file, or it is damaged. Choose a .docx file.')
  if (head !== '504b0304') throw new CannotRead(damaged)
  const [{ default: Zip }, { default: mammoth }] = await Promise.all([import('jszip'), import('mammoth')])
  const zip = await Zip.loadAsync(data).catch(() => { throw new CannotRead(damaged) })
  const parts = new Map<string, Document>()
  const xml = async (path: string) => {
    const text = await zip.file(path)?.async('string')
    return text === undefined ? undefined : new DOMParser().parseFromString(text, 'application/xml')
  }
  for (const path of Object.keys(zip.files)) if (/^word\/(document|numbering|styles|comments|header\d*|footer\d*)\.xml$/.test(path)) {
    const part = await xml(path)
    if (part) parts.set(path, part)
  }
  const main = parts.get('word/document.xml')
  if (!main) throw new CannotRead(damaged)

  numberLines(main, parts.get('word/numbering.xml'), parts.get('word/styles.xml'))
  zip.file('word/document.xml', new XMLSerializer().serializeToString(main))

  let pictures = 0
  const result = await mammoth.convertToHtml({ arrayBuffer: await zip.generateAsync({ type: 'arraybuffer' }) }, {
    styleMap: styles, includeEmbeddedStyleMap: false,
    convertImage: mammoth.images.imgElement(async (image) => {
      if (!shown.test(image.contentType)) {
        pictures += 1
        return { src: '' }
      }
      if (savePicture) return { src: await savePicture(new Blob([await image.readAsArrayBuffer()], { type: image.contentType })) }
      return { src: `data:${image.contentType};base64,${await image.readAsBase64String()}` }
    }),
  }).catch(() => { throw new CannotRead(damaged) })

  const has = (...names: string[]) => names.some((n) => main.getElementsByTagName(n).length)
  const written = [...parts].some(([path, part]) => /header|footer/.test(path) && [...part.getElementsByTagNameNS(W, 't')].some((t) => t.textContent?.trim()))
  const drawn = [...main.getElementsByTagName('a:graphicData')].some((g) => /chart|diagram/.test(g.getAttribute('uri') ?? ''))
  const left = [
    parts.get('word/comments.xml')?.getElementsByTagNameNS(W, 'comment').length && tr('comments'),
    has('w:ins', 'w:del', 'w:moveFrom') && tr('tracked changes (taken as accepted)'),
    written && tr('headers and footers'),
    has('m:oMath') && tr('equations'),
    drawn && tr('charts and diagrams'),
    pictures && (pictures === 1 ? tr('1 picture of a kind browsers can’t show') : tr('{n} pictures of a kind browsers can’t show', { n: pictures })),
  ].filter((x): x is string => !!x)
  return { html: tidy(result.value), left }
}

const mark = /\uE000(\d+)\uE001/

/**
 * The reader forgets where a numbered list starts, so a list that goes on after a paragraph would begin at 1 again.
 * This counts as Word does, and writes each number in front of its line. `tidy` takes it out.
 */
function numberLines(main: Document, numbering?: Document, looks?: Document) {
  if (!numbering) return
  const get = (el: Element | undefined, name: string) => [...(el?.children ?? [])].find((c) => c.namespaceURI === W && c.localName === name)
  const val = (el: Element | undefined) => el?.getAttributeNS(W, 'val') ?? undefined
  const all = (name: string) => [...numbering.getElementsByTagNameNS(W, name)]
  const kinds = new Map(all('abstractNum').map((a) => [a.getAttributeNS(W, 'abstractNumId'), new Map([...a.children].filter((c) => c.localName === 'lvl').map((l) => [Number(l.getAttributeNS(W, 'ilvl')), { start: Number(val(get(l, 'start')) ?? 1), dots: val(get(l, 'numFmt')) === 'bullet' }]))]))
  const lists = new Map(all('num').map((n) => [n.getAttributeNS(W, 'numId'), { kind: val(get(n, 'abstractNumId')) ?? '', again: new Map([...n.children].filter((c) => c.localName === 'lvlOverride').flatMap((o) => { const s = val(get(o, 'startOverride')); return s === undefined ? [] : [[Number(o.getAttributeNS(W, 'ilvl')), Number(s)] as const] })) }]))
  // A line can also get its number from its style, or from the style that one is based on.
  const named = new Map([...(looks?.getElementsByTagNameNS(W, 'style') ?? [])].map((s) => [s.getAttributeNS(W, 'styleId'), s]))
  const ofStyle = (id: string | undefined, name: string, tries = 10): string | undefined => {
    const style = id && tries ? named.get(id) : undefined
    return style && (val(get(get(get(style, 'pPr'), 'numPr'), name)) ?? ofStyle(val(get(style, 'basedOn')), name, tries - 1))
  }
  const counts = new Map<string, number[]>()
  const seen = new Set<string>()
  for (const p of main.getElementsByTagNameNS(W, 'p')) {
    const pPr = get(p, 'pPr')
    const numPr = get(pPr, 'numPr')
    // This line runs on into the next one, once its removed end is gone.
    if (get(get(pPr, 'rPr'), 'del')) continue
    const style = val(get(pPr, 'pStyle'))
    const id = val(get(numPr, 'numId')) ?? ofStyle(style, 'numId')
    const list = id && lists.get(id)
    if (!list) continue
    const level = Number(val(get(numPr, 'ilvl')) ?? ofStyle(style, 'ilvl') ?? 0)
    const look = kinds.get(list.kind)?.get(level)
    if (!look || look.dots) continue
    const count = counts.get(list.kind) ?? []
    counts.set(list.kind, count)
    const again = list.again.get(level)
    if (again !== undefined && !seen.has(`${id} ${level}`)) count[level] = again
    else count[level] = count[level] === undefined ? look.start : (count[level] as number) + 1
    seen.add(`${id} ${level}`)
    count.length = level + 1
    const run = main.createElementNS(W, 'w:r')
    const text = main.createElementNS(W, 'w:t')
    text.textContent = `\uE000${count[level]}\uE001`
    run.append(text)
    pPr?.after(run)
  }
}

/** Takes out what an editor can't use. The page never runs, so nothing inside the file can either. */
function tidy(html: string) {
  const { body } = new DOMParser().parseFromString(html, 'text/html')
  // Footnotes come as a list at the end, with links that lead nowhere in an editor.
  for (const a of body.querySelectorAll('a')) {
    const href = a.getAttribute('href') ?? ''
    if (/^#(footnote|endnote)-ref/.test(href)) a.remove()
    else if (!href || href.startsWith('#')) a.replaceWith(...a.childNodes)
  }
  for (const img of body.querySelectorAll('img')) {
    if (!img.getAttribute('src')) {
      img.remove()
      continue
    }
    // Pictures stand on their own here, not inside a line.
    const line = img.closest('p, h1, h2, h3, h4, h5, h6')
    if (!line) continue
    let last: Element = line
    while (last.nextElementSibling?.tagName === 'IMG' && last.nextElementSibling.hasAttribute('data-moved')) last = last.nextElementSibling
    img.setAttribute('data-moved', '')
    last.after(img)
  }
  for (const img of body.querySelectorAll('img')) img.removeAttribute('data-moved')

  for (const list of body.querySelectorAll('ol')) {
    let ol = list
    let last: number | undefined
    for (const li of [...list.children]) {
      const walk = document.createTreeWalker(li, NodeFilter.SHOW_TEXT)
      let text = walk.nextNode()
      while (text && !(mark.test(text.textContent ?? '') && text.parentElement?.closest('li') === li)) text = walk.nextNode()
      const found = text && mark.exec(text.textContent ?? '')
      if (!text || !found) continue
      const n = Number(found[1])
      text.textContent = (text.textContent ?? '').replace(mark, '')
      if (last === undefined) {
        if (n !== 1) ol.setAttribute('start', String(n))
      } else if (n !== last + 1) {
        // A new list starts right after this one, so it can't stay in the same one.
        const next = document.createElement('ol')
        if (n !== 1) next.setAttribute('start', String(n))
        const rest = [li]
        while (rest.at(-1)?.nextElementSibling) rest.push(rest.at(-1)?.nextElementSibling as Element)
        next.append(...rest)
        ol.after(next)
        ol = next
      }
      last = n
    }
  }
  // A deeper list after a line without a number comes in under an empty item. It belongs to the item before that line.
  for (const list of body.querySelectorAll('ul, ol')) {
    const first = list.firstElementChild
    const inner = first?.firstElementChild
    if (!first || !inner || !/^[UO]L$/.test(inner.tagName) || first.childNodes[0] !== inner) continue
    const between: Element[] = []
    let above = list.previousElementSibling
    while (above?.tagName === 'P' && between.length < 5) {
      between.unshift(above)
      above = above.previousElementSibling
    }
    const item = above && /^[UO]L$/.test(above.tagName) ? above.lastElementChild : undefined
    if (!item) {
      if (list.children.length === 1) list.replaceWith(...first.childNodes)
      continue
    }
    item.append(...between, ...first.childNodes)
    first.remove()
    // The list goes on after it, as in Word.
    for (const rest of [list, list.nextElementSibling]) {
      if (!rest || rest.tagName !== above?.tagName) continue
      const goesOn = Number(rest.getAttribute('start') ?? 1) === Number(above.getAttribute('start') ?? 1) + above.children.length
      if (rest.children.length && (rest.tagName === 'UL' || goesOn)) {
        above.append(...rest.children)
        rest.remove()
      }
    }
    if (!list.children.length) list.remove()
  }

  // Numbered headings and lines of another kind keep no number.
  const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
  for (let t = walk.nextNode(); t; t = walk.nextNode()) if (/[\uE000\uE001]/.test(t.textContent ?? '')) t.textContent = (t.textContent ?? '').replace(/\uE000\d+\uE001/g, '')
  for (const p of body.querySelectorAll('p, h1, h2, h3, h4, h5, h6')) if (!p.textContent?.trim() && !p.querySelector('br, img') && !p.closest('li, td, th')) p.remove()
  return body.innerHTML
}
