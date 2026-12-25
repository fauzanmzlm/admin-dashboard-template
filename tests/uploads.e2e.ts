import { expect, type Page, test } from '@playwright/test'

const file = (name: string, size = 2000) => ({ name, mimeType: '', buffer: Buffer.alloc(size, 'x') })
const picture = (name: string) => ({ name, mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>') })
const part = async (page: Page, name: string) => {
  await page.goto('/forms/file-upload')
  return page.getByRole('region', { name, exact: true })
}

test('documents wait for the button, and the same one is not added twice', async ({ page }) => {
  const box = await part(page, 'Table, sent with a button')
  const input = box.locator('input[type=file]')
  await input.setInputFiles([file('plan.pdf'), file('setup.exe')])
  await input.setInputFiles([file('plan.pdf')])
  await expect(box.getByText('plan.pdf is here already.')).toBeVisible()
  await expect(box.getByRole('row', { name: /setup.exe/ })).toContainText('Choose a .pdf')
  await expect(box.getByRole('row', { name: /plan.pdf/ })).toContainText('Ready to upload')
  await input.setInputFiles([file('list.xlsx')])
  await box.getByRole('button', { name: 'Upload 2 files' }).click()
  await expect(box.getByRole('progressbar', { name: 'All files' })).toBeVisible()
  await expect(box.getByRole('row', { name: /list.xlsx/ })).toContainText('Uploaded')
  await input.setInputFiles(Array.from({ length: 6 }, (_, i) => file(`more ${i}.pdf`)))
  await expect(box.getByText('8 files is the most, so 2 were left out.')).toBeVisible()
  await box.getByRole('button', { name: 'Clear these' }).click()
  await expect(box.getByRole('row')).toHaveCount(1 + 4)
})

test('pictures are put in order and removed', async ({ page }) => {
  const box = await part(page, 'Picture grid')
  await expect(box.getByRole('button', { name: 'Move Hall floor.jpg, the cover' })).toBeVisible()
  await box.getByRole('button', { name: 'Move Stairs.jpg', exact: true }).focus()
  await page.keyboard.press('Space')
  await page.waitForTimeout(200)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(200)
  await page.keyboard.press('Space')
  await expect(box.getByRole('button', { name: 'Move Stairs.jpg, the cover' })).toBeVisible()
  await box.getByRole('button', { name: 'Remove Stairs.jpg' }).click()
  await expect(box.getByRole('button', { name: 'Move Hall floor.jpg, the cover' })).toBeVisible()
  await expect(box.locator('input[type=file]')).toBeFocused()
  await box.locator('input[type=file]').setInputFiles([picture('a.png'), file('notes.txt')])
  await expect(box.getByText(/^notes.txt wasn't added/)).toBeVisible()
  await expect(box.getByRole('button', { name: 'Remove a.png' })).toBeVisible()
})

test('named places say what is missing until it is there', async ({ page }) => {
  const box = await part(page, 'A place for each file')
  await box.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(box.getByText('ID card is missing')).toBeVisible()
  await box.getByLabel('ID card').setInputFiles(file('id.pdf'))
  await box.getByLabel('Signed contract').setInputFiles(file('contract.png'))
  await expect(box.getByText(/^contract.png wasn't added/)).toBeVisible()
  await box.getByLabel('Signed contract').setInputFiles(file('contract.pdf'))
  await expect(box.getByText('2 of 3 added')).toBeVisible()
  await box.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.getByText('Sent. We answer within a day.')).toBeVisible()
  await box.getByRole('button', { name: 'Remove id.pdf' }).click()
  await expect(box.getByText('1 of 3 added')).toBeVisible()
})

test('a cover picture is added, changed and removed', async ({ page }) => {
  const box = await part(page, 'Large picture')
  await box.locator('input[type=file]').setInputFiles(picture('a.png'))
  await expect(box.getByRole('img', { name: 'a.png' })).toBeVisible()
  await box.locator('input[type=file]').setInputFiles(picture('b.png'))
  await expect(box.getByRole('img', { name: 'b.png' })).toBeVisible()
  await box.getByRole('button', { name: 'Remove b.png' }).click()
  await expect(box.locator('input[type=file]')).toBeFocused()
})

test('files dropped anywhere or pasted land in the message', async ({ page }) => {
  const box = await part(page, 'Button in a message')
  const send = (type: string, name: string) => page.evaluate(([type, name]) => {
    const data = new DataTransfer()
    data.items.add(new File(['x'], name ?? '', { type: 'image/png' }))
    const to = (type === 'drop' ? document.elementFromPoint(300, 300) : document.body) as Element
    to.dispatchEvent(type === 'paste' ? new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }) : new DragEvent(type ?? '', { dataTransfer: data, bubbles: true, cancelable: true }))
  }, [type, name])
  await expect(box).toBeVisible()
  await send('dragenter', 'far away.png')
  await expect(page.getByText('Drop it here')).toBeVisible()
  await send('drop', 'far away.png')
  await expect(page.getByText('Drop it here')).toBeHidden()
  await expect(box.getByText('far away.png')).toBeVisible()
  await send('paste', 'image.png')
  await expect(box.getByText('Pasted picture 1.png')).toBeVisible()
})

test('a job application asks for the CV', async ({ page }) => {
  await page.goto('/forms/job-application')
  await page.getByRole('button', { name: 'Send application' }).click()
  await expect(page.getByText('CV is missing')).toBeVisible()
})
