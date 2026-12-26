import { expect, test } from '@playwright/test'

test('the experiment page opens from the menu and can be used', async ({ page }) => {
  await page.goto('/')
  const menu = page.getByRole('navigation', { name: 'Main' })
  await menu.getByRole('button', { name: 'Experiment' }).click()
  await menu.getByRole('link', { name: 'My page' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'My page' })).toBeVisible()
  await page.getByLabel('Your name').fill('Aina')
  await page.getByRole('button', { name: 'Say hello' }).click()
  await expect(page.getByText('Hello, Aina')).toBeVisible()
  await page.getByRole('button', { name: 'Add one' }).click()
  await expect(page.getByRole('region', { name: 'A number that changes' }).getByText('1', { exact: true })).toBeVisible()
  await expect(page.getByRole('table', { name: 'My users' })).toBeVisible()
})
