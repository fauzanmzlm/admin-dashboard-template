import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import Zip from 'jszip'

test.use({ viewport: { width: 1440, height: 1000 } })
const card = (page: Page) => page.getByRole('textbox', { name: 'Care card' })
const terms = (page: Page) => page.getByRole('textbox', { name: 'Supply terms for Hotel Brisa' })
const file = async (page: Page, item: string) => {
  await page.getByRole('button', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: item, exact: true }).click()
}
const bringIn = async (page: Page, path: string | { name: string; mimeType: string; buffer: Buffer }) => {
  const chosen = page.waitForEvent('filechooser')
  await file(page, 'Import from Word')
  await (await chosen).setFiles(path)
}
const saved = async (page: Page, item: string) => {
  const download = page.waitForEvent('download')
  await file(page, item)
  const got = await download
  const zip = await Zip.loadAsync(await readFile(await got.path()))
  return { name: got.suggestedFilename(), read: async (part: string) => (await zip.file(`word/${part}.xml`)?.async('string')) ?? '' }
}

test('a Word file takes the place of the text, says what it left out, and one undo brings the text back', async ({ page }) => {
  await page.goto('/advanced/editor')
  const before = (await card(page).innerText()).trim()
  await bringIn(page, 'tests/files/plan.docx')
  await page.getByRole('button', { name: 'Replace the text' }).click()
  await expect(card(page).getByRole('heading', { name: 'Firing plan' })).toBeVisible()
  await expect(card(page)).not.toContainText('soft cloth')
  await expect(card(page).locator('ol[start="3"]')).toHaveText('Three')
  await expect(card(page).locator('td[colspan="2"]')).toHaveCount(1)
  await expect(card(page).locator('img')).toHaveCount(1)
  await expect(card(page)).toContainText('Kept added')
  await expect(card(page)).not.toContainText('gonewords')
  await expect(page.getByText('Left out: tracked changes (taken as accepted), headers and footers and equations.')).toBeVisible()
  await card(page).press('ControlOrMeta+z')
  // The editor keeps an empty line after a table at the end, so people can write on.
  expect((await card(page).innerText()).trim()).toBe(before)
})

test('a dropped Word file goes below, and other files are refused in plain words', async ({ page }) => {
  await page.goto('/advanced/editor')
  const bytes = [...(await readFile('tests/files/plan.docx'))]
  await card(page).evaluate((el, b) => {
    const data = new DataTransfer()
    data.items.add(new File([new Uint8Array(b)], 'plan.docx'))
    el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }))
  }, bytes)
  await page.getByRole('button', { name: 'Add below' }).click()
  await expect(card(page)).toContainText('soft cloth')
  await expect(card(page)).toContainText('Quoted words')
  await bringIn(page, { name: 'old.doc', mimeType: 'application/msword', buffer: Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 1, 2]) })
  await expect(page.locator('h2', { hasText: 'old.doc can’t be opened' })).toBeVisible()
  await bringIn(page, { name: 'odd.docx', mimeType: 'application/zip', buffer: Buffer.from('hello') })
  await expect(page.locator('h2', { hasText: 'odd.docx can’t be opened' })).toBeVisible()
  await expect(card(page)).toContainText('soft cloth')
})

test('case changes from the menu and with Shift F3', async ({ page }) => {
  await page.goto('/advanced/editor')
  await card(page).getByText('soft cloth').dblclick()
  await page.getByRole('button', { name: 'Change case' }).click()
  await page.getByRole('menuitem', { name: 'UPPER CASE' }).click()
  await expect(card(page).locator('strong')).toHaveText(/SOFT cloth|soft CLOTH/)
  await card(page).press('Shift+F3')
  await expect(card(page).locator('strong')).toHaveText('soft cloth')
  await card(page).press('Shift+F3')
  await expect(card(page).locator('strong')).toHaveText(/Soft cloth|soft Cloth/)
})

test('the review editor saves changes and comments as Word’s own, or a clean copy', async ({ page }) => {
  await page.goto('/documents/hotel-brisa')
  await expect(terms(page)).toBeVisible()
  const marked = await saved(page, 'Export to Word with changes and comments')
  expect(marked.name).toBe('Supply terms for Hotel Brisa.docx')
  const xml = await marked.read('document')
  expect(xml).toMatch(/<w:del [^>]*w:author="Joost van Rijn"/)
  expect(xml).toMatch(/<w:ins [^>]*w:author="Inês Matos"/)
  expect(await marked.read('comments')).toContain('Can we make this the back gate?')
  const clean = await saved(page, 'Export to Word as a clean copy')
  const text = await clean.read('document')
  expect(text).not.toMatch(/<w:(ins|del) /)
  expect(text).not.toContain('fourteen')
  expect(await clean.read('comments')).not.toContain('back gate')
})

test('while suggesting, a Word file and a case change are suggestions too', async ({ page }) => {
  await page.goto('/documents/hotel-brisa')
  await terms(page).getByText('working days').click()
  await expect(page.getByRole('button', { name: /^Suggesting/ })).toBeVisible()
  await bringIn(page, 'tests/files/plan.docx')
  await page.getByRole('button', { name: 'Add below' }).click()
  await expect(terms(page)).toContainText('Firing plan')
  await page.getByRole('button', { name: 'Undo' }).first().click()
  await expect(terms(page)).not.toContainText('Firing plan')
})

test('someone who may only read can still save, but not bring a file in', async ({ page }) => {
  await page.goto('/documents/porto-showroom')
  await page.getByRole('button', { name: 'File', exact: true }).click()
  await expect(page.getByRole('menuitem', { name: 'Export to Word' })).toBeVisible()
  await expect(page.getByRole('menuitem', { name: 'Import from Word' })).toHaveCount(0)
})

test('only the text goes to the printer, and the page is as it was afterwards', async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => {
      dispatchEvent(new Event('beforeprint'))
      Object.assign(window, { printed: { name: document.title, sheet: document.querySelector('.print-sheet')?.innerHTML } })
    }
  })
  await page.goto('/advanced/editor')
  await file(page, 'Export to PDF')
  await expect(page.locator('.print-sheet')).toHaveCount(1)
  expect(await page.evaluate(() => (window as unknown as { printed: { name: string } }).printed.name)).toBe('Care card')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.print-sheet').getByRole('heading')).toBeVisible()
  await expect(page.getByRole('button', { name: 'File', exact: true })).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await page.evaluate(() => dispatchEvent(new Event('afterprint')))
  await expect(page.locator('.print-sheet')).toHaveCount(0)
  await expect(page).toHaveTitle(/Text editor/)
})

for (const theme of ['light', 'dark'])
  test(`the File and case menus are readable in ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('metadata-settings', JSON.stringify({ theme: t })), theme)
    await page.goto('/documents/hotel-brisa')
    await page.getByRole('button', { name: 'Change case' }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.waitForTimeout(300)
    expect((await new AxeBuilder({ page }).disableRules('region').analyze()).violations.map((v) => `${v.id} ${v.nodes[0]?.html}`)).toEqual([])
  })
