import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { base, forms } from '../src/pages/docs/list'
import { widgetPages } from '../src/pages/widgets/list'

const pages = ['/', '/orders', '/sign-in', '/sign-in/centred', '/levels/fourth', '/nowhere', ...base.map((c) => `/ui/${c.slug}`), ...forms.map((c) => `/forms/${c.slug}`), ...widgetPages.map((c) => `/widgets/${c.slug}`)]
const open = async (page: Page, path: string, settings = {}) => {
  await page.addInitScript((s) => {
    if (!localStorage.getItem('azulo-settings')) localStorage.setItem('azulo-settings', s)
  }, JSON.stringify({ theme: 'light', ...settings }))
  await page.goto(path)
  await expect(page.locator('h1')).toBeVisible()
  if (path === '/') await expect(page.getByText('Alfama arc, order 48213')).toBeVisible()
  if (path.startsWith('/widgets')) await expect(page.locator('.animate-pulse')).toHaveCount(0)
  if (path === '/orders') await expect(page.getByText('1 to 12 of 148')).toBeVisible()
}

for (const theme of ['light', 'dark'])
  for (const path of pages)
    test(`${path} has no accessibility faults in ${theme}`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      await open(page, path, { theme })
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
      expect(errors).toEqual([])
    })

for (const width of [360, 820, 1280, 1920])
  for (const dir of ['ltr', 'rtl'])
    test(`nothing spills sideways at ${width}px, ${dir}`, async ({ page }) => {
      // One test opens every page, so it needs longer than the usual 30 seconds.
      test.setTimeout(90_000)
      await page.setViewportSize({ width, height: 900 })
      await page.addInitScript((d) => localStorage.setItem('azulo-settings', JSON.stringify({ dir: d })), dir)
      for (const path of pages) {
        await page.goto(path)
        await expect(page.locator('h1')).toBeVisible()
        if (path.startsWith('/widgets')) await expect(page.locator('.animate-pulse')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
      }
    })

test('schedules a firing with the keyboard alone, then undoes it', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('button', { name: 'Schedule firing' }).focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Schedule firing' })
  await expect(dialog.getByText('Ready at 19:15')).toBeVisible()
  await dialog.getByRole('combobox', { name: 'Start' }).focus()
  await page.keyboard.press('Enter')
  await page.getByRole('option', { name: '17:00' }).waitFor()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(dialog.getByText('Ready at 19:45')).toBeVisible()
  await dialog.getByRole('button', { name: 'Schedule firing' }).focus()
  await page.keyboard.press('Enter')
  const added = page.getByRole('button', { name: 'Plain tin 960 °C, kiln 2, 16:30 to 19:45' })
  await expect(added).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(added).toBeHidden()
})

test('cancels a planned firing', async ({ page }) => {
  await open(page, '/')
  const planned = page.getByRole('button', { name: 'Alfama arc 980 °C, kiln 3, 18:30' })
  await planned.click()
  await page.getByRole('button', { name: 'Cancel firing' }).click()
  await expect(planned).toBeHidden()
})

test('filters, sorts, selects and moves orders', async ({ page }) => {
  await open(page, '/orders')
  await page.getByRole('button', { name: 'Total' }).click()
  await expect(page.getByRole('columnheader', { name: 'Total' })).toHaveAttribute('aria-sort', 'descending')
  await page.getByRole('textbox', { name: 'Search orders' }).fill('greta')
  await page.getByRole('tab', { name: /Payment late/ }).click()
  await expect(page.getByRole('checkbox', { name: 'Select order 48207' })).toBeVisible()
  await page.getByRole('checkbox', { name: 'Select this page' }).click()
  await page.getByRole('button', { name: 'Mark as shipped' }).click()
  await expect(page.getByText(/moved to Shipped/)).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('checkbox', { name: 'Select order 48207' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Search orders' }).fill('zzz')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByText('1 to 12 of 148')).toBeVisible()
})

test('shows the empty and error designs', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('button', { name: 'Layout and preview settings' }).click()
  await page.getByRole('radio', { name: 'Empty' }).click()
  await expect(page.getByText('No orders yet.')).toBeVisible()
  await expect(page.locator('h1')).toHaveText('No kilns are firing')
  await page.getByRole('radio', { name: 'Error' }).click()
  await expect(page.getByText("The kiln schedule didn't load")).toBeVisible()
})

test('sign in explains mistakes, then lets you in', async ({ page }) => {
  await open(page, '/sign-in')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Enter an email address')).toBeVisible()
  await expect(page.getByLabel('Email')).toBeFocused()
  await page.getByLabel('Email').fill('ines@azulo.example')
  await page.getByRole('textbox', { name: 'Password' }).fill('demo-tiles')
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toHaveText('All four kilns are firing')
})

for (const layout of ['rail', 'top'])
  test(`the ${layout} menu reaches the fourth level by keyboard`, async ({ page }) => {
    await open(page, '/', { layout })
    await page.getByRole('button', { name: 'Multi level' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menuitem', { name: 'Second level' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menuitem', { name: 'Third level' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menuitem', { name: 'Fourth level' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('h1')).toHaveText('fourth level')
  })

test('the phone menu opens, goes somewhere and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Orders', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Orders')
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeHidden()
})

test('copies the code of an example', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, '/ui/buttons')
  await page.getByRole('button', { name: 'Code for Four looks' }).click()
  await page.getByRole('button', { name: 'Copy code for Four looks' }).click()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toMatch(/^import \{ Button \} from '@\/ui\/button'\n\nexport function Looks/)
})

test('a modal and a side panel give focus back when closed', async ({ page }) => {
  for (const [path, name] of [['/ui/modals', 'Delete order'], ['/ui/offcanvas', 'See order 48209']] as const) {
    await open(page, path)
    const trigger = page.locator('main').getByRole('button', { name })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('[role=dialog], [role=alertdialog]')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
})

test('the add a glaze form stays open until it is filled in', async ({ page }) => {
  await open(page, '/ui/modals')
  await page.getByRole('button', { name: 'Add a glaze' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add a glaze' })
  await dialog.getByLabel('Name').press('Enter')
  await expect(dialog.getByText('Give the glaze a name')).toBeVisible()
  await dialog.getByLabel('Name').fill('Sea green')
  await dialog.getByLabel('Name').press('Enter')
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Sea green added')).toBeVisible()
})

for (const dir of ['ltr', 'rtl'])
  test(`the carousel moves with its buttons in ${dir}`, async ({ page }) => {
    await open(page, '/ui/carousel', { dir })
    const collection = page.getByRole('region', { name: 'One at a time' })
    await expect(collection.getByText('1 of 3')).toBeVisible()
    await collection.getByRole('button', { name: /next/i }).click()
    await expect(collection.getByText('2 of 3')).toBeVisible()
  })

test('the sample video plays, and YouTube waits to be asked', async ({ page }) => {
  await open(page, '/ui/embed-video')
  const played = await page.locator('video').first().evaluate(async (v: HTMLVideoElement) => {
    v.muted = true
    await v.play()
    return v.duration
  })
  expect(played).toBeGreaterThan(7)
  await expect(page.locator('iframe')).toHaveCount(0)
})

test('a notification that fails says so with the right icon', async ({ page }) => {
  await open(page, '/ui/notifications')
  await page.getByRole('button', { name: 'Book, and let it fail' }).click()
  await expect(page.getByText('Booking the courier')).toBeVisible()
  const failed = page.getByRole('dialog').filter({ hasText: "The courier didn't answer" })
  await expect(failed.locator('[data-mark=bad]')).toBeVisible()
})

test('a long modal keeps its title and button on screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 })
  await open(page, '/ui/modals')
  await page.getByRole('button', { name: 'Read the terms' }).click()
  const dialog = page.getByRole('dialog', { name: 'Terms of sale' })
  await expect(dialog.getByRole('heading', { name: 'Terms of sale' })).toBeInViewport({ ratio: 1 })
  await expect(dialog.getByRole('button', { name: 'Done' })).toBeInViewport({ ratio: 1 })
})

test('adds a task by keyboard, undoes it, and ticks one off', async ({ page }) => {
  await open(page, '/widgets/activity')
  await page.getByRole('textbox', { name: 'New task' }).fill('Water the plants')
  await page.keyboard.press('Enter')
  const added = page.getByRole('checkbox', { name: 'Water the plants' })
  await expect(added).toBeVisible()
  await expect(page.getByText('5 of 6 left')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(added).toBeHidden()
  await page.getByRole('checkbox', { name: 'Order cobalt for January' }).click()
  await expect(page.getByText('3 of 5 left')).toBeVisible()
})

test('finds people without accents, and says when nobody matches', async ({ page }) => {
  await open(page, '/widgets/activity')
  const search = page.getByRole('textbox', { name: 'Search the team' })
  await search.fill('marta sa')
  await expect(page.getByRole('heading', { name: 'Marta Sá' })).toBeVisible()
  await search.fill('zzz')
  await expect(page.getByText('Nobody matches. Try a first name or a job.')).toBeVisible()
})

test('the product picker keeps the price in step with each choice', async ({ page }) => {
  await open(page, '/widgets/shop')
  const picker = page.getByRole('region', { name: 'Alfama arc' })
  await expect(picker.getByText('€275.00')).toBeVisible()
  await picker.getByRole('radio', { name: '20 cm' }).click()
  await picker.getByRole('button', { name: 'One more, Boxes' }).click()
  await expect(picker.getByText('€367.20')).toBeVisible()
  await picker.getByRole('radio', { name: 'Ochre' }).focus()
  await page.keyboard.press('Space')
  await expect(picker.getByRole('img', { name: 'Alfama arc in ochre, 20 cm' })).toBeVisible()
})

test('a card form points at the first mistake, then accepts a good card', async ({ page }) => {
  await open(page, '/widgets/payment')
  const form = page.getByRole('region', { name: 'Pay by card' })
  const number = form.getByRole('textbox', { name: 'Card number' })
  await number.pressSequentially('4242424242424241')
  await expect(number).toHaveValue('4242 4242 4242 4241')
  await form.getByRole('button', { name: 'Pay €571' }).click()
  await expect(form.getByText('Check the number, a digit looks wrong')).toBeVisible()
  await expect(number).toBeFocused()
  await number.fill('4242424242424242')
  await form.getByRole('textbox', { name: 'Name on card' }).fill('Ana Reis')
  await form.getByRole('textbox', { name: 'Runs out' }).pressSequentially('839')
  await expect(form.getByRole('textbox', { name: 'Runs out' })).toHaveValue('08/39')
  await form.getByRole('textbox', { name: 'Security code' }).fill('123')
  await form.getByRole('button', { name: 'Pay €571' }).click()
  await expect(page.getByText('Paid €571')).toBeVisible()
  await expect(number).toHaveValue('')
})

test('opens the code behind a widget', async ({ page }) => {
  await open(page, '/widgets/charts')
  await page.getByRole('button', { name: 'Code for Busy times' }).click()
  await expect(page.getByRole('dialog', { name: 'Busy times' }).getByText('export function BusyTimes')).toBeVisible()
})

for (const preview of ['Empty', 'Error'])
  for (const { slug } of widgetPages.slice(0, 4))
    test(`${slug} widgets have a design for ${preview}`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await open(page, `/widgets/${slug}`)
      await page.getByRole('button', { name: 'Layout and preview settings' }).click()
      await page.getByRole('radio', { name: preview }).click()
      await page.keyboard.press('Escape')
      await expect(page.getByText(preview === 'Empty' ? 'Nothing yet' : /didn't load/).first()).toBeVisible()
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
      expect(errors).toEqual([])
    })
