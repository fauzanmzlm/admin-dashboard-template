import { ArchiveIcon, CopyIcon, FireIcon, FolderIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { Tabs } from '@/ui/tabs'
import { toast } from '@/ui/toast'
import { Tooltip } from '@/ui/tooltip'
import type { Slug } from './list'

export type Control =
  | { name: string; label: string; kind: 'pick'; options: string[]; start: string }
  | { name: string; label: string; kind: 'flag'; start: boolean }
  | { name: string; label: string; kind: 'text'; start: string }
export type Values = Record<string, string | boolean>

type Demo = { controls: Control[]; show: (v: Values) => ReactNode; code: (v: Values) => string }

/** Writes only the props that differ from the default, the way you would by hand. */
function props(v: Values, defaults: Values) {
  return Object.entries(v)
    .filter(([key, value]) => value !== defaults[key] && value !== '' && value !== false)
    .map(([key, value]) => (value === true ? ` ${key}` : ` ${key}=${/["{}]/.test(String(value)) ? `{${JSON.stringify(value)}}` : `"${value}"`}`))
    .join('')
}
const pick = (name: string, label: string, options: string[], start = options[0] ?? ''): Control => ({ name, label, kind: 'pick', options, start })
const flag = (name: string, label: string, start = false): Control => ({ name, label, kind: 'flag', start })
const text = (name: string, label: string, start: string): Control => ({ name, label, kind: 'text', start })

function SelectDemo({ disabled }: { disabled: boolean }) {
  const [tile, setTile] = useState<TileId>('belem')
  return <Select className="w-56" label="Tile" disabled={disabled} value={tile} onChange={setTile} options={tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={18} className="rounded-xs" /> }))} />
}

function CheckboxDemo({ disabled }: { disabled: boolean }) {
  const names = ['Bristol', 'Porto', 'Lyon']
  const [on, setOn] = useState(['Porto'])
  return (
    <div className="grid gap-2.5">
      <Checkbox disabled={disabled} checked={on.length === names.length} indeterminate={on.length > 0 && on.length < names.length} onCheckedChange={(all) => setOn(all ? names : [])}>
        All cities
      </Checkbox>
      {names.map((n) => (
        <div key={n} className="ps-7">
          <Checkbox disabled={disabled} checked={on.includes(n)} onCheckedChange={(yes) => setOn(yes ? [...on, n] : on.filter((x) => x !== n))}>{n}</Checkbox>
        </div>
      ))}
    </div>
  )
}

function MenuDemo() {
  const [prices, setPrices] = useState(true)
  return (
    <Menu
      trigger={<Button look="secondary">Tile actions</Button>}
      entries={[
        { label: 'Rename', icon: <PencilSimpleIcon />, run: () => toast('Rename chosen') },
        { label: 'Duplicate', icon: <CopyIcon />, run: () => toast('Duplicate chosen') },
        { label: 'Move to', icon: <FolderIcon />, children: [{ label: 'Bathroom', run: () => toast('Moved to Bathroom') }, { label: 'Kitchen', run: () => toast('Moved to Kitchen') }, { label: 'Outdoor', children: [{ label: 'Pool', run: () => toast('Moved to Pool') }, { label: 'Terrace', run: () => toast('Moved to Terrace') }] }] },
        { label: 'Show prices', checked: prices, run: () => setPrices(!prices) },
        'line',
        { label: 'Delete', icon: <TrashIcon />, danger: true, run: () => toast('Delete chosen') },
      ]}
    />
  )
}

export const demos: Record<Slug, Demo> = {
  button: {
    controls: [text('children', 'Text', 'Schedule firing'), pick('look', 'Look', ['primary', 'secondary', 'quiet', 'danger']), pick('size', 'Size', ['small', 'medium', 'large'], 'medium'), flag('art', 'Icon', true), flag('busy', 'Busy'), flag('disabled', 'Disabled')],
    show: ({ children, art, ...v }) => <Button {...v}>{art && !v.busy && <FireIcon aria-hidden />}{children}</Button>,
    code: ({ children, art, ...v }) => `<Button${props(v, { look: 'primary', size: 'medium' })}>\n  ${art ? '<FireIcon aria-hidden />\n  ' : ''}${children}\n</Button>`,
  },
  'text-field': {
    controls: [text('label', 'Label', 'Delivery city'), text('hint', 'Hint', 'Where the pallets go'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <TextField className="w-full max-w-72" label={String(v.label)} hint={String(v.hint)} error={String(v.error)} disabled={!!v.disabled} placeholder="Porto" />,
    code: (v) => `<TextField${props(v, {})} placeholder="Porto" />`,
  },
  select: {
    controls: [flag('disabled', 'Disabled')],
    show: (v) => <SelectDemo disabled={!!v.disabled} />,
    code: (v) => `<Select\n  label="Tile"\n  value={tile}\n  onChange={setTile}\n  options={[\n    { value: 'belem', label: 'Belem star' },\n    { value: 'tejo', label: 'Tejo leaf' },\n  ]}${v.disabled ? '\n  disabled' : ''}\n/>`,
  },
  checkbox: {
    controls: [flag('disabled', 'Disabled')],
    show: (v) => <CheckboxDemo disabled={!!v.disabled} />,
    code: (v) => `<Checkbox\n  checked={cities.length === 3}\n  indeterminate={cities.length > 0 && cities.length < 3}\n  onCheckedChange={chooseAll}${v.disabled ? '\n  disabled' : ''}\n>\n  All cities\n</Checkbox>`,
  },
  switch: {
    controls: [text('children', 'Text', 'Late payment emails'), text('hint', 'Hint', 'Sent three days after the due date'), flag('disabled', 'Disabled')],
    show: (v) => <div className="w-full max-w-80"><Switch defaultChecked hint={String(v.hint)} disabled={!!v.disabled}>{v.children}</Switch></div>,
    code: ({ children, ...v }) => `<Switch defaultChecked${props(v, {})}>\n  ${children}\n</Switch>`,
  },
  dialog: {
    controls: [text('title', 'Title', 'Cancel this firing?'), text('intro', 'Text', 'Kiln 3 becomes free from 17:00. You can schedule it again later.')],
    show: (v) => (
      <Dialog
        title={String(v.title)}
        intro={String(v.intro)}
        trigger={<Button look="secondary">Open dialog</Button>}
        actions={<><DialogClose render={<Button look="secondary" />}>Keep firing</DialogClose><DialogClose render={<Button look="danger" />}>Cancel firing</DialogClose></>}
      />
    ),
    code: (v) => `<Dialog\n  title=${JSON.stringify(v.title)}\n  intro=${JSON.stringify(v.intro)}\n  trigger={<Button look="secondary">Open dialog</Button>}\n  actions={\n    <>\n      <DialogClose render={<Button look="secondary" />}>Keep firing</DialogClose>\n      <DialogClose render={<Button look="danger" />}>Cancel firing</DialogClose>\n    </>\n  }\n/>`,
  },
  menu: {
    controls: [],
    show: () => <MenuDemo />,
    code: () => `<Menu\n  trigger={<Button look="secondary">Tile actions</Button>}\n  entries={[\n    { label: 'Rename', icon: <PencilSimpleIcon />, run: rename },\n    { label: 'Move to', children: [\n      { label: 'Bathroom', run: move },\n      { label: 'Outdoor', children: [{ label: 'Pool', run: move }] },\n    ] },\n    { label: 'Show prices', checked: prices, run: togglePrices },\n    'line',\n    { label: 'Delete', danger: true, run: remove },\n  ]}\n/>`,
  },
  tabs: {
    controls: [pick('look', 'Look', ['line', 'fill'])],
    show: (v) => (
      <div className="w-full max-w-md">
        <Tabs look={v.look as 'line' | 'fill'} label="Tile details" tabs={[{ value: 'size', label: 'Size', panel: '14 by 14 cm, 1 cm thick. One square metre takes 51 tiles.' }, { value: 'care', label: 'Care', panel: 'Wipe with water and mild soap. Avoid vinegar, which dulls the glaze.' }, { value: 'delivery', label: 'Delivery', count: 3, panel: 'Three pallets leave Porto every Tuesday.' }]} />
      </div>
    ),
    code: (v) => `<Tabs\n  label="Tile details"${v.look === 'fill' ? '\n  look="fill"' : ''}\n  tabs={[\n    { value: 'size', label: 'Size', panel: <Size /> },\n    { value: 'care', label: 'Care', panel: <Care /> },\n    { value: 'delivery', label: 'Delivery', count: 3, panel: <Delivery /> },\n  ]}\n/>`,
  },
  tooltip: {
    controls: [text('text', 'Text', 'Archive order'), pick('side', 'Side', ['top', 'bottom', 'inline-start', 'inline-end'])],
    show: (v) => <Tooltip text={String(v.text)} side={v.side as 'top'}><Button look="secondary" icon aria-label={String(v.text)}><ArchiveIcon /></Button></Tooltip>,
    code: (v) => `<Tooltip${props(v, { side: 'top' })}>\n  <Button look="secondary" icon aria-label=${JSON.stringify(v.text)}>\n    <ArchiveIcon />\n  </Button>\n</Tooltip>`,
  },
  toast: {
    controls: [text('title', 'Title', 'Order 48209 packed'), text('detail', 'Detail', ''), flag('undo', 'Undo button', true), flag('bad', 'Something failed')],
    show: (v) => <Button look="secondary" onClick={() => toast(String(v.title), { detail: String(v.detail) || undefined, bad: !!v.bad, undo: v.undo ? () => toast('Undone') : undefined })}>Show toast</Button>,
    code: (v) => {
      const extra = [v.detail && `  detail: ${JSON.stringify(v.detail)},`, v.undo && '  undo: unpack,', v.bad && '  bad: true,'].filter(Boolean).join('\n')
      return `toast(${JSON.stringify(v.title)}${extra ? `, {\n${extra}\n}` : ''})`
    },
  },
}
