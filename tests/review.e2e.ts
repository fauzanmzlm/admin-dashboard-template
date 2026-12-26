import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

test.use({ viewport: { width: 1440, height: 1000 } })
const text = (page: Page) => page.getByRole('textbox', { name: 'Supply terms for Hotel Bayu' })
const notes = (page: Page) => page.getByRole('complementary', { name: 'Notes' })
const note = (page: Page, words: string | RegExp) => notes(page).getByRole('article').filter({ hasText: words })
const choose = async (page: Page, button: string | RegExp, item: string) => {
  await page.getByRole('button', { name: button }).click()
  await page.getByRole('menu').getByText(item, { exact: true }).click()
}
const as = async (page: Page, who: RegExp) => {
  await page.getByRole('combobox', { name: 'Try it as' }).click()
  await page.getByRole('option', { name: who }).click()
}
/** Selects words the way a mouse would leave them. */
const select = async (page: Page, words: string) => {
  await text(page).evaluate((root, w) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const at = n.textContent?.indexOf(w) ?? -1
      if (at < 0) continue
      ;(root as HTMLElement).focus()
      getSelection()?.setBaseAndExtent(n, at, n, at + w.length)
      return
    }
    throw new Error(`No "${w}"`)
  }, words)
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe(words)
  await page.waitForTimeout(60)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/documents/hotel-bayu')
  await expect(note(page, 'Replaced fourteen with ten')).toBeVisible()
})

test('typing over words suggests a change, and accepting or rejecting settles it', async ({ page }) => {
  await select(page, 'same day')
  await page.keyboard.type('next morning')
  await expect(note(page, 'Replaced same day with next morning')).toBeVisible()
  await expect(text(page).locator('del', { hasText: 'same day' })).toBeVisible()
  await note(page, 'next morning').getByRole('button', { name: /^Reject/ }).click()
  await expect(text(page)).toContainText('checks the boxes on the same day.')
  await expect(note(page, 'next morning')).toHaveCount(0)
  await note(page, 'Replaced fourteen').getByRole('button', { name: /^Accept/ }).click()
  await expect(text(page)).toContainText('We deliver within ten working days')
  // The keyboard goes on to the next change.
  await expect(notes(page).getByRole('article', { name: /^Change by/ }).first()).toBeFocused()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(note(page, 'Replaced fourteen')).toBeVisible()
})

test('Enter, Backspace and lists stay suggestions until someone decides', async ({ page }) => {
  const lines = await text(page).locator('p').count()
  await select(page, 'Every tile is glazed by hand.')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await page.keyboard.type('Extra words')
  await expect(note(page, 'New line: Extra words')).toBeVisible()
  await select(page, 'These terms')
  await page.getByRole('button', { name: 'Bullet list' }).click()
  await expect(note(page, 'Changed the layout')).toBeVisible()
  await choose(page, 'All', 'Reject all changes')
  await expect(page.getByText('No changes', { exact: true })).toBeVisible()
  await expect(text(page).locator('p')).toHaveCount(lines - 4)
  await expect(text(page)).not.toContainText('Extra words')
  await page.getByRole('button', { name: 'Undo' }).last().click()
  await expect(note(page, 'Changed the layout')).toBeVisible()
})

test('bold and headings are changes of their own', async ({ page }) => {
  await select(page, 'both sides')
  await page.keyboard.press('ControlOrMeta+b')
  await expect(note(page, 'Made bold')).toHaveCount(2)
  await choose(page, /kind of text$/, 'Heading 3')
  await expect(note(page, 'Made a heading 3')).toBeVisible()
  await note(page, 'Made a heading 3').getByRole('button', { name: /^Reject/ }).click()
  await expect(text(page).locator('h3')).toHaveCount(0)
})

test('a new table row is one change, and editing directly leaves none', async ({ page }) => {
  await text(page).getByText('Sireh leaf, terrace').click()
  await choose(page, /^Table$/, 'Row above')
  await expect(note(page, 'New row')).toHaveCount(2)
  await expect(text(page).locator('tr')).toHaveCount(5)
  await choose(page, /way of working/, 'Editing')
  await text(page).getByText('Telaga ring, stairs').click()
  await page.keyboard.press('End')
  await page.keyboard.type(' and hall')
  await expect(text(page)).toContainText('stairs and hall')
  await expect(note(page, 'and hall')).toHaveCount(0)
})

test('comments can be written, answered with a mention, resolved and opened again', async ({ page }) => {
  await select(page, 'both sides')
  await page.getByRole('button', { name: 'Comment', exact: true }).click()
  const box = notes(page).getByRole('article', { name: 'New comment' })
  await expect(box.getByRole('textbox')).toBeFocused()
  await page.keyboard.type('Who signs for us? @roh')
  await page.keyboard.press('Enter')
  await box.getByRole('button', { name: 'Comment' }).click()
  const made = note(page, 'Who signs for us? @Rohana Hassan')
  await expect(made).toBeVisible()
  await made.getByRole('textbox', { name: 'Reply' }).fill('I will.')
  await made.getByRole('button', { name: 'Reply' }).click()
  await expect(made).toContainText('I will.')
  await made.getByRole('button', { name: 'Resolve' }).click()
  await expect(made).toHaveCount(0)
  await notes(page).getByRole('button', { name: 'Show 1 resolved' }).click()
  await made.getByRole('button', { name: 'Open again' }).click()
  await expect(text(page).locator('u-comment', { hasText: 'both sides' })).toBeVisible()
  // Cancelling a comment leaves no trace.
  await select(page, 'a new date')
  await page.keyboard.press('ControlOrMeta+Alt+KeyM')
  await notes(page).getByRole('button', { name: 'Cancel' }).click()
  await expect(text(page).locator('u-comment', { hasText: 'a new date' })).toHaveCount(0)
})

test('each role can do its own part', async ({ page }) => {
  await as(page, /^Suresh/)
  await expect(note(page, 'Replaced fourteen').getByRole('button', { name: /^Accept/ })).toHaveCount(0)
  await note(page, 'Took out Under no').getByRole('button', { name: 'Take back' }).click()
  await expect(text(page).locator('del', { hasText: 'Under no' })).toHaveCount(0)
  await as(page, /^Rohana/)
  await expect(page.getByRole('group', { name: 'Formatting' })).toHaveCount(0)
  await text(page).getByText('These terms').click()
  await page.keyboard.type('xx')
  await expect(text(page)).not.toContainText('xx')
  await select(page, 'both sides')
  await page.getByRole('button', { name: 'Comment', exact: true }).click()
  await page.keyboard.type('Looks good')
  await notes(page).getByRole('article', { name: 'New comment' }).getByRole('button', { name: 'Comment' }).click()
  await expect(note(page, 'Looks good')).toContainText('Rohana Hassan')
})

test('versions show what changed, and come back', async ({ page }) => {
  await page.getByRole('button', { name: 'Versions' }).click()
  const panel = page.getByRole('dialog', { name: 'Versions' })
  await expect(panel.getByRole('document').locator('ins', { hasText: 'ten' }).first()).toBeVisible()
  await panel.getByRole('textbox', { name: 'Name this version' }).fill('Before Christmas')
  await panel.getByRole('button', { name: 'Save' }).click()
  await expect(panel.getByRole('button', { name: /Before Christmas/ }).first()).toBeVisible()
  await panel.getByRole('button', { name: /^Sent to the hotel/ }).click()
  expect((await new AxeBuilder({ page }).include('[role=dialog]').analyze()).violations.map((v) => v.id)).toEqual([])
  await panel.getByRole('button', { name: /^Bring back/ }).click()
  await expect(text(page)).toContainText('within fourteen working days')
  await expect(page.getByText('No changes', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Versions' }).click()
  await expect(panel.getByRole('button', { name: /^Before going back/ })).toBeVisible()
})

test('the text can be read as if accepted, or as it was', async ({ page }) => {
  const read = page.locator('div[role=document]')
  await choose(page, 'Show changes', 'As if all accepted')
  await expect(read).toContainText('We deliver within ten working days')
  await expect(read.locator('ins, del')).toHaveCount(0)
  await choose(page, 'As if all accepted', 'Original text')
  await expect(read).toContainText('We deliver within fourteen working days')
})

test('find and replace skips crossed-out words', async ({ page }) => {
  await page.getByRole('button', { name: 'Find and replace' }).click()
  const bar = page.getByRole('search', { name: 'Find and replace' })
  await bar.getByRole('textbox', { name: 'Find' }).fill('fourteen')
  await expect(bar.getByText('Not found')).toBeVisible()
  await bar.getByRole('textbox', { name: 'Find' }).fill('hotel')
  await expect(bar.getByText('1 of 2')).toBeVisible()
  await bar.getByRole('textbox', { name: 'Replace with' }).fill('guest')
  await bar.getByRole('button', { name: 'Replace all' }).click()
  await expect(note(page, 'with guest')).toHaveCount(2)
})

test('a document is approved only when nothing is open', async ({ page }) => {
  await page.getByRole('button', { name: 'Approve', exact: true }).click()
  await expect(page.getByText('First settle 6 open changes and 2 comments.').first()).toBeVisible()
  await choose(page, 'All', 'Accept all changes')
  for (const words of ['back gate', 'fine with your office']) {
    await note(page, words).click()
    await note(page, words).getByRole('button', { name: 'Resolve' }).click()
  }
  await page.getByRole('button', { name: 'Approve', exact: true }).click()
  await expect(page.getByText('so nobody can change it')).toBeVisible()
  await expect(text(page)).toHaveAttribute('contenteditable', 'false')
  await page.getByRole('link', { name: 'Documents' }).last().click()
  await expect(page.getByRole('row', { name: /Hotel Bayu/ })).toContainText('Approved')
})

test('on a phone, notes come up from the bottom', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await select(page, 'both sides')
  await page.getByRole('button', { name: 'Comment on this' }).click()
  const sheet = page.getByRole('dialog', { name: 'Notes' })
  await sheet.getByRole('textbox', { name: 'Comment' }).fill('Which sides?')
  await sheet.getByRole('button', { name: 'Comment' }).click()
  await expect(sheet.getByRole('article').filter({ hasText: 'Which sides?' })).toBeVisible()
  expect((await new AxeBuilder({ page }).include('[role=dialog]').analyze()).violations.map((v) => v.id)).toEqual([])
})
