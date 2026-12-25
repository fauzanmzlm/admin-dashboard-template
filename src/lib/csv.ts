/** Quotes what needs it. A leading = + - or @ gets an apostrophe, so a spreadsheet can't run it as a formula. */
const field = (v: string | number, between: string) => {
  const s = typeof v === 'string' && /^[=+\-@\t]/.test(v) ? `'${v}` : String(v)
  return /["\n\r]/.test(s) || s.includes(between) ? `"${s.replaceAll('"', '""')}"` : s
}
/** Excel in much of Europe expects a semicolon between the values. */
export const toCsv = (rows: (string | number)[][], between: ',' | ';' = ',') => rows.map((r) => r.map((v) => field(v, between)).join(between)).join('\r\n')

/** Reads a CSV file, with commas, semicolons or tabs, and quotes around values that hold them. Empty lines are left out. */
export function readCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, '')
  // The sign that splits the first line most, outside quotes.
  const top = (source.split(/\r?\n/).find((l) => l.trim()) ?? '').replace(/"[^"]*"/g, '')
  const between = [',', ';', '\t'].sort((a, b) => top.split(b).length - top.split(a).length)[0] ?? ','
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const endCell = () => {
    row.push(cell.trim())
    cell = ''
  }
  const endRow = () => {
    endCell()
    if (row.some(Boolean)) rows.push(row)
    row = []
  }
  for (let i = 0; i < source.length; i++) {
    const c = source[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (source[i + 1] === '"') cell += source[++i]
      else quoted = false
    } else if (c === '"' && !cell.trim()) {
      cell = ''
      quoted = true
    } else if (c === between) endCell()
    else if (c === '\n') endRow()
    else if (c !== '\r') cell += c
  }
  if (cell || row.length) endRow()
  return rows
}

export function saveBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Saves text as a file. The first character tells Excel to read accents correctly. */
export const saveFile = (name: string, text: string, type = 'text/csv') => saveBlob(name, new Blob(['\uFEFF', text], { type: `${type};charset=utf-8` }))
