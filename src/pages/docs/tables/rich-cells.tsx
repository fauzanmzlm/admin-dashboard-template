import { CopyIcon, DotsThreeIcon, PauseIcon, PencilSimpleIcon } from '@phosphor-icons/react'
import { range, type RangeLine } from '@/demo/range'
import { Tile, tiles } from '@/demo/tiles'
import { count, price } from '@/lib/format'
import { AvatarGroup } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Change } from '@/ui/change'
import { type Column, DataTable } from '@/ui/data-table'
import { Menu } from '@/ui/menu'
import { Progress } from '@/ui/progress'
import { Stars } from '@/ui/rating'
import { Sparkline } from '@/ui/sparkline'
import { NumberCell, NumberHead, Table } from '@/ui/table'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use these when a shape says more than its number: which way sales go, how full a shelf is. Two or three such columns are plenty, or the table turns into a dashboard.',
  examples: [
    { show: 'Range', title: 'Trends, stock, stars and people', note: 'Every column still sorts, by the number behind the drawing.', wide: true },
    { show: 'Heat', title: 'Shaded by amount', note: 'The stronger the colour, the more was sold. The numbers stay, so nobody has to guess.', wide: true },
  ],
}

const last = (r: RangeLine) => r.weeks.at(-1) ?? 0
const columns: Column<RangeLine>[] = [
  {
    id: 'tile', header: 'Tile', width: 220, value: (r) => tiles[r.tile].name,
    cell: (r) => (
      <span className="flex items-center gap-3">
        <Tile id={r.tile} size={40} className="shrink-0 rounded-md" />
        <span className="min-w-0"><span className="block truncate font-[560]">{tiles[r.tile].name}</span><span className="block text-[0.8125rem] text-ink-2">{price(tiles[r.tile].price)}</span></span>
      </span>
    ),
  },
  {
    id: 'sold', header: 'Sold each week', width: 290, value: last,
    cell: (r) => (
      <span className="flex items-center gap-3">
        <span className="w-20 shrink-0"><Sparkline values={r.weeks} className="h-8" /></span>
        <span><span className="block">{count(last(r))}</span><Change now={last(r)} before={r.weeks.at(-2) ?? 0} than="last week" good="up" /></span>
      </span>
    ),
  },
  { id: 'stock', header: 'On the shelf', width: 170, value: (r) => r.stock / r.room, cell: (r) => <Progress label={`${tiles[r.tile].name} on the shelf`} hideLabel value={(r.stock / r.room) * 100} detail={`${count(r.stock)} of ${count(r.room)}`} /> },
  { id: 'stars', header: 'Stars', width: 150, value: (r) => r.stars, cell: (r) => <span className="flex items-center gap-2"><Stars value={r.stars} size={14} /><span className="text-ink-2">{r.reviews}</span></span> },
  { id: 'makers', header: 'Made by', width: 130, value: (r) => r.makers.join(', '), cell: (r) => <AvatarGroup people={r.makers.map((name) => ({ name }))} max={3} /> },
  { id: 'tags', header: 'Good to know', width: 190, value: (r) => r.tags.join(', '), cell: (r) => <span className="flex gap-1.5">{r.tags.map((t) => <Badge key={t}>{t}</Badge>)}</span> },
  {
    id: 'more', header: 'Actions', width: 60, buttons: true, value: () => '',
    cell: (r) => (
      <Menu
        align="end"
        trigger={<Button look="quiet" size="small" icon aria-label={`Actions for ${tiles[r.tile].name}`}><DotsThreeIcon weight="bold" aria-hidden /></Button>}
        entries={[
          { label: 'Change price', icon: <PencilSimpleIcon />, run: () => toast('Open your own form here') },
          { label: 'Copy name', icon: <CopyIcon />, run: () => void navigator.clipboard.writeText(tiles[r.tile].name).then(() => toast('Name copied')) },
          { label: 'Stop selling', icon: <PauseIcon />, run: () => toast(`${tiles[r.tile].name} is no longer for sale`) },
        ]}
      />
    ),
  },
]

export function Range() {
  return <DataTable label="Tiles and how they sell" rows={range} columns={columns} getId={(r) => r.tile} sort={{ id: 'sold', desc: true }} />
}

const most = Math.max(...range.flatMap((r) => r.weeks))

export function Heat() {
  return (
    <Table caption="Tiles sold each week" look="boxed">
      <thead><tr><th scope="col">Tile</th>{range[0]?.weeks.map((_, i) => <NumberHead key={i}>Week {i + 45}</NumberHead>)}</tr></thead>
      <tbody>
        {range.map((r) => (
          <tr key={r.tile}>
            <th scope="row" className="font-[450] whitespace-nowrap">{tiles[r.tile].name}</th>
            {r.weeks.map((n, i) => <NumberCell key={i} style={{ background: `color-mix(in srgb, var(--chart-1) ${Math.round((n / most) * 38)}%, var(--panel))` }}>{count(n)}</NumberCell>)}
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
