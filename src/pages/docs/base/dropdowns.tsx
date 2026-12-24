import { ArchiveIcon, CaretDownIcon, CopyIcon, DotsThreeIcon, GearSixIcon, PencilSimpleIcon, SignOutIcon, TrashIcon, UserIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Tile } from '@/demo/tiles'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { Menu, type MenuEntry, RightClickMenu } from '@/ui/menu'
import { toast } from '@/ui/toast'
import { type Page, pick, text } from '../types'

export const page: Page = {
  when: 'Use a dropdown for actions that matter less than the ones on show. To choose a value in a form, use a select. If there are only two actions, show both as buttons.',
  bench: {
    controls: [text('label', 'Button text', 'Actions'), pick('align', 'Lines up with', ['start', 'end']), pick('side', 'Opens', ['bottom', 'inline-end'])],
    show: (v) => (
      <Menu
        align={v.align as 'start'}
        side={v.side as 'bottom'}
        trigger={<Button look="secondary">{v.label} <CaretDownIcon aria-hidden /></Button>}
        entries={[{ label: 'Edit', run: () => toast('Editing') }, { label: 'Copy', run: () => toast('Copied') }]}
      />
    ),
    code: (v) => `<Menu${v.align === 'end' ? '\n  align="end"' : ''}${v.side === 'bottom' ? '' : `\n  side="${v.side}"`}\n  trigger={<Button look="secondary">${v.label}</Button>}\n  entries={[\n    { label: 'Edit', run: edit },\n    { label: 'Copy', run: copy },\n  ]}\n/>`,
  },
  examples: [
    { show: 'WithIcons', title: 'Icons and a line', note: 'Keep anything that removes things last, on its own.' },
    { show: 'Ticks', title: 'Ticks', note: 'For turning things on and off.' },
    { show: 'Nested', title: 'Nested', note: 'One level is easy to follow. Avoid going deeper than two.' },
    { show: 'Account', title: 'Account' },
    { show: 'RightClick', title: 'Right click', note: 'Or press and hold on a touch screen. Always offer the same actions another way.' },
  ],
  states: [
    { name: 'Closed', show: <Button look="secondary">Actions<CaretDownIcon aria-hidden /></Button> },
    { name: 'Pointed at', like: 'pointed', show: <Button look="secondary">Actions<CaretDownIcon aria-hidden /></Button> },
    { name: 'Focused', like: 'focused', show: <Button look="secondary">Actions<CaretDownIcon aria-hidden /></Button> },
    { name: 'Disabled', show: <Button disabled look="secondary">Actions<CaretDownIcon aria-hidden /></Button> },
  ],
  keys: [[['Enter', '↓'], 'Opens it'], [['↓', '↑'], 'Moves through the actions'], [['→', '←'], 'Opens or closes a menu inside it'], [['A to Z'], 'Jumps to a match'], [['Esc'], 'Closes it and goes back to the button']],
  options: [
    ['trigger', 'The button that opens it.'],
    ['entries', 'Actions, links, ticks, headings, lines or nested menus.'],
    ['align', 'Which edge lines up with the button: start or end.', 'start'],
    ['side', 'bottom or inline-end.', 'bottom'],
  ],
}

export function WithIcons() {
  return (
    <Menu
      trigger={<Button look="secondary" icon aria-label="Actions for order 48209"><DotsThreeIcon weight="bold" /></Button>}
      entries={[
        { label: 'Edit', icon: <PencilSimpleIcon />, run: () => toast('Editing order 48209') },
        { label: 'Copy', icon: <CopyIcon />, run: () => toast('Order copied') },
        { label: 'Archive', icon: <ArchiveIcon />, disabled: true },
        'line',
        { label: 'Delete', icon: <TrashIcon />, danger: true, run: () => toast('Order 48209 deleted', { undo: () => toast('Order 48209 is back') }) },
      ]}
    />
  )
}

export function Ticks() {
  const [shown, setShown] = useState(['Customer', 'Total'])
  const flip = (name: string) => setShown(shown.includes(name) ? shown.filter((s) => s !== name) : [...shown, name])
  const columns = ['Customer', 'Tiles', 'Total', 'Due'].map((label): MenuEntry => ({ label, checked: shown.includes(label), run: () => flip(label) }))
  return <Menu trigger={<Button look="secondary">Columns <CaretDownIcon aria-hidden /></Button>} entries={[{ heading: 'Show in the table' }, ...columns]} />
}

export function Nested() {
  const move = (kiln: number): MenuEntry => ({ label: `Kiln ${kiln}`, run: () => toast(`Moved to kiln ${kiln}`) })
  return (
    <Menu
      trigger={<Button look="secondary">Firing <CaretDownIcon aria-hidden /></Button>}
      entries={[{ label: 'Change time', run: () => toast('Pick a new time') }, { label: 'Move to', children: [move(1), move(2), move(3)] }, 'line', { label: 'Cancel firing', danger: true, run: () => toast('Firing cancelled') }]}
    />
  )
}

export function Account() {
  return (
    <Menu
      align="end"
      trigger={<Button look="quiet" className="h-12"><Avatar name="Teresa Quintela" size="small" decorative /> Teresa Quintela <CaretDownIcon aria-hidden /></Button>}
      entries={[{ heading: 'Metadata, Porto' }, { label: 'Profile', icon: <UserIcon />, run: () => toast('Profile opened') }, { label: 'Settings', icon: <GearSixIcon />, run: () => toast('Settings opened') }, 'line', { label: 'Sign out', icon: <SignOutIcon />, to: '/sign-in' }]}
    />
  )
}

export function RightClick() {
  return (
    <RightClickMenu
      className="grid justify-items-center gap-3 rounded-xl px-10 py-6 select-none hover:bg-side"
      entries={[{ label: 'Order more', run: () => toast('Belem star added to the next firing') }, { label: 'Copy name', run: () => toast('Name copied') }]}
    >
      <Tile id="belem" size={88} className="rounded-lg" />
      <span className="text-ink-2">Right click the tile</span>
    </RightClickMenu>
  )
}
