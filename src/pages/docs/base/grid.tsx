import { Tile, tileIds, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { type Page, pick } from '../types'

const classes = (v: Record<string, unknown>) =>
  ['grid', v.gap === 'small' ? 'gap-2' : v.gap === 'large' ? 'gap-8' : 'gap-4', v.phone !== '1' && `grid-cols-${v.phone}`, v.tablet !== v.phone && `sm:grid-cols-${v.tablet}`, v.desktop !== v.tablet && `lg:grid-cols-${v.desktop}`].filter(Boolean).join(' ')

function Screen({ name, columns, gap, width }: { name: string; columns: number; gap: number; width: string }) {
  return (
    <figure className={width}>
      <div className="grid content-start rounded-lg bg-fill p-2" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)`, gap }}>
        {Array.from({ length: 12 }, (_, i) => <span key={i} className="h-5 rounded-[3px] bg-edge" />)}
      </div>
      <figcaption className="mt-1.5 text-center text-[0.8125rem] text-ink-2">{name}</figcaption>
    </figure>
  )
}

export const page: Page = {
  when: 'Use a grid when things should line up in both directions. For one row of buttons or tags, use flex and let it wrap.',
  bench: {
    controls: [pick('phone', 'Phone columns', ['1', '2', '3']), pick('tablet', 'Tablet columns', ['1', '2', '3', '4'], '2'), pick('desktop', 'Desktop columns', ['1', '2', '3', '4', '6', '12'], '4'), pick('gap', 'Gap', ['small', 'medium', 'large'], 'medium')],
    show: (v) => {
      const gap = { small: 2, medium: 4, large: 8 }[String(v.gap)] ?? 4
      return (
        <div className="flex w-full items-end justify-center gap-4">
          <Screen name="Phone" columns={Number(v.phone)} gap={gap} width="w-14" />
          <Screen name="Tablet" columns={Number(v.tablet)} gap={gap} width="w-28" />
          <Screen name="Desktop" columns={Number(v.desktop)} gap={gap} width="min-w-0 flex-1 max-w-72" />
        </div>
      )
    },
    code: (v) => `<div className="${classes(v)}">\n  {items.map((item) => <Item key={item.id} {...item} />)}\n</div>`,
  },
  examples: [
    { show: 'Equal', title: 'Equal columns', note: 'Two on phones, three on tablets, six on desktops.', wide: true },
    { show: 'Fit', title: 'As many as fit', note: 'No screen sizes to think about: each column is at least 9rem wide.', wide: true },
    { show: 'Sidebar', title: 'Main and side column', note: 'The side column keeps its width, and drops below on small screens.', wide: true },
    { show: 'Twelve', title: 'Twelve columns', note: 'For layouts where rows split differently.', wide: true },
  ],
}

export function Equal() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {tileIds.map((id) => (
        <figure key={id}>
          <Tile id={id} className="block w-full rounded-lg" />
          <figcaption className="mt-1.5">{tiles[id].name}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export function Fit() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
      {['Tampines', 'Kuala Lumpur', 'Ipoh', 'Da Nang', 'Bandar Seri Begawan', 'Wellington', 'Chiang Mai'].map((city) => (
        <div key={city} className="rounded-lg bg-fill px-4 py-3">{city}</div>
      ))}
    </div>
  )
}

export function Sidebar() {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_14rem]">
      <div className="grid h-40 place-items-center rounded-lg bg-fill">Order details</div>
      <div className="grid h-20 place-items-center rounded-lg bg-fill md:h-40">Customer</div>
    </div>
  )
}

export function Twelve() {
  const spans = ['sm:col-span-12', 'sm:col-span-8', 'sm:col-span-4', 'sm:col-span-3', 'sm:col-span-6', 'sm:col-span-3']
  return (
    <div className="grid gap-3 sm:grid-cols-12">
      {spans.map((span, i) => (
        <div key={i} className={cx('rounded-lg bg-fill px-3 py-4 text-center text-[0.8125rem]', span)}>{span.replace('sm:col-span-', '')} of 12</div>
      ))}
    </div>
  )
}
