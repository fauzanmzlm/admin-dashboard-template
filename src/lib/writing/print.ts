import type { Node } from '@tiptap/pm/model'
import { DOMSerializer } from '@tiptap/pm/model'

let sheet: HTMLElement | undefined
const clear = () => {
  sheet?.remove()
  sheet = undefined
}

/**
 * Opens the print window with nothing but this text on A4 paper, ready to save as PDF.
 * The browser makes the PDF, so the words stay sharp, can be searched, and work in every language.
 * Gives back false where printing is blocked, such as inside a preview.
 */
export async function printText(doc: Node, name: string): Promise<boolean> {
  clear()
  const paper = document.createElement('article')
  sheet = paper
  paper.className = 'print-sheet long-text review-text'
  paper.append(DOMSerializer.fromSchema(doc.type.schema).serializeFragment(doc.content))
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
