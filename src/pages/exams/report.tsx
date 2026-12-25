import { PencilSimpleIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { useParams } from 'react-router'
import { exams, outcomeOf, scoreOf, shareRight, type Try, tries } from '@/demo/exams'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { AxisChart } from '@/ui/charts/axes'
import { type Column, DataTable } from '@/ui/data-table'
import { Panel } from '@/ui/panel'
import { Progress } from '@/ui/progress'
import { TextLink } from '@/ui/text-link'
import { NoExam } from './intro'
import { setOpen } from './manage'
import { Mark } from './parts'
import { toMark } from './result'

const average = (list: number[]) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 0)

export function ExamReport() {
  const { id } = useParams()
  const all = tries.use()
  const e = exams.use().find((x) => x.id === id)
  const rows = useMemo(() => (e ? all.filter((t) => t.exam === e.id).map((t) => ({ ...t, percent: scoreOf(e, t).percent, is: outcomeOf(e, t) })) : []), [e, all])
  if (!e) return <NoExam back="/exams/manage" />
  type Row = (typeof rows)[number]
  const marked = rows.filter((r) => r.is !== 'To mark')
  const waiting: Try[] = toMark(e, all)
  const passed = marked.filter((r) => r.is === 'Passed').length
  const figures: [string, string][] = [[tr('Taken'), String(rows.length)], [tr('Passed'), marked.length ? `${Math.round((passed / marked.length) * 100)}%` : tr('None yet')], [tr('Average score'), marked.length ? `${average(marked.map((r) => r.percent))}%` : tr('None yet')], [tr('Usual time'), tr('{rows} min', { rows: average(rows.map((r) => r.minutes)) })]]
  const spread = Array.from({ length: 10 }, (_, i) => ({ score: i === 9 ? '90 to 100' : tr('{i} to {i2}', { i: i * 10, i2: i * 10 + 9 }), people: marked.filter((r) => Math.min(9, Math.floor(r.percent / 10)) === i).length }))
  const hard = e.questions.flatMap((q) => { const share = shareRight(q, rows); return share === undefined ? [] : [{ q, share }] }).sort((a, b) => a.share - b.share)
  const columns: Column<Row>[] = [
    { id: 'person', header: tr('Person'), width: 190, value: (t) => t.person, cell: (t) => <TextLink alone to={`/exams/manage/${e.id}/${t.id}`}>{t.person}</TextLink> },
    { id: 'is', header: tr('Result'), width: 140, value: (t) => t.is, cell: (t) => <Mark is={t.is} /> },
    { id: 'percent', header: tr('Score'), width: 90, number: true, value: (t) => (t.is === 'To mark' ? -1 : t.percent), cell: (t) => (t.is === 'To mark' ? '' : `${t.percent}%`) },
    { id: 'minutes', header: tr('Minutes'), width: 90, number: true, value: (t) => t.minutes },
    { id: 'day', header: tr('Handed in'), width: 110, value: (t) => t.day, cell: (t) => day(t.day) },
  ]
  return (
    <>
      <Breadcrumb items={[{ label: tr('Manage exams'), to: '/exams/manage' }, { label: e.title }]} />
      <div className="mt-4 mb-6 flex flex-wrap items-end gap-2">
        <div className="me-auto">
          <h1>{e.title}</h1>
          <p className="mt-1 flex flex-wrap gap-x-4 text-ink-2"><Mark is={e.state} /><span>{tr('{n} questions, {pass}% to pass{x}', { n: e.questions.length, pass: e.pass, x: e.until ? `, ${e.state === 'Open' ? 'closes' : 'closed'} ${day(e.until)}` : '' })}</span></p>
        </div>
        {e.state !== 'Draft' && <Button look="quiet" onClick={() => setOpen(e, e.state !== 'Open')}>{e.state === 'Open' ? tr('Close now') : tr('Open again')}</Button>}
        <LinkButton look="secondary" to={`/exams/manage/${e.id}/edit`}><PencilSimpleIcon aria-hidden />{tr('Change')}</LinkButton>
        {waiting[0] && <LinkButton to={`/exams/manage/${e.id}/${waiting[0].id}`}>{tr('Mark {n} {x}', { n: waiting.length, x: waiting.length === 1 ? tr('person') : tr('people') })}</LinkButton>}
      </div>
      {rows.length ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <div className="overflow-hidden rounded-xl bg-panel ring-1 ring-line">
            <dl className="-ms-px -mt-px grid grid-cols-2 md:grid-cols-4">
              {figures.map(([name, value]) => <div key={name} className="border-s border-t border-line px-5 py-4"><dt className="text-ink-2">{name}</dt><dd className="mt-0.5 text-xl font-[540] tracking-tight">{value}</dd></div>)}
            </dl>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-2">
            <Panel title={tr('How people scored')} aside={waiting.length > 0 && <span className="text-ink-2">{tr('{n} not marked yet', { n: waiting.length })}</span>}>
              {marked.length ? <AxisChart label={tr('People by score')} data={spread} x="score" height={250} bars={[{ key: 'people', name: tr('People') }]} /> : <Empty title={tr('Nothing marked yet')}>{tr('Scores show up once the written answers are read.')}</Empty>}
            </Panel>
            <Panel title={tr('Hardest questions')} aside={<span className="text-ink-2">{tr('Share of the points earned')}</span>}>
              <ol className="grid gap-4">
                {hard.slice(0, 6).map(({ q, share }) => <li key={q.id}><Progress label={q.text} value={share} /></li>)}
              </ol>
            </Panel>
          </div>
          <DataTable label={tr('People')} rows={rows} columns={columns} getId={(t) => t.id} nameRow={(t) => t.person} sort={{ id: 'day', desc: true }} search={tr('Find a person')} file={`exam-${e.id}`} />
        </div>
      ) : <Empty title={tr('Nobody has taken it yet')} action={e.state === 'Draft' ? <LinkButton look="secondary" to={`/exams/manage/${e.id}/edit`}>{tr('Finish the exam')}</LinkButton> : undefined}>{tr('Results show up here as people hand in.')}</Empty>}
    </>
  )
}
