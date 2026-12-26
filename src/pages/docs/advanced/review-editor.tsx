import { useState } from 'react'
import type { Reviewed, Reviewer } from '@/lib/review/types'
import { ReviewEditor } from '@/ui/review/review-editor'
import { ReviewText } from '@/ui/review/review-text'
import { changeCase, exportPdf, exportWord, importWord } from '@/ui/writing/add-ons'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for texts that several people have to agree on, such as contracts, policies and articles. When one person writes and nobody checks it, the text editor is simpler.',
  examples: [
    { show: 'Letter', title: 'A letter two people work on', note: 'Type something, then look at the note beside it. A whole contract is under Apps, in Documents.', wide: true },
    { show: 'Marked', title: 'Changes to read', note: 'The same marks without the editor, for an email or a printed page.', wide: true },
  ],
  options: [
    ['value', 'The text, its comments and its versions. The text can start as HTML.'],
    ['onChange', 'Gets all three after every change. Save them together.'],
    ['people', 'Everyone who takes part. Each can edit, suggest or comment.'],
    ['me', 'Who is using it now.'],
    ['start', 'The way of working at first: edit, suggest or view.', 'suggest'],
    ['addOns', 'Extra tools: importWord(), exportWord(), exportPdf() and changeCase(). Word keeps the changes and comments as its own.', 'none'],
    ['locked', 'Stops all changes, for a finished text.', 'open'],
  ],
  keys: [
    [['Ctrl', 'Alt', 'M'], 'Comment on the selected words'],
    [['Ctrl', 'Alt', 'J'], 'Go to the next change'],
    [['Ctrl', 'Alt', 'K'], 'Go to the change before'],
    [['Ctrl', 'Enter'], 'Send a comment or a reply'],
    [['Shift', 'F3'], 'Change the case of the word or the selection'],
    [['Ctrl', 'B'], 'Bold. Ctrl I and Ctrl U work too'],
  ],
}

const people: Reviewer[] = [{ name: 'Inês Matos', can: 'edit' }, { name: 'Teresa Quintela', can: 'suggest' }]
const change = 'Teresa Quintela|2026-12-24T10:05:00.000Z|1'
const letter = `<p>Dear customer,</p><p>Your tiles leave our kiln <del data-id="${change}">soon</del><ins data-id="${change}">on Tuesday</ins>. We will call you the day before the van comes.</p>`

const addOns = [importWord(), exportWord(), exportPdf(), changeCase()]

export function Letter() {
  const [value, setValue] = useState<Reviewed>({ content: letter, threads: [], versions: [] })
  return <ReviewEditor label="Letter to customers" value={value} onChange={setValue} people={people} me={people[0] as Reviewer} now={() => new Date('2026-12-24T14:24')} addOns={addOns} />
}

export function Marked() {
  return <ReviewText label="Letter with changes" content={letter} people={people.map((p) => p.name)} />
}
