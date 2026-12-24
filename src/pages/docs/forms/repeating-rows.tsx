import { useState } from 'react'
import { type TileId, tileIds, tiles } from '@/demo/tiles'
import { price } from '@/lib/format'
import { TextField } from '@/ui/field'
import { RowsField } from '@/ui/rows-field'
import { Select } from '@/ui/select'
import { Stepper } from '@/ui/stepper'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for a list people build while they fill in the form, such as order lines or people to contact. For more than about ten rows, use an editable table.',
  examples: [
    { show: 'OrderLines', title: 'Order lines', note: 'The keyboard goes to the new row, and a removed row can be brought back.', wide: true },
    { show: 'Links', title: 'One field each', note: 'Up to four, and all of them can go.' },
    { show: 'Contacts', title: 'People to call', note: 'At least one has to stay.' },
  ],
  keys: [[['Tab'], 'Moves through the fields, then to the remove button'], [['Enter', 'Space'], 'Adds or removes a row']],
  options: [
    ['rows, onChange', 'The rows. Each needs its own id.'],
    ['one', 'What a row is called, such as “line”.'],
    ['blank', 'Makes an empty row.'],
    ['min, max', 'The fewest and the most rows.', '1 and 20'],
    ['children', 'Draws the fields of a row, and gets a function to change it.'],
  ],
}

type Line = { id: string; tile: TileId; boxes: number }

export function OrderLines() {
  const [lines, setLines] = useState<Line[]>([{ id: 'a', tile: 'alfama', boxes: 4 }, { id: 'b', tile: 'tejo', boxes: 2 }])
  const total = lines.reduce((sum, l) => sum + l.boxes * 25 * tiles[l.tile].price, 0)
  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <RowsField<Line> label="Order lines" one="line" rows={lines} onChange={setLines} blank={() => ({ id: crypto.randomUUID(), tile: 'belem', boxes: 1 })}>
        {(line, set, at) => (
          <div className="flex gap-2">
            <Select hideLabel={at > 0} className="min-w-0 flex-1" label="Tile" value={line.tile} onChange={(tile) => set({ tile })} options={tileIds.map((id) => ({ value: id, label: tiles[id].name }))} />
            <Stepper hideLabel={at > 0} label="Boxes" value={line.boxes} onChange={(boxes) => set({ boxes })} />
          </div>
        )}
      </RowsField>
      <p className="flex justify-between border-t border-line pt-4 font-[560]"><span>Total, 25 tiles in a box</span>{price(total)}</p>
    </div>
  )
}

export function Links() {
  const [links, setLinks] = useState([{ id: 'a', url: '' }])
  return (
    <div className="w-full max-w-sm">
      <RowsField label="Links to your work" one="link" min={0} max={4} rows={links} onChange={setLinks} blank={() => ({ id: crypto.randomUUID(), url: '' })}>
        {(link, set, at) => <TextField label={`Link ${at + 1}`} type="url" placeholder="https://" autoComplete="off" value={link.url} onValueChange={(url) => set({ url })} />}
      </RowsField>
    </div>
  )
}

export function Contacts() {
  const [people, setPeople] = useState([{ id: 'a', name: 'Ade Oduya', phone: '' }])
  return (
    <div className="w-full max-w-md">
      <RowsField label="People to call" one="person" max={3} rows={people} onChange={setPeople} blank={() => ({ id: crypto.randomUUID(), name: '', phone: '' })}>
        {(person, set, at) => (
          <div className="grid grid-cols-2 gap-2">
            <TextField hideLabel={at > 0} label="Name" autoComplete="off" value={person.name} onValueChange={(name) => set({ name })} />
            <TextField hideLabel={at > 0} label="Phone" type="tel" autoComplete="off" value={person.phone} onValueChange={(phone) => set({ phone })} />
          </div>
        )}
      </RowsField>
    </div>
  )
}
