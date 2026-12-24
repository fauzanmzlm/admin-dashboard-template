import { CheckIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'
import { Button, LinkButton } from '@/ui/button'
import { Progress } from '@/ui/progress'

const jobs = [
  { id: 'kiln', name: 'Add your first kiln', words: 'Its size and highest heat are enough.', to: '/', button: 'Add a kiln', time: '1 minute' },
  { id: 'tile', name: 'Add a tile', words: 'With a price and a firing time, so we can plan for you.', to: '/forms/step-by-step', button: 'Add a tile', time: '3 minutes' },
  { id: 'customers', name: 'Bring in your customers', words: 'Drop in a CSV file, or start typing.', to: '/forms/file-upload', button: 'Bring them in', time: '5 minutes' },
  { id: 'team', name: 'Invite your team', words: 'They only see what their role allows.', to: '/settings/team', button: 'Invite people', time: '2 minutes' },
  { id: 'pay', name: 'Get paid by card', words: 'Connect a payment provider for your invoices.', to: '/settings/billing', button: 'Connect', time: '10 minutes' },
]

export function Onboarding() {
  const [done, setDone] = useState(['kiln'])
  const next = jobs.find((j) => !done.includes(j.id))
  const [open, setOpen] = useState(next?.id)
  const tick = (id: string) => {
    const now = done.includes(id) ? done.filter((d) => d !== id) : [...done, id]
    setDone(now)
    setOpen(jobs.find((j) => !now.includes(j.id))?.id)
  }
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mt-4">{next ? 'Set up your workshop, Inês' : 'Your workshop is ready'}</h1>
      <p className="mt-1.5 mb-6 text-ink-2">{next ? 'Do these in any order. You can start taking orders before you finish.' : 'You can change all of this in Settings.'}</p>
      <Progress label="Set up" hideLabel value={(done.length / jobs.length) * 100} detail={`${done.length} of ${jobs.length} done`} />
      <p className="mt-2 text-[0.8125rem] text-ink-2">{done.length} of {jobs.length} done</p>
      <ul className="mt-6 overflow-hidden rounded-2xl ring-1 ring-line">
        {jobs.map((j) => {
          const ready = done.includes(j.id)
          const here = open === j.id
          return (
            <li key={j.id} className={cx('flex gap-3 border-b border-line p-4 last:border-0', here && 'bg-side')}>
              <button type="button" role="checkbox" aria-checked={ready} aria-label={`${j.name}, done`} onClick={() => tick(j.id)} className={cx('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full', ready ? 'bg-act text-on-act' : 'ring-2 ring-edge ring-inset hover:bg-fill')}>{ready && <CheckIcon weight="bold" aria-hidden className="size-3.5" />}</button>
              <div className="min-w-0 flex-1">
                <button type="button" aria-expanded={here} onClick={() => setOpen(here ? undefined : j.id)} className="flex w-full items-baseline justify-between gap-3 py-0.5 text-start"><span className={ready ? 'text-ink-2 line-through' : 'font-[560]'}>{j.name}</span><span className="shrink-0 text-[0.8125rem] text-ink-2">{ready ? 'Done' : j.time}</span></button>
                {here && <div className="mt-1"><p className="text-ink-2">{j.words}</p><div className="mt-3 flex gap-2"><LinkButton to={j.to} size="small">{j.button}</LinkButton>{!ready && <Button look="quiet" size="small" onClick={() => tick(j.id)}>Mark as done</Button>}</div></div>}
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-6 text-ink-2">{next ? <>Not now? <Link to="/" className="font-[560] text-ink underline underline-offset-3">Go to the dashboard</Link></> : <LinkButton to="/">Go to the dashboard</LinkButton>}</p>
    </div>
  )
}
