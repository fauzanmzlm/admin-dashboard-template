import { CalendarBlankIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, ClockIcon, MagnifyingGlassIcon, MapPinIcon, NoteIcon, PencilSimpleIcon, PlusIcon, RepeatIcon, SlidersHorizontalIcon, UsersIcon } from '@phosphor-icons/react'
import { type ReactNode, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { type CalendarEvent, type CalendarId, calendars, type ReadyMade } from '@/demo/calendar'
import { now, today } from '@/demo/data'
import { useData } from '@/lib/api'
import { cx } from '@/lib/cx'
import { addDays, addMonths, daysBetween, longDate, monthName, readDate, shortDate, startOf, weekday } from '@/lib/dates'
import { clock, day as dayAndMonth } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { AvatarGroup } from '@/ui/avatar'
import { Empty } from '@/ui/bits'
import { Button, ButtonGroup, LinkButton } from '@/ui/button'
import { Calendar } from '@/ui/calendar'
import { Checkbox } from '@/ui/checkbox'
import { Dialog } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { Month, monthDays } from '@/ui/month'
import { Offcanvas } from '@/ui/offcanvas'
import { PeriodGrid } from '@/ui/period-grid'
import { PopBox } from '@/ui/popover'
import { Failed, Waiting } from '@/ui/panel'
import { toast } from '@/ui/toast'
import { Week } from '@/ui/week'
import { Year } from '@/ui/year'
import { apply, between, change, events, type Happening, newId, remove, type Scope } from './events'
import { Dot, EventForm, repeats, ScopeDialog } from './form'
import { ComingUp, ReadyMades } from './side'

const views = ['year', 'month', 'week', 'day', 'list'] as const
type View = (typeof views)[number]
const names: Record<View, string> = { year: tr('Year'), month: tr('Month'), week: tr('Week'), day: tr('Day'), list: tr('List') }
/** Which calendars are switched off. Stays while someone visits other pages. */
const hidden = createStore<ReadonlySet<CalendarId>>(new Set())
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const timeOf = (h: Happening) => (h.allDay ? (h.last && h.last !== h.day ? tr('{day} to {last}', { day: dayAndMonth(h.day), last: dayAndMonth(h.last) }) : tr('All day')) : tr('{from} to {to}', { from: clock(h.from), to: clock(h.to) }))

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <div className="flex gap-3 [&>svg]:mt-0.5 [&>svg]:size-4.5 [&>svg]:shrink-0 [&>svg]:text-ink-2">{icon}<div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{children}</div></div>
}

/** Events under each day, one after the other. */
function Days({ list, open, level = 'h2' }: { list: Happening[]; open: (h: Happening) => void; level?: 'h2' | 'h3' }) {
  const Head = level
  return (
    <div className="grid gap-6">
      {[...Map.groupBy(list, (h) => h.day)].map(([day, some]) => (
        <section key={day} aria-label={longDate(day)}>
          <Head className={cx('mb-1 px-3 text-sm font-[560]', day < today && 'text-ink-2')}>{day === today ? tr('Today, ') : day === addDays(today, 1) ? tr('Tomorrow, ') : ''}{longDate(day)}</Head>
          <ul>
            {some.map((h) => (
              <li key={h.id}>
                <button type="button" onClick={() => open(h)} className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 rounded-lg px-3 py-2 text-start hover:bg-fill sm:grid-cols-[auto_9rem_minmax(0,1fr)_auto]">
                  <Dot colour={h.colour} />
                  <span className="text-ink-2 max-sm:order-1 max-sm:col-start-2">{timeOf(h)}</span>
                  <span className="font-[560]">{h.title}</span>
                  <span className="text-ink-2 max-sm:hidden">{h.event.place}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

type Ask = { title: string; remove?: boolean; go: (scope: Scope) => void }

export function CalendarPage() {
  const params = useParams()
  const go = useNavigate()
  const { data, failed, reload } = useData('/events')
  const all = events.use()
  const off = hidden.use()
  const [opened, setOpened] = useState<Happening>()
  const [form, setForm] = useState<{ draft: Omit<CalendarEvent, 'id'> & { id?: string }; of?: Happening }>()
  const [ask, setAsk] = useState<Ask>()
  const [side, setSide] = useState(false)
  const [search, setSearch] = useState('')

  const view = views.find((v) => v === params.view) ?? 'month'
  const day = (params.day && readDate(params.day, today)) || today
  const at = (v: View, d: string) => `/calendar/${v}/${d}`
  const show = (d: string, v: View = view) => void go(at(v, d))

  const monday = addDays(day, -weekday(day))
  const range: Record<View, readonly [string, string]> = {
    year: [`${day.slice(0, 4)}-01-01`, `${day.slice(0, 4)}-12-31`], month: [monthDays(day)[0] ?? day, monthDays(day).at(-1) ?? day], week: [monday, addDays(monday, 6)], day: [day, day], list: [day, addDays(day, 60)],
  }
  const step = (n: number) => show(view === 'year' ? addMonths(day, n * 12) : view === 'month' ? addMonths(day, n) : addDays(day, n * { week: 7, day: 1, list: 30 }[view]))
  const title = view === 'year' ? day.slice(0, 4) : view === 'day' ? longDate(day) : view === 'list' ? tr('From {day}', { day: shortDate(day) }) : view === 'week' && monthName(monday) !== monthName(addDays(monday, 6)) ? tr('{monday} to {monday2}', { monday: shortDate(monday), monday2: shortDate(addDays(monday, 6)) }) : monthName(day)
  const visible = data?.length ? all.filter((e) => !off.has(e.calendar)) : []
  const words = plain(search.trim())
  // Searching looks a year ahead, because the thing someone wants is often further away.
  const list = between(visible, range[view][0], view === 'list' && words ? addDays(day, 365) : range[view][1]).filter((h) => view !== 'list' || plain([h.title, h.event.place, h.event.note, ...h.event.people].join(' ')).includes(words))
  const onDay = list.filter((h) => h.day <= day && (h.last ?? h.day) >= day)

  const create = (d = day, from?: number, to?: number) => setForm({ draft: { title: '', calendar: 'team', day: d, from, to: from === undefined ? undefined : Math.min(24, to ?? from + 1), people: [] } })
  const draftOf = ({ title, calendar, people = [], place, hours }: ReadyMade, to: { day: string; from?: number; to?: number }) => ({ title, calendar, people, place, ...to, ...(hours && to.from === undefined && { from: 9, to: 9 + hours }) })
  const fixed = (h: Happening) => !!calendars.find((c) => c.id === h.event.calendar)?.fixed

  /** Asks which ones first, when the event repeats. */
  const edit = (h: Happening, next: Partial<CalendarEvent>, said: string) => {
    const run = (scope: Scope) => {
      const undo = change((now) => apply(now, h.event.id, h.day, scope, next))
      setAsk(undefined)
      toast(said, { undo })
    }
    if (h.event.repeat) setAsk({ title: h.title, go: run })
    else run('all')
  }
  const drop = (h: Happening) => {
    const run = (scope: Scope) => {
      const undo = change((now) => remove(now, h.event.id, h.day, scope))
      setAsk(undefined)
      toast(tr('{title} deleted', { title: h.title }), { undo })
    }
    setOpened(undefined)
    if (h.event.repeat) setAsk({ title: h.title, remove: true, go: run })
    else run('all')
  }
  const reschedule = (h: Happening, to: { day: string; from?: number; to?: number }) => {
    if (fixed(h)) return toast(tr('{title} can\'t be moved', { title: h.title }), { detail: tr('Public holidays come from outside.'), bad: true })
    const moved = { ...to, ...(h.last && { last: addDays(to.day, daysBetween(h.day, h.last)) }) }
    edit(h, moved, tr('{title} is now on {day}{x}', { title: h.title, day: longDate(to.day), x: to.from === undefined ? '' : tr(', {from} to {to}', { from: clock(to.from), to: clock(to.to ?? 24) }) }))
  }
  const save = (next: Omit<CalendarEvent, 'id'> & { id?: string }) => {
    const of = form?.of
    setForm(undefined)
    if (of) return edit(of, { ...next, id: of.event.id }, tr('{title} saved', { title: next.title }))
    const undo = change((now) => [...now, { ...next, id: newId() }])
    toast(tr('{title} added on {day}', { title: next.title, day: longDate(next.day) }), { undo })
  }

  const main = useRef<HTMLElement>(null)
  const [jump, setJump] = useState(false)
  const add = <Button onClick={() => create(day, 9)}><PlusIcon aria-hidden />{tr('New event')}</Button>
  // The small days of a year, and a list, have nowhere to drop.
  const canDrop = view !== 'year' && view !== 'list'
  const pickers = (key: 'side' | 'panel') => (
    <>
      <Calendar key={`${key}${day}`} label={tr('Go to a day')} today={today} value={{ from: day, to: day }} onPick={(d) => { show(d); setSide(false) }} />
      <div className="mt-6"><ReadyMades area={main} onDrop={key === 'side' && canDrop ? (r, to) => save(draftOf(r, to)) : undefined} onPick={(r) => { setSide(false); setForm({ draft: draftOf(r, { day }) }) }} /></div>
      <fieldset className="mt-6">
        <legend className="mb-2 font-[560]">{tr('Calendars')}</legend>
        <div className="grid gap-1.5">
          {calendars.map((c) => (
            <Checkbox key={c.id} checked={!off.has(c.id)} onCheckedChange={(on) => hidden.set((old) => { const next = new Set(old); if (on) next.delete(c.id); else next.add(c.id); return next })}>
              <span className="flex items-center gap-2"><Dot colour={c.colour} />{c.name}</span>
            </Checkbox>
          ))}
        </div>
      </fieldset>
      <div className="mt-6"><ComingUp list={between(visible, today, addDays(today, 60))} open={(h) => { setSide(false); setOpened(h) }} /></div>
    </>
  )
  const nothing = <Empty className="py-6" title={tr('Nothing planned')} action={<Button look="secondary" size="small" onClick={() => create(day, 9)}>{tr('New event')}</Button>} />
  const e = opened?.event

  return (
    <div data-tall className={cx('flex lg:-ms-2 lg:-mb-16 lg:h-[calc(100dvh-4.5rem)] lg:min-h-150', (view === 'year' || view === 'week' || view === 'day') && '-mb-16 h-[calc(100dvh-4.5rem)] min-h-125')}>
      <div className="w-70 shrink-0 overflow-y-auto border-e border-line px-2 pb-6 max-xl:hidden">
        <div className="mb-5 grid p-1 [&>button]:w-full">{add}</div>
        {pickers('side')}
      </div>
      <section ref={main} aria-label={tr('Events')} className="flex min-w-0 flex-1 flex-col lg:pb-4 xl:ps-5">
        <div className="flex flex-wrap items-center gap-2 pb-4">
          <h1 aria-live="polite" className="me-auto max-sm:w-full">
            <PopBox label={view === 'year' ? tr('Go to a year') : tr('Go to a month')} open={jump} onOpenChange={setJump} trigger={<button type="button" className="-mx-2 flex items-center gap-2 rounded-lg px-2 text-start hover:bg-fill"><bdi>{title}</bdi><CaretDownIcon aria-hidden className="size-4 text-ink-3" /></button>}>
              <div className="w-63 text-sm font-[450] tracking-normal">
                <PeriodGrid autoFocus unit={view === 'year' ? 'year' : 'month'} label={view === 'year' ? tr('Go to a year') : tr('Go to a month')} today={today} value={{ from: day }} onPick={(d) => { show(d === startOf(today, view === 'year' ? 'year' : 'month') ? today : d); setJump(false) }} />
              </div>
            </PopBox>
          </h1>
          <Button look="secondary" onClick={() => show(today)}>{tr('Today')}</Button>
          <span className="flex max-sm:me-auto">
            <Button look="quiet" icon aria-label={tr('Earlier')} onClick={() => step(-1)}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
            <Button look="quiet" icon aria-label={tr('Later')} onClick={() => step(1)}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
          </span>
          <Button look="secondary" icon aria-label={tr('Go to a day, and calendars')} className="xl:hidden" onClick={() => setSide(true)}><SlidersHorizontalIcon aria-hidden /></Button>
          <div className="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
            <ButtonGroup label={tr('View')}>
              {views.map((v) => <LinkButton key={v} look="secondary" to={at(v, day)} aria-current={v === view ? 'page' : undefined} className="aria-[current]:bg-fill-strong max-sm:px-2.5">{names[v]}</LinkButton>)}
            </ButtonGroup>
          </div>
          <span className="xl:hidden max-sm:hidden">{add}</span>
          <Button icon aria-label={tr('New event')} className="sm:hidden" onClick={() => create(day, 9)}><PlusIcon aria-hidden /></Button>
        </div>

        {failed ? <Failed what={tr('Your calendar')} retry={reload} /> : !data ? <Waiting what={tr('your calendar')} className="min-h-100 flex-1" /> : view === 'year' ? (
          <Year className="min-h-0 flex-1" label={tr('Year {title}', { title })} plans={list} day={day} today={today} onMonth={(m) => show(m === startOf(today, 'month') ? today : m, 'month')}>
            {(d, some, close) => (
              <>
                <p className="px-2 pt-1.5 pb-1 font-[560]">{longDate(d)}</p>
                {some.length ? (
                  <ul className="max-h-56 overflow-y-auto">
                    {some.map((h) => (
                      <li key={h.id}><button type="button" onClick={() => { close(); setOpened(h) }} className="flex w-full items-baseline gap-2.5 rounded-lg px-2 py-1.5 text-start hover:bg-fill"><Dot colour={h.colour} /><span className="min-w-0"><span className="block font-[560]">{h.title}</span><bdi className="text-[0.8125rem] text-ink-2">{timeOf(h)}</bdi></span></button></li>
                    ))}
                  </ul>
                ) : <p className="px-2 pb-1 text-ink-2">{tr('Nothing planned')}</p>}
                <div className="mt-1.5 flex gap-2 border-t border-line px-1 pt-2 pb-0.5">
                  <Button size="small" onClick={() => { close(); create(d, 9) }}><PlusIcon aria-hidden />{tr('New event')}</Button>
                  <LinkButton look="quiet" size="small" to={at('day', d)}>{tr('Open the day')}</LinkButton>
                </div>
              </>
            )}
          </Year>
        ) : view === 'month' ? (
          <>
            <Month label={title} plans={list} day={day} today={today} onDay={(d) => (matchMedia('(min-width: 40rem)').matches ? show(d, 'day') : show(d))} onOpen={setOpened} onAdd={(d) => create(d, 9)} onMove={(h, d) => reschedule(h, { day: d, ...(!h.allDay && { from: h.from, to: h.to }) })} />
            <div className="mt-6 sm:hidden">{onDay.length ? <Days list={onDay.map((h) => ({ ...h, day }))} open={(h) => setOpened(onDay.find((x) => x.id === h.id))} /> : nothing}</div>
          </>
        ) : view === 'list' ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-1">
            <TextField hideLabel className="mb-6 max-w-sm" label={tr('Search events')} placeholder={tr('Search a name, place or person')} value={search} onValueChange={setSearch} before={<MagnifyingGlassIcon aria-hidden />} />
            {list.length ? <Days list={list} open={setOpened} /> : words ? <Empty title={tr('Nothing matches')} action={<Button look="secondary" size="small" onClick={() => setSearch('')}>{tr('Show everything')}</Button>}>{tr('We looked a year ahead.')}</Empty> : nothing}
          </div>
        ) : (
          <Week bare className="min-h-0 flex-1" label={view === 'day' ? tr('Hours of the day') : tr('Hours of the week')} single={view === 'day'} plans={list} day={day} onDay={(d) => show(d)} today={today} now={now} hours={[0, 24]} start={7} onOpen={setOpened} onAdd={create} onMove={reschedule} />
        )}
      </section>

      <Offcanvas title={tr('Go to a day')} open={side} onOpenChange={setSide}>{pickers('panel')}</Offcanvas>
      <Dialog
        open={!!opened}
        onOpenChange={(o) => !o && setOpened(undefined)}
        title={opened?.title ?? ''}
        actions={opened && !fixed(opened) && <><Button look="danger" className="sm:me-auto" onClick={() => drop(opened)}>{tr('Delete')}</Button><Button onClick={() => { setForm({ draft: { ...opened.event, day: opened.day, last: opened.last }, of: opened }); setOpened(undefined) }}><PencilSimpleIcon aria-hidden />{tr('Change')}</Button></>}
      >
        {opened && e && (
          <div className="grid gap-3.5">
            <Fact icon={<ClockIcon aria-hidden />}>{opened.last && opened.last !== opened.day ? timeOf(opened) : <>{longDate(opened.day)}<br />{timeOf(opened)}</>}</Fact>
            {e.repeat && <Fact icon={<RepeatIcon aria-hidden />}>{repeats[e.repeat](e.day)}{e.ends && tr(', until {ends}', { ends: shortDate(e.ends) })}</Fact>}
            <Fact icon={<CalendarBlankIcon aria-hidden />}><span className="flex items-center gap-2"><Dot colour={opened.colour} />{calendars.find((c) => c.id === e.calendar)?.name}</span></Fact>
            {e.place && <Fact icon={<MapPinIcon aria-hidden />}>{e.place}</Fact>}
            {e.people.length > 0 && <Fact icon={<UsersIcon aria-hidden />}><AvatarGroup max={6} people={e.people.map((name) => ({ name }))} /><p className="mt-1.5 text-ink-2">{e.people.join(', ')}</p></Fact>}
            {e.note && <Fact icon={<NoteIcon aria-hidden />}>{e.note}</Fact>}
          </div>
        )}
      </Dialog>
      {form && <EventForm draft={form.draft} close={() => setForm(undefined)} save={save} />}
      {ask && <ScopeDialog title={ask.title} remove={ask.remove} close={() => setAsk(undefined)} done={ask.go} />}
    </div>
  )
}
