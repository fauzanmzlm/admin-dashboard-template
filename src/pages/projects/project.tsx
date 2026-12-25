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
const Due = ({ task: t }: { task: Task }) => <span className={cx('whitespace-nowrap', isLate(t) && 'text-bad')}>{day(t.to)}{isLate(t) && ', late'}</span>

function Card({ task: t, all }: { task: Task; all: Task[] }) {
  const waits = blockers(t, all)
  const said = t.remarks.filter((r) => !r.log).length
  return (
    <>
      <p className="text-xs text-ink-2">{t.id}{t.urgency === 'High' && <span className="font-[560] text-ink">, high urgency</span>}</p>
      <p className="mt-0.5 font-[560] [overflow-wrap:anywhere]">{t.name}</p>
      {waits.length > 0 && <p className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] text-ink-2"><HourglassIcon aria-hidden className="mt-0.5 shrink-0" />Waits for {waits[0]?.name}{waits.length > 1 && ` and ${waits.length - 1} more`}</p>}
      <div className="mt-3 flex min-h-7 items-center gap-3 text-[0.8125rem] text-ink-2">
        <Due task={t} />
        {t.steps.length > 0 && <span className="flex items-center gap-1"><ListChecksIcon aria-hidden /><span className="sr-only">Steps done: </span>{t.steps.filter((s) => s.done).length}/{t.steps.length}</span>}
        {said > 0 && <span className="flex items-center gap-1"><ChatCircleIcon aria-hidden /><span className="sr-only">Comments: </span>{said}</span>}
        <span className="ms-auto">{t.who ? <Avatar name={t.who} size="small" /> : <span className="sr-only">Nobody yet</span>}</span>
      </div>
    </>
  )
}

const columnsFor = (all: Task[]): Column<Task>[] => [
  { id: 'name', header: 'Task', width: 280, value: (t) => t.name, cell: (t) => <><TextLink alone to={`/projects/${t.project}/${t.id}`}>{t.name}</TextLink>{blockers(t, all).length > 0 && <span className="block text-[0.8125rem] text-ink-2">Waits for {blockers(t, all).map((b) => b.name).join(', ')}</span>}</> },
  { id: 'id', header: 'Number', width: 100, value: (t) => t.id },
  { id: 'stage', header: 'Stage', width: 120, value: (t) => stages.findIndex((s) => s.id === t.column), write: (v) => stages[Number(v)]?.name ?? '', cell: (t) => <StageMark stage={t.column} /> },
  { id: 'who', header: 'Who', width: 150, value: (t) => t.who ?? nobody, cell: (t) => t.who ?? <span className="text-ink-2">{nobody}</span> },
  { id: 'urgency', header: 'Urgency', width: 110, value: (t) => urgencies.indexOf(t.urgency), write: (v) => urgencies[Number(v)] ?? '', cell: (t) => t.urgency },
  { id: 'from', header: 'Start', width: 90, value: (t) => t.from, cell: (t) => day(t.from) },
  { id: 'to', header: 'Due', width: 110, value: (t) => t.to, cell: (t) => <Due task={t} /> },
]

export function ProjectPage() {
  const { id = '' } = useParams()
  const project = projects.use().find((p) => p.id === id)
  if (!project) return <><h1>Project not found</h1><Empty title="There is no project at this address" action={<LinkButton to="/projects" look="secondary">See all projects</LinkButton>}>It may have been deleted, or the link is wrong.</Empty></>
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
    toast(`${project.name} is ${state === 'Active' ? 'active again' : state.toLowerCase()}`, { undo: () => set(was) })
  }
  const drop = () => {
    const before = { projects: projects.get(), tasks: tasks.get() }
    void go('/projects')
    projects.set((now) => now.filter((p) => p.id !== project.id))
    tasks.set((now) => now.filter((t) => t.project !== project.id))
    toast(`${project.name} deleted`, { detail: 'Its tasks went with it.', undo: () => { projects.set(() => before.projects); tasks.set(() => before.tasks) } })
  }

  return (
    <>
      <Breadcrumb items={[{ label: 'Projects', to: '/projects' }, { label: project.name }]} />
      <div className="mt-4 flex flex-wrap items-start gap-x-5 gap-y-4">
        <Tile id={project.tile} size={56} className="shrink-0 rounded-xl max-sm:hidden" />
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="[overflow-wrap:anywhere]">{project.name}</h1>
          {project.about && <p className="mt-1 max-w-2xl text-ink-2">{project.about}</p>}
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ink-2">
            <ProjectMark state={project.state} />
            <span>{done} of {all.length} tasks done</span>
            {late > 0 && <span className="text-bad">{late} late</span>}
            <span>Due {day(project.due)}</span>
            <span>Led by {project.lead}</span>
            {customer && can('customers') && <span>For <TextLink to={`/customers/${customer.id}`}>{customer.name}</TextLink></span>}
          </p>
        </div>
        {(mayAdd || mayChange || mayDelete) && (
          <div className="flex gap-2">
            {(mayChange || mayDelete) && (
              <Menu
                align="end"
                trigger={<Button look="secondary" icon aria-label="More for this project"><DotsThreeIcon weight="bold" /></Button>}
                entries={[
                  ...(mayChange ? [
                    { label: 'Change project', icon: <PencilSimpleIcon />, run: () => setChanging(true) },
                    ...(project.state === 'Active' ? [{ label: 'Pause', icon: <PauseIcon />, run: () => setState('Paused') }, { label: 'Finish', icon: <CheckIcon />, run: () => setState('Finished') }] : [{ label: 'Go on with it', icon: <PlayIcon />, run: () => setState('Active') }]),
                  ] : []),
                  ...(mayChange && mayDelete ? ['line' as const] : []),
                  ...(mayDelete ? [{ label: 'Delete', icon: <TrashIcon />, danger: true, run: drop }] : []),
                ]}
              />
            )}
            {mayAdd && <Button onClick={() => setAdding('planned')}><PlusIcon aria-hidden />New task</Button>}
          </div>
        )}
      </div>

      <div className="mt-7 mb-4 flex flex-wrap items-center gap-2">
        <Segments label="Show as" value={view} onChange={setView} options={[{ value: 'board', label: 'Board', icon: <KanbanIcon aria-hidden /> }, { value: 'list', label: 'List', icon: <ListBulletsIcon aria-hidden /> }, { value: 'timeline', label: 'Timeline', icon: <ChartBarHorizontalIcon aria-hidden /> }]} />
        <span className="me-auto" />
        {view === 'timeline' && <span className="flex max-sm:order-last max-sm:w-full"><Segments label="Look at" value={zoom} onChange={setZoom} options={[{ value: 'days', label: 'Days' }, { value: 'weeks', label: 'Weeks' }]} /></span>}
        <TextField hideLabel label="Find a task" placeholder="Find a task" type="search" className="w-[calc(50%-0.25rem)] sm:w-48" before={<MagnifyingGlassIcon aria-hidden />} value={words} onValueChange={setWords} />
        <Select hideLabel label="Who" className="w-[calc(50%-0.25rem)] sm:w-44" value={who} onChange={setWho} options={[{ value: 'all', label: 'Everyone' }, ...[...new Set(all.map((t) => t.who ?? nobody))].sort().map((p) => ({ value: p, label: p }))]} />
      </div>

      <h2 className="sr-only">Tasks</h2>
      {!all.length ? (
        <Empty title="No tasks yet" action={mayAdd && <Button look="secondary" onClick={() => setAdding('planned')}>Add the first task</Button>}>Split the work into parts that one person can finish.</Empty>
      ) : !shown.length ? (
        <Empty title="No task fits" action={<Button look="secondary" onClick={() => { setWords(''); setWho('all') }}>Show all tasks</Button>}>Try other words, or someone else.</Empty>
      ) : view === 'board' ? (
        <Board
          label={`Tasks of ${project.name}`} columns={stages} cards={shown} still={!mayChange} onOpen={open}
          onChange={(next) => tasks.set((now) => putBack(now, next))}
          onMoved={(card, before) => {
            edit([card.id], {}, `moved it to ${stageOf(card.column).name}`)
            toast(`${card.name} is now in ${stageOf(card.column).name}`, { undo: () => tasks.set((now) => putBack(now, before)) })
          }}
          aside={mayAdd ? (c) => <Button look="quiet" size="small" icon aria-label={`Add a task to ${c.name}`} onClick={() => setAdding(c.id as Stage)}><PlusIcon aria-hidden /></Button> : undefined}
        >
          {(t) => <Card task={t} all={all} />}
        </Board>
      ) : view === 'list' ? (
        <DataTable
          label={`Tasks of ${project.name}`} rows={shown} columns={columnsFor(all)} getId={(t) => t.id} nameRow={(t) => t.name} pageSize={25} choose file={`tasks-${project.id}`} groups={['stage', 'who', 'urgency']} views={[{ name: 'By stage', group: 'stage', fixed: true }, { name: 'By person', group: 'who', fixed: true }, { name: 'Due first', sort: { id: 'to' }, fixed: true }]}
          line={(t) => <div className="flex items-center gap-3"><div className="min-w-0 flex-1"><TextLink alone to={`/projects/${t.project}/${t.id}`} className="block truncate">{t.name}</TextLink><p className="flex gap-3 text-[0.8125rem] text-ink-2"><StageMark stage={t.column} /><Due task={t} /></p></div>{t.who && <Avatar name={t.who} size="small" />}</div>}
          actions={mayChange || mayDelete ? (picked, clear) => (
            <>
              {mayChange && <Menu trigger={<Button look="secondary">Move to</Button>} entries={stages.map((s) => ({ label: s.name, run: () => { toStage(picked, s.id as Stage); clear() } }))} />}
              {mayChange && <Menu trigger={<Button look="secondary">Give to</Button>} entries={peopleFor().map((p) => ({ label: p, run: () => { giveTo(picked, p); clear() } }))} />}
              {mayDelete && <Button look="danger" onClick={() => { remove(picked); clear() }}>Delete</Button>}
            </>
          ) : undefined}
        />
      ) : (
        <>
          <Gantt
            label={`Timeline of ${project.name}`} today={today} zoom={zoom} onOpen={open} onChange={mayChange ? plan : undefined}
            tasks={shown.map((t) => ({ ...t, colour: stageOf(t.column).colour })).sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to))}
            note={(t) => t.who ?? nobody}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[0.8125rem] text-ink-2">
            {stages.map((s) => <StageMark key={s.id} stage={s.id} />)}
            <span className="flex items-center gap-2"><i aria-hidden className="h-0.5 w-5 bg-bad" />Starts too early</span>
          </div>
          {mayChange && <p className="mt-2 text-[0.8125rem] text-ink-2 pointer-coarse:hidden">Drag a bar to move it, or its end to give it more time. With the keyboard, use Alt and the arrow keys, and add Shift for the end.</p>}
        </>
      )}
      {adding && <TaskForm project={project} stage={adding} close={() => setAdding(undefined)} />}
      {changing && <ProjectForm project={project} close={() => setChanging(false)} />}
    </>
  )
}
