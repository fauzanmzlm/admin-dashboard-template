import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const settings = (page: Page, s: object) => page.addInitScript((v) => localStorage.setItem('metadata-settings', v), JSON.stringify({ theme: 'light', ...s }))
const place = (page: Page, language: string, country: string) => page.addInitScript((v) => localStorage.setItem('language-and-country', v), JSON.stringify({ language, country }))
const faults = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)
const sitAs = (page: Page, seat: string) => page.getByRole('radio', { name: seat }).click()

test('every page has its own name in the tab', async ({ page }) => {
  await page.goto('/orders')
  await expect(page).toHaveTitle(/^Orders \| Metadata/)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Invoices' }).click()
  await expect(page).toHaveTitle(/^Invoices \| Metadata/)
  await page.goto('/customers/hotel-brisa')
  await expect(page).toHaveTitle(/^Hotel Brisa/)
  await page.goto('/sign-in')
  await expect(page).toHaveTitle(/^Sign in/)
})

test('a page that breaks keeps the menu and offers a way on', async ({ page }) => {
  await page.goto('/breaks')
  await expect(page.getByRole('heading', { level: 1, name: 'This page stopped working' })).toBeVisible()
  await page.getByText('Details for support').click()
  await expect(page.getByText('This page breaks on purpose')).toBeVisible()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Orders' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible()
})

test('a page file that failed to download can be fetched again', async ({ page }) => {
  await page.goto('/orders')
  await page.route(/assets\/audit-.*\.js/, (r) => r.abort())
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Audit log' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'This page didn’t load' })).toBeVisible()
  await page.unroute(/assets\/audit-.*\.js/)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Audit log' })).toBeVisible()
})

test('text size and stronger contrast change the page and are remembered', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Change colours and text' }).click()
  await page.getByRole('radio', { name: 'Larger' }).click()
  await page.getByRole('switch', { name: 'Stronger contrast' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveCSS('font-size', '20px')
  await expect(page.locator('html')).toHaveAttribute('data-contrast', /.*/)
  await page.waitForTimeout(300)
  expect(await faults(page)).toEqual([])
})

test('nothing spills sideways with the largest text', async ({ page }) => {
  test.setTimeout(90_000)
  await settings(page, { text: 'larger', contrast: true, official: true })
  for (const width of [360, 1280])
    for (const path of ['/', '/orders', '/applications', '/applications/new', '/reports', '/audit', '/calendar', '/chat', '/sign-in']) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      await expect(page.locator('h1:visible')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} at ${width}`).toBeLessThanOrEqual(0)
    }
})

test('the government banner is off until someone turns on the example', async ({ page }) => {
  await page.goto('/orders')
  await expect(page.getByText('Official website of the Government of Malaysia')).toHaveCount(0)
  await page.getByRole('button', { name: 'Layout and preview' }).first().click()
  await page.getByRole('switch', { name: 'Government banner' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByText('Example:')).toBeVisible()
  await page.getByRole('button', { name: 'How to check' }).click()
  await expect(page.getByText(/Only government bodies/)).toBeVisible()
  expect(await faults(page)).toEqual([])
})

test('MyDigital ID is offered in Malaysia only', async ({ page }) => {
  await page.goto('/sign-in')
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /MyDigital ID/ })).toHaveCount(0)
  await place(page, 'en', 'MY')
  await page.goto('/sign-in')
  await page.getByRole('button', { name: 'Continue with MyDigital ID' }).click()
  await expect(page.getByText('This button is a design', { exact: false }).first()).toBeVisible()
})

test('all of the menu and the page follow the chosen language', async ({ page }) => {
  await place(page, 'ms', 'MY')
  await page.goto('/applications')
  await expect(page.getByRole('heading', { level: 1, name: 'Permohonan saya' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Pesanan', exact: true })).toBeVisible()
  await expect(page.getByText('Permit papan tanda').first()).toBeVisible()
})

test('an application goes from the applicant to the officer to the manager', async ({ page }) => {
  await page.goto('/applications/new')
  await page.getByRole('radio', { name: /Signboard permit/ }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText('Give it a short name')).toBeVisible()
  await page.getByLabel('Short name').fill('Sign for the new shop')
  await page.getByLabel('Where').fill('Market square 9')
  await page.getByLabel('Why').fill('So people find the door.')
  await page.getByRole('button', { name: 'Continue' }).click()
  const slots = page.locator('main input[type=file]')
  for (const i of [0, 1]) await slots.nth(i).setInputFiles({ name: `file-${i}.pdf`, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') })
  await page.waitForTimeout(2500)
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('checkbox', { name: /Everything here is true/ }).click()
  await page.getByRole('button', { name: /^Send/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Sign for the new shop' })).toBeVisible()

  await sitAs(page, 'Officer')
  const pass = page.getByRole('button', { name: 'Pass on for a decision' })
  await expect(pass).toBeDisabled()
  for (const box of await page.locator('main').getByRole('checkbox').all()) await box.click()
  await pass.click()
  await page.getByRole('dialog').getByRole('button', { name: 'Pass on for a decision' }).click()

  await sitAs(page, 'Manager')
  await page.getByRole('button', { name: 'Turn down' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Turn down' }).click()
  await expect(page.getByText('Say why, so they know what to do.')).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('button', { name: 'Approve' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByText('Approved by Marta Sá').first()).toBeVisible()
  await page.getByRole('link', { name: 'Open the letter' }).first().click()
  await expect(page.getByRole('article')).toContainText('We are glad to say yes.')

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Audit log' }).click()
  await expect(page.getByRole('button', { name: /Sign for the new shop/ }).first()).toBeVisible()
})

test('a report prints on paper without the menu', async ({ page }) => {
  await page.goto('/reports/stock')
  await expect(page.getByRole('article', { name: /./ })).toContainText('Stock today')
  await page.getByLabel('Remarks').fill('Checked by hand.')
  await expect(page.getByRole('article')).toContainText('Checked by hand.')
  await page.getByRole('switch', { name: 'Letterhead' }).click()
  await expect(page.getByRole('article')).not.toContainText('Rua do Forno 18')
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden()
  await expect(page.getByRole('article')).toBeVisible()
})

test('the audit log shows what a value was before', async ({ page }) => {
  await page.goto('/audit')
  await page.getByPlaceholder('Person, thing or value').fill('Hotel Brisa')
  await page.getByRole('button', { name: 'Hotel Brisa' }).click()
  await expect(page.getByRole('dialog')).toContainText('+351 220 000 101')
  await expect(page.getByRole('button', { name: /Delete/ })).toHaveCount(0)
})
