import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

test.use({ viewport: { width: 1440, height: 1000 } })
const plan = (page: Page, name: RegExp) => page.getByRole('region', { name: /^Hours/ }).getByRole('button', { name })
const middle = async (page: Page, name: RegExp) => {
  const box = await plan(page, name).boundingBox()
  if (!box) throw new Error('Not on the page')
  return { ...box, cx: box.x + box.width / 2, cy: box.y + box.height / 2 }
}
const drag = async (page: Page, from: [number, number], to: [number, number]) => {
  await page.mouse.move(...from)
  await page.mouse.down()
  await page.mouse.move(...to, { steps: 8 })
  await page.mouse.up()
}

test('views, days and calendars switch', async ({ page }) => {
  await page.goto('/calendar')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('December 2026')
  await expect(page.getByRole('button', { name: /^Prices for January/ })).toBeVisible()
  await page.getByRole('checkbox', { name: 'Team' }).click()
  await expect(page.getByRole('button', { name: /^Prices for January/ })).toHaveCount(0)
  await page.getByRole('checkbox', { name: 'Team' }).click()
  await page.getByRole('button', { name: 'Later', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('January 2027')
  await page.getByRole('button', { name: /^Thursday 7 January 2027, 2 planned/ }).click()
  await expect(page).toHaveURL(/day\/2027-01-07$/)
  await expect(plan(page, /^School visit/)).toBeVisible()
  await page.getByRole('link', { name: 'List' }).click()
  await page.getByRole('textbox', { name: 'Search events' }).fill('lisbon')
  await expect(page.getByRole('button', { name: /Lisbon fair/ })).toBeVisible()
})

test('drawing over the hours adds an event', async ({ page }) => {
  await page.goto('/calendar/week/2026-12-29')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('28 Dec 2026 to 3 Jan 2027')
  const packing = await middle(page, /^Pack samples/)
  // Two hours on Thursday, from 13:00.
  const top = packing.y - 1 + 4 * 52
  await drag(page, [packing.cx, top + 3], [packing.cx, top + 104])
  const form = page.getByRole('dialog', { name: 'New event' })
  await expect(form.getByRole('combobox', { name: 'From' })).toHaveText('13:00')
  await expect(form.getByRole('combobox', { name: 'To' })).toHaveText('15:00')
  await form.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(form.getByText('Give it a name.')).toBeVisible()
  await form.getByRole('textbox', { name: 'Name' }).fill('Tidy the yard')
  const { violations } = await new AxeBuilder({ page }).include('[role=dialog]').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await form.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(plan(page, /^Tidy the yard/)).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(plan(page, /^Tidy the yard/)).toHaveCount(0)
})

test('events are dragged, stretched and moved by keyboard', async ({ page }) => {
  await page.goto('/calendar/week/2026-12-29')
  const packing = await middle(page, /^Pack samples/)
  const day = await page.locator('[data-day="2027-01-01"]').boundingBox()
  if (!day) throw new Error('No Friday')
  await drag(page, [packing.cx, packing.cy], [day.x + day.width / 2, packing.cy + 52])
  await expect(page.getByText('Pack samples is now on Friday 1 January 2027, 10:00 to 12:00')).toBeVisible()
  const moved = await middle(page, /^Pack samples/)
  await drag(page, [moved.cx, moved.y + moved.height - 2], [moved.cx, moved.y + moved.height + 50])
  await expect(page.getByText('Pack samples is now on Friday 1 January 2027, 10:00 to 13:00')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Pack samples', exact: true })).toHaveCount(0)
  await plan(page, /^Pack samples/).focus()
  await page.keyboard.press('Alt+ArrowUp')
  await expect(page.getByText('Pack samples is now on Friday 1 January 2027, 09:45 to 12:45')).toBeVisible()
})

test('a repeating event asks which ones to change and delete', async ({ page }) => {
  await page.goto('/calendar/week/2026-12-29')
  await plan(page, /^Weekly check/).click()
  await page.getByRole('button', { name: 'Change', exact: true }).click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Last check')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('dialog', { name: 'Change Weekly check' }).getByRole('button', { name: 'Change', exact: true }).click()
  await expect(plan(page, /^Last check/)).toBeVisible()
  await page.getByRole('button', { name: 'Later', exact: true }).click()
  await plan(page, /^Weekly check/).click()
  await page.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('radio', { name: 'This one and later ones' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(plan(page, /^Weekly check/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Later', exact: true }).click()
  await expect(plan(page, /^Interviews/)).toBeVisible()
  await expect(plan(page, /^Weekly check/)).toHaveCount(0)
})

test('the month moves an event to another day, and holidays stay put', async ({ page }) => {
  await page.goto('/calendar')
  const at = async (name: string | RegExp) => {
    const box = await page.getByRole('button', { name }).boundingBox()
    if (!box) throw new Error('Not on the page')
    return [box.x + box.width / 2, box.y + box.height / 2] as [number, number]
  }
  const sunday = await page.locator('[data-day="2026-12-20"]').boundingBox()
  if (!sunday) throw new Error('No Sunday')
  const to: [number, number] = [sunday.x + sunday.width / 2, sunday.y + sunday.height / 2]
  await drag(page, await at(/^Unload kiln 3/), to)
  await expect(page.getByText('Unload kiln 3 is now on Sunday 20 December 2026, 08:00 to 09:30')).toBeVisible()
  await drag(page, await at(/^Christmas Day/), to)
  await expect(page.getByRole('alert').getByText("Christmas Day can't be moved")).toBeVisible()
})

test('the form warns when someone is busy', async ({ page }) => {
  await page.goto('/calendar/day/2027-01-04')
  await page.getByRole('button', { name: 'New event' }).click()
  await page.getByRole('combobox', { name: 'People' }).fill('joost')
  await page.getByRole('option', { name: /Joost van Rijn/ }).click()
  await expect(page.getByText('Joost van Rijn is at “Kiln 2 service” then.')).toBeVisible()
})

test('a phone shows dots, and the chosen day under the month', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/calendar')
  await page.getByRole('button', { name: /^Tuesday 29 December 2026/ }).click()
  await expect(page.getByRole('region', { name: 'Tuesday 29 December 2026' }).getByRole('button', { name: /Hotel Brisa leaves/ })).toBeVisible()
})
