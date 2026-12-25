import { PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Project, projects, tasks } from '@/demo/projects'
import { Tile } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Progress } from '@/ui/progress'
import { TextLink } from '@/ui/text-link'
import { isLate, ProjectForm, ProjectMark, tasksOf } from './parts'

type Row = Project & { all: number; done: number; late: number }
const share = (p: Row) => (p.all ? Math.round((p.done / p.all) * 100) : 0)
const Done = ({ of: p }: { of: Row }) => <Progress hideLabel label={tr('{name}, done', { name: p.name })} value={share(p)} detail={tr('{done} of {all} tasks', { done: p.done, all: p.all })} />

const columns: Column<Row>[] = [
  { id: 'name', header: tr('Project'), width: 260, value: (p) => p.name, cell: (p) => <span className="flex items-center gap-3"><Tile id={p.tile} size={32} className="shrink-0 rounded-md" /><TextLink alone to={`/projects/${p.id}`}>{p.name}</TextLink></span> },
  { id: 'state', header: tr('Status'), width: 120, value: (p) => p.state, cell: (p) => <ProjectMark state={p.state} />, filter: 'choice' },
  { id: 'lead', header: tr('Led by'), width: 150, value: (p) => p.lead, filter: 'choice' },
  { id: 'done', header: tr('Tasks done'), width: 180, value: share, cell: (p) => <span className="grid gap-1.5"><span className="text-[0.8125rem] text-ink-2">{p.all ? tr('{done} of {all}', { done: p.done, all: p.all }) : tr('No tasks yet')}</span><Done of={p} /></span> },
  { id: 'late', header: tr('Late'), width: 80, number: true, value: (p) => p.late, cell: (p) => <span className={p.late ? 'text-bad' : 'text-ink-2'}>{p.late}</span> },
  { id: 'due', header: tr('Due'), width: 100, value: (p) => p.due, cell: (p) => day(p.due) },
]

export function Projects() {
  const { can } = useAccess()
  const [making, setMaking] = useState(false)
  const every = tasks.use()
  const rows = projects.use().map((p): Row => {
    const own = tasksOf(p.id, every)
    return { ...p, all: own.length, done: own.filter((t) => t.column === 'done').length, late: p.state === 'Active' ? own.filter(isLate).length : 0 }
  })
  const active = rows.filter((p) => p.state === 'Active').length
  const late = rows.reduce((n, p) => n + p.late, 0)
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{tr('Projects')}</h1>
          <p className="mt-1 text-ink-2">{tr('{active} active. {x}', { active, x: late ? tr('{late} {x} late.', { late, x: late === 1 ? tr('task is') : tr('tasks are') }) : tr('No task is late.') })}</p>
        </div>
        {can('projects', 'add') && <Button onClick={() => setMaking(true)}><PlusIcon aria-hidden />{tr('New project')}</Button>}
      </div>
      <DataTable
        label={tr('Projects')} rows={rows} columns={columns} getId={(p) => p.id} nameRow={(p) => p.name} search={tr('Find a project')} height="roomy" empty={tr('No projects yet. Add the first one.')}
        card={(p) => (
          <>
            <div className="flex items-start gap-3">
              <Tile id={p.tile} size={44} className="shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1"><TextLink alone to={`/projects/${p.id}`} className="block truncate">{p.name}</TextLink><p className="truncate text-ink-2">{p.lead}</p></div>
              <ProjectMark state={p.state} />
            </div>
            <p className="mt-4 mb-2 flex justify-between gap-3 text-[0.8125rem] text-ink-2"><span>{p.all ? tr('{done} of {all} tasks', { done: p.done, all: p.all }) : tr('No tasks yet')}{p.late > 0 && <span className="text-bad">{tr(', {late} late', { late: p.late })}</span>}</span><span>{tr('Due {due}', { due: day(p.due) })}</span></p>
            <Done of={p} />
          </>
        )}
      />
      {making && <ProjectForm close={() => setMaking(false)} />}
    </>
  )
}
