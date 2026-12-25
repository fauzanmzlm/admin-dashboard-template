import { FireIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Firing, now } from '@/demo/data'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { clock, hhmm } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { Dialog, DialogClose } from '@/ui/dialog'
import { Select } from '@/ui/select'
import { freeStarts, kilns } from './schedule'

export function BookFiring({ firings, add, disabled }: { firings: Firing[]; add: (f: Firing) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  const [tile, setTile] = useState<TileId>('plain')
  const [kiln, setKiln] = useState('2')
  const [wanted, setWanted] = useState<string>()

  const hours = tiles[tile].hours
  const starts = freeStarts(firings, Number(kiln), hours, now)
  const start = starts.find((s) => String(s) === wanted) ?? starts[0]

  const save = () => {
    if (start === undefined) return
    add({ id: `f${Date.now()}`, kiln: Number(kiln), tile, start, end: start + hours })
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button disabled={disabled}><FireIcon aria-hidden /> {tr('Schedule firing')}</Button>}
      title={tr('Schedule firing')}
      intro={tr('Pick a tile and a kiln. Only times that fit before midnight are offered.')}
      actions={
        <>
          <DialogClose render={<Button look="secondary" />}>{tr('Keep as is')}</DialogClose>
          <Button disabled={start === undefined} onClick={save}>{tr('Schedule firing')}</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Select className="col-span-2" label={tr('Tile')} value={tile} onChange={setTile} options={tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={18} className="rounded-xs" /> }))} />
        <Select label={tr('Kiln')} value={kiln} onChange={setKiln} options={kilns.map((k) => ({ value: String(k), label: tr('Kiln {k}', { k }) }))} />
        <Select
          label={tr('Start')}
          value={start === undefined ? 'none' : String(start)}
          onChange={setWanted}
          disabled={!starts.length}
          options={starts.length ? starts.map((s) => ({ value: String(s), label: clock(s) })) : [{ value: 'none', label: tr('No time left') }]}
        />
      </div>
      <p className="mt-4 text-ink-2" aria-live="polite">
        {start === undefined
          ? tr('{name} needs {hours} hours, and kiln {kiln} has no gap that long today.', { name: tiles[tile].name, hours: hhmm(hours), kiln })
          : tr('Ready at {start}, after peaking at {heat} °C.', { start: clock(start + hours), heat: tiles[tile].heat })}
      </p>
    </Dialog>
  )
}
