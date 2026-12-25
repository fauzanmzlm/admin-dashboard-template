import { ArrowsOutIcon, DotsThreeIcon, FileCsvIcon, ImageIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useRef, useState } from 'react'
import { saveBlob, saveFile, toCsv } from '@/lib/csv'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { locale, tr } from '@/lib/i18n'
import { Button } from '../button'
import { Dialog } from '../dialog'
import { Menu } from '../menu'
import { toast } from '../toast'

export type Series = {
  /** The name of the value in each row of data. */
  key: string
  name: string
  /** A theme colour, such as var(--chart-1). */
  colour?: string
  /** A thin broken line, for plans and targets. */
  dashed?: boolean
}
export type Row = Record<string, string | number>
export type Numbers = { head: string[]; rows: (string | number)[][] }

export const palette = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)']
export const colourOf = (s: Series, i: number) => s.colour ?? palette[i % palette.length] ?? 'var(--chart-1)'

/** The parts every axis chart shares, so they all look alike. */
export const tick = { fill: 'var(--ink-3)', fontSize: 12 }
export const xAxis = { tickLine: false, axisLine: { stroke: 'var(--edge)' }, tick, interval: 'equidistantPreserveStart', minTickGap: 6 } as const
export const yAxis = { width: 44, tickLine: false, axisLine: false, tick } as const
export const short = (n: number) => (Math.abs(n) >= 1000 ? `${(n / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })}k` : count(n))

type LegendItem = { name: string; colour: string; dashed?: boolean; /** Drawn as an outline. */ hollow?: boolean }
/** What each colour means. With `onHide`, people press a name to hide it. */
export function Legend({ items, line, hidden, onHide }: { items: LegendItem[]; line?: boolean; hidden?: Set<string>; onHide?: (name: string) => void }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-ink-2">
      {items.map((i) => {
        const off = hidden?.has(i.name)
        const inside = (
          <>
            {i.dashed || line ? <i aria-hidden className={cx('w-4 border-t-2', i.dashed && 'border-dashed')} style={{ borderColor: off ? 'var(--edge)' : i.colour }} /> : <i aria-hidden className={cx('size-2.5 rounded-xs', i.hollow && 'border-2')} style={i.hollow ? { borderColor: i.colour } : { background: off ? 'var(--edge)' : i.colour }} />}
            {i.name}
          </>
        )
        return (
          <li key={i.name} className="flex items-center gap-1.5">
            {onHide ? <button type="button" aria-pressed={!off} title={off ? tr('Show {name}', { name: i.name }) : tr('Hide {name}', { name: i.name })} onClick={() => onHide(i.name)} className={cx('flex min-h-6 items-center gap-1.5 hover:text-ink', off && 'text-ink-3 line-through')}>{inside}</button> : inside}
          </li>
        )
      })}
    </ul>
  )
}

/** Which names people hid. The last one always stays. */
export function useHidden(names: string[]) {
  const [hidden, setHidden] = useState(new Set<string>())
  const hide = (name: string) =>
    setHidden((was) => {
      const now = new Set(was)
      if (!now.delete(name)) now.add(name)
      return names.every((n) => now.has(n)) ? was : now
    })
  return [hidden, names.length > 1 ? hide : undefined] as const
}

/** The small card beside the pointer. */
export function Tip({ title, rows }: { title?: ReactNode; rows: { name: string; value: ReactNode; colour?: string }[] }) {
  return (
    <div data-no-picture className="rounded-lg bg-pop px-3 py-2 text-[0.8125rem] shadow-pop">
      {title && <p className="mb-0.5 font-[560]">{title}</p>}
      {rows.map((r) => (
        <p key={r.name} className="flex items-center gap-2">
          {r.colour && <i aria-hidden className="size-2 rounded-xs" style={{ background: r.colour }} />}
          <span className="flex-1 text-ink-2">{r.name}</span>
          <span className="ps-3 font-[560]">{r.value}</span>
        </p>
      ))}
    </div>
  )
}

type FrameProps = {
  label: string
  legend?: LegendItem[]
  line?: boolean
  hidden?: Set<string>
  onHide?: (name: string) => void
  numbers: Numbers
  /** A function is drawn again when the chart fills the window, with `tall` on. */
  children: ReactNode | ((tall: boolean) => ReactNode)
  /** A menu to fill the window, and to save the chart as a picture or its numbers as a file. */
  tools?: boolean
  /** The chart starts with its own line of text, so the menu can stand beside it. */
  headed?: boolean
  className?: string
}

/** The height of a chart that fills the window. */
export const TALL = 'max(16rem, calc(100dvh - 15rem))'
const fileName = (label: string) => label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')

/** Holds a chart, its legend, and the same numbers as a table for anyone who can't or won't read the picture. */
export function ChartFrame({ label, legend, line, hidden, onHide, numbers, children, tools, headed, className }: FrameProps) {
  const [open, setOpen] = useState(false)
  const [full, setFull] = useState(false)
  const picture = useRef<HTMLDivElement>(null)
  const id = useId()
  const key = legend && legend.length > 1 && <Legend items={legend} {...{ line, hidden, onHide }} />
  const savePicture = async () => {
    if (!picture.current) return
    try {
      const { pictureOf } = await import('@/lib/picture')
      saveBlob(`${fileName(label)}.png`, await pictureOf(picture.current, label))
    } catch {
      toast(tr('The picture was not saved'), { detail: tr('This browser could not draw it. Try another one.'), bad: true })
    }
  }
  return (
    <figure aria-label={label} className={cx('relative w-full min-w-0', className)}>
      {tools && (
        <div className="absolute end-0 -top-1.5 z-1">
          <Menu
            align="end"
            trigger={<Button look="quiet" size="small" icon aria-label={tr('Options for {label}', { label })}><DotsThreeIcon weight="bold" aria-hidden /></Button>}
            entries={[
              ...(typeof children === 'function' ? [{ label: tr('Fill the window'), icon: <ArrowsOutIcon aria-hidden />, run: () => setFull(true) }] : []),
              { label: tr('Save as a picture'), icon: <ImageIcon aria-hidden />, run: () => void savePicture() },
              { label: tr('Save the numbers'), icon: <FileCsvIcon aria-hidden />, run: () => saveFile(`${fileName(label)}.csv`, toCsv([numbers.head, ...numbers.rows])) },
            ]}
          />
        </div>
      )}
      <div ref={picture}>
        {(key || (tools && !headed)) && <div className={cx('mb-4 min-h-5', tools && 'pe-10')}>{key}</div>}
        {typeof children === 'function' ? children(false) : children}
      </div>
      <div className="mt-2 flex justify-end">
        <Button look="quiet" size="small" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? tr('Hide the numbers') : tr('Show the numbers')}</Button>
      </div>
      <div id={id} role="region" aria-label={tr('{label}, numbers', { label })} tabIndex={open ? 0 : undefined} className={open ? 'mt-2 max-h-64 overflow-auto rounded-lg ring-1 ring-line' : 'sr-only'}>
        <table className="w-full text-[0.8125rem]">
          <caption className="sr-only">{label}</caption>
          <thead><tr>{numbers.head.map((h, i) => <th key={h} scope="col" className={cx('sticky top-0 bg-side px-3 py-1.5 font-[450] text-ink-2', i ? 'text-end' : 'text-start')}>{h}</th>)}</tr></thead>
          <tbody>
            {numbers.rows.map((r, y) => (
              <tr key={y} className="border-t border-line">
                {r.map((v, x) => (x ? <td key={x} className="px-3 py-1.5 text-end">{typeof v === 'number' ? count(v) : v}</td> : <th key={x} scope="row" className="px-3 py-1.5 text-start font-[450]">{v}</th>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {typeof children === 'function' && tools && <Dialog open={full} onOpenChange={setFull} title={label} size="full">{key && <div className="mb-4">{key}</div>}{children(true)}</Dialog>}
    </figure>
  )
}
