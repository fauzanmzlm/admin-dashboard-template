import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const open = (page: Page) => page.getByRole('button', { name: /account menu/ }).click()

test('the account menu says who you are and leads to what is yours', async ({ page }) => {
  await page.goto('/icons')
  await open(page)
  const who = page.getByRole('menuitem', { name: /Aisyah Rahman/ })
  await expect(who).toContainText('aisyah@metadata.example')
  await expect(who).toContainText('Owner')
  await page.waitForTimeout(300)
  const { violations } = await new AxeBuilder({ page }).include('[role=menu]').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await page.getByRole('menuitem', { name: 'Notification settings' }).click()
  await expect(page).toHaveURL('/settings/notifications')
  await open(page)
  await who.click()
  await expect(page).toHaveURL('/profile')
})

test('the theme changes without closing the menu', async ({ page }) => {
  await page.goto('/icons')
  await open(page)
  await page.getByRole('menuitemradio', { name: 'Dark' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('menuitemradio', { name: 'Dark' })).toBeChecked()
  await page.getByRole('menuitem', { name: 'Layout and preview' }).click()
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible()
})

test('busy is remembered, and keeps messages from popping up', async ({ page }) => {
  await page.goto('/advanced/notices')
  await open(page)
  await page.getByRole('menuitem', { name: /Status/ }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Busy' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: /account menu for Aisyah Rahman, busy/ })).toBeVisible()
  await page.getByRole('button', { name: 'Send me one' }).click()
  await expect(page.getByRole('banner').getByRole('button', { name: 'Notifications, 5 unread' })).toBeVisible()
  await expect(page.getByText('Northam Bakery placed an order')).toHaveCount(0)
})

test('billing is left out for a role that can’t open it', async ({ page }) => {
  await page.goto('/team/roles/viewer')
  await page.getByRole('button', { name: 'See the app as Viewer' }).click()
  await open(page)
  await expect(page.getByRole('menuitem', { name: /Aisyah Rahman/ })).toContainText('Seeing the app as Viewer')
  await expect(page.getByRole('menuitem', { name: 'Notification settings' })).toBeVisible()
  await expect(page.getByRole('menuitem', { name: 'Billing' })).toHaveCount(0)
})
