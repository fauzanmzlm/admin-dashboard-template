import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

/** A first visit, before anyone chose a language. */
const fresh = { storageState: { cookies: [], origins: [] } }

const pages = [
  '/', '/sales', '/finance', '/orders', '/invoices', '/invoices/2026-0912', '/invoices/new', '/products', '/products/new', '/customers', '/customers/hotel-bayu', '/assistant', '/projects', '/chat', '/mail',
  '/calendar', '/calendar/year', '/files', '/documents', '/exams/mine', '/exams/manage', '/notifications', '/team', '/team/roles', '/settings/you', '/settings/security', '/settings/notifications', '/settings/billing',
  '/widgets/numbers', '/widgets/activity', '/widgets/charts', '/widgets/shop', '/widgets/payment', '/pricing', '/help', '/profile', '/sign-in', '/sign-up', '/landing/company', '/landing/shop', '/landing/app',
]
test.describe('a first visit', () => {
  test.use(fresh)
  for (const path of pages)
    test(`${path} works in Malay`, async ({ page }) => {
      const problems: string[] = []
      page.on('pageerror', (e) => problems.push(e.message))
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', 'ms')
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      await page.waitForTimeout(500)
      // Nothing half filled in, and nothing left from another country.
      expect(await page.locator('body').innerText()).not.toMatch(/\{\w+\}|undefined|NaN|€|\bVAT\b|Portug|Porto\b|Lisb/)
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
      for (const width of [390, 820]) {
        await page.setViewportSize({ width, height: 844 })
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      }
      expect(problems).toEqual([])
    })

  test('starts in Malay, and the choice lasts', async ({ page }) => {
    await page.goto('/orders')
    await expect(page.getByRole('heading', { level: 1, name: 'Pesanan' })).toBeVisible()
    await expect(page.getByText(/RM\d/).first()).toBeVisible()
    await page.getByRole('button', { name: /Menu akaun/i }).click()
    await page.getByRole('menuitem', { name: /Bahasa/ }).click()
    await page.getByRole('menuitem', { name: 'English' }).or(page.getByRole('menuitemcheckbox', { name: 'English' })).or(page.getByRole('menuitemradio', { name: 'English' })).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible()
    await expect(page).toHaveURL(/orders/)
    await page.goto('/settings/you')
    await expect(page.getByRole('combobox', { name: 'Language' })).toContainText('English')
    await expect(page.getByRole('combobox', { name: /Country|State/ })).toHaveCount(0)
  })

  test('people can choose English before they sign in', async ({ page }) => {
    await page.goto('/sign-in')
    await expect(page.getByRole('heading', { name: 'Log masuk ke Metadata' })).toBeVisible()
    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.getByRole('heading', { name: 'Sign in to Metadata' })).toBeVisible()
  })
})

test('a language chosen in the earlier version stays', async ({ page }) => {
  await page.addInitScript(() => { localStorage.removeItem('language'); localStorage.setItem('language-and-country', '{"language":"en","country":"PT"}') })
  await page.goto('/orders')
  await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible()
})

test('settings ask for a language, with its flag, and no country', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Layout and preview' }).first().click()
  const box = page.getByRole('dialog').getByRole('combobox', { name: 'Language' })
  await expect(box.locator('svg').first()).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('combobox', { name: /Country|State/ })).toHaveCount(0)
  await box.click()
  await expect(page.getByRole('option')).toHaveText(['Bahasa Melayu', 'English'])
  await expect(page.getByRole('option', { name: 'Bahasa Melayu' }).locator('svg').first()).toBeVisible()
  await page.getByRole('option', { name: 'Bahasa Melayu' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Pesanan' })).toBeVisible()
})

test('the calendar shows the holidays of Kuala Lumpur', async ({ page }) => {
  await page.goto('/calendar/list')
  await expect(page.getByText('Holidays in Kuala Lumpur').first()).toBeVisible()
  await expect(page.getByText('New Year\'s Day').first()).toBeVisible()
})

test('an e-invoice can be cancelled within 72 hours', async ({ page }) => {
  await page.goto('/invoices/2026-0912')
  const panel = page.getByRole('region', { name: 'e-Invoice' })
  await expect(panel.getByRole('status')).toHaveText('Valid')
  await expect(page.getByRole('img', { name: 'QR code to check this e-invoice' })).toBeVisible()
  await panel.getByRole('button', { name: 'Cancel e-invoice' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel e-invoice' }).click()
  await expect(panel.getByRole('status')).toHaveText('Cancelled')
})

test('sending a draft sends it to MyInvois too', async ({ page }) => {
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
  await page.getByRole('textbox', { name: 'Postcode' }).nth(2).fill('30000')
  await expect(page.getByRole('combobox', { name: 'State' }).nth(2)).toContainText('Perak')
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

test.describe('in Malay', () => {
  test.use(fresh)
  test('times can be typed with pg and ptg', async ({ page }) => {
    await page.goto('/forms/time-picker')
    const box = page.locator('main').getByRole('textbox').first()
    await box.fill('2:30 ptg')
    await box.press('Enter')
    await expect(box).toHaveValue(/^2:30\sPTG$/)
    await box.fill('14:45')
    await box.press('Enter')
    await expect(box).toHaveValue(/^2:45\sPTG$/)
  })
})

test('Malay fits a small phone with the largest text', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('language', 'ms')
    localStorage.setItem('metadata-settings', JSON.stringify({ text: 'larger' }))
  })
  await page.setViewportSize({ width: 360, height: 900 })
  for (const path of ['/', '/customers', '/calendar', '/files', '/sign-in', '/settings/you']) {
    await page.goto(path)
    await expect(page.locator('h1:visible')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
  }
})
