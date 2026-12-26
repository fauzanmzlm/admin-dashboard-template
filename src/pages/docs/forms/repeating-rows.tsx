import { useState } from 'react'
import { type TileId, tileIds, tiles } from '@/demo/tiles'
import { price } from '@/lib/format'
import { Button } from '@/ui/button'
import { TextArea, TextField } from '@/ui/field'
import { RowsField } from '@/ui/rows-field'
import { Select } from '@/ui/select'
import { Stepper } from '@/ui/stepper'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for a list people build while they fill in the form, such as order lines or people to contact. For more than about ten rows, use an editable table.',
  examples: [
    { show: 'OrderLines', title: 'Order lines', note: 'The keyboard goes to the new row, and a removed row can be brought back.', wide: true },
    { show: 'Links', title: 'One field each', note: 'Up to four, and all of them can go.' },
    { show: 'Contacts', title: 'People to call', note: 'At least one has to stay.' },
    { show: 'Steps', title: 'Cards to fold, copy and put in order', note: 'Drag by the dots, or press space on them and use the arrow keys. Save it to see what is missing.', wide: true },
    { show: 'Prices', title: 'As a table', note: 'One heading for all rows. It scrolls sideways on a phone.', wide: true },
  ],
  keys: [[['Tab'], 'Moves through the fields, then to the remove button'], [['Enter', 'Space'], 'Adds or removes a row'], [['Space'], 'On the dots, picks a row up or drops it'], [['↑', '↓'], 'Moves the row that is picked up']],
  options: [
    ['rows, onChange', 'The rows. Each needs its own id.'],
    ['one', 'What a row is called, such as “line”.'],
    ['blank', 'Makes an empty row.'],
    ['min, max', 'The fewest and the most rows.', '1 and 20'],
    ['look', 'plain, cards or table. A table needs heads: a name and a width for each column.', 'plain'],
    ['move', 'Lets people put the rows in order.'],
    ['copy', 'Adds a button that copies a row. Pass a function to change something in the copy.'],
    ['fold, nameOf', 'Lets people fold a card down to its name. Start open or closed.'],
    ['wrong', 'How many answers in a row need another look. A folded card opens for them.'],
    ['kinds', 'Several kinds of row to add, in place of blank.'],
    ['children', 'Draws the fields of a row, and gets a function to change it.'],
  ],
}

type Line = { id: string; tile: TileId; boxes: number }

export function OrderLines() {
  const [lines, setLines] = useState<Line[]>([{ id: 'a', tile: 'kinta', boxes: 4 }, { id: 'b', tile: 'sireh', boxes: 2 }])
  const total = lines.reduce((sum, l) => sum + l.boxes * 25 * tiles[l.tile].price, 0)
  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <RowsField<Line> label="Order lines" one="line" rows={lines} onChange={setLines} blank={() => ({ id: crypto.randomUUID(), tile: 'kenanga', boxes: 1 })}>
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
  const [people, setPeople] = useState([{ id: 'a', name: 'Adam Yusof', phone: '' }])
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

type Step = { id: string; title: string; how: string; minutes: number }

export function Steps() {
  const [steps, setSteps] = useState<Step[]>([
    { id: 'a', title: 'Clean the floor', how: 'It has to be dry and flat.', minutes: 30 },
    { id: 'b', title: 'Mix the glue', how: '', minutes: 10 },
    { id: 'c', title: 'Lay the first row', how: 'Start in the middle and work outwards.', minutes: 60 },
  ])
  const [tried, setTried] = useState(false)
  const missing = (s: Step) => Number(!s.title.trim()) + Number(!s.how.trim())
  const save = () => {
    setTried(true)
    if (!steps.some(missing)) toast('Steps saved')
  }
  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <RowsField<Step>
        label="Steps" one="step" look="cards" move copy={(s) => ({ title: `${s.title}, again` })} fold="closed"
        nameOf={(s) => s.title} wrong={(s) => (tried ? missing(s) : 0)}
        rows={steps} onChange={setSteps} blank={() => ({ id: crypto.randomUUID(), title: '', how: '', minutes: 15 })}
      >
        {(step, set) => (
          <div className="grid gap-4">
            <TextField label="What to do" autoComplete="off" value={step.title} error={tried && !step.title.trim() ? 'Say what to do.' : undefined} onValueChange={(title) => set({ title })} />
            <TextArea label="How" rows={2} value={step.how} error={tried && !step.how.trim() ? 'Explain how.' : undefined} onChange={(how) => set({ how })} />
            <Stepper label="Minutes" step={5} min={5} value={step.minutes} onChange={(minutes) => set({ minutes })} />
          </div>
        )}
      </RowsField>
      <Button className="justify-self-start" onClick={save}>Save</Button>
    </div>
  )
}

type Price = { id: string; from: string; price: string }

export function Prices() {
  const [prices, setPrices] = useState<Price[]>([{ id: 'a', from: '1', price: '6.70' }, { id: 'b', from: '500', price: '6.20' }, { id: 'c', from: '2000', price: '5.80' }])
  return (
    <div className="mx-auto max-w-lg">
      <RowsField<Price> label="Prices by amount" one="price" look="table" move heads={[['From how many', '1fr'], ['Price each', '1fr']]} rows={prices} onChange={setPrices} blank={() => ({ id: crypto.randomUUID(), from: '', price: '' })}>
        {(row, set, at) => (
          <>
            <TextField hideLabel label={`From how many, ${at + 1}`} inputMode="numeric" autoComplete="off" value={row.from} onValueChange={(from) => set({ from: from.replace(/\D/g, '') })} />
            <TextField hideLabel label={`Price each, ${at + 1}`} inputMode="decimal" before="RM" autoComplete="off" value={row.price} onValueChange={(v) => set({ price: v.replace(/[^\d.]/g, '') })} />
          </>
        )}
      </RowsField>
    </div>
  )
}
