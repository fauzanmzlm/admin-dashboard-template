import { type FormEvent, useState } from 'react'
import { orders } from '@/demo/data'
import { Tile, tileIds, tiles } from '@/demo/tiles'
import { count, money } from '@/lib/format'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { type Found, type Pick2, Select2, Select2Many } from '@/ui/select2'
import { search } from '../keys'
import { flag, type Page, text } from '../types'

const cities: Pick2[] = Object.entries({
  Portugal: ['Aveiro', 'Braga', 'Coimbra', 'Évora', 'Faro', 'Lisbon', 'Porto'],
  Spain: ['Barcelona', 'Madrid', 'Seville', 'Valencia'],
  'Northern Europe': ['Aarhus', 'Bristol', 'Galway', 'Leipzig', 'Malmö', 'Rotterdam', 'Utrecht'],
}).flatMap(([group, names]) => names.map((n) => ({ value: n, label: n, group })))

function City({ label, error, disabled }: { label: string; error: string; disabled: boolean }) {
  const [city, setCity] = useState<Pick2 | undefined>(cities[6])
  return <Select2 className="w-full max-w-xs" label={label} error={error || undefined} disabled={disabled} placeholder="Choose a city" options={cities} value={city} onChange={setCity} />
}

export const page: Page = {
  when: 'Use it for long lists, lists that live on a server, and lists people can add to. It does what the jQuery plugin Select2 is known for, without jQuery. For a short list, a plain select is quicker.',
  bench: {
    controls: [text('label', 'Label', 'Deliver to'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <City label={String(v.label)} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<Select2\n  label="${v.label}"${v.error ? `\n  error="${v.error}"` : ''}${v.disabled ? '\n  disabled' : ''}\n  placeholder="Choose a city"\n  options={[\n    { value: 'porto', label: 'Porto', group: 'Portugal' },\n    { value: 'madrid', label: 'Madrid', group: 'Spain' },\n  ]}\n  value={city}\n  onChange={setCity}\n/>`,
  },
  examples: [
    { show: 'Several', title: 'Several, with a limit', note: 'Choose up to three. Backspace takes the last one away.' },
    { show: 'Pictures', title: 'Pictures, notes and closed choices', note: 'Tiles that are sold out stay in view, but nobody can choose them.' },
    { show: 'Server', title: 'From a server', note: 'Type two letters, such as “ho”. Scroll down to load the next page, or type “offline” to see it fail.' },
    { show: 'AddYourOwn', title: 'Add your own', note: 'Type a room that isn’t there, then press Enter.' },
    { show: 'WithForm', title: 'Add one with a form', note: 'Type “Ana”, then choose New customer. The name is filled in, and the new customer is chosen when you save.' },
  ],
  states: [
    { name: 'Normal', show: <Select2 label="City" value={{ value: 'Porto', label: 'Porto' }} onChange={() => {}} options={[{ value: 'Porto', label: 'Porto' }]} /> },
    { name: 'Pointed at', like: 'pointed', show: <Select2 label="City" value={{ value: 'Porto', label: 'Porto' }} onChange={() => {}} options={[{ value: 'Porto', label: 'Porto' }]} /> },
    { name: 'Focused', like: 'focused', show: <Select2 label="City" value={{ value: 'Porto', label: 'Porto' }} onChange={() => {}} options={[{ value: 'Porto', label: 'Porto' }]} /> },
    { name: 'Error', show: <Select2 label="City" error="Choose a city" onChange={() => {}} options={[{ value: 'Porto', label: 'Porto' }]} /> },
    { name: 'Disabled', show: <Select2 disabled label="City" value={{ value: 'Porto', label: 'Porto' }} onChange={() => {}} options={[{ value: 'Porto', label: 'Porto' }]} /> },
  ],
  keys: search,
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['options', 'Each has a value and label, and can have a note, a picture, a group, or be disabled.'],
    ['value, onChange', 'Select2 holds one choice. Select2Many holds a list.'],
    ['load', 'Asks your server, in place of options. Gets the words, the page number and a signal to stop.'],
    ['least', 'How many letters to type before load is called.', '0'],
    ['create', 'Lets people add a choice. Gets the words and returns the new choice.', 'nobody can add'],
    ['form', 'Adds a last choice that opens a small form, for when a new choice needs more than a name. Only for Select2.'],
    ['most', 'The most choices allowed. Only for Select2Many.', 'no limit'],
    ['name', 'Sends the value along with a form.'],
    ['none', 'What to say when nothing matches.', 'Nothing matches. Try fewer letters.'],
    ['hint, error', 'The same as on a text field.'],
  ],
}

export function Several() {
  const [chosen, setChosen] = useState<Pick2[]>(cities.filter((c) => ['Lisbon', 'Malmö'].includes(c.value)))
  return <Select2Many className="w-full max-w-sm" label="Showrooms" placeholder="Type a city" most={3} options={cities} value={chosen} onChange={setChosen} />
}

export function Pictures() {
  const [tile, setTile] = useState<Pick2>()
  const soldOut = ['plain', 'forno']
  return (
    <Select2
      className="w-full max-w-sm"
      label="Tile"
      placeholder="Choose a tile"
      options={tileIds.map((id) => ({
        value: id, label: tiles[id].name, disabled: soldOut.includes(id),
        note: soldOut.includes(id) ? 'Sold out until February' : `€${tiles[id].price.toFixed(2)} each`,
        art: <Tile id={id} size={24} className="shrink-0 rounded-sm" />,
      }))}
      value={tile}
      onChange={setTile}
    />
  )
}

/** Stands in for your server. Swap it for fetch, and pass the signal on. */
async function findOrders(words: string, page: number, signal: AbortSignal): Promise<Found> {
  await new Promise((done) => setTimeout(done, 500))
  signal.throwIfAborted()
  if (words === 'offline') throw new Error('No connection')
  const all = orders.filter((o) => `${o.customer} ${o.id}`.toLowerCase().includes(words.toLowerCase()))
  return {
    options: all.slice((page - 1) * 10, page * 10).map((o) => ({ value: o.id, label: `${o.customer}, ${o.id}`, note: `${count(o.pieces)} ${tiles[o.tile].name}, ${money(o.total)}` })),
    more: all.length > page * 10,
  }
}

export function Server() {
  const [order, setOrder] = useState<Pick2>()
  return <Select2 className="w-full max-w-sm" label="Order" placeholder="Find an order" least={2} load={findOrders} value={order} onChange={setOrder} />
}

export function AddYourOwn() {
  const [rooms, setRooms] = useState(['Bathroom', 'Entrance', 'Kitchen', 'Terrace'].map((r): Pick2 => ({ value: r, label: r })))
  const [chosen, setChosen] = useState<Pick2[]>([])
  return (
    <Select2Many
      className="w-full max-w-sm"
      label="Rooms to tile"
      placeholder="Type a room"
      options={rooms}
      value={chosen}
      onChange={setChosen}
      create={(words) => {
        const room = { value: words, label: words }
        setRooms((all) => [...all, room])
        return room
      }}
    />
  )
}

export function WithForm() {
  const [people, setPeople] = useState<Pick2[]>([{ value: 'rita', label: 'Rita Brandão', note: 'rita@hotel-brisa.example' }, { value: 'ade', label: 'Ade Oduya', note: 'ade@oduya.example' }])
  const [person, setPerson] = useState<Pick2>()
  return (
    <Select2
      className="w-full max-w-sm"
      label="Customer"
      placeholder="Choose a customer"
      options={people}
      value={person}
      onChange={setPerson}
      form={{
        label: 'New customer',
        show: (words, done) => (
          <NewPerson
            name={words}
            onDone={(made) => {
              if (made) setPeople((all) => [...all, made])
              done(made)
            }}
          />
        ),
      }}
    />
  )
}

function NewPerson({ name: start, onDone }: { name: string; onDone: (made?: Pick2) => void }) {
  const [name, setName] = useState(start)
  const [email, setEmail] = useState('')
  const save = (e: FormEvent) => {
    e.preventDefault()
    onDone({ value: crypto.randomUUID(), label: name.trim(), note: email })
  }
  return (
    <form onSubmit={save} className="grid gap-4 pb-1">
      <TextField required label="Name" autoComplete="off" value={name} onValueChange={setName} />
      <TextField required label="Email" type="email" autoComplete="off" value={email} onValueChange={setEmail} />
      <div className="mt-2 flex justify-end gap-2"><Button look="secondary" onClick={() => onDone()}>Cancel</Button><Button type="submit">Add customer</Button></div>
    </form>
  )
}
