import { PencilSimpleIcon, TrashIcon, XIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { today } from '@/demo/data'
import { demoNow } from '@/demo/documents'
import { type Project, projects, type Stage, stages, type Task, tasks, urgencies } from '@/demo/projects'
import { pretend } from '@/demo/upload'
import { useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { shortDate } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { canWaitFor, clashes } from '@/lib/projects'
import { when } from '@/lib/review/types'
import { Avatar } from '@/ui/avatar'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { DateField } from '@/ui/date-field'
import { Details } from '@/ui/details'
import { TextField } from '@/ui/field'
import { FileDrop } from '@/ui/file-drop'
import { FileKind } from '@/ui/file-kind'
import { MentionField } from '@/ui/mention-field'
import { Section } from '@/ui/section'
import { Select } from '@/ui/select'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { edit, giveTo, nobody, peopleFor, plan, remark, remove, StageMark, TaskForm, tasksOf, toStage, whoOptions } from './parts'

export function TaskPage() {
  const { id = '', task: number = '' } = useParams()
  const project = projects.use().find((p) => p.id === id)
  const task = tasks.use().find((t) => t.id === number && t.project === id)
  if (!project || !task) return <><h1>{tr('Task not found')}</h1><Empty title={tr('There is no task at this address')} action={<LinkButton to={project ? `/projects/${id}` : '/projects'} look="secondary">{project ? tr('Back to {name}', { name: project.name }) : tr('See all projects')}</LinkButton>}>{tr('It may have been deleted, or the link is wrong.')}</Empty></>
  return <Open key={task.id} project={project} task={task} />
}

function Open({ project, task: t }: { project: Project; task: Task }) {
  const go = useNavigate()
  const { can } = useAccess()
  const mayChange = can('projects', 'change')
  const [changing, setChanging] = useState(false)
  return (
    <>
      <Breadcrumb items={[{ label: tr('Projects'), to: '/projects' }, { label: project.name, to: `/projects/${project.id}` }, { label: t.id }]} />
      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <h1 className="min-w-0 [overflow-wrap:anywhere]">{t.name}</h1>
        <div className="flex gap-2">
          {can('projects', 'delete') && <Button look="secondary" icon aria-label={tr('Delete task')} title={tr('Delete task')} onClick={() => { void go(`/projects/${project.id}`); remove([t]) }}><TrashIcon /></Button>}
          {mayChange && <Button look="secondary" onClick={() => setChanging(true)}><PencilSimpleIcon aria-hidden />{tr('Change')}</Button>}
          {mayChange && t.column !== 'done' && <Button onClick={() => toStage([t], 'done')}>{tr('Mark as done')}</Button>}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10">
        <div className="grid min-w-0 gap-8">
          {t.about ? <p className="max-w-2xl [overflow-wrap:anywhere] whitespace-pre-line">{t.about}</p> : <p className="text-ink-2">{tr('No description yet.')}</p>}
          <StepList task={t} still={!mayChange} />
          <Files task={t} still={!mayChange} />
          <Remarks task={t} still={!mayChange} />
        </div>
        <Facts task={t} still={!mayChange} className="max-xl:row-start-1" />
      </div>
      {changing && <TaskForm project={project} task={t} close={() => setChanging(false)} />}
    </>
  )
}

function StepList({ task: t, still }: { task: Task; still: boolean }) {
  const [name, setName] = useState('')
  const done = t.steps.filter((s) => s.done).length
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    edit([t.id], (now) => ({ steps: [...now.steps, { id: crypto.randomUUID(), name: name.trim(), done: false }] }))
    setName('')
  }
  if (still && !t.steps.length) return null
  return (
    <Section look="plain" title={tr('Steps')} aside={t.steps.length > 0 && <span className="text-ink-2" aria-live="polite">{tr('{done} of {n} done', { done, n: t.steps.length })}</span>}>
      <ul className="divide-y divide-line">
        {t.steps.map((s) => (
          <li key={s.id} className="flex min-h-11 items-center justify-between gap-3 py-1">
            <Checkbox checked={s.done} disabled={still} onCheckedChange={(on) => edit([t.id], (now) => ({ steps: now.steps.map((x) => (x.id === s.id ? { ...x, done: on } : x)) }))}><span className={cx(s.done && 'text-ink-2 line-through')}>{s.name}</span></Checkbox>
            {!still && <Button look="quiet" size="small" icon aria-label={tr('Remove {name}', { name: s.name })} onClick={() => toast(tr('{name} removed', { name: s.name }), { undo: edit([t.id], (now) => ({ steps: now.steps.filter((x) => x.id !== s.id) })) })}><XIcon aria-hidden /></Button>}
          </li>
        ))}
      </ul>
      {!still && (
        <form onSubmit={add} className="mt-3 flex gap-2">
          <TextField hideLabel label={tr('New step')} placeholder={tr('Add a step')} autoComplete="off" className="flex-1" value={name} onValueChange={setName} />
          <Button type="submit" look="secondary" className="h-10!">{tr('Add')}</Button>
        </form>
      )}
    </Section>
  )
}

const types = ['.jpg', '.png', '.pdf', '.docx', '.xlsx', '.zip']
function Files({ task: t, still }: { task: Task; still: boolean }) {
  // The field keeps its own list from here on, and tells the task about every change.
  const [saved] = useState(t.files)
  if (still) return t.files.length ? <Section look="plain" title={tr('Files')}><ul className="grid gap-2">{t.files.map((f) => <li key={f.id} className="flex items-center gap-2"><FileKind name={f.name} className="text-ink-2" />{f.name}</li>)}</ul></Section> : null
  return (
    <Section look="plain" title={tr('Files')}>
      <FileDrop look="button" anywhere many label={tr('Attach files')} types={types} limit={25} saved={saved} send={pretend} onChange={(files) => edit([t.id], { files: files.map(({ id, name, size }) => ({ id, name, size })) })} />
    </Section>
  )
}

function Remarks({ task: t, still }: { task: Task; still: boolean }) {
  const [text, setText] = useState('')
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    edit([t.id], (now) => ({ remarks: [...now.remarks, remark(text.trim())] }))
    setText('')
  }
  if (still && !t.remarks.length) return null
  return (
    <Section look="plain" title={tr('Comments')}>
      {t.remarks.length > 0 && (
        <ol className="mb-5 grid gap-5">
          {t.remarks.map((r) => (r.log ? (
            <li key={r.id} className="ps-10 text-[0.8125rem] text-ink-2">{r.who} {r.text}. {when(r.at, demoNow())}</li>
          ) : (
            <li key={r.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
              <Avatar name={r.who} size="small" decorative />
              <div>
                <p className="min-h-7 content-center"><span className="font-[560]">{r.who}</span> <span className="ms-1 text-[0.8125rem] text-ink-2">{when(r.at, demoNow())}</span></p>
                <p className="[overflow-wrap:anywhere] whitespace-pre-wrap">{r.text}</p>
              </div>
            </li>
          )))}
        </ol>
      )}
      {!still && (
        <form onSubmit={send}>
          <MentionField label={tr('New comment')} people={peopleFor().map((name) => ({ name }))} value={text} onChange={setText} />
          <Button type="submit" className="mt-3" disabled={!text.trim()}>{tr('Comment')}</Button>
        </form>
      )}
    </Section>
  )
}

function Facts({ task: t, still, className }: { task: Task; still: boolean; className?: string }) {
  const all = tasksOf(t.project, tasks.use())
  const before = all.filter((o) => t.after.includes(o.id))
  const behind = all.filter((o) => o.after.includes(t.id))
  const early = clashes(t, all)
  const free = canWaitFor(t.id, all).filter((o) => !t.after.includes(o.id))
  const link = (o: Task) => <TextLink alone to={`/projects/${o.project}/${o.id}`} className="min-w-0 [overflow-wrap:anywhere]">{o.name}</TextLink>
  return (
    <Section title={tr('Details')} className={className}>
      {still ? (
        <Details items={[{ name: tr('Stage'), value: <StageMark stage={t.column} /> }, { name: tr('Who'), value: t.who ?? nobody }, { name: tr('Urgency'), value: tr(t.urgency) }, { name: tr('Start'), value: shortDate(t.from) }, { name: tr('Due'), value: shortDate(t.to) }]} />
      ) : (
        <div className="grid gap-4 max-xl:grid-cols-2">
          <Select label={tr('Stage')} value={t.column} onChange={(s) => toStage([t], s)} options={stages.map((s) => ({ value: s.id as Stage, label: s.name, art: <i aria-hidden className="size-2.5 rounded-full" style={{ background: s.colour }} /> }))} />
          <Select label={tr('Who does it')} value={t.who ?? nobody} onChange={(w) => giveTo([t], w === nobody ? undefined : w)} options={whoOptions(t.who)} />
          <Select label={tr('Urgency')} value={t.urgency} onChange={(urgency) => edit([t.id], { urgency })} options={urgencies.map((u) => ({ value: u, label: tr(u) }))} />
          <div className="grid grid-cols-2 gap-3 max-xl:col-span-2 max-xl:gap-4">
            <DateField label={tr('Start')} today={today} max={t.to} value={t.from} onChange={(from) => from && from !== t.from && plan(t, { from, to: t.to })} />
            <DateField label={tr('Due')} today={today} min={t.from} value={t.to} onChange={(to) => to && to !== t.to && plan(t, { from: t.from, to })} />
          </div>
        </div>
      )}
      {early[0] && <p className="mt-3 text-[0.8125rem] text-bad">{tr('It starts before {name} is finished.', { name: early[0].name })}</p>}
      {(before.length > 0 || (!still && free.length > 0)) && (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="font-[560]">{tr('Waits for')}</h3>
          <ul className="mt-1">
            {before.map((o) => (
              <li key={o.id} className="flex min-h-9 items-center justify-between gap-2">
                <span className="min-w-0">{link(o)}<span className="block text-[0.8125rem] text-ink-2">{o.column === 'done' ? tr('Done') : tr('Due {to}', { to: shortDate(o.to) })}</span></span>
                {!still && <Button look="quiet" size="small" icon aria-label={tr('Stop waiting for {name}', { name: o.name })} onClick={() => edit([t.id], (now) => ({ after: now.after.filter((a) => a !== o.id) }))}><XIcon aria-hidden /></Button>}
              </li>
            ))}
          </ul>
          {!still && free.length > 0 && <Select key={t.after.length} hideLabel label={tr('Add a task to wait for')} placeholder={tr('Add a task to wait for')} className="mt-2" onChange={(id: string) => edit([t.id], (now) => ({ after: [...now.after, id] }))} options={free.map((o) => ({ value: o.id, label: o.name }))} />}
        </div>
      )}
      {behind.length > 0 && <div className="mt-5 border-t border-line pt-4"><h3 className="font-[560]">{tr('Waiting for this')}</h3><ul className="mt-1 grid gap-1.5">{behind.map((o) => <li key={o.id}>{link(o)}</li>)}</ul></div>}
    </Section>
  )
}
