import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const signIn = async (page: Page) => {
  await page.getByLabel('Email').fill('sam@example.com')
  await page.getByLabel('Password', { exact: true }).fill('long enough')
  await page.getByRole('button', { name: 'Sign in' }).click()
}

test('only people who signed in get inside', async ({ page }) => {
  await page.goto('/people')
  await expect(page).toHaveURL('/sign-in')
  await signIn(page)
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
  await page.goto('/people')
  await expect(page.getByRole('heading', { name: 'People' })).toBeVisible()
  await page.getByRole('button', { name: /account menu/ }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: "You're signed out" })).toBeVisible()
  await page.goto('/')
  await expect(page).toHaveURL('/sign-in')
})

test('people can be added, removed and brought back', async ({ page }) => {
  await page.goto('/')
  await signIn(page)
  await page.getByRole('link', { name: 'People', exact: true }).click()
  await page.getByRole('button', { name: 'Add person' }).click()
  const box = page.getByRole('dialog')
  await box.getByRole('button', { name: 'Add person' }).click()
  await expect(box.getByText('Enter a name')).toBeVisible()
  await box.getByLabel('Name').fill('Priya Costa')
  await box.getByLabel('Email').fill('ana@example.com')
  await box.getByRole('button', { name: 'Add person' }).click()
  await expect(page.getByRole('row', { name: /Priya Costa/ })).toBeVisible()
  await page.getByRole('checkbox', { name: 'Select Priya Costa' }).click()
  await page.getByRole('button', { name: 'Remove' }).click()
  await expect(page.getByRole('row', { name: /Priya Costa/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('row', { name: /Priya Costa/ })).toBeVisible()
})

for (const theme of ['light', 'dark'])
  test(`no page has accessibility faults or spills on a phone, in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme as 'light' | 'dark' })
    await page.goto('/')
    await signIn(page)
    await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
    for (const path of ['/', '/people', '/settings/you', '/team', '/team/roles/member', '/settings/billing', '/settings/notifications', '/notifications', '/theme', '/sign-in', '/nowhere']) {
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.goto(path)
      await expect(page.locator('h1:visible')).toBeVisible()
      await expect(page.locator('.animate-pulse')).toHaveCount(0)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
      await page.setViewportSize({ width: 360, height: 740 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: path }).toBeLessThanOrEqual(0)
    }
  })
