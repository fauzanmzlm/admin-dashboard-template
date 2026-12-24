import { DownloadSimpleIcon, PaperPlaneTiltIcon } from '@phosphor-icons/react'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { count, price } from '@/lib/format'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { toast } from '@/ui/toast'

const lines: { tile: TileId; where: string; pieces: number }[] = [{ tile: 'rossio', where: 'Lobby floor', pieces: 2175 }, { tile: 'rossio', where: 'Stairs', pieces: 725 }]
const delivery = 180
const rate = 0.23

export function Invoice() {
  const tileSum = lines.reduce((all, l) => all + l.pieces * tiles[l.tile].price, 0)
  const vat = (tileSum + delivery) * rate
  const sums: [string, number][] = [['Tiles', tileSum], ['Delivery to Porto', delivery], ['VAT, 23%', vat]]
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center gap-2 print:hidden">
        <h1 className="me-auto">Invoice 2026-0912</h1>
        <Button look="secondary" onClick={() => window.print()}><DownloadSimpleIcon aria-hidden />Print or save</Button>
        <Button onClick={() => toast('Invoice sent to Hotel Brisa')}><PaperPlaneTiltIcon aria-hidden />Send</Button>
      </div>
      <article aria-label="Invoice 2026-0912" className="rounded-2xl bg-panel p-6 ring-1 ring-line sm:p-10 print:p-0 print:ring-0">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-center gap-3"><Tile id="alfama" size={44} className="rounded-lg" /><div><p className="text-lg font-[620]">Azulo</p><p className="text-ink-2">Rua do Forno 18, 4000 Porto</p></div></div>
          <div className="text-end"><p className="text-[0.8125rem] text-ink-2">To pay before 21 January 2027</p><p className="text-3xl font-[520] tracking-tight">{price(tileSum + delivery + vat)}</p><div className="mt-1.5 print:hidden"><Badge>Not paid yet</Badge></div></div>
        </div>
        <dl className="mt-10 grid gap-6 sm:grid-cols-3 [&_dt]:mb-1 [&_dt]:text-[0.8125rem] [&_dt]:text-ink-2">
          <div><dt>For</dt><dd><span className="font-[560]">Hotel Brisa</span><br />Avenida do Mar 7<br />4150 Porto</dd></div>
          <div><dt>Order</dt><dd>48209, placed 22 December 2026</dd></div>
          <div><dt>Date</dt><dd>24 December 2026</dd></div>
        </dl>
        <div role="region" aria-label="What was ordered" tabIndex={0} className="relative mt-10 overflow-x-auto -outline-offset-2">
          <table className="w-full min-w-110">
            <thead className="text-[0.8125rem] text-ink-2"><tr><th scope="col" className="pb-2 text-start font-[450]">Tile</th><th scope="col" className="pb-2 text-end font-[450]">Pieces</th><th scope="col" className="pb-2 text-end font-[450]">Each</th><th scope="col" className="pb-2 text-end font-[450]">Total</th></tr></thead>
            <tbody>{lines.map((l) => <tr key={l.where} className="border-t border-line"><th scope="row" className="py-3 text-start font-[560]">{tiles[l.tile].name}<span className="block text-[0.8125rem] font-[450] text-ink-2">{l.where}</span></th><td className="text-end">{count(l.pieces)}</td><td className="text-end">{price(tiles[l.tile].price)}</td><td className="text-end">{price(l.pieces * tiles[l.tile].price)}</td></tr>)}</tbody>
          </table>
        </div>
        <dl className="ms-auto max-w-xs border-t border-line pt-3 *:flex *:justify-between *:py-1.5">
          {sums.map(([name, n]) => <div key={name}><dt className="text-ink-2">{name}</dt><dd>{price(n)}</dd></div>)}
          <div className="border-t border-line text-base font-[560]"><dt>Total</dt><dd>{price(tileSum + delivery + vat)}</dd></div>
        </dl>
        <p className="mt-10 max-w-prose text-ink-2">Please pay to PT50 0000 0000 0000 0000 0000 0 and mention 2026-0912. Handmade tiles vary a little in colour. Mix the boxes before you lay them.</p>
      </article>
    </div>
  )
}
