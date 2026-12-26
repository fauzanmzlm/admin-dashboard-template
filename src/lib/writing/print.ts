import type { Node } from '@tiptap/pm/model'
import { DOMSerializer } from '@tiptap/pm/model'
import { printPaper } from '../print'

/** Opens the print window with nothing but this text on A4 paper. Gives back false where printing is blocked. */
export function printText(doc: Node, name: string): Promise<boolean> {
  const paper = document.createElement('article')
  paper.className = 'long-text review-text'
  paper.append(DOMSerializer.fromSchema(doc.type.schema).serializeFragment(doc.content))
  return printPaper(paper, name)
}
