import { Popover } from '@base-ui/react/popover'
import { BellIcon, CheckCircleIcon, InfoIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type ReactElement, useState } from 'react'
import { useNavigate } from 'react-router'
import { cx } from '@/lib/cx'
import { Avatar } from './avatar'
import { Button } from './button'
import { Tabs } from './tabs'

export type Notice = {
  id: string
  title: string
  words?: string
  when: string
  /** Notices from the same day sit together. */
  day: string
  /** Someone's name shows their initials. Otherwise the kind picks an icon. */
  who?: string
  kind?: 'info' | 'done' | 'problem'
  to?: string
  read?: boolean
}
const icons = { info: <InfoIcon aria-hidden />, done: <CheckCircleIcon aria-hidden />, problem: <WarningCircleIcon aria-hidden /> }

type Props = { notices: Notice[]; onChange: (notices: Notice[]) => void; onOpen?: (notice: Notice) => void }

/** The list on its own, for a page or a side panel. */
export function Notices({ notices, onChange, onOpen }: Props) {
  const [show, setShow] = useState('all')
  const unread = notices.filter((n) => !n.read)
  const shown = show === 'all' ? notices : unread
  const read = (id: string, to = true) => onChange(notices.map((n) => (n.id === id ? { ...n, read: to } : n)))
  return (
    <div>
      <div className="px-4">
        <Tabs label="Which notifications" value={show} onChange={setShow} tabs={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread', count: unread.length }]}>
          <div className="-mx-4 max-h-96 overflow-y-auto pb-2">
            {!shown.length && <p className="px-4 py-12 text-center text-ink-2">You have read everything.</p>}
            {[...Map.groupBy(shown, (n) => n.day)].map(([day, list]) => (
              <section key={day} aria-label={day}>
                <p aria-hidden className="px-4 pt-4 pb-1 text-[0.8125rem] text-ink-2">{day}</p>
                <ul>
                  {list.map((n) => (
                    <li key={n.id} className="relative flex gap-3 px-4 py-2.5 hover:bg-side">
                      {n.who ? <Avatar name={n.who} decorative /> : <span className={cx('grid size-9 shrink-0 place-items-center rounded-full [&_svg]:size-4.5', n.kind === 'problem' ? 'bg-bad-fill text-bad' : 'bg-fill')}>{icons[n.kind ?? 'info']}</span>}
                      <div className="min-w-0 flex-1">
                        <button type="button" onClick={() => { read(n.id); onOpen?.(n) }} className={cx('text-start after:absolute after:inset-0', !n.read && 'font-[560]')}>{n.title}{!n.read && <span className="sr-only">, unread</span>}</button>
                        {n.words && <p className="text-ink-2">{n.words}</p>}
                        <p className="text-[0.8125rem] text-ink-2">{n.when}</p>
                      </div>
                      <button type="button" aria-label={`Mark “${n.title}” as ${n.read ? 'unread' : 'read'}`} title={n.read ? 'Mark as unread' : 'Mark as read'} onClick={() => read(n.id, !n.read)} className="group relative z-1 -me-1.5 grid size-7 shrink-0 place-items-center rounded-full hover:bg-fill-strong">
                        <i className={cx('size-2 rounded-full', n.read ? 'ring-1 ring-edge' : 'bg-chart-1')} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Tabs>
      </div>
      <div className="border-t border-line p-2">
        <Button look="quiet" className="w-full" disabled={!unread.length} onClick={() => onChange(notices.map((n) => ({ ...n, read: true })))}>Mark all as read</Button>
      </div>
    </div>
  )
}

/** A bell with a count that opens the list. */
export function NoticeBell({ start, trigger }: { start: Notice[]; trigger?: ReactElement }) {
  const [notices, setNotices] = useState(start)
  const [open, setOpen] = useState(false)
  const go = useNavigate()
  const unread = notices.filter((n) => !n.read).length
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={
          trigger ?? (
            <Button look="quiet" icon aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} className="relative">
              <BellIcon aria-hidden />
              {unread > 0 && <i aria-hidden className="absolute end-1.5 top-1.5 size-2 rounded-full bg-chart-1 ring-2 ring-bg" />}
            </Button>
          )
        }
      />
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-30">
          <Popover.Popup className="pop-motion w-96 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl bg-pop shadow-pop outline-none">
            <Popover.Title className="px-4 pt-4 pb-1 text-base font-[560]">Notifications</Popover.Title>
            <Notices notices={notices} onChange={setNotices} onOpen={(n) => { if (n.to) { setOpen(false); void go(n.to) } }} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
