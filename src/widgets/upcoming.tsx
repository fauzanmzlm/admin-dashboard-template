import { useState } from 'react'
import { locale, tr } from '@/lib/i18n'
import { AvatarGroup } from '@/ui/avatar'
import { Pagination } from '@/ui/bits'
import { Fetched } from '@/ui/fetched'
import { Panel } from '@/ui/panel'

const part = (iso: string, options: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, options)
const perPage = 4

export function Upcoming() {
  const [page, setPage] = useState(1)
  return (
    <Panel title={tr('Coming up')} className="flex h-full flex-col">
      <Fetched path="/upcoming" what={tr('The calendar')} empty={tr('Visits and deliveries show up here.')} className="h-80">
        {(visits) => (
          <>
            <ul className="flex-1 divide-y divide-line">
              {visits.slice((page - 1) * perPage, page * perPage).map((v) => (
                <li key={v.date + v.time} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0">
                  <time dateTime={v.date} className="grid w-12 shrink-0 rounded-lg bg-fill py-1.5 text-center leading-tight">
                    <span className="text-base font-[560]">{part(v.date, { day: 'numeric' })}</span>
                    <span className="text-[0.75rem] text-ink-2">{part(v.date, { month: 'short' })}</span>
                  </time>
                  <div className="min-w-40 flex-1">
                    <p className="font-[560]">{v.title}</p>
                    <p className="text-[0.8125rem] text-ink-2">{part(v.date, { weekday: 'long' })}, {v.time}</p>
                  </div>
                  <div className="pe-2 max-sm:ps-16"><AvatarGroup max={3} people={v.people.map((name) => ({ name }))} /></div>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-ink-2">{tr('{n} planned', { n: visits.length })}</p>
              <Pagination page={page} pages={Math.ceil(visits.length / perPage)} onChange={setPage} />
            </div>
          </>
        )}
      </Fetched>
    </Panel>
  )
}
