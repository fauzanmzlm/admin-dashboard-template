import { PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Plan, weekPlans } from '@/demo/week'
import { longDate, monthName } from '@/lib/dates'
import { clock } from '@/lib/format'
import { Button } from '@/ui/button'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { toast } from '@/ui/toast'
import { Week } from '@/ui/week'
import { Year } from '@/ui/year'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when the time of day matters and plans can clash. For one or two plans a day, a simple list says more in less room.',
  examples: [{ show: 'Workshop', title: 'A week in the workshop', note: 'Press a plan to open it, or drag it to another time. Press an empty spot to add one. Plans at the same time share the width.', wide: true }, { show: 'WholeYear', title: 'A whole year', note: 'Dots show which days have plans. Press a day to see them.', wide: true }],
  options: [
    ['plans', 'Each has a title, a day, and from and to in hours, so 9.5 is 09:30.'],
    ['day, onDay', 'Any day of the week to show, and what happens when people move.'],
    ['today, now', 'Marks today, with a line at the time.'],
    ['hours', 'The first and last hour to show.', '7 to 20'],
    ['start', 'The hour at the top when it opens.', 'the first hour'],
    ['single', 'Shows only the chosen day.'],
    ['onOpen, onAdd', 'Someone pressed a plan, or an empty spot. Drawing over a spot also gives the end.'],
    ['onMove', 'Someone dragged a plan, or its lower edge. Alt and the arrow keys do the same.', 'plans stay put'],
  ],
}

export function Workshop() {
  const today = '2026-12-24'
  const [plans, setPlans] = useState(weekPlans)
  const [day, setDay] = useState('2026-12-28')
  const [open, setOpen] = useState<Plan>()
  const [draft, setDraft] = useState<{ day: string; from: number }>()
  const [title, setTitle] = useState('')
  const save = () => {
    if (!draft || !title.trim()) return
    setPlans([...plans, { id: `p${plans.length + 1}`, title: title.trim(), day: draft.day, from: draft.from, to: draft.from + 1 }])
    setDraft(undefined)
    setTitle('')
  }
  const remove = (plan: Plan) => {
    setPlans(plans.filter((p) => p.id !== plan.id))
    setOpen(undefined)
    toast(`Removed ${plan.title}`, { undo: () => setPlans(plans) })
  }
  return (
    <>
      <Week label="Plans for the week" plans={plans} day={day} onDay={setDay} today={today} now={14.4} onOpen={setOpen} onMove={(plan, to) => setPlans(plans.map((p) => (p.id === plan.id ? { ...p, ...to } : p)))} onAdd={(d, from) => setDraft({ day: d, from })} actions={<Button onClick={() => setDraft({ day, from: 9 })}><PlusIcon aria-hidden />Add</Button>} />
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(undefined)} title={open?.title ?? ''} intro={open && `${longDate(open.day)}, ${clock(open.from)} to ${clock(open.to)}`} actions={open && <><Button look="danger" onClick={() => remove(open)}>Remove</Button><DialogClose render={<Button />}>Done</DialogClose></>}>
        {open?.aside && <p>{open.aside}</p>}
      </Dialog>
      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(undefined)} title="New plan" intro={draft && `${longDate(draft.day)}, ${clock(draft.from)} to ${clock(draft.from + 1)}`} actions={<><DialogClose render={<Button look="secondary" />}>Cancel</DialogClose><Button disabled={!title.trim()} onClick={save}>Add</Button></>}>
        <form onSubmit={(e) => { e.preventDefault(); save() }}><TextField label="What is it?" value={title} onValueChange={setTitle} /></form>
      </Dialog>
    </>
  )
}

export function WholeYear() {
  const [month, setMonth] = useState('')
  return (
    <>
      <Year className="max-h-110" label="Plans in 2026" plans={weekPlans} day="2026-12-24" today="2026-12-24" onMonth={setMonth}>
        {(day, plans) => (
          <div className="p-2">
            <p className="font-[560]">{longDate(day)}</p>
            {plans.length ? <ul className="mt-1 grid gap-1">{plans.map((p) => <li key={p.id}>{clock(p.from)} {p.title}</li>)}</ul> : <p className="text-ink-2">Nothing planned</p>}
          </div>
        )}
      </Year>
      <p role="status" className="mt-3 text-ink-2">{month && `You opened ${monthName(month)}.`}</p>
    </>
  )
}
