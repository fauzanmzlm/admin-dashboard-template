import { CheckIcon } from '@phosphor-icons/react'
import { useDraft } from '@/lib/draft'
import { Button } from '@/ui/button'
import { TextArea, TextField } from '@/ui/field'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for anything that takes more than a few minutes. Say that it is saved, and where. Never keep passwords or card numbers this way.',
  examples: [
    { show: 'Complaint', title: 'A long answer', note: 'Type something, then reload the page. Everything is still here.' },
    { show: 'PickUp', title: 'Ask before bringing it back', note: 'Better when an old draft could be out of date. Write something, then reload.' },
  ],
  options: [
    ['useDraft(name, start)', 'Keeps the answers under this name. Start is what an empty form looks like.'],
    ['value, set', 'The answers, and a function to change some of them.'],
    ['state', 'untouched, restored, saving, saved or failed.'],
    ['clear', 'Forgets the draft. Call it once the form is sent.'],
  ],
}

const words = { untouched: 'Saved on this device as you type', restored: 'We kept what you wrote last time', saving: 'Saving', saved: 'Saved on this device', failed: "This browser won't let us save. Don't close the page." }

export function Complaint() {
  const { value, set, state, clear } = useDraft('complaint', { order: '', story: '' })
  return (
    <form
      className="grid w-full max-w-md gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        clear()
        toast('Sent', { detail: 'We answer within a day.' })
      }}
    >
      <TextField label="Order number" autoComplete="off" className="max-w-44" value={value.order} onValueChange={(order) => set({ order })} />
      <TextArea label="What went wrong?" rows={5} value={value.story} onChange={(story) => set({ story })} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!value.story.trim()}>Send</Button>
        {(value.order || value.story) && <Button look="quiet" onClick={clear}>Start over</Button>}
        <p role="status" className="ms-auto flex items-center gap-1.5 text-[0.8125rem] text-ink-2">{state === 'saved' && <CheckIcon aria-hidden weight="bold" />}{words[state]}</p>
      </div>
    </form>
  )
}

export function PickUp() {
  const { value, set, state, clear } = useDraft('order-note', { note: '' })
  if (state === 'restored')
    return (
      <div className="grid w-full max-w-md gap-3 rounded-lg p-4 ring-1 ring-line">
        <p className="font-[560]">You started a note last time</p>
        <p className="line-clamp-2 text-ink-2">{value.note}</p>
        <div className="flex gap-2">
          <Button size="small" onClick={() => set({})}>Go on with it</Button>
          <Button size="small" look="quiet" onClick={clear}>Start a new one</Button>
        </div>
      </div>
    )
  return <TextArea className="w-full max-w-md" label="Note for the workshop" rows={3} value={value.note} onChange={(note) => set({ note })} />
}
