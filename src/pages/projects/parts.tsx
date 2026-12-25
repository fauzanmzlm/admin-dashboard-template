import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { me } from '@/brand'
import { today } from '@/demo/data'
import { demoNow } from '@/demo/documents'
import { type Project, projects, type ProjectState, type Remark, type Stage, stages, type Task, tasks, type Urgency, urgencies } from '@/demo/projects'
import { working } from '@/demo/team'
import { type TileId, tileIds, tiles, Tile } from '@/demo/tiles'
import { addDays } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { clashes, type Linked } from '@/lib/projects'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { DateField } from '@/ui/date-field'
import { Dialog } from '@/ui/dialog'
import { TextArea, TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'

export const stageOf = (id: string) => stages.find((s) => s.id === id) ?? { id, name: id, colour: 'var(--edge)' }
export const isLate = (t: Task) => t.column !== 'done' && t.to < today
export const nobody = tr('Nobody yet')
export const tasksOf = (project: string, all: Task[]) => all.filter((t) => t.project === project)

export const StageMark = ({ stage }: { stage: string }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap"><i aria-hidden className="size-2.5 rounded-full" style={{ background: stageOf(stage).colour }} />{stageOf(stage).name}</span>
)
const tones: Record<ProjectState, 'good' | 'warn' | 'plain'> = { Active: 'good', Paused: 'warn', Finished: 'plain' }
export const ProjectMark = ({ state }: { state: ProjectState }) => <Badge dot tone={tones[state]}>{tr(state)}</Badge>

const log = (text: string): Remark => ({ id: crypto.randomUUID(), who: me.name, at: demoNow().toISOString(), text, log: true })
export const remark = (text: string): Remark => ({ ...log(text), log: undefined })

/** Changes tasks, and gives back a way to undo it. */
export function edit(ids: string[], part: Partial<Task> | ((t: Task) => Partial<Task>), note?: string) {
  const before = new Map(tasks.get().filter((t) => ids.includes(t.id)).map((t) => [t.id, t]))
  tasks.set((all) => all.map((t) => (before.has(t.id) ? { ...t, ...(typeof part === 'function' ? part(t) : part), ...(note && { remarks: [...t.remarks, log(note)] }) } : t)))
  return () => tasks.set((all) => all.map((t) => before.get(t.id) ?? t))
}
export function toStage(list: Task[], stage: Stage) {
  const some = list.filter((t) => t.column !== stage)
  const name = stageOf(stage).name
  if (!some.length) return toast(tr('Already in {name}', { name }))
  const undo = edit(some.map((t) => t.id), { column: stage }, tr('moved it to {name}', { name }))
  toast(some.length === 1 ? tr('{name} is now in {name2}', { name: some[0]?.name, name2: name }) : tr('{n} tasks are now in {name}', { n: some.length, name }), { undo })
}
export function giveTo(list: Task[], who?: string) {
  const undo = edit(list.map((t) => t.id), { who }, who ? tr('gave it to {who}', { who }) : tr('took the name off'))
  toast(list.length === 1 ? `${list[0]?.name} ${who ? tr('is now with {who}', { who }) : tr('has nobody now')}` : tr('{n} tasks {x}', { n: list.length, x: who ? tr('are now with {who}', { who }) : tr('have nobody now') }), { undo })
}
export function plan(task: Task, days: { from: string; to: string }) {
  const undo = edit([task.id], days)
  const all = tasks.get()
  const next = all.find((t) => t.id === task.id) as Linked
  const early = clashes(next, all)[0]
  const pushed = all.find((t) => t.after.includes(task.id) && t.from <= days.to)
  toast(tr('{name} moved', { name: task.name }), { undo, detail: early ? tr('It now starts before {name} is finished.', { name: early.name }) : pushed ? tr('{name} now starts before it is finished.', { name: pushed.name }) : undefined })
}
export function remove(list: Task[]) {
  const before = tasks.get()
  const ids = new Set(list.map((t) => t.id))
  tasks.set((all) => all.filter((t) => !ids.has(t.id)).map((t) => (t.after.some((a) => ids.has(a)) ? { ...t, after: t.after.filter((a) => !ids.has(a)) } : t)))
  toast(list.length === 1 ? tr('{name} deleted', { name: list[0]?.name }) : tr('{n} tasks deleted', { n: list.length }), { undo: () => tasks.set(() => before) })
}

/** Everyone who can be given work, and whoever has it now even if they left since. */
export const peopleFor = (who?: string) => [...new Set([...working().map((p) => p.name), ...(who ? [who] : [])])]
export const whoOptions = (who?: string) => [{ value: nobody, label: nobody }, ...peopleFor(who).map((p) => ({ value: p, label: p }))]

const buttons = (close: () => void, word: string) => <div className="mt-2 flex justify-end gap-2"><Button look="secondary" onClick={close}>{tr('Cancel')}</Button><Button type="submit">{word}</Button></div>

/** Adds a task, or changes its name and description. */
export function TaskForm({ project, task, stage = 'planned', close }: { project: Project; task?: Task; stage?: Stage; close: () => void }) {
  const [name, setName] = useState(task?.name ?? '')
  const [about, setAbout] = useState(task?.about ?? '')
  const [who, setWho] = useState(nobody)
  const [urgency, setUrgency] = useState<Urgency>('Normal')
  const [from, setFrom] = useState<string | undefined>(today)
  const [to, setTo] = useState<string | undefined>(addDays(today, 7))
  const [tried, setTried] = useState(false)
  const wrong = { name: name.trim() ? undefined : tr('Give the task a name.'), from: from ? undefined : 'Choose a day.', to: !to ? 'Choose a day.' : from && to < from ? 'This is before the start.' : undefined }
  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (wrong.name || (!task && (wrong.from || wrong.to)) || !from || !to) return
    if (task) edit([task.id], { name: name.trim(), about: about.trim() })
    else {
      // Counts on from the highest number, so a deleted number never comes back for something else.
      const last = Math.max(0, ...tasksOf(project.id, tasks.get()).map((t) => Number(t.id.split('-').pop())))
      const id = `${project.code}-${last + 1}`
      tasks.set((all) => [...all, { id, project: project.id, name: name.trim(), about: about.trim(), column: stage, who: who === nobody ? undefined : who, urgency, from, to, after: [], steps: [], files: [], remarks: [log('added this task')] }])
      toast(tr('{name} added', { name: name.trim() }), { undo: () => tasks.set((all) => all.filter((t) => t.id !== id)) })
    }
    close()
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()} title={task ? tr('Change task') : tr('New task in {name}', { name: stageOf(stage).name })} size="medium">
      <form noValidate onSubmit={save} className="grid gap-4 pb-1">
        <TextField label={tr('Name')} autoComplete="off" placeholder={tr('Glaze the test pieces')} value={name} onValueChange={setName} error={tried ? wrong.name : undefined} />
        <TextArea label={tr('Description')} mark="optional" rows={task ? 6 : 3} value={about} onChange={setAbout} />
        {!task && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label={tr('Who does it')} value={who} onChange={setWho} options={whoOptions()} />
            <Select label={tr('Urgency')} value={urgency} onChange={setUrgency} options={urgencies.map((u) => ({ value: u, label: tr(u) }))} />
            <DateField label={tr('Start')} today={today} value={from} onChange={setFrom} error={tried ? wrong.from : undefined} />
            <DateField label={tr('Due')} today={today} value={to} onChange={setTo} error={tried ? wrong.to : undefined} />
          </div>
        )}
        {buttons(close, task ? tr('Save') : tr('Add task'))}
      </form>
    </Dialog>
  )
}

const codeFor = (name: string) => {
  const words = name.normalize('NFD').replace(/[^\p{L}\s]/gu, '').toUpperCase().split(/\s+/).filter(Boolean)
  const base = (words.length > 1 ? words.slice(0, 2).map((w) => w[0]).join('') : words[0]?.slice(0, 2)) || 'PR'
  const taken = new Set(projects.get().map((p) => p.code))
  let code = base
  for (let i = 2; taken.has(code); i++) code = `${base}${i}`
  return code
}

export function ProjectForm({ project, close }: { project?: Project; close: () => void }) {
  const go = useNavigate()
  const [name, setName] = useState(project?.name ?? '')
  const [about, setAbout] = useState(project?.about ?? '')
  const [lead, setLead] = useState(project?.lead ?? me.name)
  const [due, setDue] = useState<string | undefined>(project?.due)
  const [tile, setTile] = useState<TileId>(project?.tile ?? 'alfama')
  const [tried, setTried] = useState(false)
  const same = projects.get().some((p) => p.id !== project?.id && p.name.toLowerCase() === name.trim().toLowerCase())
  const wrong = { name: !name.trim() ? tr('Give the project a name.') : same ? tr('You already have a project with this name.') : undefined, due: due ? undefined : tr('Choose a day.') }
  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (wrong.name || !due) return
    const words = { name: name.trim(), about: about.trim(), lead, due, tile }
    if (project) projects.set((all) => all.map((p) => (p.id === project.id ? { ...p, ...words } : p)))
    else {
      const id = crypto.randomUUID().slice(0, 8)
      projects.set((all) => [{ id, code: codeFor(words.name), state: 'Active', ...words }, ...all])
      void go(`/projects/${id}`)
      toast(tr('{name} added', { name: words.name }))
    }
    close()
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()} title={project ? tr('Change project') : tr('New project')} size="medium">
      <form noValidate onSubmit={save} className="grid gap-4 pb-1">
        <TextField label={tr('Name')} autoComplete="off" placeholder={tr('Floor for the town library')} value={name} onValueChange={setName} error={tried ? wrong.name : undefined} />
        <TextArea label={tr('What it is about')} mark="optional" rows={2} value={about} onChange={setAbout} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label={tr('Who leads it')} value={lead} onChange={setLead} options={peopleFor(lead).map((p) => ({ value: p, label: p }))} />
          <DateField label={tr('Due')} today={today} value={due} onChange={setDue} error={tried ? wrong.due : undefined} />
          <Select label={tr('Tile')} value={tile} onChange={setTile} options={tileIds.map((t) => ({ value: t, label: tiles[t].name, art: <Tile id={t} size={20} className="rounded-sm" /> }))} />
        </div>
        {buttons(close, project ? tr('Save') : tr('Add project'))}
      </form>
    </Dialog>
  )
}
