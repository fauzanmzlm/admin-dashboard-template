import { Popover } from '@base-ui/react/popover'
import { BellIcon, CaretDownIcon, CheckCircleIcon, InfoIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type ReactElement, type ReactNode, useState } from 'react'
import { useNavigate } from 'react-router'
import { cx } from '@/lib/cx'
import { addDays, dayName, daysBetween, longDate } from '@/lib/dates'
import { time, tr } from '@/lib/i18n'
import { useMoves } from '@/lib/motion'
import { Avatar } from './avatar'
import { Button, LinkButton } from './button'
import { Tabs } from './tabs'

export type Moment = { day: string; time: string }
export type Notice = {
  id: string
  title: string
  words?: string
  /** Such as 2026-12-24. Notices from the same day sit together. */
  day: string
  time: string
  /** Someone's name shows their initials. Otherwise the tone picks an icon. */
  who?: string
  tone?: 'info' | 'done' | 'problem'
  /** What it is about, so people can filter it and turn it off. */
  kind?: string
  /** Where it takes people. */
  to?: string
  read?: boolean
  saved?: boolean
  done?: boolean
  /** Out of sight until then. */
  later?: Moment
  /** Questions people can answer on the spot, the main one last. */
  ask?: { label: string; said: string }[]
  answered?: string
  /** Repeats from the same day share a line, such as "4 orders packed". */
  fold?: { id: string; many: string }
}
/** Changes some notices, by id. */
export type ChangeNotices = (ids: string[], patch: Partial<Notice>) => void
export const patched = (all: Notice[], ids: string[], patch: Partial<Notice>) => all.map((n) => (ids.includes(n.id) ? { ...n, ...patch } : n))

export function dayLabel(day: string, today: string) {
  if (day === today) return tr('Today')
  if (day === addDays(today, -1)) return tr('Yesterday')
  if (day === addDays(today, 1)) return tr('Tomorrow')
  return Math.abs(daysBetween(day, today)) < 7 ? dayName(day) : longDate(day)
}

/** Newest first, by day, with repeats in one group. */
export function byDay(notices: Notice[], fold = true): [day: string, groups: Notice[][]][] {
  const sorted = notices.toSorted((a, b) => `${b.day} ${b.time}`.localeCompare(`${a.day} ${a.time}`))
  return [...Map.groupBy(sorted, (n) => n.day)].map(([day, list]) => [day, [...Map.groupBy(list, (n) => (fold && n.fold ? `fold ${n.fold.id}` : n.id)).values()]])
}

const icons = { info: <InfoIcon aria-hidden />, done: <CheckCircleIcon aria-hidden />, problem: <WarningCircleIcon aria-hidden /> }

type LineProps = {
  /** One notice, or repeats that share a line. */
  group: Notice[]
  onChange: ChangeNotices
  onOpen?: (notice: Notice) => void
  onAnswer?: (notice: Notice, said: string) => void
  /** Drawn before the picture, such as a tick box. */
  tick?: ReactNode
  /** Drawn after the time. */
  actions?: ReactNode
  /** Says more under the words, such as when it comes back. */
  note?: string
  /** Draws the notices inside a group. */
  inside?: ReactNode
}

export function NoticeLine({ group, onChange, onOpen, onAnswer, tick, actions, note, inside }: LineProps) {
  const [open, setOpen] = useState(false)
  const n = group[0]
  if (!n) return
  const many = group.length > 1
  const title = many ? `${group.length} ${n.fold?.many}` : n.title
  const read = group.every((x) => x.read)
  const ids = group.map((x) => x.id)
  return (
    <li data-move={n.id}>
      <div className="group/line relative flex gap-3 px-4 py-3 hover:bg-side">
        {tick}
        {n.who && !many ? <Avatar name={n.who} decorative /> : <span className={cx('grid size-9 shrink-0 place-items-center rounded-full [&_svg]:size-4.5', n.tone === 'problem' ? 'bg-bad-fill text-bad' : 'bg-fill')}>{icons[n.tone ?? 'info']}</span>}
        <div className="min-w-0 flex-1 wrap-anywhere">
          <button
            type="button" aria-expanded={many ? open : undefined} className={cx('text-start after:absolute after:inset-0', !read && 'font-[560]')}
            onClick={() => {
              if (many) return setOpen(!open)
              onChange(ids, { read: true })
              onOpen?.(n)
            }}
          >
            {title}{!read && <span className="sr-only">{tr(', unread')}</span>}
            {many && <CaretDownIcon aria-hidden size={12} className={cx('ms-1.5 inline transition-transform', open && 'rotate-180')} />}
          </button>
          {n.words && !many && <p className="text-ink-2">{n.words}</p>}
          <p className="text-[0.8125rem] text-ink-2"><time dateTime={`${n.day}T${n.time}`}>{time(n.time)}</time>{note && `, ${note}`}</p>
          {!many && n.ask && (
            n.answered ? <p className="mt-2 flex items-center gap-1.5 text-[0.8125rem] font-[560]"><CheckCircleIcon aria-hidden />{n.answered}</p> : (
              <div className="relative z-1 mt-2.5 flex w-fit flex-wrap gap-2">
                {n.ask.map((a, i) => <Button key={a.label} size="small" look={i === (n.ask?.length ?? 0) - 1 ? 'primary' : 'secondary'} aria-label={`${a.label}: ${n.title}`} onClick={() => (onAnswer ? onAnswer(n, a.said) : onChange(ids, { read: true, answered: a.said }))}>{a.label}</Button>)}
              </div>
            )
          )}
        </div>
        <div className="relative z-1 flex h-fit shrink-0 items-center">
          {actions}
          <button type="button" aria-label={tr('Mark “{title}” as {x}', { title, x: read ? tr('unread') : tr('read') })} title={read ? tr('Mark as unread') : tr('Mark as read')} onClick={() => onChange(ids, { read: !read })} className="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-fill-strong">
            <i className={cx('size-2 rounded-full', read ? 'ring-1 ring-edge' : 'bg-chart-1')} />
          </button>
        </div>
      </div>
      {many && open && <ul aria-label={title} className="ms-6 border-s border-line sm:ms-8">{inside ?? group.map((x) => <NoticeLine key={x.id} group={[x]} {...{ onChange, onOpen, onAnswer }} />)}</ul>}
    </li>
  )
}

/** One day, with its name above it. Lines slide up when one goes. */
export function NoticeDay({ label, children, heading }: { label: string; children: ReactNode; heading?: boolean }) {
  const list = useMoves<HTMLUListElement>()
  const Name = heading ? 'h2' : 'p'
  return (
    <section aria-label={label}>
      <Name className={cx(heading ? 'mb-2 text-[0.8125rem] font-[450] text-ink-2' : 'px-4 pt-4 pb-1 text-[0.8125rem] text-ink-2')}>{label}</Name>
      <ul ref={list} className={cx('relative', heading && 'divide-y divide-line overflow-hidden rounded-xl ring-1 ring-line soft:bg-panel')}>{children}</ul>
    </section>
  )
}

type Props = { notices: Notice[]; today: string; onChange: ChangeNotices; onOpen?: (notice: Notice) => void; /** The page with all of them. */ all?: string; /** How many to show before people go to the page. */ most?: number }

/** The short list, for behind a bell or in a side panel. */
export function Notices({ notices, today, onChange, onOpen, all, most = 20 }: Props) {
  const [show, setShow] = useState('all')
  const here = notices.filter((n) => !n.done && !n.later)
  const unread = here.filter((n) => !n.read)
  const shown = byDay(show === 'all' ? here : unread)
  let left = most
  return (
    <div>
      <div className="px-4">
        <Tabs label={tr('Which notifications')} value={show} onChange={setShow} tabs={[{ value: 'all', label: tr('All') }, { value: 'unread', label: tr('Unread'), count: unread.length }]}>
          <div className="-mx-4 max-h-96 overflow-y-auto pb-2">
            {!shown.length && <p className="px-4 py-12 text-center text-ink-2">{tr('You have read everything.')}</p>}
            {shown.map(([day, groups]) => {
              const some = groups.slice(0, left)
              left -= some.length
              return some.length > 0 && (
                <NoticeDay key={day} label={dayLabel(day, today)}>
                  {some.map((g) => <NoticeLine key={g[0]?.fold && g.length > 1 ? g[0].fold.id : g[0]?.id} group={g} onChange={onChange} onOpen={onOpen} />)}
                </NoticeDay>
              )
            })}
          </div>
        </Tabs>
      </div>
      <div className="flex gap-1 border-t border-line p-2">
        <Button look="quiet" className="flex-1" disabled={!unread.length} onClick={() => onChange(unread.map((n) => n.id), { read: true })}>{tr('Mark all as read')}</Button>
        {all && <LinkButton look="quiet" to={all} className="flex-1">{tr('See all')}</LinkButton>}
      </div>
    </div>
  )
}

/** A bell with a number that opens the list. */
export function NoticeBell({ trigger, ...rest }: Omit<Props, 'onOpen' | 'most'> & { trigger?: ReactElement }) {
  const [open, setOpen] = useState(false)
  const go = useNavigate()
  const unread = rest.notices.filter((n) => !n.read && !n.done && !n.later).length
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={
          trigger ?? (
            <Button look="quiet" icon aria-label={unread ? tr('Notifications, {unread} unread', { unread }) : tr('Notifications')} className="relative">
              <BellIcon aria-hidden />
              {unread > 0 && <span aria-hidden className="absolute end-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-act px-1 text-[0.625rem] leading-none font-[620] text-on-act ring-2 ring-bg">{unread > 9 ? '9+' : unread}</span>}
            </Button>
          )
        }
      />
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-30">
          {/* A press on "See all" goes to the page, so the list closes. */}
          <Popover.Popup onClick={(e) => (e.target as Element).closest('a') && setOpen(false)} className="pop-motion w-104 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl bg-pop shadow-pop outline-none">
            <Popover.Title className="px-4 pt-4 pb-1 text-base font-[560]">{tr('Notifications')}</Popover.Title>
            <Notices {...rest} onOpen={(n) => { if (n.to) { setOpen(false); void go(n.to) } }} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
