import { expect, test } from '@playwright/test'

test('the shop counts boxes, prices and delivery', async ({ page }) => {
  await page.goto('/landing/shop')
  await page.getByRole('button', { name: 'Add a box of Kinta arc' }).click()
  await page.getByRole('button', { name: /^Basket/ }).click()
  const basket = page.getByRole('dialog', { name: 'Your basket' })
  await expect(basket.getByRole('link', { name: 'Pay RM155.50' })).toBeVisible()
  await basket.getByRole('textbox').fill('3')
  await page.keyboard.press('Tab')
  await expect(basket.getByText('Free', { exact: true })).toBeVisible()
  await expect(basket.getByRole('link', { name: 'Pay RM412.50' })).toBeVisible()
  await basket.getByRole('button', { name: 'Take out Kinta arc' }).click()
  await expect(basket.getByText('Nothing here yet')).toBeVisible()
})

test('the shop works out a room', async ({ page }) => {
  await page.goto('/landing/shop')
  await expect(page.getByText('14 boxes, RM2,240.00')).toBeVisible()
  await page.getByRole('slider', { name: 'Width' }).press('End')
  await expect(page.getByText('27 boxes, RM4,320.00')).toBeVisible()
})

test('samples need an address, and stop at three', async ({ page }) => {
  await page.goto('/landing/company')
  await page.getByRole('button', { name: 'Send my samples' }).click()
  await expect(page.getByText('Type the street, postcode and town.')).toBeVisible()
  const pick = page.getByRole('group', { name: 'Choose up to three' })
  await pick.getByRole('button', { name: 'Kenanga star' }).click()
  await pick.getByRole('button', { name: 'Sireh leaf' }).click()
  await expect(pick.getByRole('button', { name: 'Senja split' })).toBeDisabled()
})

test('the kiln heats up and cools down', async ({ page }) => {
  await page.goto('/landing/company')
  const time = page.getByRole('slider', { name: 'Time in the kiln' })
  await time.press('Home')
  await expect(page.getByText('20 °C', { exact: true })).toBeVisible()
  await time.press('End')
  await expect(page.getByText('Cool enough to hold.')).toBeVisible()
})
