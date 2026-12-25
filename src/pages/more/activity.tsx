import { FireIcon, PencilSimpleIcon, ReceiptIcon, SignInIcon, WarningIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { activity, type Change } from '@/demo/activity'
import { time, tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { Empty } from '@/ui/bits'
import { TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { Timeline } from '@/ui/timeline'

const marks: Record<Change['kind'], React.ReactNode> = { order: <ReceiptIcon />, firing: <FireIcon />, edit: <PencilSimpleIcon />, access: <SignInIcon />, problem: <WarningIcon /> }
const kinds: { value: Change['kind'] | 'all'; label: string }[] = [{ value: 'all', label: tr('Everything') }, { value: 'order', label: tr('Orders') }, { value: 'firing', label: tr('Firings') }, { value: 'edit', label: tr('Changes') }, { value: 'access', label: tr('Sign-ins') }, { value: 'problem', label: tr('Problems') }]

export function Activity() {
  const [kind, setKind] = useState<Change['kind'] | 'all'>('all')
  const [who, setWho] = useState('anyone')
  const [typed, setTyped] = useState('')
  const [shown, setShown] = useState(9)
  const people = [...new Set(activity.map((a) => a.who))]
  const found = activity.filter((a) => (kind === 'all' || a.kind === kind) && (who === 'anyone' || a.who === who) && `${a.who} ${a.did} ${a.more ?? ''}`.toLowerCase().includes(typed.trim().toLowerCase()))
  return (
    <div className="max-w-3xl">
      <h1>{tr('Activity')}</h1>
      <p className="mt-1.5 text-ink-2">{tr('Who did what, for the last year. Nobody can change this list.')}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_12rem]">
        <TextField hideLabel label={tr('Search activity')} placeholder={tr('Search')} value={typed} onValueChange={setTyped} />
        <Select hideLabel label={tr('Kind')} value={kind} onChange={setKind} options={kinds} />
        <Select hideLabel label={tr('Person')} value={who} onChange={setWho} options={[{ value: 'anyone', label: tr('Anyone') }, ...people.map((p) => ({ value: p, label: p }))]} />
      </div>
      <p role="status" className="sr-only">{tr('{n} found', { n: found.length })}</p>
      {!found.length && <Empty className="mt-8" title={tr('Nothing like that happened')} action={<Button look="secondary" onClick={() => { setKind('all'); setWho('anyone'); setTyped('') }}>{tr('Show everything')}</Button>}>{tr('Try another person, or fewer letters.')}</Empty>}
      {[...Map.groupBy(found.slice(0, shown), (a) => a.day)].map(([day, list]) => (
        <section key={day} aria-label={day} className="mt-8">
          <h2 className="mb-4">{day}</h2>
          <Timeline sides label={tr('Activity, {day}', { day })} moments={list.map((a) => ({ when: time(a.time), mark: marks[a.kind], tone: a.kind === 'problem' ? 'bad' : 'plain', title: <>{a.who} <span className="font-[450]">{a.did}</span></>, children: a.more }))} />
        </section>
      ))}
      {found.length > shown && <Button look="secondary" className="mt-6" onClick={() => setShown(shown + 9)}>{tr('Show older')}</Button>}
    </div>
  )
}
