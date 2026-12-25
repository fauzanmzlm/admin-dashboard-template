import { CopyIcon, DotsThreeIcon, LockSimpleIcon, LockSimpleOpenIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { type Exam, exams, outcomeOf, tries } from '@/demo/exams'
import { problems } from '@/lib/exam'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button, LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Menu } from '@/ui/menu'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { Mark } from './parts'

const undoable = (words: string, next: (all: Exam[]) => Exam[]) => {
  const before = exams.get()
  exams.set(next)
  toast(words, { undo: () => exams.set(() => before) })
}
export const ready = (e: Exam) => e.title.trim() !== '' && e.questions.length > 0 && e.questions.every((q) => !problems(q).length)
export function setOpen(e: Exam, open: boolean) {
  if (open && !ready(e)) return toast(tr('Not ready to open'), { bad: true, detail: tr('Some questions are not finished. Change the exam first.') })
  // A closing day that has passed would shut it again at once.
  undoable(tr('{title} is {x}', { title: e.title, x: open ? tr('open') : tr('closed') }), (all) => all.map((x) => (x.id === e.id ? { ...x, state: open ? 'Open' : 'Closed', until: open && x.state === 'Closed' ? undefined : x.until } : x)))
}

export function ManageExams() {
  const go = useNavigate()
  const list = exams.use()
  const all = tries.use()
  const rows = useMemo(() => list.map((e) => {
    const outcomes = all.filter((t) => t.exam === e.id).map((t) => outcomeOf(e, t))
    const marked = outcomes.filter((o) => o !== 'To mark')
    return { ...e, taken: outcomes.length, waiting: outcomes.length - marked.length, passed: marked.length ? Math.round((marked.filter((o) => o === 'Passed').length / marked.length) * 100) : -1 }
  }), [list, all])
  type Row = (typeof rows)[number]
  const waiting = rows.reduce((n, r) => n + r.waiting, 0)
  const columns: Column<Row>[] = [
    { id: 'title', header: tr('Exam'), width: 250, value: (e) => e.title, cell: (e) => <TextLink alone to={e.state === 'Draft' ? `/exams/manage/${e.id}/edit` : `/exams/manage/${e.id}`}>{e.title || tr('No name yet')}</TextLink> },
    { id: 'state', header: tr('Status'), width: 110, value: (e) => e.state, cell: (e) => <Mark is={e.state} /> },
    { id: 'until', header: tr('Closes'), width: 90, value: (e) => e.until ?? '', cell: (e) => (e.until ? day(e.until) : '') },
    { id: 'questions', header: tr('Questions'), width: 100, number: true, value: (e) => e.questions.length },
    { id: 'taken', header: tr('Taken'), width: 80, number: true, value: (e) => e.taken },
    { id: 'passed', header: tr('Passed'), width: 85, number: true, value: (e) => e.passed, cell: (e) => (e.passed < 0 ? '' : `${e.passed}%`) },
    { id: 'waiting', header: tr('To mark'), width: 90, number: true, value: (e) => e.waiting, cell: (e) => (e.waiting ? <TextLink to={`/exams/manage/${e.id}`}>{e.waiting}</TextLink> : 0) },
    {
      id: 'more', header: tr('Actions'), buttons: true, width: 80, value: () => '',
      cell: (e) => (
        <Menu
          align="end"
          trigger={<Button look="quiet" size="small" icon aria-label={tr('Actions for {title}', { title: e.title })}><DotsThreeIcon weight="bold" /></Button>}
          entries={[
            { label: tr('Change'), icon: <PencilSimpleIcon />, run: () => void go(`/exams/manage/${e.id}/edit`) },
            { label: tr('Copy'), icon: <CopyIcon />, run: () => undoable(tr('{title} copied', { title: e.title }), (x) => [...x, { ...e, id: crypto.randomUUID().slice(0, 8), title: tr('{title}, copy', { title: e.title }), state: 'Draft', until: undefined, questions: e.questions.map((q) => ({ ...q, id: crypto.randomUUID() })) }]) },
            e.state === 'Open' ? { label: tr('Close now'), icon: <LockSimpleIcon />, run: () => setOpen(e, false) } : { label: tr('Open'), icon: <LockSimpleOpenIcon />, run: () => setOpen(e, true) },
            'line',
            { label: 'Delete', icon: <TrashIcon />, danger: true, run: () => undoable(tr('{title} deleted', { title: e.title }), (x) => x.filter((y) => y.id !== e.id)) },
          ]}
        />
      ),
    },
  ]
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{tr('Manage exams')}</h1>
          <p className="mt-1 text-ink-2">{waiting ? tr('{waiting} people wait for you to read an answer.', { waiting }) : tr('Every answer has been marked.')}</p>
        </div>
        <LinkButton to="/exams/manage/new"><PlusIcon aria-hidden />{tr('New exam')}</LinkButton>
      </div>
      <DataTable label={tr('Exams')} rows={rows} columns={columns} getId={(e) => e.id} nameRow={(e) => e.title} search={tr('Find an exam')} empty={tr('No exams yet.')} />
    </>
  )
}
