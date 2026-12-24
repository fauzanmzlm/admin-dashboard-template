/** Quotes what needs it. A leading = + - or @ gets an apostrophe, so a spreadsheet can't run it as a formula. */
const field = (v: string | number) => {
  const s = typeof v === 'string' && /^[=+\-@\t]/.test(v) ? `'${v}` : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}
export const toCsv = (rows: (string | number)[][]) => rows.map((r) => r.map(field).join(',')).join('\r\n')

/** Saves text as a file. The first character tells Excel to read accents correctly. */
export function saveFile(name: string, text: string, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
