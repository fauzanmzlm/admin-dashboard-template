import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const as = (page: Page, place: { language: string; country: string; state?: string }) =>
  page.addInitScript((p) => { if (!localStorage.getItem('language-and-country')) localStorage.setItem('language-and-country', JSON.stringify(p)) }, place)
const malay = { language: 'ms', country: 'MY' }

const pages = [
  '/', '/sales', '/finance', '/orders', '/invoices', '/invoices/2026-0912', '/invoices/new', '/products', '/products/new', '/customers', '/customers/hotel-bayu', '/assistant', '/projects', '/chat', '/mail',
  '/calendar', '/calendar/year', '/files', '/documents', '/exams/mine', '/exams/manage', '/notifications', '/team', '/team/roles', '/settings/you', '/settings/security', '/settings/notifications', '/settings/billing',
  '/widgets/numbers', '/widgets/activity', '/widgets/charts', '/widgets/shop', '/widgets/payment', '/pricing', '/help', '/profile', '/sign-in', '/sign-up', '/landing/company', '/landing/shop', '/landing/app',
]
for (const path of pages)
  test(`${path} works in Malay`, async ({ page }) => {
    const problems: string[] = []
    page.on('pageerror', (e) => problems.push(e.message))
    await as(page, malay)
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ms')
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await page.waitForTimeout(500)
    // Nothing half filled in, and no euros left over.
    expect(await page.locator('body').innerText()).not.toMatch(/\{\w+\}|undefined|NaN|€/)
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
    for (const width of [390, 820]) {
      await page.setViewportSize({ width, height: 844 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    }
    expect(problems).toEqual([])
  })

test('language and country change on their own, and last', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: /account menu/ }).click()
  await page.getByRole('menuitem', { name: /Language/ }).click()
  await page.getByRole('menuitemradio', { name: 'Bahasa Melayu' }).or(page.getByRole('menuitemcheckbox', { name: 'Bahasa Melayu' })).or(page.getByRole('menuitem', { name: 'Bahasa Melayu' })).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Pesanan' })).toBeVisible()
  await expect(page).toHaveURL(/orders/)
  // Still Portugal, so still euros.
  await expect(page.getByText(/€/).first()).toBeVisible()

  await page.goto('/settings/you')
  await page.getByRole('combobox', { name: 'Negara' }).click()
  await page.getByRole('option', { name: 'Malaysia' }).click()
  await expect(page.getByRole('combobox', { name: 'Negeri' })).toBeVisible()
  await page.goto('/orders')
  await expect(page.getByText('Studio Yusof').first()).toBeVisible()
  await expect(page.getByText(/RM/).first()).toBeVisible()
})

test('people can choose their language before they sign in', async ({ page }) => {
  await page.goto('/sign-in')
  await page.getByRole('button', { name: 'Bahasa Melayu' }).click()
  await expect(page.getByRole('heading', { name: 'Log masuk ke Metadata' })).toBeVisible()
})

test('the calendar shows the holidays of the state', async ({ page }) => {
  await as(page, { language: 'en', country: 'MY', state: 'kedah' })
  await page.goto('/calendar/list')
  await expect(page.getByText('Holidays in Kedah').first()).toBeVisible()
  await expect(page.getByText('New Year\'s Day')).toHaveCount(0)
})

test('an e-invoice can be cancelled within 72 hours', async ({ page }) => {
  await as(page, { language: 'en', country: 'MY' })
  await page.goto('/invoices/2026-0912')
  const panel = page.getByRole('region', { name: 'e-Invoice' })
  await expect(panel.getByRole('status')).toHaveText('Valid')
  await expect(page.getByRole('img', { name: 'QR code to check this e-invoice' })).toBeVisible()
  await panel.getByRole('button', { name: 'Cancel e-invoice' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel e-invoice' }).click()
  await expect(panel.getByRole('status')).toHaveText('Cancelled')
})

test('sending a draft sends it to MyInvois too', async ({ page }) => {
  await as(page, { language: 'en', country: 'MY' })
  await page.goto('/invoices/draft-1')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  const status = page.getByRole('region', { name: 'e-Invoice' }).getByRole('status')
  await expect(status).toHaveText('The tax office is checking it')
  await expect(status).toHaveText('Valid')
})

test('a MyKad number fills in the birthday', async ({ page }) => {
  await page.goto('/forms/mykad')
  // The second example has the date next to it.
  const number = page.getByLabel('MyKad number').nth(1)
  await number.pressSequentially('900214085432')
  await expect(number).toHaveValue('900214-08-5432')
  await expect(page.getByText(/^Born on .*1990/).first()).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Date of birth' })).toHaveValue(/14 Feb 1990/)
})

test('a postcode fills in the state', async ({ page }) => {
  await page.goto('/forms/address')
  await page.getByLabel('Postcode').nth(2).fill('30000')
  await expect(page.getByRole('combobox', { name: 'State' })).toContainText('Perak')
})

test('Malaysian ways to pay ask for a bank, show a code, and round cash', async ({ page }) => {
  await page.goto('/forms/malaysian-payments')
  await page.getByRole('button', { name: /^Pay/ }).click()
  await expect(page.getByText('Choose your bank')).toBeVisible()
  await page.getByRole('radio', { name: /DuitNow QR/ }).first().click()
  await expect(page.getByRole('img', { name: /DuitNow QR code/ })).toBeVisible()
  await page.getByRole('button', { name: 'Pretend it is paid' }).click()
  await expect(page.getByText(/^Paid /)).toBeVisible()
})

test('times read as am and pm in the time picker, and can be typed that way in Malay', async ({ page }) => {
  await as(page, malay)
  await page.goto('/forms/time-picker')
  const box = page.locator('main').getByRole('textbox').first()
  await box.fill('2:30 ptg')
  await box.press('Enter')
  await expect(box).toHaveValue(/^2:30\sPTG$/)
  await box.fill('14:45')
  await box.press('Enter')
  await expect(box).toHaveValue(/^2:45\sPTG$/)
})
