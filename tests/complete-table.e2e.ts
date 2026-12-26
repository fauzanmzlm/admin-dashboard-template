import { readFileSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import JSZip from 'jszip'

test('filters wait for Apply, count on the button, and reset', async ({ page }) => {
  await page.goto('/tables/complete')
  await page.getByRole('button', { name: 'Filters', exact: true }).click()
  await page.getByRole('combobox', { name: 'Grade' }).click()
  await page.getByRole('option', { name: 'N9' }).click()
  await page.getByRole('textbox', { name: 'From' }).fill('01/01/2021')
  await expect(page.getByText('Showing 1 to 5 of 24 results')).toBeVisible()
  await page.getByRole('button', { name: 'Apply filters' }).click()
  await expect(page.getByRole('button', { name: 'Filters, 2 on' })).toBeVisible()
  for (const row of (await page.getByRole('table', { name: 'Staff' }).getByRole('row').all()).slice(1)) await expect(row).toContainText('N9')
  await page.getByRole('button', { name: 'Filters, 2 on' }).click()
  await expect(page.getByRole('combobox', { name: 'Grade' })).toContainText('N9')
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
  await page.getByRole('button', { name: 'Reset filters' }).click()
  await expect(page.getByText('Showing 1 to 5 of 24 results')).toBeVisible()
})

test('Excel gets the columns that were ticked, under their new names', async ({ page }) => {
  await page.goto('/tables/complete')
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Export staff' })
  await dialog.getByRole('textbox', { name: 'Name for Unit' }).fill('Department')
  await dialog.getByRole('checkbox', { name: 'Grade' }).click()
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
  const [file] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: 'Export', exact: true }).click()])
  expect(file.suggestedFilename()).toBe('staff.xlsx')
  const sheet = await (await JSZip.loadAsync(readFileSync(await file.path()))).file('xl/worksheets/sheet1.xml')?.async('string') ?? ''
  expect(sheet).toContain('Department')
  expect(sheet).toContain('Aina Yusof')
  expect(sheet).not.toContain('Grade')
  expect(sheet.match(/<row /g)).toHaveLength(25)
})

test('PDF prints only the table', async ({ page }) => {
  await page.addInitScript(() => { window.print = () => { dispatchEvent(new Event('beforeprint')); document.title += ' printed' } })
  await page.goto('/tables/complete')
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Export staff' })
  await dialog.getByRole('radio', { name: 'PDF' }).click()
  await dialog.getByRole('button', { name: 'Export', exact: true }).click()
  await expect(page).toHaveTitle(/printed/)
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('cell', { name: 'Zainab Idris' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Complete table' })).toBeHidden()
})

test('each switch takes a part out of the table and the code', async ({ page }) => {
  await page.goto('/tables/complete')
  const code = page.locator('pre').first()
  const parts: [string, string, string][] = [
    ['Import', 'Import', 'importer='], ['Export', 'Export', 'file="staff"'], ['Choose columns', 'Columns', 'choose'],
    ['Edit and Delete in rows', 'Edit, Aina Yusof', 'RowActions'], ['Main button', 'New person', 'add={'], ['Filter box', 'Filters', "filter: 'choice'"],
  ]
  for (const [part, button, line] of parts) {
    await expect(page.getByRole('button', { name: button, exact: true })).toBeVisible()
    await expect(code).toContainText(line)
    await page.getByRole('switch', { name: part, exact: true }).click()
    await expect(page.getByRole('button', { name: button, exact: true })).toHaveCount(0)
    await expect(code).not.toContainText(line)
  }
  await page.getByRole('switch', { name: 'Rows per page' }).click()
  await expect(page.getByRole('row')).toHaveCount(25)
})
