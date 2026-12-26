import { ArrowLeftIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { price } from '@/lib/format'
import { morph } from '@/lib/motion'
import { Button } from '@/ui/button'
import { SaveButton } from '@/ui/save-button'
import { Segments } from '@/ui/segments'
import { Tabs } from '@/ui/tabs'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when one thing becomes another: a card opens into its page, or a button shows how its own work went. If the two have nothing in common, just swap them.',
  examples: [
    { show: 'Shelf', title: 'A card that grows into its page', note: 'Press a tile, then go back. In a browser that can’t do this yet, the page simply changes.' },
    { show: 'Saving', title: 'A button that says how it went' },
    { show: 'Markers', title: 'A marker that slides across', note: 'Tabs and the view switch do this by themselves.' },
  ],
  options: [
    ['morph(change)', 'Runs a change to the page as one movement.'],
    ['viewTransitionName', 'A style. Give the small and the large one the same name, and use each name once on a page.', 'it changes at once'],
    ['SaveButton', 'Takes onSave, which returns a promise. If it fails, the button offers to try again.'],
  ],
}

const words: Partial<Record<TileId, string>> = {
  kinta: 'Two arcs that join into waves or rings, depending on how you turn them.',
  kenanga: 'An eight-point star in ochre, glazed twice for a deep blue ground.',
  sireh: 'A single leaf. Lay four together and they open like a flower.',
}

export function Shelf() {
  const [open, setOpen] = useState<TileId>()
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<TileId>(undefined)
  // The keyboard goes along: into the page, and back to the card it came from.
  useEffect(() => {
    if (open) box.current?.querySelector('button')?.focus({ preventScroll: true })
    else if (last.current) box.current?.querySelector<HTMLElement>(`[data-tile=${last.current}]`)?.focus({ preventScroll: true })
    last.current = open
  }, [open])
  return (
    <div ref={box} className="min-h-80 w-full">
      {open ? (
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-[18rem_minmax(0,1fr)]">
          <div className="self-start overflow-hidden rounded-2xl" style={{ viewTransitionName: `tile-${open}` }}><Tile id={open} className="block w-full" /></div>
          <div>
            <Button look="quiet" size="small" className="-ms-2.5" onClick={() => morph(() => setOpen(undefined))}><ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" />All tiles</Button>
            <h3 className="mt-3 text-xl font-[560] tracking-tight">{tiles[open].name}</h3>
            <p className="mt-1">{price(tiles[open].price)} each</p>
            <p className="mt-4 max-w-prose text-ink-2">{words[open]}</p>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-4 sm:gap-6">
          {(Object.keys(words) as TileId[]).map((id) => (
            <li key={id}><button type="button" data-tile={id} onClick={() => morph(() => setOpen(id))} className="w-full rounded-xl text-start"><span className="block overflow-hidden rounded-xl" style={{ viewTransitionName: `tile-${id}` }}><Tile id={id} className="block w-full" /></span><span className="mt-2 block font-[560]">{tiles[id].name}</span></button></li>
          ))}
        </ul>
      )}
    </div>
  )
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

export function Saving() {
  const tries = useRef(0)
  const flaky = async () => {
    await wait(900)
    if (tries.current++ % 2 === 0) throw new Error('No connection')
  }
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <SaveButton onSave={() => wait(1100)}>Save changes</SaveButton>
      <SaveButton look="secondary" onSave={flaky}>Save, and let it fail</SaveButton>
    </div>
  )
}

export function Markers() {
  const [view, setView] = useState('week')
  return (
    <div className="grid w-full max-w-md justify-items-center gap-8">
      <Segments label="View" value={view} onChange={setView} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} />
      <div className="w-full"><Tabs label="Order" tabs={[{ value: 'items', label: 'Items', panel: <p>1,240 Kinta arc</p> }, { value: 'delivery', label: 'Delivery', panel: <p>Leaves on 29 December</p> }, { value: 'invoice', label: 'Invoice', panel: <p>Paid in full</p> }]} /></div>
    </div>
  )
}
