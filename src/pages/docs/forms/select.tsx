import { useState } from 'react'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { Select } from '@/ui/select'
import { list } from '../keys'
import { flag, type Page, text } from '../types'

function Kiln({ label, disabled }: { label: string; disabled: boolean }) {
  const [kiln, setKiln] = useState('2')
  return <Select className="w-56" label={label} disabled={disabled} value={kiln} onChange={setKiln} options={['1', '2', '3', '4'].map((k) => ({ value: k, label: `Kiln ${k}` }))} />
}

export const page: Page = {
  when: 'Use it to pick one of about five to fifteen choices. With fewer, show them all as cards or radio buttons. For a list of actions, use a dropdown.',
  bench: {
    controls: [text('label', 'Label', 'Kiln'), flag('disabled', 'Disabled')],
    show: (v) => <Kiln label={String(v.label)} disabled={!!v.disabled} />,
    code: (v) => `<Select\n  label="${v.label}"${v.disabled ? '\n  disabled' : ''}\n  value={kiln}\n  onChange={setKiln}\n  options={[\n    { value: '1', label: 'Kiln 1' },\n    { value: '2', label: 'Kiln 2' },\n  ]}\n/>`,
  },
  examples: [
    { show: 'Groups', title: 'In groups', note: 'Give choices the same group and they share a heading. Put the most used group first.' },
    { show: 'WithArt', title: 'With pictures' },
    { show: 'SomeOff', title: 'Some not available' },
    { show: 'Sizes', title: 'Three sizes' },
  ],
  states: [
    { name: 'Normal', show: <Select label="Kiln" value="2" onChange={() => {}} options={[{ value: '2', label: 'Kiln 2' }]} /> },
    { name: 'Pointed at', like: 'pointed', show: <Select label="Kiln" value="2" onChange={() => {}} options={[{ value: '2', label: 'Kiln 2' }]} /> },
    { name: 'Focused', like: 'focused', show: <Select label="Kiln" value="2" onChange={() => {}} options={[{ value: '2', label: 'Kiln 2' }]} /> },
    { name: 'Not chosen yet', show: <Select label="Kiln" onChange={() => {}} options={[{ value: '2', label: 'Kiln 2' }]} /> },
    { name: 'Error', show: <Select label="Kiln" error="Choose a kiln" onChange={() => {}} options={[{ value: '2', label: 'Kiln 2' }]} /> },
    { name: 'Disabled', show: <Select disabled label="Kiln" value="2" onChange={() => {}} options={[{ value: '2', label: 'Kiln 2' }]} /> },
  ],
  keys: list,
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['options', 'Each has a value and label, and can have a picture, a group, or be disabled.'],
    ['value, onChange', 'The chosen value, and what to do when it changes.'],
    ['hideLabel', 'Keeps the label for screen readers only.', 'shown above'],
  ],
}

const glazes = { alfama: 'Cobalt', rossio: 'Cobalt', belem: 'Cobalt', tejo: 'Celadon', forno: 'Iron and ochre', plain: 'Plain' } as const

export function Groups() {
  const [tile, setTile] = useState<TileId>('alfama')
  return <Select className="w-60" label="Tile, by glaze" value={tile} onChange={setTile} options={tileIds.map((id) => ({ value: id, label: tiles[id].name, group: glazes[id] }))} />
}

export function WithArt() {
  const [tile, setTile] = useState<TileId>('alfama')
  return <Select className="w-60" label="Tile" value={tile} onChange={setTile} options={tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={20} className="rounded-xs" /> }))} />
}

export function SomeOff() {
  const [day, setDay] = useState('tue')
  return (
    <Select
      className="w-60"
      label="Delivery day"
      value={day}
      onChange={setDay}
      options={[{ value: 'mon', label: 'Monday, full', disabled: true }, { value: 'tue', label: 'Tuesday' }, { value: 'wed', label: 'Wednesday' }]}
    />
  )
}

export function Sizes() {
  const [kiln, setKiln] = useState('2')
  const options = ['1', '2', '3', '4'].map((k) => ({ value: k, label: `Kiln ${k}` }))
  return (
    <div className="grid w-full max-w-56 gap-4">
      {(['small', 'medium', 'large'] as const).map((size) => <Select key={size} size={size} label={{ small: 'Small', medium: 'Medium', large: 'Large' }[size]} value={kiln} onChange={setKiln} options={options} />)}
    </div>
  )
}
