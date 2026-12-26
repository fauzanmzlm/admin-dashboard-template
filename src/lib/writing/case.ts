import { Extension } from '@tiptap/core'
import type { Mark, Node } from '@tiptap/pm/model'
import { type EditorState, TextSelection, type Transaction } from '@tiptap/pm/state'
import { here } from '@/lib/i18n'

export type Case = 'lower' | 'upper' | 'sentence' | 'title'

const letter = /\p{L}/u
/** Belongs to a word: letters, digits, accents and the apostrophe in "don't". */
const inWord = /[\p{L}\p{M}\p{N}'’]/u
const endsSentence = /[.!?…。！？]/u
/** May stand between the end of a sentence and the space after it. */
const closes = /["'”’»)\]]/u

/**
 * Changes the case of `text`. `before` is what stands in front of it on the same line: a word that began there isn't new.
 * Some languages have rules of their own, such as Turkish with its two kinds of i, so give the language of the text.
 */
export function changeCase(text: string, to: Case, { before = '', lang = here.language as string } = {}) {
  if (to === 'upper') return text.toLocaleUpperCase(lang)
  const small = text.toLocaleLowerCase(lang)
  if (to === 'lower') return small
  const chars = Array.from(text)
  // Lower case depends on the neighbours in Greek, so take it from the whole text whenever the letters still line up.
  const lower = Array.from(small)
  const low = (i: number) => (lower.length === chars.length ? lower[i] : chars[i]?.toLocaleLowerCase(lang)) ?? ''
  let word = inWord.test(Array.from(before).at(-1) ?? '')
  // The first word that was picked starts a sentence, as in Word. The rest of a word that was cut through doesn't.
  let start = !word
  let ended = false
  return chars.map((c, i) => {
    const first = letter.test(c) && (to === 'title' ? !word : start)
    if (inWord.test(c)) {
      // An opening quote is no part of the word yet.
      if (word || !/['’]/.test(c)) word = true
      if (letter.test(c) || /\p{N}/u.test(c)) {
        start = false
        ended = false
      }
    } else {
      word = false
      if (endsSentence.test(c)) ended = true
      else if (/\s/.test(c)) {
        if (ended || c === '\n') start = true
        ended = false
      } else if (!closes.test(c)) ended = false
    }
    if (!first) return to === 'sentence' && lang.startsWith('en') && c === 'I' && !/[\p{L}\p{M}\p{N}]/u.test(near(chars, i - 1)) && !/[\p{L}\p{M}\p{N}]/u.test(near(chars, i + 1)) ? 'I' : low(i)
    // "ß" becomes "SS", and only the first of those stays large.
    const [head = '', ...rest] = Array.from(c.toLocaleUpperCase(lang))
    return head + rest.join('').toLocaleLowerCase(lang)
  }).join('')
}
const near = (chars: string[], i: number) => chars[i] ?? ' '

/** What Shift F3 does next: lower case, Capitalised, UPPER CASE, and round again. */
export function nextCase(text: string, lang = here.language as string): Case {
  if (text === text.toLocaleUpperCase(lang) && text !== text.toLocaleLowerCase(lang)) return 'lower'
  return text === text.toLocaleLowerCase(lang) ? 'title' : 'upper'
}

type Part = { pos: number; text: string; marks: readonly Mark[]; before: string }
const gone = (node: Node) => node.marks.some((m) => m.type.name === 'removed')

/** The picked text, piece by piece, or the word around the cursor. Text that is crossed out stays as it is. */
function picked(state: EditorState): Part[] {
  let ranges = state.selection.ranges.map((r) => ({ from: r.$from.pos, to: r.$to.pos }))
  if (state.selection.empty) {
    const { $from } = state.selection
    if (!$from.parent.isTextblock) return []
    const line = $from.parent.textBetween(0, $from.parent.content.size, undefined, '\uFFFC')
    let [a, z] = [$from.parentOffset, $from.parentOffset]
    while (a > 0 && inWord.test(line[a - 1] ?? '')) a--
    while (z < line.length && inWord.test(line[z] ?? '')) z++
    ranges = [{ from: $from.start() + a, to: $from.start() + z }]
  }
  const parts: Part[] = []
  for (const { from, to } of ranges)
    state.doc.nodesBetween(from, to, (block, pos) => {
      if (!block.isTextblock) return true
      let before = ''
      block.forEach((node, offset) => {
        const at = pos + 1 + offset
        const [a, z] = [Math.max(from, at), Math.min(to, at + node.nodeSize)]
        if (!node.isText) before += node.type.name === 'hardBreak' ? '\n' : ' '
        else if (!gone(node)) {
          const text = node.text ?? ''
          if (a < z) parts.push({ pos: a, text: text.slice(a - at, z - at), marks: node.marks, before: before + text.slice(0, a - at) })
          before += text
        }
      })
      return false
    })
  return parts
}

/** The stretches of whole words that differ, so words that stay the same are left alone. */
function differences(was: string, now: string): { from: number; to: number; text: string }[] {
  // Longer or shorter text no longer lines up letter by letter.
  if (was.length !== now.length) return was === now ? [] : [{ from: 0, to: was.length, text: now }]
  const out: { from: number; to: number; text: string }[] = []
  for (const { index, 0: word } of was.matchAll(/[\p{L}\p{M}\p{N}'’]+/gu)) {
    const to = index + word.length
    if (now.slice(index, to) === word) continue
    const last = out.at(-1)
    // Words side by side make one change to read, not one for each word.
    if (last && !inWord.test(was.slice(last.to, index))) last.to = to
    else out.push({ from: index, to, text: '' })
  }
  return out.map((d) => ({ ...d, text: now.slice(d.from, d.to) }))
}

export function setCase(state: EditorState, to?: Case, lang?: string): Transaction | undefined {
  const parts = picked(state)
  const kind = to ?? nextCase(parts.map((p) => p.text).join(' '), lang)
  const tr = state.tr
  // Bold in the middle of a sentence cuts it in pieces, so each piece has to know how the one before it ended.
  const pieces = parts.map((p) => {
    const first = parts.find((q) => state.doc.resolve(q.pos).sameParent(state.doc.resolve(p.pos))) ?? p
    const lead = p.before.slice(first.before.length)
    const now = (text: string) => changeCase(text, kind, { before: first.before, lang })
    return { ...p, now: now(lead + p.text).slice(now(lead).length) }
  })
  for (const p of pieces.reverse())
    for (const d of differences(p.text, p.now).reverse())
      tr.replaceWith(p.pos + d.from, p.pos + d.to, state.schema.text(d.text, p.marks))
  if (!tr.docChanged) return
  // Keep the same words picked, so the next press goes on with them.
  const { from, to: end, empty } = state.selection
  const grown = tr.doc.content.size - state.doc.content.size
  if (state.selection instanceof TextSelection) tr.setSelection(TextSelection.create(tr.doc, from, empty ? from : end + grown))
  return tr.scrollIntoView()
}

/** Shift F3 goes round the cases, as in Word. */
export const CaseKeys = Extension.create({
  name: 'caseKeys',
  addKeyboardShortcuts() {
    return {
      'Shift-F3': ({ editor }) => {
        const tr = editor.isEditable ? setCase(editor.state) : undefined
        if (tr) editor.view.dispatch(tr)
        return true
      },
    }
  },
})
