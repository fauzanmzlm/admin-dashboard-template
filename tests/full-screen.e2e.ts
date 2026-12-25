import { expect, type Page, test } from '@playwright/test'

const filled = (page: Page) => page.evaluate(() => document.fullscreenElement === document.documentElement)

test('the app fills the screen from the top bar, and menus still open there', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Full screen', exact: true }).click()
  const leave = page.getByRole('button', { name: 'Leave full screen' })
  await expect(leave).toBeVisible()
  expect(await filled(page)).toBe(true)
  await page.getByRole('button', { name: /account menu/ }).click()
  await expect(page.getByRole('menuitem', { name: 'Sign out' })).toBeVisible()
  await page.getByRole('menuitem', { name: 'Account settings' }).click()
  await expect(page).toHaveURL(/settings/)
  expect(await filled(page)).toBe(true)
  await leave.click()
  await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible()
  expect(await filled(page)).toBe(false)
})

test('search can fill the screen too', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByRole('dialog').getByRole('combobox')).toBeFocused()
  await page.keyboard.type('fullscreen')
  await page.keyboard.press('Enter')
  await expect.poll(() => filled(page)).toBe(true)
})

test('where full screen is refused, a message gives the browser’s own shortcut', async ({ page }) => {
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () => Promise.reject(new TypeError('Not allowed'))
  })
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Full screen', exact: true }).click()
  await expect(page.getByText('Full screen isn’t allowed here').first()).toBeVisible()
  await expect(page.getByText(/^Press .+ instead\.$/).first()).toBeVisible()
})
