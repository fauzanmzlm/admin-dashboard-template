import { useState } from 'react'
import type { Task } from '@/demo/widgets'
import { cx } from '@/lib/cx'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Fetched } from '@/ui/fetched'
import { TextField } from '@/ui/field'
import { Panel } from '@/ui/panel'
import { toast } from '@/ui/toast'

const today = '2026-12-24'

function List({ start }: { start: Task[] }) {
  const [tasks, setTasks] = useState(start)
  const [title, setTitle] = useState('')
  const left = tasks.filter((t) => !t.done).length

  const flip = (id: string, done: boolean) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, done } : t)))
  const add = () => {
    const words = title.trim()
    if (!words) return
    const id = `new-${Date.now()}`
    setTasks((all) => [...all, { id, title: words, due: today }])
    setTitle('')
    toast(tr('Task added'), { undo: () => setTasks((all) => all.filter((t) => t.id !== id)) })
  }

  return (
    <>
      <p aria-live="polite" className="-mt-2 text-ink-2">{left ? tr('{left} of {n} left', { left, n: tasks.length }) : tr('All done')}</p>
      <ul className="mt-2 divide-y divide-line">
        {tasks.map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-4 py-2.5">
            <Checkbox checked={!!t.done} onCheckedChange={(done) => flip(t.id, done)}>
              <span className={cx(t.done && 'text-ink-3 line-through')}>{t.title}</span>
            </Checkbox>
            <span className="shrink-0 text-[0.8125rem] text-ink-2">{t.due === today ? tr('Today') : day(t.due)}</span>
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <TextField hideLabel label={tr('New task')} placeholder={tr('New task for today')} className="flex-1" value={title} onValueChange={setTitle} />
        <Button type="submit" look="secondary" className="h-10">{tr('Add')}</Button>
      </form>
    </>
  )
}

export function Tasks() {
  return (
    <Panel title={tr('My tasks')} className="h-full">
      <Fetched path="/tasks" what={tr('The task list')} empty={tr('Tasks you add show up here.')} className="h-72">
        {(tasks) => <List start={tasks} />}
      </Fetched>
    </Panel>
  )
}
