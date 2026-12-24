import { customers } from '@/demo/customers'
import { dueOn, type Invoice, lineTotal, standingOf, sums } from '@/demo/invoices'
import { Tile } from '@/demo/tiles'
import { longDate } from '@/lib/dates'
import { count, price } from '@/lib/format'

const plain = (day: string) => longDate(day).replace(/^\S+ /, '')

/** The invoice as the customer gets it, on screen and on paper. */
export function Paper({ invoice: i }: { invoice: Invoice }) {
  const { goods, off, vat, total } = sums(i)
  const c = customers.use().find((x) => x.name === i.customer)
  const rows = [['Goods', goods], off ? [`Discount, ${i.discount}%`, -off] : null, ['Delivery', i.delivery], [i.vat ? `VAT, ${i.vat}%` : 'VAT, paid by the buyer', vat]].filter((r) => r !== null) as [string, number][]
  const draft = i.state === 'Draft'
  const head = standingOf(i) === 'Paid' && i.paid ? `Paid on ${plain(i.paid)}` : i.days ? `To pay before ${plain(dueOn(i))}` : 'To pay when ordered'
  return (
    <article aria-label={draft ? 'Draft invoice' : `Invoice ${i.id}`} className="rounded-2xl bg-panel p-6 ring-1 ring-line sm:p-10 print:p-0 print:ring-0">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-3"><Tile id="alfama" size={44} className="rounded-lg" /><div><p className="text-lg font-[620]">Metadata</p><p className="text-ink-2">Rua do Forno 18, 4000 Porto</p></div></div>
        <div className="sm:text-end"><p className="text-[0.8125rem] text-ink-2">{head}</p><p className="text-3xl font-[520] tracking-tight">{price(total)}</p></div>
      </div>
      <dl className="mt-10 grid gap-6 sm:grid-cols-3 [&_dt]:mb-1 [&_dt]:text-[0.8125rem] [&_dt]:text-ink-2">
        <div><dt>For</dt><dd><span className="font-[560]">{i.customer || 'Nobody yet'}</span>{c && <><br />{c.id === 'hotel-brisa' && <>Avenida do Mar 7<br /></>}{[c.city, c.country].filter(Boolean).join(', ')}</>}</dd></div>
        <div><dt>Invoice</dt><dd>{draft ? 'Gets its number when sent' : i.id}{i.order && <><br />Order {i.order}</>}</dd></div>
        <div><dt>Date</dt><dd>{plain(i.day)}</dd></div>
      </dl>
      <div role="region" aria-label="What was ordered" tabIndex={0} className="relative mt-10 overflow-x-auto -outline-offset-2">
        <table className="w-full min-w-110">
          <thead className="text-[0.8125rem] text-ink-2"><tr><th scope="col" className="pb-2 text-start font-[450]">What</th><th scope="col" className="pb-2 text-end font-[450]">Pieces</th><th scope="col" className="pb-2 text-end font-[450]">Each</th><th scope="col" className="pb-2 text-end font-[450]">Total</th></tr></thead>
          <tbody>{i.lines.map((l) => <tr key={l.id} className="border-t border-line"><th scope="row" className="py-3 text-start font-[560]">{l.what || 'Not chosen yet'}{l.where && <span className="block text-[0.8125rem] font-[450] text-ink-2">{l.where}</span>}</th><td className="text-end">{count(l.pieces)}</td><td className="text-end">{price(l.price)}</td><td className="text-end">{price(lineTotal(l))}</td></tr>)}</tbody>
        </table>
      </div>
      <dl className="ms-auto max-w-xs border-t border-line pt-3 *:flex *:justify-between *:gap-4 *:py-1.5">
        {rows.map(([name, n]) => <div key={name}><dt className="text-ink-2">{name}</dt><dd>{price(n)}</dd></div>)}
        <div className="border-t border-line text-base font-[560]"><dt>Total</dt><dd>{price(total)}</dd></div>
      </dl>
      <p className="mt-10 max-w-prose whitespace-pre-line text-ink-2">Please pay to PT50 0000 0000 0000 0000 0000 0{!draft && ` and mention ${i.id}`}.{i.note && ` ${i.note}`}</p>
    </article>
  )
}
