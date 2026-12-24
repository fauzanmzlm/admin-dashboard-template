import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon, BellIcon, GridFourIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, RulerIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Tile, tiles } from '@/demo/tiles'
import { OnOff, Toolbar } from '@/ui/toolbar'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use a toolbar for tools that act on one thing, such as a drawing or a text. Use an on or off button when the effect shows at once and has a name, such as Follow.',
  examples: [
    { show: 'Drawing', title: 'Tools for a drawing', note: 'Turn the tiles, zoom, and show the grid or the size.', wide: true },
    { show: 'Follow', title: 'On and off' },
    { show: 'Several', title: 'A few on and off buttons', note: 'For filters that can be on together.' },
  ],
  states: [
    { name: 'Off', show: <OnOff on={false} onChange={() => {}}>Follow</OnOff> },
    { name: 'Pointed at', like: 'pointed', show: <OnOff on={false} onChange={() => {}}>Follow</OnOff> },
    { name: 'Focused', like: 'focused', show: <OnOff on={false} onChange={() => {}}>Follow</OnOff> },
    { name: 'On', show: <OnOff on onChange={() => {}}>Following</OnOff> },
    { name: 'Disabled', show: <OnOff disabled on={false} onChange={() => {}}>Follow</OnOff> },
  ],
  keys: [[['Tab'], 'Moves into the toolbar, then past it'], [['←', '→'], 'Moves between the tools'], [['Enter', 'Space'], 'Uses the tool']],
  options: [
    ['tools', 'Lists of tools. A line is drawn between the lists.'],
    ['run', 'What a tool does. With on, it gets the new state.'],
    ['on', 'Makes a tool stay pressed.', 'it only runs'],
    ['OnOff', 'One button that stays on or off.'],
  ],
}

export function Drawing() {
  const [turn, setTurn] = useState(0)
  const [size, setSize] = useState(56)
  const [grid, setGrid] = useState(true)
  const [ruler, setRuler] = useState(false)
  return (
    <div className="grid justify-items-center gap-5">
      <Toolbar
        label="Drawing"
        tools={[
          [{ label: 'Turn left', icon: <ArrowCounterClockwiseIcon />, run: () => setTurn(turn - 1) }, { label: 'Turn right', icon: <ArrowClockwiseIcon />, run: () => setTurn(turn + 1) }],
          [{ label: 'Smaller', icon: <MagnifyingGlassMinusIcon />, disabled: size <= 40, run: () => setSize(size - 8) }, { label: 'Larger', icon: <MagnifyingGlassPlusIcon />, disabled: size >= 72, run: () => setSize(size + 8) }],
          [{ label: 'Show the grid', icon: <GridFourIcon />, on: grid, run: setGrid }, { label: 'Show the size', icon: <RulerIcon />, on: ruler, run: setRuler }],
        ]}
      />
      <div>
        <div className={grid ? 'grid grid-cols-4 gap-0.5' : 'grid grid-cols-4'} style={{ background: grid ? undefined : tiles.alfama.ground }}>
          {Array.from({ length: 12 }, (_, i) => <Tile key={i} id="alfama" size={size} turn={turn + (i % 2) + Math.floor(i / 4)} className="block" />)}
        </div>
        <p className="mt-2 min-h-5 text-center text-ink-2">{ruler && '60 by 45 cm'}</p>
      </div>
    </div>
  )
}

export function Follow() {
  const [on, setOn] = useState(false)
  return <OnOff on={on} onChange={setOn} icon={<BellIcon aria-hidden weight={on ? 'fill' : 'regular'} />}>{on ? 'Following kiln 2' : 'Follow kiln 2'}</OnOff>
}

export function Several() {
  const [on, setOn] = useState(['Unpaid'])
  return (
    <div role="group" aria-label="Show only" className="flex flex-wrap gap-2">
      {['Unpaid', 'Late', 'Over €5,000'].map((f) => <OnOff key={f} on={on.includes(f)} onChange={(now) => setOn(now ? [...on, f] : on.filter((x) => x !== f))}>{f}</OnOff>)}
    </div>
  )
}
