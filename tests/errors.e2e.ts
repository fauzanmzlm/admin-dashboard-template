import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const faults = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)

test('someone away too long is warned, signed out and brought back', async ({ page }) => {
  await page.clock.install()
  await page.goto('/errors')
  await page.getByRole('button', { name: 'Try it, About to be signed out' }).click()
  const box = page.getByRole('dialog', { name: 'Are you still there?' })
  await expect(box.getByRole('timer')).toContainText('seconds left')
  expect(await faults(page)).toEqual([])
  await box.getByRole('button', { name: 'Stay signed in' }).click()
  await expect(box).toBeHidden()
  await page.clock.fastForward(60_000)
  await expect(page).toHaveURL(/errors$/)

  await page.getByRole('button', { name: 'Try it, About to be signed out' }).click()
  await expect(box).toBeVisible()
  await page.clock.fastForward(25_000)
  await expect(page.getByText('You were signed out')).toBeVisible()
  await page.getByLabel('Email').fill('ana@example.com')
  await page.getByLabel('Password', { exact: true }).fill('long enough')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.clock.runFor(1000)
  await expect(page).toHaveURL(/errors$/)
})

test('a link in the address can only lead to a page of this app', async ({ page }) => {
  for (const bad of ['//example.com', 'https://example.com', '/\\example.com']) {
    await page.goto(`/sign-in?why=time&next=${encodeURIComponent(bad)}`)
    await page.getByLabel('Email').fill('ana@example.com')
    await page.getByLabel('Password', { exact: true }).fill('long enough')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page).toHaveURL('http://localhost:4173/')
  }
})

test('a lost connection shows a bar, and says when it is back', async ({ page, context }) => {
  await page.goto('/orders')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await context.setOffline(true)
  await expect(page.getByText('No internet connection. New changes may not be saved.')).toBeVisible()
  expect(await faults(page)).toEqual([])
  // A page that was never opened can't load now. It opens by itself later.
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Audit log' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'No internet connection' })).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByRole('heading', { level: 1, name: 'Audit log' })).toBeVisible()
  await expect(page.getByText('New changes may not be saved.')).toBeHidden()
})

test('too many tries: the button waits its time', async ({ page }) => {
  await page.clock.install()
  await page.goto('/429')
  await expect(page.getByRole('button', { name: /Try again in 0:/ })).toBeDisabled()
  await page.clock.runFor(31_000)
  await expect(page.getByRole('button', { name: 'Try again', exact: true })).toBeEnabled()
})

test('a newer version online offers to reload', async ({ page }) => {
  await page.clock.install()
  await page.goto('/orders')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.clock.runFor(10 * 60_000 + 1000)
  await expect(page.getByText('A new version is ready')).toHaveCount(0)
  await page.route('http://localhost:4173/', async (route) => {
    const answer = await route.fetch()
    await route.fulfill({ response: answer, body: (await answer.text()).replace(/assets\/index-[^"]+\.js/, 'assets/index-newer.js') })
  })
  await page.clock.runFor(10 * 60_000 + 1000)
  await expect(page.getByText('A new version is ready')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible()
})

test('the details for support can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/500')
  await page.getByRole('button', { name: 'Copy the details for support' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^Error 500, .*reference 7F3A-21C8\nhttp:\/\/localhost:4173\/500$/)
})
