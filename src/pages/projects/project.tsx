import { CheckIcon, ChatCircleIcon, DotsThreeIcon, HourglassIcon, KanbanIcon, ListBulletsIcon, ListChecksIcon, MagnifyingGlassIcon, PauseIcon, PencilSimpleIcon, PlayIcon, PlusIcon, ChartBarHorizontalIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { customers } from '@/demo/customers'
import { today } from '@/demo/data'
import { type Project, projects, type ProjectState, type Stage, stages, type Task, tasks, urgencies } from '@/demo/projects'
import { Tile } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useInLink } from '@/lib/kept'
import { putBack } from '@/lib/projects'
import { Avatar } from '@/ui/avatar'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Board } from '@/ui/board'
import { Button, LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { TextField } from '@/ui/field'
import { Gantt } from '@/ui/gantt'
import { Menu } from '@/ui/menu'
import { Segments } from '@/ui/segments'
import { Select } from '@/ui/select'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { edit, giveTo, isLate, nobody, peopleFor, plan, ProjectForm, ProjectMark, remove, StageMark, stageOf, TaskForm, tasksOf, toStage } from './parts'

const views = ['board', 'list', 'timeline'] as const
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** The tasks that still have to be finished before this one can start. */
const blockers = (t: Task, all: Task[]) => (t.column === 'done' ? [] : all.filter((o) => t.after.includes(o.id) && o.column !== 'done'))
const Due = ({ task: t }: { task: Task }) => <span className={cx('whitespace-nowrap', isLate(t) && 'text-bad')}>{day(t.to)}{isLate(t) && tr(', late')}</span>

function Card({ task: t, all }: { task: Task; all: Task[] }) {
  const waits = blockers(t, all)
  const said = t.remarks.filter((r) => !r.log).length
  return (
    <>
      <p className="text-xs text-ink-2">{t.id}{t.urgency === 'High' && <span className="font-[560] text-ink">{tr(', high urgency')}</span>}</p>
      <p className="mt-0.5 font-[560] [overflow-wrap:anywhere]">{t.name}</p>
      {waits.length > 0 && <p className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] text-ink-2"><HourglassIcon aria-hidden className="mt-0.5 shrink-0" />{tr('Waits for')} {waits[0]?.name}{waits.length > 1 && tr(' and {n} more', { n: waits.length - 1 })}</p>}
      <div className="mt-3 flex min-h-7 items-center gap-3 text-[0.8125rem] text-ink-2">
        <Due task={t} />
        {t.steps.length > 0 && <span className="flex items-center gap-1"><ListChecksIcon aria-hidden /><span className="sr-only">{tr('Steps done:')} </span>{t.steps.filter((s) => s.done).length}/{t.steps.length}</span>}
        {said > 0 && <span className="flex items-center gap-1"><ChatCircleIcon aria-hidden /><span className="sr-only">{tr('Comments:')} </span>{said}</span>}
        <span className="ms-auto">{t.who ? <Avatar name={t.who} size="small" /> : <span className="sr-only">{tr('Nobody yet')}</span>}</span>
      </div>
    </>
  )
}

const columnsFor = (all: Task[]): Column<Task>[] => [
  { id: 'name', header: tr('Task'), width: 280, value: (t) => t.name, cell: (t) => <><TextLink alone to={`/projects/${t.project}/${t.id}`}>{t.name}</TextLink>{blockers(t, all).length > 0 && <span className="block text-[0.8125rem] text-ink-2">{tr('Waits for {t}', { t: blockers(t, all).map((b) => b.name).join(', ') })}</span>}</> },
  { id: 'id', header: tr('Number'), width: 100, value: (t) => t.id },
  { id: 'stage', header: tr('Stage'), width: 120, value: (t) => stages.findIndex((s) => s.id === t.column), write: (v) => stages[Number(v)]?.name ?? '', cell: (t) => <StageMark stage={t.column} /> },
  { id: 'who', header: tr('Who'), width: 150, value: (t) => t.who ?? nobody, cell: (t) => t.who ?? <span className="text-ink-2">{nobody}</span> },
  { id: 'urgency', header: tr('Urgency'), width: 110, value: (t) => urgencies.indexOf(t.urgency), write: (v) => urgencies[Number(v)] ?? '', cell: (t) => tr(t.urgency) },
  { id: 'from', header: tr('Start'), width: 90, value: (t) => t.from, cell: (t) => day(t.from) },
  { id: 'to', header: tr('Due'), width: 110, value: (t) => t.to, cell: (t) => <Due task={t} /> },
]

export function ProjectPage() {
  const { id = '' } = useParams()
  const project = projects.use().find((p) => p.id === id)
  if (!project) return <><h1>{tr('Project not found')}</h1><Empty title={tr('There is no project at this address')} action={<LinkButton to="/projects" look="secondary">{tr('See all projects')}</LinkButton>}>{tr('It may have been deleted, or the link is wrong.')}</Empty></>
  return <Open key={id} project={project} />
}

function Open({ project }: { project: Project }) {
  const go = useNavigate()
  const { can } = useAccess()
  const mayChange = can('projects', 'change')
  const mayAdd = can('projects', 'add')
  const mayDelete = can('projects', 'delete')
  const every = tasks.use()
  const customer = customers.use().find((c) => c.id === project.customer)
  const [view, setView] = useInLink('show', views)
  const [zoom, setZoom] = useState<'days' | 'weeks'>('days')
  const [words, setWords] = useState('')
  const [who, setWho] = useState('all')
  const [adding, setAdding] = useState<Stage>()
  const [changing, setChanging] = useState(false)

  const all = tasksOf(project.id, every)
  const done = all.filter((t) => t.column === 'done').length
  const late = project.state === 'Active' ? all.filter(isLate).length : 0
  const shown = all.filter((t) => (who === 'all' || (t.who ?? nobody) === who) && plain(`${t.id} ${t.name} ${t.about}`).includes(plain(words.trim())))
  const open = (t: Task) => void go(`/projects/${project.id}/${t.id}`)

  const setState = (state: ProjectState) => {
    const was = project.state
    const set = (next: ProjectState) => projects.set((now) => now.map((p) => (p.id === project.id ? { ...p, state: next } : p)))
    set(state)
    toast(tr('{name} is {x}', { name: project.name, x: state === 'Active' ? tr('active again') : state.toLowerCase() }), { undo: () => set(was) })
  }
  const drop = () => {
    const before = { projects: projects.get(), tasks: tasks.get() }
    void go('/projects')
    projects.set((now) => now.filter((p) => p.id !== project.id))
    tasks.set((now) => now.filter((t) => t.project !== project.id))
    toast(tr('{name} deleted', { name: project.name }), { detail: tr('Its tasks went with it.'), undo: () => { projects.set(() => before.projects); tasks.set(() => before.tasks) } })
  }

  return (
    <>
      <Breadcrumb items={[{ label: tr('Projects'), to: '/projects' }, { label: project.name }]} />
      <div className="mt-4 flex flex-wrap items-start gap-x-5 gap-y-4">
        <Tile id={project.tile} size={56} className="shrink-0 rounded-xl max-sm:hidden" />
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="[overflow-wrap:anywhere]">{project.name}</h1>
          {project.about && <p className="mt-1 max-w-2xl text-ink-2">{project.about}</p>}
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ink-2">
            <ProjectMark state={project.state} />
            <span>{tr('{done} of {n} tasks done', { done, n: all.length })}</span>
            {late > 0 && <span className="text-bad">{tr('{late} late', { late })}</span>}
            <span>{tr('Due {due}', { due: day(project.due) })}</span>
            <span>{tr('Led by {lead}', { lead: project.lead })}</span>
            {customer && can('customers') && <span>{tr('For')} <TextLink to={`/customers/${customer.id}`}>{customer.name}</TextLink></span>}
          </p>
        </div>
        {(mayAdd || mayChange || mayDelete) && (
          <div className="flex gap-2">
            {(mayChange || mayDelete) && (
              <Menu
                align="end"
                trigger={<Button look="secondary" icon aria-label={tr('More for this project')}><DotsThreeIcon weight="bold" /></Button>}
                entries={[
                  ...(mayChange ? [
                    { label: tr('Change project'), icon: <PencilSimpleIcon />, run: () => setChanging(true) },
                    ...(project.state === 'Active' ? [{ label: tr('Pause'), icon: <PauseIcon />, run: () => setState('Paused') }, { label: tr('Finish'), icon: <CheckIcon />, run: () => setState('Finished') }] : [{ label: tr('Go on with it'), icon: <PlayIcon />, run: () => setState('Active') }]),
                  ] : []),
                  ...(mayChange && mayDelete ? ['line' as const] : []),
                  ...(mayDelete ? [{ label: 'Delete', icon: <TrashIcon />, danger: true, run: drop }] : []),
                ]}
              />
            )}
            {mayAdd && <Button onClick={() => setAdding('planned')}><PlusIcon aria-hidden />{tr('New task')}</Button>}
          </div>
        )}
      </div>

      <div className="mt-7 mb-4 flex flex-wrap items-center gap-2">
        <Segments label={tr('Show as')} value={view} onChange={setView} options={[{ value: 'board', label: tr('Board'), icon: <KanbanIcon aria-hidden /> }, { value: 'list', label: tr('List'), icon: <ListBulletsIcon aria-hidden /> }, { value: 'timeline', label: tr('Timeline'), icon: <ChartBarHorizontalIcon aria-hidden /> }]} />
        <span className="me-auto" />
        {view === 'timeline' && <span className="flex max-sm:order-last max-sm:w-full"><Segments label={tr('Look at')} value={zoom} onChange={setZoom} options={[{ value: 'days', label: tr('Days') }, { value: 'weeks', label: tr('Weeks') }]} /></span>}
        <TextField hideLabel label={tr('Find a task')} placeholder={tr('Find a task')} type="search" className="w-[calc(50%-0.25rem)] sm:w-48" before={<MagnifyingGlassIcon aria-hidden />} value={words} onValueChange={setWords} />
        <Select hideLabel label={tr('Who')} className="w-[calc(50%-0.25rem)] sm:w-44" value={who} onChange={setWho} options={[{ value: 'all', label: tr('Everyone') }, ...[...new Set(all.map((t) => t.who ?? nobody))].sort().map((p) => ({ value: p, label: p }))]} />
      </div>

      <h2 className="sr-only">{tr('Tasks')}</h2>
      {!all.length ? (
        <Empty title={tr('No tasks yet')} action={mayAdd && <Button look="secondary" onClick={() => setAdding('planned')}>{tr('Add the first task')}</Button>}>{tr('Split the work into parts that one person can finish.')}</Empty>
      ) : !shown.length ? (
        <Empty title={tr('No task fits')} action={<Button look="secondary" onClick={() => { setWords(''); setWho('all') }}>{tr('Show all tasks')}</Button>}>{tr('Try other words, or someone else.')}</Empty>
      ) : view === 'board' ? (
        <Board
          label={tr('Tasks of {name}', { name: project.name })} columns={stages} cards={shown} still={!mayChange} onOpen={open}
          onChange={(next) => tasks.set((now) => putBack(now, next))}
          onMoved={(card, before) => {
            edit([card.id], {}, tr('moved it to {name}', { name: stageOf(card.column).name }))
            toast(tr('{name} is now in {name2}', { name: card.name, name2: stageOf(card.column).name }), { undo: () => tasks.set((now) => putBack(now, before)) })
          }}
          aside={mayAdd ? (c) => <Button look="quiet" size="small" icon aria-label={tr('Add a task to {name}', { name: c.name })} onClick={() => setAdding(c.id as Stage)}><PlusIcon aria-hidden /></Button> : undefined}
        >
          {(t) => <Card task={t} all={all} />}
        </Board>
      ) : view === 'list' ? (
        <DataTable
          label={tr('Tasks of {name}', { name: project.name })} rows={shown} columns={columnsFor(all)} getId={(t) => t.id} nameRow={(t) => t.name} pageSize={25} choose file={`tasks-${project.id}`} groups={['stage', 'who', 'urgency']} views={[{ name: tr('By stage'), group: 'stage', fixed: true }, { name: tr('By person'), group: 'who', fixed: true }, { name: tr('Due first'), sort: { id: 'to' }, fixed: true }]}
          line={(t) => <div className="flex items-center gap-3"><div className="min-w-0 flex-1"><TextLink alone to={`/projects/${t.project}/${t.id}`} className="block truncate">{t.name}</TextLink><p className="flex gap-3 text-[0.8125rem] text-ink-2"><StageMark stage={t.column} /><Due task={t} /></p></div>{t.who && <Avatar name={t.who} size="small" />}</div>}
          actions={mayChange || mayDelete ? (picked, clear) => (
            <>
              {mayChange && <Menu trigger={<Button look="secondary">{tr('Move to')}</Button>} entries={stages.map((s) => ({ label: s.name, run: () => { toStage(picked, s.id as Stage); clear() } }))} />}
              {mayChange && <Menu trigger={<Button look="secondary">{tr('Give to')}</Button>} entries={peopleFor().map((p) => ({ label: p, run: () => { giveTo(picked, p); clear() } }))} />}
              {mayDelete && <Button look="danger" onClick={() => { remove(picked); clear() }}>{tr('Delete')}</Button>}
            </>
          ) : undefined}
        />
      ) : (
        <>
          <Gantt
            label={tr('Timeline of {name}', { name: project.name })} today={today} zoom={zoom} onOpen={open} onChange={mayChange ? plan : undefined}
            tasks={shown.map((t) => ({ ...t, colour: stageOf(t.column).colour })).sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to))}
            note={(t) => t.who ?? nobody}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[0.8125rem] text-ink-2">
            {stages.map((s) => <StageMark key={s.id} stage={s.id} />)}
            <span className="flex items-center gap-2"><i aria-hidden className="h-0.5 w-5 bg-bad" />{tr('Starts too early')}</span>
          </div>
          {mayChange && <p className="mt-2 text-[0.8125rem] text-ink-2 pointer-coarse:hidden">{tr('Drag a bar to move it, or its end to give it more time. With the keyboard, use Alt and the arrow keys, and add Shift for the end.')}</p>}
        </>
      )}
      {adding && <TaskForm project={project} stage={adding} close={() => setAdding(undefined)} />}
      {changing && <ProjectForm project={project} close={() => setChanging(false)} />}
    </>
  )
}
