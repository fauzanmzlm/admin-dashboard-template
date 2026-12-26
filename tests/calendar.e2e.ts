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
  await page.getByRole('textbox', { name: 'Search events' }).fill('KUALA lumpur')
  await expect(page.getByRole('button', { name: /Kuala Lumpur fair/ })).toBeVisible()
})

test('drawing over the hours adds an event', async ({ page }) => {
  await page.goto('/calendar/week/2026-12-29')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('28 Dec 2026 to 3 Jan 2027')
  const packing = await middle(page, /^Pack samples/)
  // Two hours on Thursday, from 1:00 pm.
  const top = packing.y - 1 + 4 * 52
  await drag(page, [packing.cx, top + 3], [packing.cx, top + 104])
  const form = page.getByRole('dialog', { name: 'New event' })
  await expect(form.getByRole('combobox', { name: 'From' })).toHaveText('1:00 pm')
  await expect(form.getByRole('combobox', { name: 'To' })).toHaveText('3:00 pm')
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
  await expect(page.getByText('Pack samples is now on Friday 1 January 2027, 10:00 am to 12:00 pm')).toBeVisible()
  const moved = await middle(page, /^Pack samples/)
  await drag(page, [moved.cx, moved.y + moved.height - 2], [moved.cx, moved.y + moved.height + 50])
  await expect(page.getByText('Pack samples is now on Friday 1 January 2027, 10:00 am to 1:00 pm')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Pack samples', exact: true })).toHaveCount(0)
  await plan(page, /^Pack samples/).focus()
  await page.keyboard.press('Alt+ArrowUp')
  await expect(page.getByText('Pack samples is now on Friday 1 January 2027, 9:45 am to 12:45 pm')).toBeVisible()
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
  await expect(page.getByText('Unload kiln 3 is now on Sunday 20 December 2026, 8:00 am to 9:30 am')).toBeVisible()
  await drag(page, await at(/^Christmas Day, /), to)
  await expect(page.getByRole('alert').getByText("Christmas Day can't be moved")).toBeVisible()
})

test('the form warns when someone is busy', async ({ page }) => {
  await page.goto('/calendar/day/2027-01-04')
  await page.getByRole('button', { name: 'New event' }).click()
  await page.getByRole('combobox', { name: 'People' }).fill('suresh')
  await page.getByRole('option', { name: /Suresh Kumar/ }).click()
  await expect(page.getByText('Suresh Kumar is at “Kiln 2 service” then.')).toBeVisible()
})

test('a phone shows dots, and the chosen day under the month', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/calendar')
  await page.getByRole('button', { name: /^Tuesday 29 December 2026/ }).click()
  await expect(page.getByRole('region', { name: 'Tuesday 29 December 2026' }).getByRole('button', { name: /Hotel Bayu leaves/ })).toBeVisible()
})

test('the year shows what is on a day, and opens its month', async ({ page }) => {
  await page.goto('/calendar')
  await page.getByRole('link', { name: 'Year', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2026')
  const today = page.getByRole('button', { name: /^Thursday 24 December 2026, / })
  await today.focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('button', { name: /^Thursday 31 December 2026, / })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('button', { name: /^Thursday 31 December 2026, / })).toBeFocused()
  await page.keyboard.press('PageUp')
  await page.keyboard.press('PageDown')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Enter')
  const box = page.getByRole('dialog', { name: 'Monday 28 December 2026' })
  await expect(box.getByRole('button', { name: /Restart kilns 1 and 2/ })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).include('[role=dialog]').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: /^Monday 28 December 2026, 2 planned/ })).toBeFocused()

  await page.keyboard.press('Enter')
  await box.getByRole('button', { name: 'New event' }).click()
  const form = page.getByRole('dialog', { name: 'New event' })
  await form.getByRole('textbox', { name: 'Name' }).fill('Count the stock')
  await form.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Monday 28 December 2026, 3 planned/ })).toBeVisible()

  await page.getByRole('button', { name: 'Later', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2027')
  await page.getByRole('button', { name: 'Open March 2027' }).click()
  await expect(page).toHaveURL(/month\/2027-03-01$/)
  await expect(page.getByRole('button', { name: /^Kuala Lumpur fair/ }).first()).toBeVisible()
})

test('ready-made events are dragged onto a day or an hour, or pressed', async ({ page }) => {
  await page.goto('/calendar/week/2026-12-29')
  const ready = page.getByRole('region', { name: 'Ready-made events' })
  const centre = async (name: string) => {
    await ready.getByRole('button', { name }).scrollIntoViewIfNeeded()
    const box = await ready.getByRole('button', { name }).boundingBox()
    if (!box) throw new Error('Not on the page')
    return [box.x + box.width / 2, box.y + box.height / 2] as [number, number]
  }
  const packing = await middle(page, /^Pack samples/)
  // Pack samples starts at 9:00 am, so this is 1:00 pm.
  await drag(page, await centre('Meeting'), [packing.cx, packing.y + 4 * 52])
  await expect(page.getByText('Meeting added on Thursday 31 December 2026')).toBeVisible()
  await expect(plan(page, /^Meeting ?1:00 pm to 2:00 pm/)).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(plan(page, /^Meeting/)).toHaveCount(0)

  await page.getByRole('link', { name: 'Month' }).click()
  const sunday = await page.locator('[data-day="2026-12-20"]:not(button)').boundingBox()
  if (!sunday) throw new Error('No Sunday')
  await drag(page, await centre('Day off'), [sunday.x + sunday.width / 2, sunday.y + sunday.height / 2])
  await expect(page.getByRole('button', { name: /^Day off, Sunday 20 December 2026, all day/ })).toBeVisible()

  await ready.getByRole('button', { name: 'Kiln check' }).click()
  await expect(page.getByRole('dialog', { name: 'New event' }).getByRole('textbox', { name: 'Name' })).toHaveValue('Kiln check')
})

test('the next events are listed, from now', async ({ page }) => {
  await page.goto('/calendar')
  const next = page.getByRole('region', { name: 'Coming up' })
  await expect(next.getByRole('button').first()).toHaveText(/Interviews for the kiln job.*Today, 3:00 pm/)
  await expect(next.getByRole('button')).toHaveCount(4)
  await next.getByRole('button').first().click()
  await expect(page.getByRole('dialog', { name: 'Interviews for the kiln job' })).toBeVisible()
})
