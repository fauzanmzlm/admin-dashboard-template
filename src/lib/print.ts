let sheet: HTMLElement | undefined
const clear = () => {
  sheet?.remove()
  sheet = undefined
}

/**
 * Opens the print window with nothing but this paper, ready to save as PDF.
 * The browser makes the PDF, so the words stay sharp, can be searched, and work in every language.
 * Gives back false where printing is blocked, such as inside a preview.
 */
export async function printPaper(paper: HTMLElement, name: string): Promise<boolean> {
  clear()
  sheet = paper
  paper.classList.add('print-sheet')
  document.body.append(paper)
  // A picture that is still on its way would print as an empty space.
  await Promise.all([...paper.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined)))
  let opened = false
  const title = document.title
  const open = () => { opened = true }
  const close = () => {
    document.title = title
    if (sheet === paper) clear()
  }
  addEventListener('beforeprint', open, { once: true })
  addEventListener('afterprint', close, { once: true })
  // Browsers offer the title of the page as the name of the file.
  document.title = name
  window.print()
  await new Promise((done) => setTimeout(done, 1000))
  if (opened) return true
  removeEventListener('beforeprint', open)
  removeEventListener('afterprint', close)
  close()
  return false
}

const part = (tag: string, words: string, className = '') => {
  const el = document.createElement(tag)
  el.textContent = words
  el.className = className
  return el
}

/** Prints rows under a title. `ends` holds the columns with numbers, which line up on the far side. */
export function printTable({ title, about, heads, rows, ends }: { title: string; about: string; heads: string[]; rows: string[][]; ends: boolean[] }, name: string) {
  const paper = document.createElement('article')
  // Many columns need the long side of the paper.
  paper.className = heads.length > 6 ? 'print-table print-wide' : 'print-table'
  const table = document.createElement('table')
  const head = document.createElement('thead')
  const body = document.createElement('tbody')
  const line = (tag: 'th' | 'td', cells: string[]) => {
    const tr = document.createElement('tr')
    tr.append(...cells.map((c, i) => part(tag, c, ends[i] ? 'end' : '')))
    return tr
  }
  head.append(line('th', heads))
  body.append(...rows.map((r) => line('td', r)))
  table.append(head, body)
  paper.append(part('h1', title), part('p', about), table)
  return printPaper(paper, name)
}
