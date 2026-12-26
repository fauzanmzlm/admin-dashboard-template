import { useState } from 'react'
import { today } from '@/demo/data'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { type Binned, Bin } from '@/ui/bin'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for things that are hard to make again, such as products, files or customers. For small things, a message with Undo is enough.',
  examples: [{ show: 'Samples', title: 'Deleted samples', note: 'The days turn red when little time is left. Deleting for good always asks first. The Products page has a bin like this.', wide: true }],
  options: [
    ['rows', 'What was deleted, each with the day in "binned".'],
    ['keep', 'How many days things stay. Your server clears them when the time is up.'],
    ['columns', 'What people know a thing by. The date, the days left and the buttons come after.'],
    ['onBack', 'Gets the rows to put back.'],
    ['onErase', 'Gets the rows to delete for good, after people say yes.'],
  ],
}

type Sample = { id: string; tile: TileId; who: string }

export function Samples() {
  const [rows, setRows] = useState<Binned<Sample>[]>([
    { id: 's1', tile: 'kinta', who: 'Farah Idris', binned: '2026-12-22' },
    { id: 's2', tile: 'plain', who: 'Daniel Lim', binned: '2026-12-09' },
    { id: 's3', tile: 'kenanga', who: 'Zulaikha Noor', binned: '2026-11-26' },
  ])
  const out = (list: Sample[], said: string) => {
    setRows(rows.filter((r) => !list.some((x) => x.id === r.id)))
    toast(list.length === 1 && list[0] ? `${tiles[list[0].tile].name} sample ${said}` : `${list.length} samples ${said}`)
  }
  return (
    <Bin
      names={['sample', 'samples']} rows={rows} getId={(r) => r.id} nameOf={(r) => `the ${tiles[r.tile].name} sample`} keep={30} today={today}
      columns={[
        { id: 'tile', header: 'Sample', width: 170, value: (r) => tiles[r.tile].name, cell: (r) => <span className="flex items-center gap-3 font-[560]"><Tile id={r.tile} size={28} className="shrink-0 rounded-[5px]" />{tiles[r.tile].name}</span> },
        { id: 'who', header: 'Deleted by', width: 150, value: (r) => r.who },
      ]}
      onBack={(list) => out(list, 'put back')} onErase={(list) => out(list, 'deleted for good')}
    />
  )
}
