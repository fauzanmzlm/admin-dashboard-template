import { FireIcon, PencilSimpleIcon, ReceiptIcon, SignInIcon, WarningIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { activity, type Change } from '@/demo/activity'
import { Button } from '@/ui/button'
import { Empty } from '@/ui/bits'
import { TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { Timeline } from '@/ui/timeline'

const marks: Record<Change['kind'], React.ReactNode> = { order: <ReceiptIcon />, firing: <FireIcon />, edit: <PencilSimpleIcon />, access: <SignInIcon />, problem: <WarningIcon /> }
const kinds: { value: Change['kind'] | 'all'; label: string }[] = [{ value: 'all', label: 'Everything' }, { value: 'order', label: 'Orders' }, { value: 'firing', label: 'Firings' }, { value: 'edit', label: 'Changes' }, { value: 'access', label: 'Sign-ins' }, { value: 'problem', label: 'Problems' }]

export function Activity() {
  const [kind, setKind] = useState<Change['kind'] | 'all'>('all')
  const [who, setWho] = useState('anyone')
  const [typed, setTyped] = useState('')
  const [shown, setShown] = useState(9)
  const people = [...new Set(activity.map((a) => a.who))]
  const found = activity.filter((a) => (kind === 'all' || a.kind === kind) && (who === 'anyone' || a.who === who) && `${a.who} ${a.did} ${a.more ?? ''}`.toLowerCase().includes(typed.trim().toLowerCase()))
  return (
    <div className="max-w-3xl">
      <h1>Activity</h1>
      <p className="mt-1.5 text-ink-2">Who did what, for the last year. Nobody can change this list.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_12rem]">
        <TextField hideLabel label="Search activity" placeholder="Search" value={typed} onValueChange={setTyped} />
        <Select hideLabel label="Kind" value={kind} onChange={setKind} options={kinds} />
        <Select hideLabel label="Person" value={who} onChange={setWho} options={[{ value: 'anyone', label: 'Anyone' }, ...people.map((p) => ({ value: p, label: p }))]} />
      </div>
      <p role="status" className="sr-only">{found.length} found</p>
      {!found.length && <Empty className="mt-8" title="Nothing like that happened" action={<Button look="secondary" onClick={() => { setKind('all'); setWho('anyone'); setTyped('') }}>Show everything</Button>}>Try another person, or fewer letters.</Empty>}
      {[...Map.groupBy(found.slice(0, shown), (a) => a.day)].map(([day, list]) => (
        <section key={day} aria-label={day} className="mt-8">
          <h2 className="mb-4">{day}</h2>
          <Timeline sides label={`Activity, ${day}`} moments={list.map((a) => ({ when: a.time, mark: marks[a.kind], tone: a.kind === 'problem' ? 'bad' : 'plain', title: <>{a.who} <span className="font-[450]">{a.did}</span></>, children: a.more }))} />
        </section>
      ))}
      {found.length > shown && <Button look="secondary" className="mt-6" onClick={() => setShown(shown + 9)}>Show older</Button>}
    </div>
  )
}
