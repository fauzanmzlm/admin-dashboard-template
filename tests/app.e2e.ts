import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { authScreens } from '../src/pages/auth/list'
import { guidePages } from '../src/pages/guide/list'
import { landingPages } from '../src/pages/landing/list'
import { sections } from '../src/pages/docs/list'
import { settingsPages } from '../src/pages/settings/list'
import { widgetPages } from '../src/pages/widgets/list'

const pages = ['/', '/experiment/my-page', '/sales', '/finance', '/orders', '/products', '/products/kinta-cobalt', '/products/new', '/products/kinta-iron/edit', '/invoices', '/invoices/2026-0914', '/invoices/new', '/invoices/draft-2/edit', '/customers', '/customers/hotel-bayu', '/team', '/team/roles/manager', '/team/roles/owner', '/team/roles/compare', '/assistant', '/assistant/late', '/assistant/year', '/assistant/use', '/projects', '/projects/hotel-bayu-terrace', '/projects/hotel-bayu-terrace?show=list', '/projects/hotel-bayu-terrace?show=timeline', '/projects/hotel-bayu-terrace/HB-3', '/chat', '/chat/suresh', '/mail', '/mail/inbox/terrace', '/calendar', '/calendar/week/2026-12-29', '/calendar/year', '/calendar/day', '/calendar/list', '/files', '/files/folder/tile-kinta', '/files/recent', '/files/bin', '/files/folder/kilns?open=file50', '/documents', '/documents/hotel-bayu', '/documents/tile-care', '/documents/ipoh-showroom', '/exams/mine', '/exams/mine/kiln-safety', '/exams/mine/kiln-safety/take', '/exams/mine/results/showroom-me', '/exams/manage', '/exams/manage/kiln-safety', '/exams/manage/kiln-safety/edit', '/exams/manage/new', '/exams/questions', ...authScreens.flatMap((s) => [`/${s.slug}`, `/${s.slug}/centred`]), ...landingPages.map((p) => `/landing/${p.slug}`), '/levels/fourth', '/nowhere', '/icons', '/theme', ...guidePages.map((p) => `/guide/${p.slug}`), '/profile', '/profile/farah', ...settingsPages.map((s) => `/settings/${s.slug}`), '/applications', '/applications/new', '/applications/MBI-2026-0410', '/applications/MBI-2026-0406/letter', '/reports', '/reports/stock', '/reports/applications', '/audit', '/notifications', '/notifications/later', '/activity', '/invoice', '/pricing', '/help', '/onboarding', '/blank', '/coming-soon', '/maintenance', '/403', '/410', '/429', '/500', '/offline', '/errors', '/sign-in?why=time&next=/orders', ...Object.values(sections).flatMap((s) => s.entries.map((c) => `/${s.path}/${c.slug}`)), ...widgetPages.map((c) => `/widgets/${c.slug}`)]
const open = async (page: Page, path: string, settings = {}) => {
  await page.addInitScript((s) => {
    if (!localStorage.getItem('metadata-settings')) localStorage.setItem('metadata-settings', s)
  }, JSON.stringify({ theme: 'light', ...settings }))
  await page.goto(path)
  await expect(page.locator('h1:visible')).toBeVisible()
  if (path === '/') await expect(page.getByText('Kinta arc, order 48213')).toBeVisible()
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

for (const layout of ['side', 'rail', 'top', 'columns'])
  test(`the ${layout} menu fits a small laptop, and its last page can be reached`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 640 })
    await open(page, '/chat', { layout })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    const menu = page.getByRole('navigation', { name: layout === 'columns' ? 'Sections' : 'Main' })
    if (layout === 'top') {
      await menu.getByRole('button', { name: 'Pages' }).click()
      await page.getByRole('menuitem', { name: 'Error pages' }).click()
    } else await menu.getByRole('button', { name: 'Error pages' }).click()
    const last = page.getByRole(layout === 'side' || layout === 'columns' ? 'link' : 'menuitem', { name: 'Coming soon' })
    await last.click()
    await expect(page).toHaveURL(/coming-soon$/)
  })

// Every page at every width, in three parts so they can run side by side.
for (const width of [360, 820, 1024, 1280, 1920])
  for (const dir of ['ltr', 'rtl'])
    for (const part of [1, 2, 3])
      test(`nothing spills sideways at ${width}px, ${dir}, part ${part}`, async ({ page }) => {
        // One test opens many pages, so it needs longer than the usual 30 seconds.
        test.setTimeout(90_000)
        await page.setViewportSize({ width, height: 900 })
        await page.addInitScript((d) => localStorage.setItem('metadata-settings', JSON.stringify({ dir: d })), dir)
        for (const path of pages.filter((_, i) => i % 3 === part - 1)) {
          await page.goto(path)
          await expect(page.locator('h1:visible')).toBeVisible()
          if (path.startsWith('/widgets')) await expect(page.locator('.animate-pulse')).toHaveCount(0)
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
        }
      })

test('schedules a firing with the keyboard alone, then undoes it', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('button', { name: 'Schedule firing' }).focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Schedule firing' })
  await expect(dialog.getByText('Ready at 7:15 pm')).toBeVisible()
  await dialog.getByRole('combobox', { name: 'Start' }).focus()
  await page.keyboard.press('Enter')
  await page.getByRole('option', { name: '5:00 pm' }).waitFor()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(dialog.getByText('Ready at 7:45 pm')).toBeVisible()
  await dialog.getByRole('button', { name: 'Schedule firing' }).focus()
  await page.keyboard.press('Enter')
  const added = page.getByRole('button', { name: 'Plain tin 960 °C, kiln 2, 4:30 pm to 7:45 pm' })
  await expect(added).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(added).toBeHidden()
})

test('cancels a planned firing', async ({ page }) => {
  await open(page, '/')
  const planned = page.getByRole('button', { name: 'Kinta arc 980 °C, kiln 3, 6:30 pm' })
  await planned.click()
  await page.getByRole('button', { name: 'Cancel firing' }).click()
  await expect(planned).toBeHidden()
})

test('filters, sorts, selects and moves orders', async ({ page }) => {
  await open(page, '/orders')
  await page.getByRole('button', { name: 'Total' }).click()
  await expect(page.getByRole('columnheader', { name: 'Total' })).toHaveAttribute('aria-sort', 'descending')
  await page.getByRole('textbox', { name: 'Search orders' }).fill('linh')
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
  await page.getByLabel('Email').fill('aisyah@metadata.example')
  await page.getByRole('textbox', { name: 'Password' }).fill('demo-tiles')
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toHaveText('All four kilns are firing')
})

for (const layout of ['rail', 'top'])
  test(`the ${layout} menu reaches the fourth level by keyboard`, async ({ page }) => {
    await open(page, '/', { layout })
    // Across the top, the building blocks share one menu, and this is the last item in it.
    await page.getByRole('button', { name: layout === 'top' ? 'Building blocks' : 'Multi level' }).focus()
    await page.keyboard.press('Enter')
    if (layout === 'top') {
      await expect(page.getByRole('menuitem', { name: 'Guide' })).toBeFocused()
      await page.keyboard.press('End')
      await page.keyboard.press('ArrowRight')
    }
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
  await search.fill('farah id')
  await expect(page.getByRole('heading', { name: 'Farah Idris' })).toBeVisible()
  await search.fill('zzz')
  await expect(page.getByText('Nobody matches. Try a first name or a job.')).toBeVisible()
})

test('the product picker keeps the price in step with each choice', async ({ page }) => {
  await open(page, '/widgets/shop')
  const picker = page.getByRole('region', { name: 'Kinta arc' })
  await expect(picker.getByText('RM275.00')).toBeVisible()
  await picker.getByRole('radio', { name: '20 cm' }).click()
  await picker.getByRole('button', { name: 'One more, Boxes' }).click()
  await expect(picker.getByText('RM367.20')).toBeVisible()
  await picker.getByRole('radio', { name: 'Ochre' }).focus()
  await page.keyboard.press('Space')
  await expect(picker.getByRole('img', { name: 'Kinta arc in ochre, 20 cm' })).toBeVisible()
})

test('a card form points at the first mistake, then accepts a good card', async ({ page }) => {
  await open(page, '/widgets/payment')
  const form = page.getByRole('region', { name: 'Pay by card' })
  const number = form.getByRole('textbox', { name: 'Card number' })
  await number.pressSequentially('4242424242424241')
  await expect(number).toHaveValue('4242 4242 4242 4241')
  await form.getByRole('button', { name: 'Pay RM571' }).click()
  await expect(form.getByText('Check the number, a digit looks wrong')).toBeVisible()
  await expect(number).toBeFocused()
  await number.fill('4242424242424242')
  await form.getByRole('textbox', { name: 'Name on card' }).fill('Priya Nair')
  await form.getByRole('textbox', { name: 'Runs out' }).pressSequentially('839')
  await expect(form.getByRole('textbox', { name: 'Runs out' })).toHaveValue('08/39')
  await form.getByRole('textbox', { name: 'Security code' }).fill('123')
  await form.getByRole('button', { name: 'Pay RM571' }).click()
  await expect(page.getByText('Paid RM571')).toBeVisible()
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

test('search select finds, picks several and removes by keyboard', async ({ page }) => {
  await open(page, '/forms/search-select')
  const one = page.getByRole('combobox', { name: 'Deliver to' })
  await one.fill('langk')
  await page.getByRole('option', { name: 'Langkawi' }).waitFor()
  await page.keyboard.press('Enter')
  await expect(one).toHaveValue('Langkawi')
  await one.fill('zzz')
  await expect(page.getByText('Nothing matches. Try fewer letters.').last()).toBeVisible()
  await page.keyboard.press('Escape')

  const several = page.getByRole('region', { name: 'Pick several' })
  const input = several.getByRole('combobox', { name: 'Tiles in this set' })
  await input.click()
  await page.getByRole('option', { name: 'Kenanga star' }).click()
  await expect(page.getByRole('option', { name: 'Senja split' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(several.getByRole('button', { name: 'Remove Kenanga star' })).toBeVisible()
  await several.getByRole('button', { name: 'Remove Kinta arc' }).click()
  await expect(several.getByRole('button', { name: 'Remove Kinta arc' })).toBeHidden()
})

test('tags take a pasted list and keep what is wrong', async ({ page }) => {
  await open(page, '/forms/tags')
  const box = page.getByRole('region', { name: 'Checked as they are added' })
  const input = box.getByRole('textbox', { name: 'Invite people' })
  await input.fill('hafiz@metadata.example, nope, FARAH@metadata.example')
  await expect(box.getByRole('button', { name: 'Remove hafiz@metadata.example' })).toBeVisible()
  await expect(box.getByText('nope is not an email address')).toBeVisible()
  await expect(input).toHaveValue('nope, FARAH@metadata.example')
  await input.fill('')
  await input.press('Backspace')
  await expect(box.getByRole('button', { name: 'Remove hafiz@metadata.example' })).toBeHidden()
})

test('a formatted field keeps the cursor in place', async ({ page }) => {
  await open(page, '/forms/formatted')
  const phone = page.getByRole('region', { name: 'Three common kinds' }).getByRole('textbox', { name: 'Phone' })
  await phone.pressSequentially('60123456789')
  await expect(phone).toHaveValue('+60 12-345 6789')
  await phone.evaluate((el: HTMLInputElement) => el.setSelectionRange(6, 6))
  await page.keyboard.press('Backspace')
  await page.keyboard.type('6')
  await expect(phone).toHaveValue('+60 16-345 6789')
})

test('dates can be typed, refused and picked by keyboard', async ({ page }) => {
  await open(page, '/forms/date-picker')
  const box = page.getByRole('region', { name: 'With closed days' })
  const day = box.getByRole('textbox', { name: 'Visit the workshop' })
  await day.fill('26/12')
  await day.blur()
  await expect(box.getByText('The workshop is closed that day')).toBeVisible()
  await day.fill('4 jan 2027')
  await day.press('Enter')
  await expect(day).toHaveValue('4 Jan 2027')
  await box.getByRole('button', { name: 'Open calendar for Visit the workshop' }).click()
  await expect(page.getByRole('button', { name: 'Monday 4 January 2027' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('PageDown')
  await expect(page.getByRole('button', { name: 'Thursday 11 February 2027' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(day).toHaveValue('11 Feb 2027')
  await expect(page.getByRole('grid', { name: 'February 2027' })).toBeHidden()
})

test('a date range works in either order, and from a quick choice', async ({ page }) => {
  await open(page, '/forms/date-picker')
  const button = page.getByRole('button', { name: /^Orders from/ })
  await button.click()
  const dialog = page.getByRole('dialog', { name: 'Orders from' })
  await dialog.getByRole('button', { name: 'Tuesday 15 December 2026' }).click()
  await expect(dialog.getByText('Now choose the last day')).toBeVisible()
  await dialog.getByRole('button', { name: 'Wednesday 9 December 2026' }).click()
  await expect(button).toContainText('9 Dec 2026 to 15 Dec 2026')
  await button.click()
  expect((await new AxeBuilder({ page }).include('[role=dialog]').analyze()).violations.map((v) => v.id)).toEqual([])
  await dialog.getByRole('button', { name: 'Last month' }).click()
  await expect(button).toContainText('1 Nov 2026 to 30 Nov 2026')
})

test('uploads show progress, refuse the wrong kind and can be tried again', async ({ page }) => {
  await open(page, '/forms/file-upload')
  const box = page.getByRole('region', { name: 'When an upload fails' })
  const input = box.locator('input[type=file]')
  await input.setInputFiles({ name: 'plan.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('x') })
  await expect(box.getByText('Choose a .pdf, .png or .jpg file')).toBeVisible()
  await input.setInputFiles({ name: 'plan.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') })
  await expect(box.getByRole('progressbar', { name: 'Uploading plan.pdf' })).toBeVisible()
  await box.getByRole('button', { name: 'Try plan.pdf again' }).click()
  await expect(box.getByText('uploaded')).toBeVisible()
  await box.getByRole('button', { name: 'Remove plan.pdf' }).click()
  await expect(box.getByText('plan.pdf')).toBeHidden()
})

test('a code checks itself when it is full', async ({ page }) => {
  await open(page, '/forms/one-time-code')
  const box = page.getByRole('region', { name: 'Checked when it is full' })
  await box.getByRole('textbox', { name: 'Code from your phone' }).click()
  await page.keyboard.type('111111')
  await expect(box.getByText("That code doesn't match")).toBeVisible()
  await box.getByRole('button', { name: 'Start again' }).click()
  await box.getByRole('textbox', { name: 'Code from your phone' }).click()
  await page.keyboard.type('123456')
  await expect(box.getByText('You are signed in')).toBeVisible()
})

test('a form lists its problems and takes you to each', async ({ page }) => {
  await open(page, '/forms/validation')
  const box = page.getByRole('region', { name: 'A whole form' })
  await box.getByRole('button', { name: 'Ask for a quote' }).click()
  const list = box.getByRole('group', { name: 'Problems in the form' })
  await expect(list).toBeFocused()
  await expect(list.getByText('5 answers need fixing')).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
  await list.getByRole('button', { name: 'Choose where the tiles will go' }).click()
  await expect(box.getByRole('radio', { name: 'Indoors' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(box.getByRole('radio', { name: 'Indoors' })).toBeChecked()
  await list.getByRole('button', { name: 'Enter your name' }).click()
  await expect(box.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused()
  await page.keyboard.type('Priya Nair')
  await expect(box.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('Priya Nair')
  await box.getByRole('textbox', { name: 'Email' }).fill('ana@reis.example')
  await box.getByRole('textbox', { name: 'Size of the room' }).fill('24')
  await box.getByRole('checkbox').click()
  await expect(list).toBeHidden()
  await box.getByRole('button', { name: 'Ask for a quote' }).click()
  await expect(page.getByText('Request sent')).toBeVisible()
})

test('a new order goes step by step and keeps its answers', async ({ page }) => {
  await open(page, '/forms/step-by-step')
  const next = page.getByRole('button', { name: 'Continue' })
  await next.click()
  const name = page.getByRole('textbox', { name: 'Name' })
  await expect(name).toBeFocused()
  await name.fill('Priya Nair')
  await page.getByRole('textbox', { name: 'Email' }).fill('ana@reis.example')
  await next.click()
  await expect(page.getByRole('heading', { name: 'What are they buying?' })).toBeFocused()
  await page.getByRole('button', { name: 'One more, Boxes' }).click()
  await next.click()
  await page.getByRole('textbox', { name: 'Day' }).fill('29/12/2026')
  await next.click()
  await expect(page.getByText('RM727.50')).toBeVisible()
  await page.getByRole('button', { name: 'Change customer' }).click()
  await expect(name).toHaveValue('Priya Nair')
  await next.click()
  await next.click()
  await next.click()
  await page.getByRole('button', { name: 'Place order' }).click()
  await expect(page.getByText('The invoice goes to ana@reis.example.')).toBeVisible()
})
