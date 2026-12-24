import { useState } from 'react'
import { Button } from '@/ui/button'
import { Editor } from '@/ui/editor'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for writing that needs headings, lists or links, such as an article or a long reply. For a sentence or two, a plain text area is quicker.',
  examples: [{ show: 'Article', title: 'An article', note: 'Shortcuts work too: ## for a heading, - for a list, > for a quote.', wide: true }, { show: 'Reply', title: 'A reply with a limit', wide: true }],
  options: [
    ['label', 'Always needed. Screen readers use it.'],
    ['start', 'HTML to begin with.', 'empty'],
    ['onChange', 'Gets the HTML after every change. Clean it on your server before you show it to others.'],
    ['most', 'Warns above this many characters.', 'no limit'],
    ['actions', 'Buttons at the bottom.', 'none'],
  ],
}

export function Article() {
  return <Editor label="Article" start={'<h2>How to seal a tile floor</h2><p>Sealing takes an afternoon and keeps out stains for <strong>about three years</strong>.</p><ul><li>Wait two days after grouting.</li><li>Wash the floor with clean water and let it dry.</li><li>Use a soft roller, and work towards the door.</li></ul><blockquote>Test one spare tile first. Some sealers darken the glaze.</blockquote>'} />
}

export function Reply() {
  const [html, setHtml] = useState('')
  const empty = !html.replace(/<[^>]*>/g, '').trim()
  return <Editor label="Reply to Greta Lindqvist" placeholder="Hello Greta," most={280} onChange={setHtml} actions={<Button size="small" disabled={empty} onClick={() => toast('Reply sent')}>Send</Button>} />
}
