import { expect, type Page, test } from '@playwright/test'

const example = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const names = (page: Page) => page.getByRole('list', { name: 'Orders' }).getByRole('listitem')

test.describe('with motion', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('rows slide to their new places, and removed ones go', async ({ page }) => {
    await page.goto('/advanced/moving-lists')
    await example(page, 'Rows of a table').getByRole('button', { name: 'Hottest first' }).click()
    expect(await example(page, 'Rows of a table').locator('tbody tr').evaluateAll((rows) => rows.filter((r) => r.getAnimations().length).length)).toBeGreaterThan(3)
    await expect(example(page, 'Rows of a table').locator('tbody tr').first()).toContainText('Sireh leaf')
    const box = example(page, 'Sort, add and remove')
    await box.getByRole('button', { name: 'Add order' }).click()
    await expect(names(page)).toHaveCount(6)
    await box.getByRole('button', { name: /^Remove Studio Yusof/ }).click()
    await box.getByRole('button', { name: /^Remove Wong/ }).click()
    await expect(names(page)).toHaveCount(4)
    // The fading copies are gone too.
    await expect(box.locator('ul > *')).toHaveCount(4)
  })

  test('a card grows into its page, and the keyboard goes along', async ({ page }) => {
    await page.goto('/advanced/open-and-change')
    const box = example(page, 'A card that grows into its page')
    await box.getByRole('button', { name: 'Kenanga star' }).press('Enter')
    await expect(box.getByRole('heading', { name: 'Kenanga star' })).toBeVisible()
    await expect(box.getByRole('button', { name: 'All tiles' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(box.getByRole('button', { name: 'Kenanga star' })).toBeFocused()
  })

  test('the save button says how it went', async ({ page }) => {
    await page.goto('/advanced/open-and-change')
    const box = example(page, 'A button that says how it went')
    await box.getByRole('button', { name: 'Save, and let it fail' }).click()
    await box.getByRole('button', { name: 'Try again' }).click()
    await expect(box.getByRole('button', { name: 'Saved' })).toBeVisible()
    await expect(box.getByRole('button', { name: 'Save, and let it fail' })).toBeVisible()
  })

  test('text is written out, and can be skipped', async ({ page }) => {
    await page.goto('/advanced/numbers-and-text')
    const box = example(page, 'Text as it is written')
    await box.getByRole('button', { name: 'Show it all' }).click()
    await expect(box.getByRole('button', { name: 'Write it again' })).toBeVisible()
    await expect(example(page, 'Count to a result').locator('[aria-hidden]').getByText(/^\d{3},\d{3}$/)).toBeVisible()
  })

  test('pictures come in when they are reached', async ({ page }) => {
    await page.goto('/advanced/on-scroll')
    const box = page.getByRole('region', { name: 'Finished rooms' })
    const last = box.locator('figure').last().locator('..')
    await box.scrollIntoViewIfNeeded()
    await expect(last).toHaveCSS('opacity', '0')
    await box.evaluate((el) => el.scrollTo(0, el.scrollHeight))
    await expect(last).toHaveCSS('opacity', '1')
  })

  test('the strip can be stopped', async ({ page }) => {
    await page.goto('/advanced/tiles-in-motion')
    await page.getByRole('button', { name: 'Pause the tile strip' }).click()
    await expect(page.locator('.drift')).toHaveCSS('animation-play-state', 'paused')
    await expect(page.getByRole('button', { name: 'Play the tile strip' })).toBeVisible()
  })

  test('orders slide when they are sorted', async ({ page }) => {
    await page.goto('/orders')
    const rows = page.getByRole('table').locator('tbody tr')
    await expect(rows.first()).toBeVisible()
    await page.getByRole('tab', { name: /^Packing/ }).click()
    // Twice: the first may bring in other rows, and the second turns the same ones around.
    for (const _ of [1, 2]) await page.getByRole('columnheader', { name: /Total/ }).getByRole('button').click()
    expect(await rows.evaluateAll((all) => all.filter((r) => r.getAnimations().length).length)).toBeGreaterThan(0)
  })
})

test('with less motion, everything is simply there', async ({ page }) => {
  await page.goto('/advanced/on-scroll')
  await expect(page.getByRole('region', { name: 'Finished rooms' }).locator('figure').last().locator('..')).toHaveCSS('opacity', '1')
  await page.goto('/advanced/numbers-and-text')
  await expect(page.getByRole('button', { name: 'Write it again' })).toBeVisible()
  await page.goto('/advanced/tiles-in-motion')
  await expect(page.getByRole('button', { name: /the tile strip/ })).toBeHidden()
})
