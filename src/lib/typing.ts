/** Types into a field as a person would, so Ctrl+Z takes it back and React hears about it. */
export function typeIn(field: HTMLTextAreaElement, text: string, from = field.selectionStart, to = field.selectionEnd) {
  field.focus()
  field.setSelectionRange(from, to)
  if (from === to && !text) return
  if (document.execCommand(text ? 'insertText' : 'delete', false, text)) return
  field.setRangeText(text, from, to, 'end')
  field.dispatchEvent(new InputEvent('input', { bubbles: true }))
}

/** The whole lines that the selection touches. */
export function linesAround(text: string, from: number, to: number): [from: number, to: number] {
  const end = text.indexOf('\n', to > from && text[to - 1] === '\n' ? to - 1 : to)
  return [text.lastIndexOf('\n', from - 1) + 1, end < 0 ? text.length : end]
}
