import { useState } from 'react'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { ChartFrame } from './frame'

export type FlowNode = { id: string; name: string; column: number; colour?: string }
export type FlowLink = { from: string; to: string; value: number }

/** Where an amount comes from and where it goes. Wider bands carry more. */
export function Flow({ label, nodes, links, format = count, height = 320 }: { label: string; nodes: FlowNode[]; links: FlowLink[]; format?: (n: number) => string; height?: number }) {
  const [focus, setFocus] = useState<string>()
  const [{ dir }] = useSettings()
  const wide = 720
  const bar = 10
  const gap = 18
  const columns = Math.max(...nodes.map((n) => n.column)) + 1
  const sum = (list: FlowLink[]) => list.reduce((all, l) => all + l.value, 0)
  const size = (id: string) => Math.max(sum(links.filter((l) => l.from === id)), sum(links.filter((l) => l.to === id)))
  const inColumn = (c: number) => nodes.filter((n) => n.column === c)
  // The fullest column decides how tall one unit is.
  const unit = Math.min(...Array.from({ length: columns }, (_, c) => (height - gap * (inColumn(c).length - 1)) / inColumn(c).reduce((all, n) => all + size(n.id), 0)))

  const boxes = new Map<string, { x: number; y: number; h: number; out: number; in: number; node: FlowNode }>()
  for (let c = 0; c < columns; c++) {
    const list = inColumn(c)
    let y = (height - list.reduce((all, n) => all + size(n.id) * unit, 0) - gap * (list.length - 1)) / 2
    for (const node of list) {
      const h = size(node.id) * unit
      boxes.set(node.id, { x: (c * (wide - bar)) / (columns - 1), y, h, out: 0, in: 0, node })
      y += h + gap
    }
  }
  const bands = links.flatMap((l) => {
    const [a, b] = [boxes.get(l.from), boxes.get(l.to)]
    if (!a || !b) return []
    const h = l.value * unit
    const [y1, y2] = [a.y + a.out + h / 2, b.y + b.in + h / 2]
    a.out += h
    b.in += h
    const [x1, x2] = [a.x + bar, b.x]
    const mid = (x1 + x2) / 2
    return [{ ...l, id: `${l.from}-${l.to}`, h, d: `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`, colour: a.node.colour ?? 'var(--chart-1)', words: tr('{name} to {name2}', { name: a.node.name, name2: b.node.name }) }]
  })
  const lit = (l: FlowLink & { id: string }) => !focus || focus === l.id || focus === l.from || focus === l.to
  const told = bands.find((b) => b.id === focus)
  const box = focus ? boxes.get(focus) : undefined

  return (
    <ChartFrame label={label} numbers={{ head: [tr('From and to'), tr('Amount')], rows: bands.map((b) => [b.words, format(b.value)]) }}>
      <p className="mb-3 min-h-6 text-ink-2">{told ? `${told.words}: ${format(told.value)}` : box ? `${box.node.name}: ${format(size(box.node.id))}` : tr('Point at a band to follow it.')}</p>
      <div role="region" aria-label={tr('{label}, scrolls sideways', { label })} tabIndex={0} className="overflow-x-auto -outline-offset-2">
        <svg viewBox={`0 0 ${wide} ${height}`} aria-hidden className="w-full min-w-170 overflow-visible" onPointerLeave={() => setFocus(undefined)}>
          <g transform={dir === 'rtl' ? `translate(${wide} 0) scale(-1 1)` : undefined}>
            {bands.map((b) => <path key={b.id} d={b.d} fill="none" stroke={b.colour} strokeWidth={Math.max(1, b.h)} onPointerEnter={() => setFocus(b.id)} className={cx('transition-[stroke-opacity] duration-150', lit(b) ? (focus ? '[stroke-opacity:0.5]' : '[stroke-opacity:0.26]') : '[stroke-opacity:0.06]')} />)}
            {[...boxes.values()].map(({ x, y, h, node }) => <rect key={node.id} x={x} y={y} width={bar} height={Math.max(2, h)} rx={2} fill={node.colour ?? 'var(--chart-1)'} onPointerEnter={() => setFocus(node.id)} />)}
          </g>
          {[...boxes.values()].map(({ x, y, h, node }) => {
            const last = node.column === columns - 1
            const left = dir === 'rtl' ? wide - x - bar : x
            const before = last !== (dir === 'rtl')
            return <text key={node.id} x={before ? left - 8 : left + bar + 8} y={y + h / 2} dy="0.35em" textAnchor={before ? 'end' : 'start'} className="pointer-events-none fill-ink text-[13px] font-[560] [paint-order:stroke] [stroke-linejoin:round] [stroke-width:3px] [stroke:var(--panel)]">{node.name}</text>
          })}
        </svg>
      </div>
    </ChartFrame>
  )
}
