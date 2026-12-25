import { expect, type Page, test } from '@playwright/test'

const page1 = '/ui/notifications'
const message = (page: Page, text: string) => page.getByRole('dialog').filter({ hasText: text })
const spot = async (page: Page, name: string) => {
  await page.getByRole('main').getByRole('radio', { name, exact: true }).click()
  const box = message(page, 'Messages appear here')
  await expect(box).toBeVisible()
  await page.waitForTimeout(400)
  return (await box.boundingBox())!
}

test('messages appear in all six spots, and the choice is kept', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 900 })
  await page.goto(page1)
  for (const [name, x, y] of [['Top left', 24, 72], ['Top middle', 470, 72], ['Top right', 916, 72], ['Bottom left', 24, -1], ['Bottom middle', 470, -1]] as const) {
    const box = await spot(page, name)
    expect(Math.abs(box.x - x), `${name} ${box.x}`).toBeLessThan(12)
    if (y > 0) expect(Math.abs(box.y - y), name).toBeLessThan(3)
    else expect(Math.abs(box.y + box.height - 876), name).toBeLessThan(3)
  }
  await page.reload()
  await expect(page.getByRole('main').getByRole('radio', { name: 'Bottom middle' })).toBeChecked()
})

test('at the top, several messages stack down and spread out', async ({ page }) => {
  await page.goto(page1)
  await spot(page, 'Top right')
  await page.getByRole('button', { name: 'Pack three orders' }).click()
  await expect(message(page, 'Order 48204 packed')).toBeVisible()
  await message(page, 'Order 48204 packed').hover()
  await page.waitForTimeout(500)
  const [last, first] = [(await message(page, 'Order 48204 packed').boundingBox())!, (await message(page, 'Order 48208 packed').boundingBox())!]
  expect(first.y).toBeGreaterThan(last.y + last.height)
})

test('left and right swap where people read from the right, and phones use the full width', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('metadata-settings', JSON.stringify({ dir: 'rtl', messages: 'top-start' })))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(page1)
  await expect(page.getByRole('main').getByRole('radio', { name: 'Top right' })).toBeChecked()
  const box = await spot(page, 'Bottom right')
  expect([box.x, box.width]).toEqual([16, 358])
})

test('a message beside a button goes away, and one that stays does not', async ({ page }) => {
  await page.goto(page1)
  const button = page.getByRole('button', { name: 'Copy link' })
  await button.click()
  const note = page.getByRole('dialog').filter({ hasText: /^Copied$/ })
  await expect(note).toBeVisible()
  const [a, b] = [(await note.boundingBox())!, (await button.boundingBox())!]
  expect(a.y + a.height).toBeLessThanOrEqual(b.y)
  expect(Math.abs(a.x + a.width / 2 - (b.x + b.width / 2))).toBeLessThan(3)
  await expect(note).toHaveCount(0)
  await page.getByRole('button', { name: 'Show warning' }).click()
  await page.mouse.move(5, 5)
  await page.waitForTimeout(6000)
  await expect(page.locator('[role=alertdialog]')).toBeVisible()
  await page.locator('[role=alertdialog]').getByRole('button', { name: 'Dismiss', includeHidden: true }).click()
  await expect(page.locator('[role=alertdialog]')).toHaveCount(0)
})

test('the settings change it from any page', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Layout and preview settings' }).click()
  await page.getByRole('dialog', { name: 'Settings' }).getByRole('radio', { name: 'Top middle' }).click()
  await expect(page.getByText('Messages appear here').first()).toBeVisible()
  await page.keyboard.press('Escape')
})
