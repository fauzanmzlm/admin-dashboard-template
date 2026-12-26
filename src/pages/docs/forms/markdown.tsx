import { useState } from 'react'
import { Markdown } from '@/ui/markdown'
import { MarkdownField } from '@/ui/markdown-field'
import type { Page } from '../types'

const start = `## Before you start
Let the tiles rest in the room for **two days**. They come from a cold van.

- [x] Count the boxes
- [ ] Look for chips
- [ ] Mix tiles from _different_ boxes

Read [how to cut a tile](https://example.com/cutting) first.`

export const page: Page = {
  when: 'Use it when the text is stored or shared as plain text, such as notes, help pages and messages between developers. For people who never saw Markdown, the text editor is friendlier.',
  examples: [
    { show: 'Instructions', title: 'Write and preview', note: 'Enter carries a list on, and Enter again ends it.', wide: true },
    { show: 'Show', title: 'Only showing it', note: 'Markdown never turns into HTML, so nothing people type can run on your page.' },
    { show: 'Missing', title: 'With an error', wide: true },
  ],
  keys: [[['Ctrl', 'B'], 'Bold'], [['Ctrl', 'I'], 'Italic'], [['Enter'], 'In a list, starts the next item'], [['Ctrl', 'Z'], 'Takes back typing and buttons']],
  options: [
    ['value, onChange', 'The Markdown itself.'],
    ['rows', 'How many lines it starts with. It grows with the text.', '6'],
    ['label, hint, error', 'The same as on a text field.'],
    ['Markdown', 'Shows the finished text. It knows headings, lists, checklists, links, quotes, code and lines, but no tables or pictures.'],
    ['Markdown top', 'The level of its biggest heading: 2, 3 or 4.', '2'],
  ],
}

export function Instructions() {
  const [text, setText] = useState(start)
  return <MarkdownField className="mx-auto max-w-2xl" label="Instructions" value={text} onChange={setText} />
}

export function Show() {
  return <Markdown top={3}>{'**Rohana** wants the last 725 rings.\n\n1. Ring the van\n2. Pack them flat\n\n> Before New Year, please.'}</Markdown>
}

export function Missing() {
  const [text, setText] = useState('')
  return <MarkdownField className="mx-auto max-w-2xl" rows={3} label="What changed" error={text.trim() ? undefined : 'Write a line about the change.'} value={text} onChange={setText} />
}
