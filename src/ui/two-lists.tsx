import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { TextField } from './field'

type Item = { value: string; label: string; art?: ReactNode }
type Props = {
  /** The names of the two lists. */
  from: string
  to: string
  items: Item[]
  /** What is in the second list. */
  value: string[]
  onChange: (value: string[]) => void
}

/** Tick items in one list and move them to the other. */
export function TwoLists({ from, to, items, value, onChange }: Props) {
  const [ticked, setTicked] = useState<string[]>([])
  const [said, setSaid] = useState('')
  const inside = value.flatMap((v) => items.find((i) => i.value === v) ?? [])
  const outside = items.filter((i) => !value.includes(i.value))
  const move = (into: boolean) => {
    const going = ticked.filter((t) => value.includes(t) !== into)
    onChange(into ? [...value, ...going] : value.filter((v) => !going.includes(v)))
    setTicked(ticked.filter((t) => !going.includes(t)))
    setSaid(tr('{n} moved to {x}', { n: going.length, x: into ? to : from }))
  }
  const some = (list: Item[]) => list.some((i) => ticked.includes(i.value))
  const flip = (item: string, on: boolean) => setTicked(on ? [...ticked, item] : ticked.filter((t) => t !== item))
  return (
    <div className="grid w-full items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <Side name={from} items={outside} ticked={ticked} flip={flip} empty={tr('Everything is on the other side.')} />
      <div className="flex justify-center gap-2 sm:flex-col">
        <Button look="secondary" icon aria-label={tr('Move to {to}', { to })} disabled={!some(outside)} onClick={() => move(true)}><ArrowDownIcon aria-hidden className="sm:hidden" /><ArrowRightIcon aria-hidden className="max-sm:hidden rtl:-scale-x-100" /></Button>
        <Button look="secondary" icon aria-label={tr('Move to {from}', { from })} disabled={!some(inside)} onClick={() => move(false)}><ArrowUpIcon aria-hidden className="sm:hidden" /><ArrowLeftIcon aria-hidden className="max-sm:hidden rtl:-scale-x-100" /></Button>
      </div>
      <Side name={to} items={inside} ticked={ticked} flip={flip} empty={tr('Nothing here yet.')} />
      <span role="status" className="sr-only">{said}</span>
    </div>
  )
}

function Side({ name, items, ticked, flip, empty }: { name: string; items: Item[]; ticked: string[]; flip: (item: string, on: boolean) => void; empty: string }) {
  const [words, setWords] = useState('')
  const found = items.filter((i) => i.label.toLowerCase().includes(words.trim().toLowerCase()))
  return (
    <div role="group" aria-label={name} className="flex h-72 min-w-0 flex-col rounded-xl bg-panel ring-1 ring-line">
      <div className="grid gap-2.5 border-b border-line p-3">
        <p className="flex justify-between gap-2 font-[560]">{name}<span className="font-[450] text-ink-2">{items.length}</span></p>
        <TextField hideLabel size="small" label={tr('Search {name}', { name: name.toLowerCase() })} placeholder={tr('Search')} before={<MagnifyingGlassIcon aria-hidden />} value={words} onValueChange={setWords} onClear={() => setWords('')} />
      </div>
      {found.length ? (
        <ul className="min-h-0 flex-1 overflow-y-auto p-1.5">
          {found.map((i) => (
            <li key={i.value} className="rounded-lg px-2 py-1.5 hover:bg-fill has-data-checked:bg-fill">
              <Checkbox checked={ticked.includes(i.value)} onCheckedChange={(on) => flip(i.value, on)}><span className="flex min-w-0 flex-1 items-center gap-2.5">{i.art}<span className="truncate">{i.label}</span></span></Checkbox>
            </li>
          ))}
        </ul>
      ) : <p className="grid flex-1 place-items-center p-4 text-center text-ink-2">{words ? tr('Nothing matches.') : empty}</p>}
    </div>
  )
}
