import { useState } from 'react'
import { Tile, tileIds, tiles } from '@/demo/tiles'
import { Avatar } from '@/ui/avatar'
import { SearchPick, SearchPickMany } from '@/ui/search-pick'
import { flag, type Page, text } from '../types'

const cities = ['Amsterdam', 'Barcelona', 'Bristol', 'Copenhagen', 'Dublin', 'Hamburg', 'Lisbon', 'London', 'Lyon', 'Madrid', 'Malmö', 'Oslo', 'Paris', 'Porto', 'Rotterdam', 'Seville', 'Stockholm', 'Vienna'].map((c) => ({ value: c, label: c }))

function City({ label, error, disabled }: { label: string; error: string; disabled: boolean }) {
  const [city, setCity] = useState<string | undefined>('Porto')
  return <SearchPick className="w-full max-w-xs" label={label} error={error || undefined} disabled={disabled} placeholder="Type a city" options={cities} value={city} onChange={setCity} />
}

export const page: Page = {
  when: 'Use it when there are more than about fifteen choices, or when people know the name of what they want. With fewer, a plain select is quicker.',
  bench: {
    controls: [text('label', 'Label', 'Deliver to'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <City label={String(v.label)} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<SearchPick\n  label="${v.label}"${v.error ? `\n  error="${v.error}"` : ''}${v.disabled ? '\n  disabled' : ''}\n  placeholder="Type a city"\n  options={[\n    { value: 'Lisbon', label: 'Lisbon' },\n    { value: 'Porto', label: 'Porto' },\n  ]}\n  value={city}\n  onChange={setCity}\n/>`,
  },
  examples: [
    { show: 'Several', title: 'Pick several', note: 'The list stays open while people choose. Backspace takes the last one away.' },
    { show: 'People', title: 'With pictures and notes' },
  ],
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['options', 'Each has a value and label, and can have a note and a picture.'],
    ['value, onChange', 'SearchPick holds one value. SearchPickMany holds a list.'],
    ['none', 'What to say when nothing matches.', 'Nothing matches. Try fewer letters.'],
    ['hint, error', 'The same as on a text field.'],
  ],
}

export function Several() {
  const [chosen, setChosen] = useState(['alfama', 'tejo'])
  return <SearchPickMany className="w-full max-w-sm" label="Tiles in this set" placeholder="Type a tile" options={tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={20} className="rounded-xs" /> }))} value={chosen} onChange={setChosen} />
}

export function People() {
  const [person, setPerson] = useState<string>()
  const team = [['Inês Matos', 'Workshop lead'], ['Teresa Quintela', 'Glaze designer'], ['Joost van Rijn', 'Kiln technician'], ['Marta Sá', 'Sales'], ['Rui Teles', 'Packing and delivery']] as const
  return <SearchPick className="w-full max-w-sm" label="Who looks after this order?" placeholder="Type a name" none="Nobody has that name." options={team.map(([name, role]) => ({ value: name, label: name, note: role, art: <Avatar name={name} decorative /> }))} value={person} onChange={setPerson} />
}
