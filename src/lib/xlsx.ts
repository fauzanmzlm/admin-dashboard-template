type Value = string | number

// oxlint-disable-next-line no-control-regex -- these signs are not allowed in XML
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)
/** 1 is A, 27 is AA. */
const letters = (n: number): string => (n > 26 ? letters(Math.floor((n - 1) / 26)) : '') + String.fromCharCode(65 + ((n - 1) % 26))
const isDay = (v: Value) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
/** Excel counts days from the end of 1899. */
const serial = (day: string) => Math.round((Date.parse(`${day}T00:00:00Z`) - Date.UTC(1899, 11, 30)) / 864e5)

const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const parcel = 'http://schemas.openxmlformats.org/package/2006'

/**
 * An Excel file with one sheet. Numbers stay numbers, days such as 2026-12-28 become dates,
 * and everything else is text, so a value that starts with = is never run as a formula.
 */
export async function toXlsx(name: string, [heads = [], ...rows]: Value[][]): Promise<Blob> {
  const { default: Zip } = await import('jszip')
  const cell = (v: Value, col: number, row: number, style = 0) => {
    const at = `${letters(col + 1)}${row}`
    if (v === '') return ''
    if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${at}" s="${style}"><v>${v}</v></c>`
    if (isDay(v)) return `<c r="${at}" s="2"><v>${serial(String(v))}</v></c>`
    return `<c r="${at}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${clean(String(v).slice(0, 32767))}</t></is></c>`
  }
  const wide = heads.map((h, i) => Math.min(60, Math.max(10, String(h).length + 4, ...rows.slice(0, 500).map((r) => String(r[i] ?? '').length + 2))))
  const lines = rows.map((r, y) => `<row r="${y + 2}">${r.map((v, x) => cell(v, x, y + 2)).join('')}</row>`)
  const sheet = `${xml}<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${wide.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData><row r="1">${heads.map((h, x) => cell(String(h) || ' ', x, 1, 1)).join('')}</row>${lines.join('')}</sheetData><autoFilter ref="A1:${letters(Math.max(1, heads.length))}${rows.length + 1}"/></worksheet>`
  const styles = `${xml}<styleSheet xmlns="${main}"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEFB"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`
  // Excel refuses these signs in the name of a sheet, and more than 31 letters.
  const tab = name.replace(/[[\]:*?/\\]/g, ' ').replace(/^'+|'+$/g, '').trim().slice(0, 31) || 'Sheet1'
  const zip = new Zip()
  zip.file('[Content_Types].xml', `${xml}<Types xmlns="${parcel}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`, { createFolders: false })
  zip.file('_rels/.rels', `${xml}<Relationships xmlns="${parcel}/relationships"><Relationship Id="rId1" Type="${office}/officeDocument" Target="xl/workbook.xml"/></Relationships>`, { createFolders: false })
  zip.file('xl/workbook.xml', `${xml}<workbook xmlns="${main}" xmlns:r="${office}"><sheets><sheet name="${clean(tab)}" sheetId="1" r:id="rId1"/></sheets></workbook>`, { createFolders: false })
  zip.file('xl/_rels/workbook.xml.rels', `${xml}<Relationships xmlns="${parcel}/relationships"><Relationship Id="rId1" Type="${office}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${office}/styles" Target="styles.xml"/></Relationships>`, { createFolders: false })
  zip.file('xl/worksheets/sheet1.xml', sheet, { createFolders: false })
  zip.file('xl/styles.xml', styles, { createFolders: false })
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}
