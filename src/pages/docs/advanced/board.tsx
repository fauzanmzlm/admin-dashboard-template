import { PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Job, jobColumns, workshopJobs } from '@/demo/board'
import { day } from '@/lib/format'
import { Avatar } from '@/ui/avatar'
import { Board } from '@/ui/board'
import { Button } from '@/ui/button'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when work moves through a few fixed stages and people move it themselves. For more than about 50 cards, a table with a status is quicker to scan.',
  examples: [{ show: 'Workshop', title: 'Work in the workshop', note: 'Drag a card, or press space on it and use the arrow keys. A column can have a limit.', wide: true }],
  options: [
    ['columns', 'An id and a name. Add most to warn when there is too much in one.'],
    ['cards', 'Each has an id, a name and the column it is in.'],
    ['onChange', 'Gets all cards after every move.'],
    ['onOpen', 'Someone pressed a card, or used Enter on it.', 'cards don’t open'],
    ['onMoved', 'Someone let go of a card in another column. It also gets all cards as they were, for an undo.'],
    ['still', 'Keeps cards where they are, for people who may only look.'],
    ['aside', 'Something at the end of a column title.', 'nothing'],
  ],
}

export function Workshop() {
  const [cards, setCards] = useState<Job[]>(workshopJobs)
  const add = (column: string) => setCards([...cards, { id: `new-${cards.length}`, name: 'New job', column, due: '2026-12-30', who: 'Aisyah Rahman' }])
  return (
    <Board label="Jobs in the workshop" columns={jobColumns} cards={cards} onChange={setCards} aside={(c) => <Button look="quiet" size="small" icon aria-label={`Add a job to ${c.name}`} onClick={() => { add(c.id); toast(`Added to ${c.name}`) }}><PlusIcon aria-hidden /></Button>}>
      {(job) => (
        <>
          <p className="font-[560]">{job.name}</p>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[0.8125rem] text-ink-2">
            <span>{day(job.due)}</span>
            <Avatar name={job.who} size="small" />
          </div>
        </>
      )}
    </Board>
  )
}
