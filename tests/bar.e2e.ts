import { expect, type Page, test } from '@playwright/test'

const bar = (page: Page) => page.getByRole('banner')
const line = (page: Page) => bar(page).evaluate((el) => getComputedStyle(el).boxShadow)
const top = async (page: Page) => (await bar(page).boundingBox())!.y

test('the top bar stays in place, with a line only while the page is scrolled', async ({ page }) => {
  await page.goto('/orders')
  await expect(page.getByRole('row').nth(5)).toBeVisible()
  expect(await line(page)).toBe('none')
  await page.mouse.move(700, 500)
  await page.mouse.wheel(0, 400)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200)
  await expect.poll(() => line(page)).not.toBe('none')
  expect(await top(page)).toBe(0)
  await page.getByRole('button', { name: /^Notifications/ }).click()
  await expect(page.getByRole('link', { name: 'See all' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await page.evaluate(() => scrollTo(0, 0))
  await expect.poll(() => line(page)).toBe('none')
})

test('what someone tabs to is never behind the bar', async ({ page }) => {
  await page.goto('/ui/notifications')
  await page.getByRole('button', { name: 'Show two' }).focus()
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press('Shift+Tab')
    const y = await page.evaluate(() => (document.activeElement?.closest('main') ? document.activeElement.getBoundingClientRect().top : 99))
    expect(y).toBeGreaterThanOrEqual(63)
  }
})

test('the tools of a document stop below the bar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 })
  await page.goto('/documents/hotel-brisa')
  const tools = page.getByRole('button', { name: /Suggesting/ }).first()
  await expect(tools).toBeVisible()
  await page.evaluate(() => scrollTo(0, 500))
  await expect.poll(async () => Math.round((await tools.boundingBox())!.y)).toBeGreaterThanOrEqual(63)
  expect((await tools.boundingBox())!.y).toBeLessThan(100)
})

test('trying another role adds its line above the bar, and both stay', async ({ page }) => {
  await page.goto('/team/roles/manager')
  await page.getByRole('button', { name: 'See the app as Manager' }).click()
  await page.getByRole('link', { name: 'Orders', exact: true }).click()
  await expect(page.getByRole('row').nth(5)).toBeVisible()
  await page.evaluate(() => scrollTo(0, 400))
  await expect(page.getByText('You are seeing the app as Manager.')).toBeInViewport()
  await expect(bar(page)).toBeInViewport({ ratio: 1 })
})
