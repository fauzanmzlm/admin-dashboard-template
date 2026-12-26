import { expect, type Page, test } from '@playwright/test'

const line = (page: Page, text: string | RegExp) => page.getByRole('main').getByRole('listitem').filter({ hasText: text }).first()
const bell = (page: Page, n: number) => page.getByRole('banner').getByRole('button', { name: `Notifications, ${n} unread` })

test.beforeEach(async ({ page }) => {
  await page.goto('/notifications')
  await expect(page.getByRole('heading', { name: 'Notifications', level: 1 })).toBeVisible()
})

test('the bell and the page share one list', async ({ page }) => {
  await expect(bell(page, 4)).toBeVisible()
  await page.getByRole('main').getByRole('button', { name: 'Mark “Payment refused” as read' }).click()
  await expect(bell(page, 3)).toBeVisible()
  await page.getByRole('button', { name: 'Mark all as read' }).click()
  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(bell(page, 3)).toBeVisible()
  await page.goto('/orders')
  await bell(page, 4).click()
  await page.getByRole('link', { name: 'See all' }).click()
  await expect(page).toHaveURL('/notifications')
  await expect(page.getByRole('link', { name: 'See all' })).toHaveCount(0)
})

test('one can be done, put back, saved and brought back later', async ({ page }) => {
  await line(page, 'Payment refused').hover()
  await page.getByRole('button', { name: 'Done with Payment refused' }).click()
  await expect(page.getByRole('button', { name: /^Payment refused/ })).toHaveCount(0)
  await page.getByRole('tab', { name: 'Done' }).click()
  await expect(page).toHaveURL('/notifications/done')
  // The view before it leaves a moment later.
  await expect(page.getByRole('button', { name: 'Put back Payment refused' })).toHaveCount(1)
  await page.getByRole('button', { name: 'Put back Payment refused' }).click()
  await page.getByRole('tab', { name: 'All' }).click()
  await expect(line(page, 'Payment refused')).toBeVisible()
  await page.getByRole('button', { name: 'More for Payment refused' }).click()
  await page.getByRole('menuitem', { name: 'Remind me later' }).click()
  await page.getByRole('menuitem', { name: 'Tomorrow morning' }).click()
  await expect(page.getByText('Back tomorrow at 8:00 am')).toBeVisible()
  await page.getByRole('tab', { name: /Later/ }).click()
  await expect(line(page, 'Payment refused')).toContainText('back tomorrow at 8:00 am')
})

test('a request is answered on the spot', async ({ page }) => {
  await page.getByRole('main').getByRole('button', { name: 'Approve: Hafiz Osman asks for a day off' }).click()
  await expect(line(page, 'Hafiz Osman')).toContainText('Approved')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('main').getByRole('button', { name: 'Approve: Hafiz Osman asks for a day off' })).toBeVisible()
})

test('repeats open, and ticking the line ticks them all', async ({ page }) => {
  const repeats = page.getByRole('main').getByRole('button', { name: '4 orders packed', exact: true })
  await repeats.click()
  await page.getByRole('checkbox', { name: 'Select 4 orders packed' }).click()
  await expect(page.getByRole('checkbox', { name: 'Select Order 48204 is packed' })).toBeChecked()
  await page.getByRole('checkbox', { name: 'Select Order 48204 is packed' }).click()
  await page.getByRole('checkbox', { name: 'Select Payment refused' }).click()
  const bar = page.getByRole('group', { name: 'Actions for ticked items' })
  await expect(bar).toContainText('4 selected')
  await bar.getByRole('button', { name: 'Done' }).click()
  await expect(repeats).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Order 48204 is packed', exact: true })).toBeVisible()
})

test('search and kind narrow the list', async ({ page }) => {
  await page.getByRole('textbox', { name: 'Search notifications' }).fill('48201')
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  await page.getByRole('textbox', { name: 'Search notifications' }).fill('zebra')
  await page.getByRole('button', { name: 'Show everything' }).click()
  await page.getByRole('combobox', { name: 'About' }).click()
  await page.getByRole('option', { name: 'Payments' }).click()
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(2)
})

test('turning a kind off changes the settings, and stops new ones', async ({ page }) => {
  await page.getByRole('button', { name: 'More for Studio Yusof placed an order' }).click()
  await page.getByRole('menuitem', { name: 'Turn off ones like this' }).click()
  await page.getByRole('link', { name: 'Notification settings' }).click()
  await expect(page.getByRole('combobox', { name: 'How often: New orders' })).toContainText('Never')
  await expect(page.getByRole('group', { name: 'New orders' }).getByRole('checkbox', { name: 'Email' })).toBeDisabled()
  await page.getByRole('button', { name: 'Advanced UI' }).click()
  await page.getByRole('link', { name: 'Notification centre' }).click()
  await page.getByRole('button', { name: 'Send me one' }).click()
  await expect(bell(page, 4)).toBeVisible()
  await page.getByRole('button', { name: 'Send me one' }).click()
  await expect(bell(page, 5)).toBeVisible()
  await expect(page.getByText('Kiln 2 got too hot').first()).toBeVisible()
})

test('people only see what their role can open', async ({ page }) => {
  await page.goto('/team/roles/viewer')
  await page.getByRole('button', { name: 'See the app as Viewer' }).click()
  await expect(bell(page, 3)).toBeVisible()
})
