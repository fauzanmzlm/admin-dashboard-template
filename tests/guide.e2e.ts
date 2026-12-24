import { expect, test } from '@playwright/test'
import { guidePages } from '../src/pages/guide/list'

test('the guide reads from first page to last, and no page spills on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/guide/start')
  for (const [i, p] of guidePages.entries()) {
    await expect(page.getByRole('heading', { level: 1, name: p.name })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p.slug).toBeLessThanOrEqual(0)
    const next = guidePages[i + 1]
    if (next) await page.getByRole('navigation', { name: 'More of the guide' }).getByRole('link', { name: next.name }).click()
  }
})

test('the guide shows the theme you have on', async ({ page }) => {
  await page.goto('/theme')
  await page.getByRole('button', { name: 'Brick' }).click()
  await page.goto('/guide/make-it-yours')
  await expect(page.getByLabel('Code in src/theme.ts')).toContainText('#a5402a')
})
