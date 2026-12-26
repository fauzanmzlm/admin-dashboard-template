import { ListIcon, MapTrifoldIcon, SquaresFourIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { Segments } from '@/ui/segments'
import { oneOf } from '../keys'
import { flag, type Page, pick, props } from '../types'

const views = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }] as const
function Try(v: { size?: 'small' | 'medium'; wide?: boolean; disabled?: boolean }) {
  const [view, setView] = useState<string>('week')
  return <div className={v.wide ? 'w-full max-w-sm' : undefined}><Segments label="View" value={view} onChange={setView} options={[...views]} {...v} /></div>
}

export const page: Page = {
  when: 'Use it for two to five ways to see the same thing. If each choice shows different content, use tabs. If nothing changes until people save, use a radio.',
  bench: {
    controls: [pick('size', 'Size', ['small', 'medium'], 'medium'), flag('wide', 'Whole width'), flag('disabled', 'Disabled')],
    show: (v) => <Try {...v} />,
    code: (v) => `<Segments\n  label="View"\n  value={view}\n  onChange={setView}\n  options={[\n    { value: 'day', label: 'Day' },\n    { value: 'week', label: 'Week' },\n    { value: 'month', label: 'Month' },\n  ]}${props(v, { size: 'medium' }).replaceAll(' ', '\n  ')}\n/>`,
  },
  examples: [
    { show: 'GridOrList', title: 'Only icons', note: 'Screen readers still hear the names, and the pointer shows them.', wide: true },
    { show: 'WithIcons', title: 'With icons' },
    { show: 'Range', title: 'Beside a figure', note: 'Small, for the corner of a card.' },
  ],
  states: [
    { name: 'Normal', show: <Segments label="View" value="week" onChange={() => {}} options={[...views]} /> },
    { name: 'Pointed at', like: 'pointed', show: <Segments label="View" value="week" onChange={() => {}} options={[...views]} /> },
    { name: 'Small', show: <Segments size="small" label="View" value="week" onChange={() => {}} options={[...views]} /> },
    { name: 'Disabled', show: <Segments disabled label="View" value="week" onChange={() => {}} options={[...views]} /> },
  ],
  keys: oneOf,
  options: [
    ['label', 'Says what changes. Only screen readers use it.'],
    ['options', 'Two to five, each with a value, a label and an optional icon.'],
    ['icons', 'Shows only the icons.', 'the labels show too'],
    ['wide', 'Takes the whole width, in equal parts.', 'as wide as its words'],
    ['size', 'small or medium.', 'medium'],
  ],
}

export function GridOrList() {
  const [view, setView] = useState('grid')
  const shown: TileId[] = ['kinta', 'kenanga', 'sireh', 'telaga']
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between"><p className="font-[560]">Tiles</p><Segments icons label="Show as" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid', icon: <SquaresFourIcon /> }, { value: 'list', label: 'List', icon: <ListIcon /> }]} /></div>
      <ul className={view === 'grid' ? 'grid grid-cols-2 gap-3 sm:grid-cols-4' : 'grid divide-y divide-line'}>
        {shown.map((id) => <li key={id} className={view === 'grid' ? 'grid gap-2' : 'flex items-center gap-3 py-2'}><Tile id={id} className={view === 'grid' ? 'w-full rounded-lg' : 'size-8 rounded-md'} />{tiles[id].name}</li>)}
      </ul>
    </div>
  )
}

export function WithIcons() {
  const [view, setView] = useState('list')
  return <Segments label="Showrooms" value={view} onChange={setView} options={[{ value: 'list', label: 'List', icon: <ListIcon aria-hidden /> }, { value: 'map', label: 'Map', icon: <MapTrifoldIcon aria-hidden /> }]} />
}

export function Range() {
  const [range, setRange] = useState('month')
  const sold: Record<string, string> = { week: 'RM18,240', month: 'RM84,910', year: 'RM912,300' }
  return (
    <div className="w-full max-w-xs rounded-xl p-5 ring-1 ring-line">
      <div className="flex items-center justify-between gap-3"><p className="text-ink-2">Sold</p><Segments size="small" label="Period" value={range} onChange={setRange} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} /></div>
      <p className="mt-3 text-2xl font-[540] tracking-tight">{sold[range]}</p>
    </div>
  )
}
