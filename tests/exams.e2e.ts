import { expect, type Page, test } from '@playwright/test'

const heading = (page: Page) => page.locator('main h2')
const number = (page: Page, n: number) => page.getByRole('navigation', { name: 'Questions' }).getByRole('button', { name: new RegExp(`^Question ${n},`) })

/** The order is mixed, so walk through until the question shows. */
async function find(page: Page, text: string, of: number) {
  for (let n = 1; n <= of; n++) {
    await number(page, n).click()
    if ((await heading(page).textContent())?.includes(text)) return n
  }
  throw new Error(`No question says ${text}`)
}

test('someone takes an exam, reloads halfway, and hands in', async ({ page }) => {
  await page.goto('/exams/mine')
  await page.getByRole('link', { name: 'Take it, Kiln safety' }).click()
  await page.getByRole('link', { name: 'Start the exam' }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  await expect(page.getByText('Question 1 of 8')).toBeVisible()

  const door = await find(page, '180', 8)
  const choice = page.getByRole('radio').first()
  await choice.click()
  await page.getByRole('button', { name: 'Flag', exact: true }).click()
  await expect(number(page, door)).toHaveAccessibleName(`Question ${door}, answered, flagged`)
  const written = await find(page, 'yellow line', 8)
  await page.getByRole('textbox', { name: 'Your answer' }).fill('I stop them and explain why.')

  await expect(page.getByText('2 of 8 answered')).toBeVisible()
  await page.waitForTimeout(700)
  await page.reload()
  await expect(page.getByText(`Question ${written} of 8`)).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Your answer' })).toHaveValue('I stop them and explain why.')
  await number(page, door).click()
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(1)

  await page.getByRole('button', { name: 'Hand in' }).click()
  const ask = page.getByRole('dialog', { name: 'Hand in your answers?' })
  await expect(ask.getByText('Not answered: 6')).toBeVisible()
  await expect(ask.getByText('Flagged: 1')).toBeVisible()
  await ask.getByRole('button', { name: 'Hand in' }).click()
  await expect(page.getByRole('heading', { name: 'Handed in' })).toBeVisible()
  await expect(page.getByText('One answer still has to be read')).toBeVisible()

  // It reaches the person who marks.
  await page.getByRole('link', { name: 'My exams', exact: true }).first().click()
  await expect(page.getByText('Waiting for a person')).toBeVisible()
})

test('time runs out, also while the page is closed', async ({ page }) => {
  await page.clock.install()
  await page.goto('/exams/mine/glazes/take')
  await expect(page.getByRole('timer')).toHaveAccessibleName(/^Time left (10:00|9:5\d)$/)
  await page.clock.runFor(1000)
  await page.clock.fastForward('09:10')
  await expect(page.getByText('One minute left')).toBeAttached()
  await page.goto('/exams/mine')
  await page.clock.fastForward('02:00')
  await page.getByRole('link', { name: 'Go on, Tiles and glazes' }).click()
  await expect(page.getByRole('heading', { name: 'Not passed yet' })).toBeVisible()
  await expect(page.getByText('Time is up')).toBeVisible()
})

test('a written answer gets its points', async ({ page }) => {
  await page.goto('/exams/manage/kiln-safety')
  await page.getByRole('link', { name: 'Mark 2 people' }).click()
  await page.getByRole('button', { name: 'Save points' }).click()
  await expect(page.getByText('Choose how many points it earns')).toBeVisible()
  await page.getByRole('radio', { name: '3', exact: true }).click()
  await page.getByRole('textbox', { name: /^Note to/ }).fill('Good, and tell the shift lead too.')
  await page.getByRole('button', { name: 'Save points' }).click()
  await expect(page.locator('main').getByText('3 of 4')).toBeVisible()
  await expect(page.locator('main').getByText('Good, and tell the shift lead too.')).toBeVisible()
  await page.getByRole('navigation', { name: /breadcrumb|you are here/i }).getByRole('link', { name: 'Kiln safety' }).click()
  await expect(page.getByRole('link', { name: 'Mark 1 person' })).toBeVisible()
})

test('someone writes an exam and opens it', async ({ page }) => {
  await page.goto('/exams/manage')
  await page.getByRole('link', { name: 'New exam' }).click()
  await page.getByRole('button', { name: 'Open it' }).click()
  await expect(page.getByText('Give the exam a name', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'Name' }).fill('Packing')
  await page.getByRole('textbox', { name: 'Question', exact: true }).fill('How many tiles go in a box?')
  await page.getByRole('textbox', { name: 'Choice 1' }).fill('Twelve')
  await page.getByRole('textbox', { name: 'Choice 2' }).fill('Twenty')
  await page.getByRole('radio', { name: 'Choice 2 is right' }).click()
  await expect(page.getByRole('button', { name: 'Try it' })).toBeDisabled()
  await page.getByRole('textbox', { name: 'Choice 3' }).fill('Thirty')

  await page.getByRole('button', { name: 'Add question' }).click()
  await page.getByRole('menuitem', { name: 'True or false' }).click()
  await expect(page.getByRole('textbox', { name: 'Question', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Open it' }).click()
  await expect(page.getByText('Needs another look', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'Question', exact: true }).fill('Boxes stand on their side.')
  await page.getByRole('tab', { name: 'Rules' }).click()
  await page.getByRole('button', { name: /more|increase|add/i }).first().click()
  await page.getByRole('button', { name: 'Open it' }).click()
  await expect(page.getByRole('heading', { name: 'Packing' })).toBeVisible()
  await expect(page.getByText('Nobody has taken it yet')).toBeVisible()

  await page.getByRole('link', { name: 'My exams', exact: true }).first().click()
  await expect(page.getByRole('link', { name: 'Take it, Packing' })).toBeVisible()
})

test('questions from the bank go into a draft', async ({ page }) => {
  await page.goto('/exams/questions')
  await page.getByRole('button', { name: 'Which tile is this?' }).click()
  const look = page.getByRole('dialog', { name: 'Which tile is this?' })
  await look.getByRole('radio').first().click()
  await look.getByRole('button', { name: 'Check the answer' }).click()
  await expect(look.getByRole('status')).toHaveText(/of 1 point/)
  await page.keyboard.press('Escape')
  await page.getByRole('row', { name: /Which tile is this/ }).getByRole('checkbox').click()
  await page.getByRole('button', { name: 'Add to an exam' }).click()
  await page.getByRole('combobox', { name: 'Exam' }).last().click()
  await page.getByRole('option', { name: /First aid/ }).click()
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(page.getByText('1 question added to First aid, a short reminder')).toBeVisible()
})
