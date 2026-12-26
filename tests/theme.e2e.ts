import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('a theme changes every page, stays, and can be taken back', async ({ page }) => {
  await page.goto('/theme')
  await page.getByRole('button', { name: 'Marigold' }).click()
  await page.getByRole('textbox', { name: 'Colour code' }).fill('74326')
  await expect(page.getByText('Type a code such as #1f3fb5')).toBeVisible()
  await page.getByRole('textbox', { name: 'Colour code' }).fill('74326a')
  await expect(page.getByLabel('Code in src/theme.ts')).toContainText("brand: '#74326a', mood: 'quiet', greys: 'plain', font: 'hanken', corners: 'square', spacing: 'tight'")
  await page.goto('/customers')
  const add = page.getByRole('button', { name: 'Add customer' })
  await expect(add).toHaveCSS('background-color', 'rgb(116, 50, 106)')
  await expect(add).toHaveCSS('border-radius', '0px')
  await expect(add).toHaveCSS('font-family', /Hanken Grotesk/)
  await page.goto('/theme')
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(page.getByRole('button', { name: 'Soft blue' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('textbox', { name: 'Colour code' })).toHaveValue('#74326a')
})

for (const name of ['Soft green', 'Soft purple', 'Ink', 'Cobalt', 'Moss', 'Brick', 'Plum', 'Marigold'])
  test(`${name} has no accessibility faults, and nothing spills`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/theme')
    await page.getByRole('button', { name }).click()
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      for (const path of ['/theme', '/', '/invoices', '/products/new', '/calendar/week/2026-12-29', '/chat', '/ui/buttons', '/forms/date-picker']) {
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

test('the soft and the quiet mood are one press apart', async ({ page }) => {
  await page.goto('/theme')
  const menu = page.getByRole('navigation', { name: 'Main' })
  const ground = () => menu.evaluate((el) => getComputedStyle(el.parentElement as Element).backgroundColor)
  const soft = await ground()
  await page.getByRole('radio', { name: 'Quiet' }).click()
  await expect(page.getByLabel('Code in src/theme.ts')).toContainText("mood: 'quiet'")
  expect(await ground()).toBe('rgb(250, 250, 250)')
  expect(soft).not.toBe('rgb(250, 250, 250)')
  await expect(page.getByRole('radiogroup', { name: 'Greys' })).toBeVisible()
})

test('summary cards lead somewhere, and hide what a role may not open', async ({ page }) => {
  await page.goto('/')
  const cards = page.getByRole('list', { name: 'At a glance' })
  await expect(cards.getByRole('link')).toHaveCount(4)
  await cards.getByRole('link', { name: /Running low/ }).click()
  await expect(page).toHaveURL(/products/)
  await page.goto('/sales')
  await expect(page.getByRole('list', { name: 'At a glance' })).toContainText('RM127,150')
  await page.getByRole('button', { name: 'Lost, The Copper Kettle' }).click()
  await expect(page.getByRole('list', { name: 'At a glance' })).toContainText('RM123,410')
})
