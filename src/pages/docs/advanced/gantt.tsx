import { useState } from 'react'
import { today } from '@/demo/data'
import { shortDate } from '@/lib/dates'
import { Gantt, type GanttTask } from '@/ui/gantt'
import { Segments } from '@/ui/segments'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when tasks take days or weeks and some have to wait for others. If nothing waits for anything, a list sorted by date is easier to read.',
  examples: [{ show: 'Kiln', title: 'A new lining for the kiln', note: 'Drag a bar to move it, or its end to give it more time. Alt and the arrow keys do the same, and Shift as well changes the end. A line turns red when a task starts too early.', wide: true }],
  options: [
    ['tasks', 'Each has an id, a name, from and to as days, and after with the ids it waits for. Colour is up to you.'],
    ['today', 'The day with the line, in sight when it opens.'],
    ['zoom', 'Every day, or a row of weeks for long plans.', 'days'],
    ['onOpen', 'Someone pressed a bar.'],
    ['onChange', 'Someone gave a task other days. Without it, bars stay put.'],
    ['note', 'A line under each name, such as who does it.', 'nothing'],
  ],
}

const start: GanttTask[] = [
  { id: 'a', name: 'Choose a builder', from: '2026-12-18', to: '2026-12-23', after: [] },
  { id: 'b', name: 'Move the firings', from: '2026-12-22', to: '2027-01-02', after: [], colour: 'var(--chart-2)' },
  { id: 'c', name: 'Take out the lining', from: '2027-01-04', to: '2027-01-06', after: ['a', 'b'] },
  { id: 'd', name: 'Build the new one', from: '2027-01-06', to: '2027-01-13', after: ['c'] },
  { id: 'e', name: 'Test firing', from: '2027-01-14', to: '2027-01-16', after: ['d'], colour: 'var(--chart-3)' },
]

export function Kiln() {
  const [tasks, setTasks] = useState(start)
  const [zoom, setZoom] = useState<'days' | 'weeks'>('days')
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] justify-items-start gap-3">
      <Segments label="Look at" value={zoom} onChange={setZoom} options={[{ value: 'days', label: 'Days' }, { value: 'weeks', label: 'Weeks' }]} />
      <Gantt
        label="Plan for the kiln" tasks={tasks} today={today} zoom={zoom}
        onOpen={(t) => toast(t.name, { detail: `${shortDate(t.from)} to ${shortDate(t.to)}` })}
        onChange={(task, days) => setTasks(tasks.map((t) => (t.id === task.id ? { ...t, ...days } : t)))}
      />
    </div>
  )
}
