import { ArrowUUpLeftIcon, BellSlashIcon, BookmarkSimpleIcon, CheckIcon, ClockIcon, DotsThreeIcon, EnvelopeOpenIcon, EnvelopeSimpleIcon, GearSixIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { time, tr } from '@/lib/i18n'
import { change, kinds, laterThan, rightNow, useNotices, wish } from '@/lib/notices'
import { Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { TextField } from '@/ui/field'
import { Menu, type MenuEntry } from '@/ui/menu'
import { byDay, dayLabel, type Moment, type Notice, NoticeDay, NoticeLine } from '@/ui/notices'
import { Select } from '@/ui/select'
import { Tabs } from '@/ui/tabs'
import { TickBar } from '@/ui/tick-bar'
import { toast } from '@/ui/toast'

const waiting = (n: Notice) => !n.done && !n.later
const views: { value: string; label: string; has: (n: Notice) => boolean; none: string; words: string }[] = [
  { value: 'all', label: tr('All'), has: waiting, none: tr('Nothing is waiting for you'), words: tr('New notifications will appear here.') },
  { value: 'unread', label: tr('Unread'), has: (n) => waiting(n) && !n.read, none: tr('You have read everything'), words: tr('What you read stays under All until you mark it as done.') },
  { value: 'saved', label: tr('Saved'), has: (n) => !!n.saved, none: tr('Nothing is saved'), words: tr('Press the bookmark on a notification to keep it here.') },
  { value: 'later', label: tr('Later'), has: (n) => !n.done && !!n.later, none: tr('Nothing is coming back later'), words: tr('Choose Remind me later, and it waits here until then.') },
  { value: 'done', label: tr('Done'), has: (n) => !!n.done, none: tr('Nothing is done yet'), words: tr('Mark a notification as done to clear it away. You can always put it back.') },
]
const groups = [...new Set(kinds.map((k) => k.group))]
/** "tomorrow at 08:00", or "Monday at 08:00" */
const inWords = (at: Moment, today: string) => tr('{day} at {time}', { day: dayLabel(at.day, today).replace(/^To/, 'to'), time: time(at.time) })
const some = (n: number) => (n === 1 ? '1 notification' : tr('{n} notifications', { n }))

export function NotificationsPage() {
  const { view: asked } = useParams()
  const view = views.find((v) => v.value === asked) ?? views[0]
  const go = useNavigate()
  const all = useNotices()
  const now = rightNow()
  const [about, setAbout] = useState('all')
  const [typed, setTyped] = useState('')
  const [ticked, setTicked] = useState<string[]>([])
  const [most, setMost] = useState(12)
  if (!view) return

  const words = typed.trim().toLowerCase()
  const groupOf = (n: Notice) => kinds.find((k) => k.id === n.kind)?.group
  const found = all.filter((n) => view.has(n) && (about === 'all' || groupOf(n) === about) && `${n.title} ${n.words ?? ''}`.toLowerCase().includes(words))
  const days = byDay(found, !words)
  const picked = found.filter((n) => ticked.includes(n.id)).map((n) => n.id)
  const unread = all.filter((n) => waiting(n) && !n.read).map((n) => n.id)
  const total = days.reduce((sum, [, list]) => sum + list.length, 0)
  let left = most

  // Each change can be undone from the message it shows.
  const act = (ids: string[], patch: Partial<Notice>, said: string) => {
    const undo = change(ids, patch)
    setTicked((t) => t.filter((id) => !ids.includes(id)))
    toast(said, { undo })
  }
  const finish = (ids: string[]) => act(ids, { done: true, read: true, later: undefined }, tr('{n} done', { n: some(ids.length) }))
  const save = (ids: string[], on: boolean) => act(ids, { saved: on }, on ? tr('{n} saved', { n: some(ids.length) }) : tr('{n} no longer saved', { n: some(ids.length) }))
  const later = (ids: string[]): MenuEntry[] => laterThan(now).map(({ label, at }) => ({ label, run: () => act(ids, { later: at, done: false }, tr('Back {at}', { at: inWords(at, now.day) })) }))
  const silence = (kind: string) => {
    const name = kinds.find((k) => k.id === kind)?.name
    toast(tr('“{name}” is turned off', { name }), { detail: tr('You can turn it on again in the settings.'), undo: wish(kind, { often: 'never' }) })
  }

  const line = (list: Notice[], inside = false) => {
    const n = list[0]
    if (!n) return
    const ids = list.map((x) => x.id)
    const title = list.length > 1 ? `${list.length} ${n.fold?.many}` : n.title
    const [saved, on] = [list.every((x) => x.saved), ids.filter((id) => ticked.includes(id)).length]
    const kind = kinds.find((k) => k.id === n.kind)
    const read = list.every((x) => x.read)
    const quick = 'opacity-0 group-focus-within/line:opacity-100 group-hover/line:opacity-100 max-sm:hidden pointer-coarse:opacity-100'
    const back = view.value === 'done' ? () => act(ids, { done: false }, tr('{n} put back', { n: some(ids.length) })) : view.value === 'later' ? () => act(ids, { later: undefined }, tr('{n} brought back', { n: some(ids.length) })) : undefined
    return (
      <NoticeLine
        key={list.length > 1 ? n.fold?.id : n.id}
        group={list}
        onChange={change}
        onOpen={(x) => x.to && void go(x.to)}
        onAnswer={(x, said) => toast(`${said}: ${x.title}`, { undo: change([x.id], { read: true, answered: said }) })}
        note={n.later && !n.done ? tr('back {later}', { later: inWords(n.later, now.day) }) : undefined}
        inside={!inside && list.length > 1 && list.map((x) => line([x], true))}
        tick={<span className="relative z-1 flex h-9 items-center"><Checkbox aria-label={tr('Select {title}', { title })} checked={on === ids.length} indeterminate={on > 0 && on < ids.length} onCheckedChange={(yes) => setTicked(yes ? [...new Set([...ticked, ...ids])] : ticked.filter((id) => !ids.includes(id)))} /></span>}
        actions={
          <>
            <Button look="quiet" size="small" icon className={saved ? 'max-sm:hidden' : quick} aria-pressed={saved} aria-label={tr('Save {title}', { title })} title={saved ? tr('Saved') : tr('Save')} onClick={() => save(ids, !saved)}><BookmarkSimpleIcon aria-hidden weight={saved ? 'fill' : 'regular'} /></Button>
            {back
              ? <Button look="quiet" size="small" icon className="max-sm:hidden" aria-label={tr('Put back {title}', { title })} title={view.value === 'done' ? tr('Put back') : tr('Bring back now')} onClick={back}><ArrowUUpLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
              : !n.done && <Button look="quiet" size="small" icon className={quick} aria-label={tr('Done with {title}', { title })} title={tr('Done')} onClick={() => finish(ids)}><CheckIcon aria-hidden /></Button>}
            <Menu
              align="end"
              trigger={<Button look="quiet" size="small" icon aria-label={tr('More for {title}', { title })}><DotsThreeIcon aria-hidden weight="bold" /></Button>}
              entries={[
                ...(back ? [{ label: view.value === 'done' ? tr('Put back') : tr('Bring back now'), icon: <ArrowUUpLeftIcon className="rtl:-scale-x-100" />, run: back }] : []),
                ...(!n.done ? [{ label: tr('Done'), icon: <CheckIcon />, run: () => finish(ids) }] : []),
                { label: read ? tr('Mark as unread') : tr('Mark as read'), icon: read ? <EnvelopeSimpleIcon /> : <EnvelopeOpenIcon />, run: () => { change(ids, { read: !read }) } },
                { label: saved ? tr('Stop saving') : tr('Save'), icon: <BookmarkSimpleIcon />, run: () => save(ids, !saved) },
                { label: tr('Remind me later'), icon: <ClockIcon />, children: later(ids) },
                ...(kind && !kind.always ? ['line' as const, { label: tr('Turn off ones like this'), icon: <BellSlashIcon />, run: () => silence(kind.id) }] : []),
              ]}
            />
          </>
        }
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="me-auto">{tr('Notifications')}</h1>
        <Button look="secondary" disabled={!unread.length} onClick={() => act(unread, { read: true }, tr('{n} marked as read', { n: some(unread.length) }))}>{tr('Mark all as read')}</Button>
        <LinkButton look="secondary" icon to="/settings/notifications" aria-label={tr('Notification settings')} title={tr('Notification settings')}><GearSixIcon aria-hidden /></LinkButton>
      </div>
      <div className="mt-5">
        <Tabs label={tr('Which notifications')} value={view.value} onChange={(to) => { setTicked([]); setMost(12); void go(to === 'all' ? '/notifications' : `/notifications/${to}`) }} tabs={views.map((v) => ({ value: v.value, label: v.label, count: v.value === 'unread' || v.value === 'later' ? all.filter(v.has).length : undefined }))}>
          <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
            <TextField hideLabel label={tr('Search notifications')} placeholder={tr('Search')} before={<MagnifyingGlassIcon aria-hidden />} value={typed} onValueChange={setTyped} onClear={() => setTyped('')} />
            <Select hideLabel label={tr('About')} value={about} onChange={setAbout} options={[{ value: 'all', label: tr('Everything') }, ...groups.map((g) => ({ value: g, label: g }))]} />
          </div>
          <p role="status" className="sr-only">{some(found.length)}</p>
          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 pb-20">
            {!found.length && (words || about !== 'all'
              ? <Empty title={tr('No notification fits')} action={<Button look="secondary" onClick={() => { setTyped(''); setAbout('all') }}>{tr('Show everything')}</Button>}>{tr('Try another word or another kind.')}</Empty>
              : <Empty title={view.none}>{view.words}</Empty>)}
            {days.map(([day, list]) => {
              const shown = list.slice(0, left)
              left -= shown.length
              return shown.length > 0 && <NoticeDay key={day} heading label={dayLabel(day, now.day)}>{shown.map((g) => line(g))}</NoticeDay>
            })}
            {total > most && <Button look="secondary" className="justify-self-center" onClick={() => setMost(most + 12)}>{tr('Show older')}</Button>}
          </div>
        </Tabs>
      </div>
      <TickBar count={picked.length} onClear={() => setTicked([])}>
        <Button look="secondary" onClick={() => act(picked, { read: true }, tr('{n} marked as read', { n: some(picked.length) }))}><span className="max-sm:hidden">{tr('Mark as read')}</span><span className="sm:hidden">{tr('Read')}</span></Button>
        <Button look="secondary" className="max-sm:hidden" onClick={() => save(picked, true)}>{tr('Save')}</Button>
        <Menu trigger={<Button look="secondary">{tr('Later')}</Button>} entries={later(picked)} />
        {view.value === 'done' ? <Button onClick={() => act(picked, { done: false }, tr('{n} put back', { n: some(picked.length) }))}>{tr('Put back')}</Button> : <Button onClick={() => finish(picked)}>{tr('Done')}</Button>}
      </TickBar>
    </div>
  )
}
