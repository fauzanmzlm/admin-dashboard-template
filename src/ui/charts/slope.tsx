import { apart } from '@/lib/chart-math'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { ChartFrame, TALL } from './frame'
import { useParts, useSize } from './plot'

type Line = { name: string; from: number; to: number; /** Drawn in colour, for the ones the chart is about. */ strong?: boolean }
type Props = { label: string; lines: Line[]; /** What the two sides are, such as two years. */ heads: [string, string]; format?: (n: number) => string; height?: number; tools?: boolean }

function Drawing({ label, lines, heads, format = count, height }: Omit<Props, 'height' | 'tools'> & { height: string | number }) {
  const [{ dir }] = useSettings()
  const rtl = dir === 'rtl'
  const [box, { width, height: tall }] = useSize<HTMLDivElement>()
  const { at, setAt, keys } = useParts(lines.length)
  const side = Math.min(170, width * 0.36)
  const [left, right] = [side, width - side]
  const all = lines.flatMap((l) => [l.from, l.to])
  const [low, high] = [Math.min(...all), Math.max(...all)]
  const y = (n: number) => 40 + (1 - (n - low) / (high - low || 1)) * (tall - 58)
  const [starts, ends] = [lines.map((l) => l.from), lines.map((l) => l.to)].map((side) => apart(side.map(y), 18, [40, tall - 12])) as [number[], number[]]
  const [x1, x2] = rtl ? [right, left] : [left, right]
  const out = rtl ? 1 : -1
  return (
    <div ref={box} dir="ltr" role="application" aria-label={label} {...keys} onPointerLeave={() => setAt(undefined)} className="w-full rounded-lg" style={{ height }}>
      {width > 0 && (
        <svg aria-hidden width={width} height={tall} className="block" fontSize={13}>
          {[[x1, heads[0], rtl ? 'start' : 'end'], [x2, heads[1], rtl ? 'end' : 'start']].map(([x, head, anchor]) => (
            <g key={head}><path d={`M${x} 28V${tall - 6}`} stroke="var(--line)" /><text x={Number(x)} y={16} textAnchor={anchor as 'start'} fill="var(--ink-2)">{head}</text></g>
          ))}
          {lines.map((l, i) => {
            const on = at === i || (at === undefined && l.strong)
            const ink = on ? 'var(--ink)' : 'var(--ink-2)'
            return (
              <g key={l.name} onPointerEnter={() => setAt(i)}>
                <path d={`M${x1} ${y(l.from)}L${x2} ${y(l.to)}`} stroke="transparent" strokeWidth={14} />
                <path d={`M${x1} ${y(l.from)}L${x2} ${y(l.to)}`} stroke={on ? 'var(--chart-1)' : 'var(--ink-3)'} strokeWidth={on ? 2.5 : 1.5} strokeOpacity={on ? 1 : 0.6} />
                {[[x1, l.from], [x2, l.to]].map(([x = 0, n = 0], s) => <circle key={s} cx={x} cy={y(n)} r={on ? 4.5 : 3.5} fill={on ? 'var(--chart-1)' : 'var(--ink-3)'} stroke="var(--panel)" strokeWidth={1.5} />)}
                <text x={x1 + out * 12} y={starts[i]} dy="0.35em" textAnchor={rtl ? 'start' : 'end'} fill={ink} fontWeight={on ? 560 : 450}>{l.name} {format(l.from)}</text>
                <text x={x2 - out * 12} y={ends[i]} dy="0.35em" textAnchor={rtl ? 'end' : 'start'} fill={ink} fontWeight={on ? 560 : 450}>{format(l.to)} {l.name}</text>
              </g>
            )
          })}
        </svg>
      )}
      <p aria-live="polite" className="sr-only">{at !== undefined && lines[at] ? tr('{name}, from {from} to {to}', { name: lines[at].name, from: format(lines[at].from), to: format(lines[at].to) }) : ''}</p>
    </div>
  )
}

/** Before and after, with a line for each thing. Steep lines changed the most. */
export function Slope({ height = 300, tools, ...rest }: Props) {
  const { label, lines, heads, format = count } = rest
  return (
    <ChartFrame label={label} tools={tools} numbers={{ head: [tr('Name'), ...heads], rows: lines.map((l) => [l.name, format(l.from), format(l.to)]) }}>
      {(tall) => <Drawing {...rest} height={tall ? TALL : height} />}
    </ChartFrame>
  )
}
