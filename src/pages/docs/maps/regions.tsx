import { useState } from 'react'
import europe from '@/demo/maps/europe-wide.json'
import world from '@/demo/maps/world.json'
import { countries } from '@/demo/widgets'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { place } from '@/lib/place'
import { CountryMap } from '@/ui/map'
import { ZoomMap } from '@/ui/zoom-map'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to compare whole countries. Large countries look more important than they are, so list the numbers beside the map.',
  examples: [
    { show: 'World', title: 'The world in steps', note: 'Four steps are easier to match with the key than a smooth scale.', wide: true },
    { show: 'Market', title: 'Picking countries', note: 'Choose where you deliver. The map follows.', wide: true },
  ],
  options: [['colour', 'Gets the name of a country and returns a colour.', 'grey'], ['onPoint', 'Tells you which country the pointer is on.', 'nothing happens']],
}

const steps = [{ from: 1, share: 28, name: '1 to 49' }, { from: 50, share: 50, name: '50 to 199' }, { from: 200, share: 75, name: '200 to 399' }, { from: 400, share: 100, name: '400 or more' }]
const paint = (share: number) => `color-mix(in oklab, var(--chart-1) ${share}%, var(--panel))`

export function World() {
  const [focus, setFocus] = useState<string>()
  const found = countries.find((c) => c.name === focus)
  return (
    <div className="grid w-full items-center gap-6 lg:grid-cols-[minmax(0,1fr)_14rem]">
      <div>
        <CountryMap
          map={world}
          label="World map, darker where there were more orders in 2026"
          onPoint={setFocus}
          colour={(name) => {
            const orders = countries.find((c) => c.name === name)?.year ?? 0
            const step = steps.findLast((s) => orders >= s.from)
            return step && paint(step.share)
          }}
        />
        <p className="mt-2 min-h-5 text-ink-2">{focus ? `${found?.short ?? focus}: ${found ? `${count(found.year)} orders` : 'no orders yet'}` : 'Point at a country to read it.'}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-ink-2">{steps.map((s) => <li key={s.name} className="flex items-center gap-1.5"><i aria-hidden className="size-3 rounded-xs" style={{ background: paint(s.share) }} />{s.name}</li>)}</ul>
      </div>
      <ol>{[...countries].sort((a, b) => b.year - a.year).map((c) => <li key={c.name} onPointerEnter={() => setFocus(c.name)} onPointerLeave={() => setFocus(undefined)} className={cx('flex justify-between gap-3 rounded-lg px-2 py-1.5', focus === c.name && 'bg-fill')}><span>{c.short ?? c.name}</span><span className="font-[560]">{count(c.year)}</span></li>)}</ol>
    </div>
  )
}

const choices = ['Portugal', 'Spain', 'France', 'United Kingdom', 'Ireland', 'Belgium', 'Netherlands', 'Germany', 'Denmark', 'Sweden']

export function Market() {
  const [on, setOn] = useState(['Portugal', 'Spain', 'France', 'United Kingdom', 'Netherlands', 'Sweden'])
  return (
    <div className="w-full">
      <div role="group" aria-label="Countries you deliver to" className="mb-4 flex flex-wrap gap-2">
        {choices.map((c) => {
          const active = on.includes(c)
          return <button key={c} type="button" aria-pressed={active} onClick={() => setOn(active ? on.filter((o) => o !== c) : [...on, c])} className={cx('h-9 rounded-lg px-3 font-[450] ring-1 ring-inset', active ? 'bg-act text-on-act ring-act' : 'ring-line hover:bg-fill')}>{c}</button>
        })}
      </div>
      <ZoomMap map={europe} label={`Delivering to ${on.length} countries`} fit={[place(-9, 37), place(20, 61)]} colour={(name) => (on.includes(name) ? paint(55) : undefined)} />
    </div>
  )
}
