import { useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use these names, never a raw colour, so light and dark both work. Keep colour for things that carry meaning: data, status and products.',
  examples: [
    { show: 'Light', title: 'Light', note: 'Press a colour to copy its class. The number is its contrast against the page: text needs 4.5 or more, and controls need 3.', wide: true },
    { show: 'Dark', title: 'Dark', note: 'Drawn as its own palette, not the light one turned over.', wide: true },
    { show: 'Glazes', title: 'Tile glazes', note: 'The colours of the products themselves. They stay the same in both themes.', wide: true },
  ],
}

const groups = [
  { title: 'Text', kind: 'text', names: ['ink', 'ink-2', 'ink-3'] },
  { title: 'Surfaces', kind: 'bg', names: ['bg', 'side', 'panel', 'pop', 'fill', 'fill-strong'] },
  { title: 'Lines and actions', kind: 'bg', names: ['line', 'edge', 'act', 'act-hover'] },
  { title: 'Status', kind: 'text', names: ['good', 'warn', 'bad', 'bad-fill'] },
  { title: 'Charts', kind: 'bg', names: ['chart-1', 'chart-2', 'chart-3', 'chart-4'] },
]
const scored = ['ink', 'ink-2', 'ink-3', 'edge', 'act', 'good', 'warn', 'bad', 'chart-1', 'chart-2', 'chart-3', 'chart-4']

function light(colour: string) {
  const hex = colour.length === 4 ? colour.replace(/\w/g, '$&$&') : colour
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [low = 0, high = 0] = [light(a), light(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(`${text} copied`)
  } catch {
    toast('The browser blocked copying', { detail: `The class is ${text}.`, bad: true })
  }
}

function Palette({ theme }: { theme: 'light' | 'dark' }) {
  const box = useRef<HTMLDivElement>(null)
  const [hex, setHex] = useState<Record<string, string>>({})
  useEffect(() => {
    if (!box.current) return
    const style = getComputedStyle(box.current)
    setHex(Object.fromEntries(groups.flatMap((g) => g.names).map((n) => [n, style.getPropertyValue(`--${n}`).trim()])))
  }, [])
  return (
    <div ref={box} data-theme={theme} className="-m-5 grid gap-6 bg-bg p-5 text-ink sm:-m-6 sm:p-6">
      {groups.map((g) => (
        <div key={g.title}>
          <h3 className="mb-2 font-[560]">{g.title}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {g.names.map((n) => (
              <button key={n} type="button" onClick={() => void copy(`${g.kind}-${n}`)} className="rounded-lg text-start">
                <span style={{ background: `var(--${n})` }} className="block h-14 rounded-lg ring-1 ring-ink/10 ring-inset" />
                <span className="mt-1.5 block font-[560]">{n}</span>
                <span className="block text-[0.8125rem] text-ink-2">
                  {hex[n]}
                  {scored.includes(n) && hex[n] && hex.bg && `, ${contrast(hex[n], hex.bg).toFixed(1)}`}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Light() {
  return <Palette theme="light" />
}

export function Dark() {
  return <Palette theme="dark" />
}

export function Glazes() {
  const glazes = [['Cobalt', '#1F3FB5'], ['Ochre', '#E3A72F'], ['Celadon', '#86B59C'], ['Iron', '#8A3B22'], ['Tin', '#F6F5EF'], ['Sky', '#A9BFEA']] as const
  return (
    <ul className="grid grid-cols-3 overflow-hidden rounded-lg sm:grid-cols-6">
      {glazes.map(([name, colour]) => (
        <li key={name} style={{ background: colour }} className={cx('flex aspect-square flex-col justify-end p-2.5 text-[0.8125rem] leading-tight', light(colour) > 0.3 ? 'text-[#18202f]' : 'text-white')}>
          <span className="font-[600]">{name}</span>
          {colour}
        </li>
      ))}
    </ul>
  )
}
