import { spread } from '@/lib/chart-math'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { palette } from './frame'
import { Plot } from './plot'

type Shared = { label: string; format?: (n: number) => string; height?: number; tools?: boolean }

/** A band from the lowest to the highest, with the usual value as a line through it. */
export function RangeArea({ label, data, format = count, height, tools, names = [tr('Lowest'), tr('Usual'), tr('Highest')], range }: Shared & { data: { name: string; low: number; usual: number; high: number }[]; /** What the three values are called. */ names?: [string, string, string]; /** The lowest and highest value on the scale. */ range?: [number, number] }) {
  const [low, usual, high] = names
  return (
    <Plot
      {...{ label, height, tools }}
      names={data.map((d) => d.name)}
      range={range ?? [Math.min(...data.map((d) => d.low)), Math.max(...data.map((d) => d.high))]}
      format={format}
      legend={[{ name: usual, colour: palette[0] ?? '' }, { name: tr('{low} to {high}', { low, high: high.toLowerCase() }), colour: 'color-mix(in oklab, var(--chart-1) 28%, var(--panel))' }]}
      tip={(i) => { const d = data[i]; return d ? [{ name: high, value: format(d.high) }, { name: usual, value: format(d.usual), colour: palette[0] }, { name: low, value: format(d.low) }] : [] }}
      numbers={{ head: [tr('Name'), low, usual, high], rows: data.map((d) => [d.name, format(d.low), format(d.usual), format(d.high)]) }}
    >
      {({ x, y, at }) => {
        const d = at === undefined ? undefined : data[at]
        return (
          <>
            <path d={`M${data.map((p, i) => `${x(i)} ${y(p.high)}`).join('L')}L${data.map((p, i) => `${x(i)} ${y(p.low)}`).reverse().join('L')}Z`} fill="var(--chart-1)" fillOpacity={0.2} />
            <path d={`M${data.map((p, i) => `${x(i)} ${y(p.usual)}`).join('L')}`} fill="none" stroke="var(--chart-1)" strokeWidth={2} strokeLinejoin="round" />
            {d && at !== undefined && <circle cx={x(at)} cy={y(d.usual)} r={4} fill="var(--chart-1)" stroke="var(--panel)" strokeWidth={2} />}
          </>
        )
      }}
    </Plot>
  )
}

/** The opening, highest, lowest and closing price of each day or week. Hollow went up, solid went down. */
export function Candles({ label, data, format = count, height, tools }: Shared & { data: { name: string; open: number; high: number; low: number; close: number }[] }) {
  const [up, down] = ['var(--chart-1)', 'var(--chart-4)']
  return (
    <Plot
      {...{ label, height, tools }}
      names={data.map((d) => d.name)}
      range={[Math.min(...data.map((d) => d.low)), Math.max(...data.map((d) => d.high))]}
      format={format}
      legend={[{ name: tr('Went up'), colour: up, hollow: true }, { name: tr('Went down'), colour: down }]}
      tip={(i) => { const d = data[i]; return d ? [{ name: tr('Opened at'), value: format(d.open) }, { name: tr('Highest'), value: format(d.high) }, { name: tr('Lowest'), value: format(d.low) }, { name: tr('Closed at'), value: format(d.close) }] : [] }}
      numbers={{ head: [tr('Name'), tr('Opened at'), tr('Highest'), tr('Lowest'), tr('Closed at')], rows: data.map((d) => [d.name, format(d.open), format(d.high), format(d.low), format(d.close)]) }}
    >
      {({ x, y, band }) => {
        const wide = Math.max(3, Math.min(16, band * 0.6))
        return data.map((d, i) => {
          const rose = d.close >= d.open
          const [top, end] = [y(Math.max(d.open, d.close)), y(Math.min(d.open, d.close))]
          return (
            <g key={i} stroke={rose ? up : down} strokeWidth={1.5}>
              <path d={`M${x(i)} ${y(d.high)}V${top}M${x(i)} ${end}V${y(d.low)}`} />
              <rect x={x(i) - wide / 2} y={top} width={wide} height={Math.max(1, end - top)} rx={1} fill={rose ? 'var(--panel)' : down} />
            </g>
          )
        })
      }}
    </Plot>
  )
}

/** The box holds the middle half of the values, and the line in it is the middle one. Values far away are dots. */
export function BoxPlot({ label, groups, format = count, height, tools, range }: Shared & { groups: { name: string; values: number[] }[]; range?: [number, number] }) {
  const boxes = groups.map((g) => ({ name: g.name, ...spread(g.values) }))
  const all = groups.flatMap((g) => g.values)
  const colour = 'var(--chart-1)'
  return (
    <Plot
      {...{ label, height, tools }}
      every
      names={groups.map((g) => g.name)}
      range={range ?? [Math.min(...all), Math.max(...all)]}
      format={format}
      tip={(i) => { const b = boxes[i]; return b ? [{ name: tr('Middle'), value: format(b.middle) }, { name: tr('Half are between'), value: tr('{from} and {to}', { from: format(b.low), to: format(b.high) }) }, ...(b.odd.length ? [{ name: tr('Unusual'), value: b.odd.map(format).join(', ') }] : [])] : [] }}
      numbers={{ head: [tr('Name'), tr('Lowest'), tr('A quarter are below'), tr('Middle'), tr('A quarter are above'), tr('Highest'), tr('Unusual')], rows: boxes.map((b) => [b.name, format(b.least), format(b.low), format(b.middle), format(b.high), format(b.most), b.odd.map(format).join(', ') || '–']) }}
    >
      {({ x, y, band }) => {
        const wide = Math.min(56, band * 0.55)
        return boxes.map((b, i) => (
          <g key={i} stroke={colour} strokeWidth={1.5} fill="none">
            <path d={`M${x(i)} ${y(b.most)}V${y(b.high)}M${x(i)} ${y(b.low)}V${y(b.least)}M${x(i) - wide / 4} ${y(b.most)}h${wide / 2}M${x(i) - wide / 4} ${y(b.least)}h${wide / 2}`} />
            <rect x={x(i) - wide / 2} y={y(b.high)} width={wide} height={Math.max(1, y(b.low) - y(b.high))} rx={3} fill="color-mix(in oklab, var(--chart-1) 22%, var(--panel))" />
            <path d={`M${x(i) - wide / 2} ${y(b.middle)}h${wide}`} strokeWidth={3} />
            {b.odd.map((v, n) => <circle key={n} cx={x(i)} cy={y(v)} r={4} fill="var(--chart-4)" stroke="var(--panel)" />)}
          </g>
        ))
      }}
    </Plot>
  )
}

/** How one amount becomes another, step by step. Leave `change` out for a total along the way. */
export function Waterfall({ label, steps, format = count, height, tools }: Shared & { steps: { name: string; change?: number }[] }) {
  let run = 0
  const bars = steps.map((s) => {
    const from = run
    run += s.change ?? 0
    return { ...s, from: s.change === undefined ? 0 : from, to: run, total: s.change === undefined }
  })
  // The first step fills up from nothing, so it reads as a total too.
  const kind = (b: (typeof bars)[number], i: number) => (b.total || i === 0 ? 'total' : (b.change ?? 0) >= 0 ? 'up' : 'down')
  const colours = { total: 'var(--chart-1)', up: 'var(--chart-3)', down: 'var(--chart-4)' }
  const names = { total: tr('Total'), up: tr('Added'), down: tr('Taken away') }
  const kinds = bars.map(kind)
  const write = (b: (typeof bars)[number], i: number) => (kind(b, i) === 'total' ? format(b.to) : `${(b.change ?? 0) < 0 ? '−' : '+'}${format(Math.abs(b.change ?? 0))}`)
  return (
    <Plot
      {...{ label, height, tools }}
      every
      names={steps.map((s) => s.name)}
      range={[Math.min(0, ...bars.map((b) => b.to)), Math.max(...bars.map((b) => b.to)) * 1.04]}
      legend={(['total', 'up', 'down'] as const).filter((k) => kinds.includes(k)).map((k) => ({ name: names[k], colour: colours[k] }))}
      tip={(i) => { const b = bars[i]; return b ? [{ name: names[kind(b, i)], value: write(b, i) }, ...(kind(b, i) === 'total' ? [] : [{ name: tr('Now at'), value: format(b.to) }])] : [] }}
      numbers={{ head: [tr('Step'), tr('Change'), tr('Now at')], rows: bars.map((b, i) => [b.name, kind(b, i) === 'total' ? '–' : write(b, i), format(b.to)]) }}
    >
      {({ x, y, band }) => {
        const wide = Math.min(64, band * 0.66)
        const side = Math.sign(x(1) - x(0)) || 1
        return bars.map((b, i) => (
          <g key={i}>
            {i < bars.length - 1 && <path d={`M${x(i) + (side * wide) / 2} ${y(b.to)}H${x(i + 1) - (side * wide) / 2}`} stroke="var(--ink-3)" strokeDasharray="2 2" />}
            <rect x={x(i) - wide / 2} y={y(Math.max(b.from, b.to))} width={wide} height={Math.max(1, Math.abs(y(b.from) - y(b.to)))} rx={3} fill={colours[kind(b, i)]} />
            {band > 84 && <text x={x(i)} y={y(Math.max(b.from, b.to)) - 6} textAnchor="middle" fontSize={12} fontWeight={560} fill="var(--ink)">{write(b, i)}</text>}
          </g>
        ))
      }}
    </Plot>
  )
}
