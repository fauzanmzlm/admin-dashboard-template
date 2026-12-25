import { useState } from 'react'
import { type CalendarEvent, type CalendarId, calendars, type Repeat } from '@/demo/calendar'
import { today } from '@/demo/data'
import { working } from '@/demo/team'
import { addDays, dayName, weekday } from '@/lib/dates'
import { clock } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { DateField } from '@/ui/date-field'
import { Dialog } from '@/ui/dialog'
import { TextArea, TextField } from '@/ui/field'
import { RadioPick } from '@/ui/radio'
import { SearchPickMany } from '@/ui/search-pick'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { busy, events, type Scope } from './events'

export const Dot = ({ colour }: { colour?: string }) => <i aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: colour }} />
export const repeats: Record<Repeat, (day: string) => string> = {
  daily: () => tr('Every day'), workdays: () => tr('Monday to Friday'), weekly: (d) => tr('Every {d}', { d: dayName(d) }), monthly: (d) => tr('Every month on day {d}', { d: Number(d.slice(8)) }), yearly: () => tr('Every year'),
}
type Draft = Omit<CalendarEvent, 'id'> & { id?: string }
const people = [...new Set([...working().map((m) => m.name), ...events.get().flatMap((e) => e.people)])]

/** Quarter hours, and the odd time an event may already have. */
const times = (from: number, to: number, own?: number) => [...new Set([...Array.from({ length: Math.round((to - from) * 4) + 1 }, (_, i) => from + i / 4), ...(own === undefined ? [] : [own])])].sort((a, b) => a - b).map((h) => ({ value: String(h), label: clock(h) }))

/** Adds an event, or changes one. */
export function EventForm({ draft, close, save }: { draft: Draft; close: () => void; save: (next: Draft) => void }) {
  const [e, setE] = useState(draft)
  const [tried, setTried] = useState(false)
  const set = (next: Partial<Draft>) => setE((old) => ({ ...old, ...next }))
  const whole = e.from === undefined
  const from = e.from ?? 9
  const to = e.to ?? from + 1
  const noTitle = tried && !e.title.trim() ? tr('Give it a name.') : undefined
  const noDay = tried && !e.day ? tr('Choose a day.') : undefined
  const clash = !e.repeat && e.day ? busy(events.use(), e) : undefined
  return (
    <Dialog open onOpenChange={(o) => !o && close()} size="medium" title={draft.id ? tr('Change event') : tr('New event')} actions={<><Button look="secondary" onClick={close}>{tr('Cancel')}</Button><Button type="submit" form="event">{draft.id ? tr('Save') : tr('Add')}</Button></>}>
      <form
        id="event"
        noValidate
        className="grid grid-cols-[minmax(0,1fr)] gap-4"
        onSubmit={(x) => {
          x.preventDefault()
          setTried(true)
          if (!e.title.trim() || !e.day) return
          save({ ...e, title: e.title.trim(), last: whole && e.last && e.last > e.day ? e.last : undefined, place: e.place?.trim() || undefined, note: e.note?.trim() || undefined })
        }}
      >
        <TextField label={tr('Name')} autoComplete="off" value={e.title} onValueChange={(title) => set({ title })} error={noTitle} />
        <Switch checked={whole} onCheckedChange={(on) => set(on ? { from: undefined, to: undefined } : { from: 9, to: 10, last: undefined })}>{tr('All day')}</Switch>
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField label={whole ? tr('First day') : tr('Day')} today={today} value={e.day || undefined} error={noDay} onChange={(day) => set({ day: day ?? '', last: e.last && day && e.last < day ? undefined : e.last })} />
          {whole ? <DateField label={tr('Last day')} today={today} min={e.day || undefined} value={e.last ?? (e.day || undefined)} onChange={(last) => set({ last })} /> : (
            <div className="grid grid-cols-2 gap-3">
              <Select label={tr('From')} options={times(0, 23.75, from)} value={String(from)} onChange={(v) => set({ from: Number(v), to: Math.min(24, Number(v) + to - from) })} />
              <Select label={tr('To')} options={times(from + 0.25, 24, to)} value={String(to)} onChange={(v) => set({ to: Number(v) })} />
            </div>
          )}
          <Select<CalendarId> label={tr('Calendar')} value={e.calendar} onChange={(calendar) => set({ calendar })} options={calendars.filter((c) => !c.fixed).map((c) => ({ value: c.id, label: c.name, art: <Dot colour={c.colour} /> }))} />
          <Select<Repeat | 'never'> label={tr('Repeats')} value={e.repeat ?? 'never'} onChange={(r) => set({ repeat: r === 'never' ? undefined : r, ends: r === 'never' ? undefined : e.ends, day: r === 'workdays' && e.day && weekday(e.day) > 4 ? addDays(e.day, 7 - weekday(e.day)) : e.day })} options={[{ value: 'never', label: tr('Never') }, ...(Object.keys(repeats) as Repeat[]).map((r) => ({ value: r, label: repeats[r](e.day || today) }))]} />
          {e.repeat && <DateField label={tr('Until')} hint={tr('Leave it empty to go on')} today={today} min={e.day || undefined} value={e.ends} onChange={(ends) => set({ ends })} />}
        </div>
        <SearchPickMany label={tr('People')} placeholder={tr('Type a name')} options={people.map((p) => ({ value: p, label: p, art: <Avatar name={p} size="small" decorative /> }))} value={e.people} onChange={(list) => set({ people: list })} />
        <p role="status" className="text-warn empty:hidden">{clash && tr('{who} is at “{title}” then.', { who: clash.who, title: clash.title })}</p>
        <TextField label={tr('Place')} autoComplete="off" value={e.place ?? ''} onValueChange={(place) => set({ place })} />
        <TextArea label={tr('Note')} rows={2} value={e.note ?? ''} onChange={(note) => set({ note })} />
      </form>
    </Dialog>
  )
}

/** Asked when a repeating event is changed or deleted. */
export function ScopeDialog({ title, remove, close, done }: { title: string; remove?: boolean; close: () => void; done: (scope: Scope) => void }) {
  const [scope, setScope] = useState<Scope>('one')
  return (
    <Dialog open onOpenChange={(o) => !o && close()} title={`${remove ? 'Delete' : tr('Change')} ${title}`} intro={tr('It repeats. Which ones do you mean?')} actions={<><Button look="secondary" onClick={close}>{tr('Cancel')}</Button><Button look={remove ? 'danger' : 'primary'} onClick={() => done(scope)}>{remove ? 'Delete' : tr('Change')}</Button></>}>
      <RadioPick<Scope> hideLabel label={tr('Which ones')} look="dots" value={scope} onChange={setScope} options={[{ value: 'one', label: tr('Only this one') }, { value: 'later', label: tr('This one and later ones') }, { value: 'all', label: tr('All of them') }]} />
    </Dialog>
  )
}
