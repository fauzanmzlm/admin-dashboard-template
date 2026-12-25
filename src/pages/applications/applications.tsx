import { CheckCircleIcon, ClockIcon, PlusIcon, StampIcon, TrayIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Application, applications, dueOn, kindOf, seats, sentOn } from '@/demo/applications'
import { turnOf } from '@/lib/approvals'
import { daysBetween } from '@/lib/dates'
import { useAccess } from '@/lib/access'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Segments } from '@/ui/segments'
import { SummaryCards } from '@/ui/summary-cards'
import { TextLink } from '@/ui/text-link'
import { dueWords, SeatPicker, StateBadge, useSeat } from './parts'

const Due = ({ a }: { a: Application }) => {
  const due = dueWords(a)
  return due ? <span className={due.late ? 'text-bad' : undefined}>{due.words}</span> : <span className="text-ink-3">{tr('Nothing to do')}</span>
}

const columns: Column<Application>[] = [
  { id: 'title', header: tr('Application'), width: 290, value: (a) => `${a.title} ${a.id}`, cell: (a) => <span className="block"><TextLink alone to={`/applications/${a.id}`}>{a.title}</TextLink><span className="block text-[0.8125rem] text-ink-2">{a.id}</span></span> },
  { id: 'kind', header: tr('Kind'), width: 180, value: (a) => kindOf(a.kind).name, filter: 'choice' },
  { id: 'who', header: tr('Applicant'), width: 160, value: (a) => a.applicant, filter: 'choice' },
  { id: 'sent', header: tr('Sent'), width: 120, value: (a) => sentOn(a) ?? '', cell: (a) => { const sent = sentOn(a); return sent ? day(sent) : tr('Not yet') }, filter: 'date' },
  { id: 'due', header: tr('Answer due'), width: 130, value: (a) => (dueWords(a) ? dueOn(a) ?? '' : '9'), cell: (a) => <Due a={a} /> },
  { id: 'state', header: tr('Status'), width: 190, value: (a) => tr(a.state), cell: (a) => <StateBadge state={a.state} />, filter: 'choice' },
]

export function Applications() {
  const { can } = useAccess()
  const { now } = useSeat()
  const all = applications.use()
  const [view, setView] = useState<'turn' | 'all'>('turn')
  const mine = now === 'applicant' ? all.filter((a) => a.applicant === seats.applicant.name) : all.filter((a) => a.state !== 'Draft')
  const turn = mine.filter((a) => turnOf(a.state) === now)
  const over = all.filter((a) => a.state === 'Approved' || a.state === 'Turned down')
  const took = over.map((a) => daysBetween(sentOn(a) ?? '', a.past.at(-1)?.day ?? ''))
  const late = all.filter((a) => dueWords(a)?.late).length
  const rows = now === 'applicant' || view === 'all' ? mine : turn
  const intro = {
    applicant: turn.length ? tr('{n} of yours needs a change before we can go on.', { n: turn.length }) : tr('Nothing needs you now. We write when there is an answer.'),
    officer: tr('{n} to check. The oldest is first.', { n: turn.length }),
    manager: tr('{n} waiting for your decision.', { n: turn.length }),
  }[now]
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h1>{now === 'applicant' ? tr('My applications') : tr('Applications')}</h1><p className="mt-1 text-ink-2">{intro}</p></div>
        <div className="flex flex-wrap items-center gap-4"><SeatPicker />{can('applications', 'add') && now === 'applicant' && <LinkButton to="/applications/new"><PlusIcon aria-hidden />{tr('New application')}</LinkButton>}</div>
      </div>
      {now !== 'applicant' && (
        <SummaryCards
          className="mb-7" label={tr('At a glance')}
          items={[
            { name: tr('Being checked'), value: String(all.filter((a) => a.state === 'Being checked').length), note: seats.officer.name, icon: <TrayIcon /> },
            { name: tr('Waiting for a decision'), value: String(all.filter((a) => a.state === 'Waiting for a decision').length), note: seats.manager.name, icon: <StampIcon /> },
            { name: tr('Late'), value: String(late), note: late ? tr('Past the day we promised') : tr('All on time'), icon: <ClockIcon /> },
            { name: tr('Time to an answer'), value: tr('{n} days', { n: Math.round(took.reduce((s, n) => s + n, 0) / Math.max(1, took.length)) }), note: tr('{n} answered', { n: over.length }), icon: <CheckCircleIcon /> },
          ]}
        />
      )}
      <DataTable
        key={`${now}${view}`}
        label={now === 'applicant' ? tr('My applications') : tr('Applications')} rows={rows} columns={now === 'applicant' ? columns.filter((c) => c.id !== 'who') : columns}
        getId={(a) => a.id} nameRow={(a) => a.title} sort={now === 'applicant' ? { id: 'sent', desc: true } : { id: 'due' }} pageSize={10} search={tr('Name or number')}
        tint={(a) => (now !== 'applicant' && dueWords(a)?.late ? 'bad' : undefined)}
        filters={now !== 'applicant' && <Segments label={tr('Show')} value={view} onChange={setView} options={[{ value: 'turn', label: tr('Waiting for you') }, { value: 'all', label: tr('All') }]} />}
        file={now === 'applicant' ? undefined : 'applications'}
        empty={now === 'applicant' ? tr('You haven’t applied for anything yet.') : tr('Nothing is waiting for you.')}
        card={(a) => <><TextLink alone to={`/applications/${a.id}`}>{a.title}</TextLink><p className="text-ink-2">{kindOf(a.kind).name}, {a.applicant}</p><p className="mt-3 flex flex-wrap items-center justify-between gap-2"><StateBadge state={a.state} />{dueWords(a) && <Due a={a} />}</p></>}
      />
    </>
  )
}
