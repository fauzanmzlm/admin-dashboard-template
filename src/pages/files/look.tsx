import { FileIcon, FilePdfIcon, FileTextIcon, FileZipIcon, FilmStripIcon, FolderIcon, type Icon, ImageIcon, RulerIcon, TableIcon } from '@phosphor-icons/react'
import { orders, today } from '@/demo/data'
import type { Entry, Kind } from '@/demo/files'
import { Floor } from '@/demo/floor'
import poster from '@/demo/media/laying-a-floor.jpg'
import clip from '@/demo/media/laying-a-floor.mp4'
import captions from '@/demo/media/laying-a-floor.vtt?url'
import { Tile, tiles } from '@/demo/tiles'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { addDays, daysBetween, shortDate } from '@/lib/dates'
import { count, price } from '@/lib/format'
import { saveFile, toCsv } from '@/lib/csv'
import { time, tr } from '@/lib/i18n'
import { sst } from '@/malaysia'
import { Empty } from '@/ui/bits'
import { Video } from '@/ui/video'

export const kinds: Record<Kind, { name: string; Icon: Icon }> = {
  folder: { name: tr('Folder'), Icon: FolderIcon }, picture: { name: tr('Picture'), Icon: ImageIcon }, drawing: { name: tr('Drawing'), Icon: RulerIcon }, sheet: { name: tr('Spreadsheet'), Icon: TableIcon },
  text: { name: tr('Text'), Icon: FileTextIcon }, pdf: { name: 'PDF', Icon: FilePdfIcon }, video: { name: tr('Video'), Icon: FilmStripIcon }, zip: { name: 'Zip', Icon: FileZipIcon }, other: { name: tr('File'), Icon: FileIcon },
}
export const bytes = (n: number) => (n < 1000 ? tr('{n} bytes', { n }) : n < 1e6 ? `${Math.round(n / 1e3)} kB` : `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB`)
const dayWord = (day: string) => (day === today ? tr('Today') : day === addDays(today, -1) ? tr('Yesterday') : shortDate(day))
export const when = (stamp: string) => (daysBetween(stamp.slice(0, 10), today) < 2 ? `${dayWord(stamp.slice(0, 10))}, ${time(stamp.slice(11))}` : dayWord(stamp.slice(0, 10)))
export const dayGroup = (stamp: string) => {
  const day = stamp.slice(0, 10)
  const ago = daysBetween(day, today)
  return ago < 2 ? dayWord(day) : ago < 7 ? tr('Earlier this week') : ago < 31 ? tr('In the last month') : tr('Older')
}

const walls = { kinta: '#D9D3C4', kenanga: '#C9D3E8', sireh: '#D5DED6', telaga: '#E4DDD0', senja: '#E9DCC4', plain: '#5C5A55' }

/** Pictures are drawn from the tiles, so no photo needs a licence. */
function Scene({ e }: { e: Entry }) {
  const tile = e.tile ?? 'plain'
  if (e.kind === 'drawing')
    return (
      <svg viewBox="0 0 160 120" aria-hidden className="size-full bg-side text-ink-2">
        <g stroke="currentColor" strokeWidth="0.6" fill="none"><path d="M50 14v8M110 14v8M50 18h60M126 30h8M126 90h8M130 30v60" /><path d="M50 26v68M110 26v68M46 30h68M46 90h68" strokeDasharray="2 2" opacity="0.6" /></g>
        <svg x="50" y="30" width="60" height="60" viewBox="0 0 40 40"><rect width="40" height="40" fill={tiles[tile].ground} />{tiles[tile].art}</svg>
        <g fill="currentColor" fontSize="6" textAnchor="middle"><text x="80" y="13">{tr('14 cm')}</text><text x="144" y="62">{tr('14 cm')}</text></g>
      </svg>
    )
  if (e.scene === 'wall') return <Floor tile={tile} cols={8} rows={6} className="size-full" />
  if (e.scene === 'room')
    return (
      <div aria-hidden className="relative size-full overflow-hidden" style={{ background: walls[tile], perspective: '60cqw', containerType: 'size' }}>
        <i className="absolute start-[12%] top-[10%] h-[42%] w-[22%] bg-white/55" />
        <div className="absolute top-[58%] left-[-60%] h-[150%] w-[220%] origin-top" style={{ transform: 'perspective(90cqw) rotateX(62deg)' }}><Floor tile={tile} cols={18} rows={12} className="size-full" /></div>
        <i className="absolute inset-x-0 top-[56.5%] h-[2%] bg-white/80" />
      </div>
    )
  return <div aria-hidden className="relative size-full bg-[#CFCBC0]"><Tile id={tile} className="absolute inset-0 m-auto aspect-square h-3/5 shadow-[0_6px_14px_rgb(0_0_0/0.25)]" /></div>
}
const Shot = ({ e }: { e: Entry }) => (e.url ? <img src={e.url} alt="" draggable={false} className="size-full object-contain" /> : <Scene e={e} />)
const seen = (e: Entry) => e.kind === 'picture' || e.kind === 'drawing'

export function Thumb({ e, small }: { e: Entry; small?: boolean }) {
  const { Icon } = kinds[e.kind]
  return (
    <span aria-hidden className={cx('grid shrink-0 place-items-center overflow-hidden bg-side text-ink-2 ring-1 ring-line ring-inset', small ? 'size-9 rounded-md' : 'aspect-4/3 w-full rounded-lg')}>
      {seen(e) && (e.url || e.tile) ? <Shot e={e} /> : e.kind === 'video' && !e.url ? <img src={poster} alt="" draggable={false} className="size-full object-cover" /> : <Icon size={small ? 20 : 34} weight={e.kind === 'folder' ? 'fill' : 'light'} />}
    </span>
  )
}

const paper = 'mx-auto w-full max-w-2xl bg-white p-8 text-[#18202f] shadow-pop sm:p-14'
function Paper({ id }: { id: string }) {
  const o = orders.find((x) => x.id === id)
  if (!o) return null
  const tax = o.total * (sst.usual / 100)
  return (
    <div className={paper}>
      <div className="flex justify-between gap-4"><div className="flex items-center gap-3"><Tile id="kinta" size={36} className="rounded-md" /><div><p className="font-[620]">Metadata</p><p className="text-[0.8125rem]">18 Jalan Tanur, 30000 Ipoh</p></div></div><p className="text-end">{tr('Invoice {id}', { id: o.id })}<br />{shortDate(o.placed)}</p></div>
      <p className="mt-10 font-[560]">{o.customer}</p><p>{o.city}</p>
      <dl className="mt-10 grid grid-cols-[1fr_auto] gap-y-3 border-t border-[#18202f] pt-4 [&_dd]:text-end">
        <dt>{count(o.pieces)} {tiles[o.tile].name}</dt><dd>{price(o.total)}</dd><dt>{tr('SST, {sst}%', { sst: sst.usual })}</dt><dd>{price(tax)}</dd><dt className="font-[620]">{tr('To pay')}</dt><dd className="font-[620]">{price(o.total + tax)}</dd>
      </dl>
      <p className="mt-12 text-[0.8125rem]">{tr('Please pay within 30 days and mention the invoice number.')}</p>
    </div>
  )
}

/** Everything the full screen can show. `live` means people read, scroll or play it. */
export function previewOf(e: Entry): { show: ReactNode; live?: boolean } {
  if (seen(e) && (e.url || e.tile)) return { show: <Shot e={e} /> }
  if (e.kind === 'video') return { live: true, show: <div className="mx-auto max-w-4xl"><Video title={e.name} src={e.url ?? clip} poster={e.url ? undefined : poster} captions={e.url ? undefined : captions} /></div> }
  if (e.invoice) return { live: true, show: <Paper id={e.invoice} /> }
  if (e.words !== undefined) {
    const [title, ...rest] = e.words.split('\n')
    return { live: true, show: e.kind === 'pdf' ? <div className={paper}><p className="text-xl font-[560]">{title}</p><p className="mt-4 leading-relaxed whitespace-pre-line">{rest.join('\n').trim()}</p></div> : <p className="mx-auto max-w-[65ch] text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap">{e.words}</p> }
  }
  if (e.rows) {
    const [head = [], ...body] = e.rows
    const side = (c: string | number) => (typeof c === 'number' ? 'text-end' : 'text-start')
    return {
      live: true,
      show: (
        <table className="mx-auto w-full max-w-3xl border-collapse bg-panel tabular-nums [&_td]:border [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-line [&_th]:bg-side [&_th]:px-3 [&_th]:py-2 [&_th]:font-[560]">
          <caption className="sr-only">{e.name}</caption>
          <thead><tr>{head.map((c, i) => <th key={i} scope="col" className={side(body[0]?.[i] ?? '')}>{c}</th>)}</tr></thead>
          <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={side(c)}>{typeof c === 'number' ? count(c) : c}</td>)}</tr>)}</tbody>
        </table>
      ),
    }
  }
  const { Icon } = kinds[e.kind]
  return { live: true, show: <Empty className="pt-[20vh]" art={<Icon size={48} weight="light" />} title={tr('No preview for this kind of file')}>{tr('Download it to open it on your computer.')}</Empty> }
}

/** Saves what the demo really has. Returns false when there is only a drawing or a page to look at. */
export function download(e: Entry) {
  const address = e.url ?? (e.kind === 'video' ? clip : undefined)
  if (address) {
    const a = document.createElement('a')
    a.href = address
    a.download = e.name
    a.click()
  } else if (e.rows) saveFile(e.name, toCsv(e.rows))
  else if (e.words && e.kind === 'text') saveFile(e.name, e.words, 'text/plain')
  else return false
  return true
}
