import { useState } from 'react'
import { team } from '@/demo/widgets'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { mentioned, MentionField } from '@/ui/mention-field'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it in comments and notes, when naming someone should also tell them. If you only need to choose people, use a search select.',
  examples: [
    { show: 'Comment', title: 'A comment', note: 'Type @ and a letter or two. The people you name are listed below.' },
    { show: 'Problem', title: 'With an error' },
    { show: 'Shown', title: 'Names in the finished text', note: 'Set apart, so people spot their own name.' },
  ],
  keys: [[['@'], 'Opens the list of people'], [['↓', '↑'], 'Moves through the list'], [['Enter', 'Tab'], 'Puts the name in the text'], [['Esc'], 'Closes the list and keeps what you typed']],
  options: [
    ['people', 'Everyone who can be named, with an optional note.'],
    ['value, onChange', 'The text.'],
    ['mentioned(text, people)', 'Everyone named in the text, so you know who to tell.'],
  ],
}

const people = team.map((p) => ({ name: p.name, note: p.role }))

export function Comment() {
  const [text, setText] = useState('Kiln 2 is cooling faster than planned. ')
  const told = mentioned(text, people)
  return (
    <div className="grid min-h-64 w-full max-w-md content-start gap-3">
      <MentionField label="Comment" people={people} value={text} onChange={setText} />
      <div className="flex min-h-9 items-center gap-3">
        <Button disabled={!text.trim()} onClick={() => { toast('Comment added', { detail: told.length ? `We told ${told.map((p) => p.name).join(' and ')}.` : undefined }); setText('') }}>Add comment</Button>
        {told.length > 0 && <ul aria-label="Will be told" className="flex gap-1">{told.map((p) => <li key={p.name}><Avatar name={p.name} size="small" /></li>)}</ul>}
      </div>
    </div>
  )
}

export function Problem() {
  const [text, setText] = useState('Can someone check the glaze?')
  const nobody = !mentioned(text, people).length
  return <div className="min-h-56 w-full max-w-md"><MentionField label="Question for the team" people={people} value={text} onChange={setText} error={nobody ? 'Name someone with @, or nobody will see it' : undefined} /></div>
}

export function Shown() {
  const text = '@Suresh Kumar kiln 2 is ready to unload. @Farah Idris the customer can come by after 15:45.'
  const names = new RegExp(`(@(?:${people.map((p) => p.name).join('|')}))`)
  return <p className="max-w-md">{text.split(names).map((part, i) => (i % 2 ? <b key={i} className="rounded-sm bg-fill px-1 py-0.5 font-[560]">{part}</b> : part))}</p>
}
