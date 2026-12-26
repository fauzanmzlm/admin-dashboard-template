import { expect, test } from '@playwright/test'

test('settings save, undo and guard the account', async ({ page }) => {
  await page.goto('/settings/you')
  await page.getByLabel('Name', { exact: true }).fill('Aisyah M.')
  await expect(page.getByText('You have changes to save')).toBeVisible()
  await page.getByRole('button', { name: 'Undo changes' }).click()
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Aisyah Rahman')
  await page.goto('/settings/billing')
  await page.getByRole('button', { name: 'Close account' }).click()
  const last = page.getByRole('alertdialog').getByRole('button', { name: 'Close account' })
  await last.click()
  await expect(page.getByText('Type metadata to go on, or keep the account')).toBeVisible()
  await page.getByLabel('Type metadata to confirm').fill('metadata')
  await last.click()
  await expect(page.getByText('the account would close now')).toBeVisible()
})

test('people are invited and removed', async ({ page }) => {
  await page.goto('/team')
  await page.getByRole('button', { name: 'Invite people' }).click()
  await page.getByRole('textbox', { name: 'Email addresses' }).fill('leo@metadata.example')
  await page.keyboard.press('Enter')
  await page.getByRole('button', { name: 'Send invite' }).click()
  await expect(page.getByText('8 of 10 people')).toBeVisible()
  await page.getByRole('button', { name: 'Delete, leo' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('7 of 10 people')).toBeVisible()
})

test('help finds an answer, or offers a person', async ({ page }) => {
  await page.goto('/help')
  await page.getByLabel('Search help').fill('refund')
  await expect(page.getByText('Banks take three to five days')).toBeVisible()
  await page.getByLabel('Search help').fill('zebra')
  await page.getByRole('main').getByRole('button', { name: 'Write to us' }).first().click()
  await expect(page.getByRole('dialog', { name: 'Write to us' })).toBeVisible()
})

test('prices change with how people pay', async ({ page }) => {
  await page.goto('/pricing')
  await expect(page.getByText('RM39', { exact: true })).toBeVisible()
  await page.getByRole('radio', { name: /Each year/ }).click()
  await expect(page.getByText('RM32', { exact: true })).toBeVisible()
  await expect(page.getByText('RM384 once a year')).toBeVisible()
})
