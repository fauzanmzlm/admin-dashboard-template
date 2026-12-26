import { expect, type Page, test } from '@playwright/test'

const box = (page: Page) => page.getByRole('alertdialog')
const press = (page: Page, name: string) => page.getByRole('main').getByRole('button', { name, exact: true }).click()

test.beforeEach(({ page }) => page.goto('/ui/notifications').then(() => undefined))

test('a dangerous question starts on Cancel, and Enter does no harm', async ({ page }) => {
  await page.getByRole('region', { name: 'Are you sure?' }).getByRole('button', { name: 'Delete order' }).click()
  await expect(box(page).getByRole('button', { name: 'Cancel' })).toBeFocused()
  const [b, view] = [(await box(page).boundingBox())!, page.viewportSize()!]
  expect(Math.abs(b.x + b.width / 2 - view.width / 2)).toBeLessThan(9)
  expect(Math.abs(b.y + b.height / 2 - view.height / 2)).toBeLessThan(9)
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByText('Order 48204 deleted')).toHaveCount(0)
  await page.getByRole('region', { name: 'Are you sure?' }).getByRole('button', { name: 'Delete order' }).click()
  await box(page).getByRole('button', { name: 'Delete order' }).click()
  await expect(page.getByText('Order 48204 deleted')).toBeVisible()
})

test('three choices give back the one pressed, and Escape gives back none', async ({ page }) => {
  await press(page, 'Close quote')
  await page.keyboard.press('Escape')
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByRole('main').getByRole('button', { name: 'Close quote' })).toBeFocused()
  await press(page, 'Close quote')
  await box(page).getByRole('button', { name: "Don't save" }).click()
  await expect(page.getByText('Changes left out')).toBeVisible()
})

test('a typed answer is checked first', async ({ page }) => {
  await press(page, 'Close shop')
  await expect(box(page).getByLabel('Type Kuala Lumpur to confirm')).toBeFocused()
  await page.keyboard.type('Ipoh')
  await page.keyboard.press('Enter')
  await expect(box(page).getByText('That is not the name of the shop')).toBeVisible()
  await box(page).getByLabel('Type Kuala Lumpur to confirm').fill('Kuala Lumpur')
  await page.keyboard.press('Enter')
  await expect(page.getByText('The Kuala Lumpur shop is closed')).toBeVisible()
})

test('the box waits for the work, and offers another try', async ({ page }) => {
  await press(page, 'Fail the first time')
  await box(page).getByRole('button', { name: 'Book courier' }).click()
  await page.keyboard.press('Escape')
  await expect(box(page).getByRole('button', { name: 'Cancel' })).toBeDisabled()
  await expect(box(page).getByRole('heading', { name: "The courier didn't answer" })).toBeVisible()
  await expect(box(page).getByRole('button', { name: 'Try again' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(box(page).getByRole('heading', { name: 'The courier is booked' })).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveCount(0)
})

test('it closes by itself, and holds while pointed at', async ({ page }) => {
  await press(page, 'Send with a countdown')
  await box(page).hover()
  await page.waitForTimeout(4500)
  await expect(box(page)).toBeVisible()
  await page.mouse.move(5, 5)
  await expect(box(page)).toHaveCount(0, { timeout: 6000 })
})

test('two at once take turns', async ({ page }) => {
  await press(page, 'Show two')
  await expect(box(page)).toHaveCount(1)
  await box(page).getByRole('button', { name: 'OK' }).click()
  await expect(box(page).getByRole('heading', { name: 'Kiln 2 needs a new shelf' })).toBeVisible()
  await box(page).getByRole('button', { name: 'OK' }).click()
  await expect(box(page)).toHaveCount(0)
})
