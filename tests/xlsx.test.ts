import JSZip from 'jszip'
import { expect, test } from 'vitest'
import { toXlsx } from '@/lib/xlsx'

test('text stays text, numbers and days keep their kind', async () => {
  const file = await toXlsx('Staff / 2026', [['Name', 'Total', 'Joined'], ['=1+1 & <b>', 12.5, '2026-12-26']])
  const zip = await JSZip.loadAsync(await new Response(file as Blob).arrayBuffer())
  const sheet = await zip.file('xl/worksheets/sheet1.xml')?.async('string') ?? ''
  expect(sheet).toContain('=1+1 &amp; &lt;b&gt;')
  expect(sheet).not.toContain('<f>')
  expect(sheet).toContain('<v>12.5</v>')
  expect(sheet).toContain('<v>46382</v>')
  expect(await zip.file('xl/workbook.xml')?.async('string')).not.toContain('Staff / 2026')
})
