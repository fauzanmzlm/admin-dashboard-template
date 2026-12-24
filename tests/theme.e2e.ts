import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('a theme changes every page, stays, and can be taken back', async ({ page }) => {
  await page.goto('/theme')
  await page.getByRole('button', { name: 'Marigold' }).click()
  await page.getByRole('textbox', { name: 'Colour code' }).fill('74326')
  await expect(page.getByText('Type a code such as #1f3fb5')).toBeVisible()
  await page.getByRole('textbox', { name: 'Colour code' }).fill('74326a')
  await expect(page.getByLabel('Code in src/theme.ts')).toContainText("brand: '#74326a', greys: 'plain', font: 'hanken', corners: 'square', spacing: 'tight'")
  await page.goto('/customers')
  const add = page.getByRole('button', { name: 'Add customer' })
  await expect(add).toHaveCSS('background-color', 'rgb(116, 50, 106)')
  await expect(add).toHaveCSS('border-radius', '0px')
  await expect(add).toHaveCSS('font-family', /Hanken Grotesk/)
  await page.goto('/theme')
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(page.getByRole('button', { name: 'Ink' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('textbox', { name: 'Colour code' })).toHaveValue('#74326a')
})

for (const name of ['Cobalt', 'Moss', 'Brick', 'Plum', 'Marigold'])
  test(`${name} has no accessibility faults, and nothing spills`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/theme')
    await page.getByRole('button', { name }).click()
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      for (const path of ['/theme', '/', '/invoices', '/products/new', '/calendar/week/2026-12-29', '/chat', '/base/buttons', '/forms/date-picker']) {
        await page.goto(path)
        await expect(page.locator('h1:visible')).toBeVisible()
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
      }
    }
    for (const width of [360, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/theme', '/', '/sales', '/orders', '/invoices/draft-2/edit', '/products', '/mail', '/files', '/calendar', '/chat']) {
        await page.goto(path)
        await expect(page.locator('h1:visible')).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} ${width}`).toBeLessThanOrEqual(0)
      }
    }
  })
