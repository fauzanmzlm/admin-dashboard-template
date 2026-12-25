import { drying, lately, years } from '@/demo/charts'
import { AxisChart } from '@/ui/charts/axes'
import type { Page } from '../types'

export const page: Page = {
  when: 'Turn these on where people explore, such as a sales dashboard. On a page that people only glance at, leave them off.',
  examples: [
    { show: 'Zoom', title: 'Look closer', note: 'Drag over a few weeks. The buttons do the same on a phone or with a keyboard.', wide: true },
    { show: 'MenuOnTop', title: 'Fill the window, or save it', note: 'The three dots open the menu. The picture keeps your colours and font.', wide: true },
    { show: 'Notes', title: 'Notes and a goal', note: 'Say what happened, right where it happened.', wide: true },
    { show: 'Hide', title: 'Hide from the legend', note: 'Every chart with a legend does this by itself. The last one always stays.', wide: true },
  ],
  options: [
    ['zoom', 'Lets people drag over a part to look closer. On AxisChart.', 'off'],
    ['tools', 'The menu to fill the window, and to save a picture or the numbers. On every chart with a table.', 'off'],
    ['notes', 'Marks places along the chart with a few words. On AxisChart.', 'none'],
    ['goal', 'A line to compare against, with its name. On AxisChart.', 'none'],
  ],
}

export function Zoom() {
  return <AxisChart zoom label="Orders each day" data={lately} x="day" bars={[{ key: 'orders', name: 'Orders' }]} />
}

export function MenuOnTop() {
  return <AxisChart tools label="Tiles shipped each month" data={years} x="month" areas={[{ key: 'now', name: '2026' }]} lines={[{ key: 'before', name: '2025', colour: 'var(--ink-3)', dashed: true }]} />
}

export function Notes() {
  return <AxisChart label="Tiles shipped, and why" data={years} x="month" goal={{ value: 50000, name: 'Goal' }} notes={[{ at: years[2]?.month ?? '', text: 'Kiln 2 broke' }, { at: years[8]?.month ?? '', text: 'New kiln' }]} lines={[{ key: 'now', name: 'Tiles' }]} />
}

export function Hide() {
  return <AxisChart label="Drying room, three values" data={drying} x="name" range={[10, 40]} format={(n) => `${n} °C`} lines={[{ key: 'high', name: 'Highest', colour: 'var(--chart-4)' }, { key: 'usual', name: 'Usual', colour: 'var(--chart-1)' }, { key: 'low', name: 'Lowest', colour: 'var(--chart-3)' }]} />
}
