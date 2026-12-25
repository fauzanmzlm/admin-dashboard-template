import { PlusIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import { type FormEvent, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { customers } from '@/demo/customers'
import { CustomerForm } from '../customers/form'
import { today } from '@/demo/data'
import { change, type Invoice, invoices, type Line, lineTotal, send, sums, usual, vatFor } from '@/demo/invoices'
import { products } from '@/demo/products'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { price } from '@/lib/format'
import { country, currencySign, locale, tr } from '@/lib/i18n'
import { amount } from '@/lib/masks'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { DateField } from '@/ui/date-field'
import { MaskedField, TextArea, TextField } from '@/ui/field'
import { useLeaveGuard } from '@/ui/leave-guard'
import { Select2 } from '@/ui/select2'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'

/** Numbers stay as text while someone types them. */
type Row = Omit<Line, 'pieces' | 'price'> & { pieces: string; price: string }
type Draft = { customer: string; day: string; days: number; rows: Row[]; delivery: string; discount: string; vat: number; note: string }
const num = (typed: string) => Number(typed.replaceAll(',', '')) || 0
let made = 0
const empty = (): Row => ({ id: `new${++made}`, what: '', where: '', pieces: '', price: '' })
const draftOf = (i?: Invoice): Draft => ({
  customer: i?.customer ?? '', day: i?.day ?? today, days: i?.days ?? 30, delivery: i ? amount(i.delivery.toFixed(2)) : '', discount: i?.discount ? String(i.discount) : '', vat: i?.vat ?? country.tax.usual, note: i?.note ?? usual,
  rows: i?.lines.map((l) => ({ ...l, pieces: amount(String(l.pieces)), price: amount(l.price.toFixed(2)) })) ?? [empty()],
})
const whole = (typed: string) => amount(typed.replaceAll('.', ''))

function LineRow({ row, tried, onChange, onRemove }: { row: Row; tried: boolean; onChange: (part: Partial<Row>) => void; onRemove?: () => void }) {
  const own = row.tile === undefined
  return (
    <li className="grid grid-cols-2 items-start gap-3 py-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_6rem_6.5rem_6rem_2.25rem]">
      <Select<TileId | 'own'>
        label={tr('What')} className="max-lg:col-span-2" value={row.tile ?? 'own'}
        onChange={(v) => onChange(v === 'own' ? { tile: undefined, what: '' } : { tile: v, what: tiles[v].name, price: tiles[v].price.toFixed(2) })}
        options={[{ value: 'own', label: tr('Something else') }, ...tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={18} className="rounded-xs" /> }))]}
      />
      {own
        ? <TextField label={tr('Describe it')} className="max-lg:col-span-2" autoComplete="off" placeholder={tr('Sample box')} value={row.what} onValueChange={(what) => onChange({ what })} error={tried && !row.what.trim() ? tr('Say what it is.') : undefined} />
        : <TextField label={tr('Where it goes')} className="max-lg:col-span-2" autoComplete="off" placeholder={tr('Optional')} value={row.where} onValueChange={(where) => onChange({ where })} />}
      <MaskedField label={tr('Pieces')} inputMode="numeric" tidy={whole} value={row.pieces} onChange={(pieces) => onChange({ pieces })} error={tried && !num(row.pieces) ? tr('How many?') : undefined} />
      <MaskedField label={tr('Each')} inputMode="decimal" tidy={amount} before={currencySign} value={row.price} onChange={(p) => onChange({ price: p })} error={tried && !num(row.price) ? tr('How much?') : undefined} />
      <p className="lg:text-end"><span className="block font-[560] lg:mb-1.5">{tr('Total')}</span><output className="flex h-10 items-center lg:justify-end">{price(lineTotal({ pieces: num(row.pieces), price: num(row.price) }))}</output></p>
      <Button look="quiet" icon aria-label={tr('Remove {what}', { what: row.what || tr('this line') })} disabled={!onRemove} onClick={onRemove} className="mt-7 justify-self-end"><XIcon aria-hidden /></Button>
    </li>
  )
}

function Form({ invoice }: { invoice?: Invoice }) {
  const go = useNavigate()
  const [first] = useState(() => draftOf(invoice))
  const [d, setD] = useState(first)
  const [tried, setTried] = useState(false)
  const box = useRef<HTMLFormElement>(null)
  const { guard, letGo } = useLeaveGuard(d !== first)
  const set = (part: Partial<Draft>) => setD((now) => ({ ...now, ...part }))
  const setRow = (id: string, part: Partial<Row>) => setD((now) => ({ ...now, rows: now.rows.map((r) => (r.id === id ? { ...r, ...part } : r)) }))
  const lines: Line[] = d.rows.map((r) => ({ ...r, what: r.what.trim(), where: r.where.trim(), pieces: num(r.pieces), price: num(r.price) }))
  const parts = { lines, delivery: num(d.delivery), discount: Math.min(100, num(d.discount)), vat: d.vat }
  const { goods, off, vat, total } = sums(parts)

  // Says so when a line asks for more tiles than there are.
  const all = products.use()
  const short = tileIds.flatMap((id) => {
    const wanted = lines.filter((l) => l.tile === id).reduce((sum, l) => sum + l.pieces, 0)
    const there = all.filter((p) => p.shape === id).reduce((sum, p) => sum + p.sizes.reduce((s, x) => s + x.stock, 0), 0)
    return wanted > there ? [tr('{name}: {wanted} asked, {there} in stock.', { name: tiles[id].name, wanted: wanted.toLocaleString(locale), there: there.toLocaleString(locale) })] : []
  })
  const ready = d.customer && d.day && lines.every((l) => l.what && l.pieces && l.price)

  const save = (sending: boolean) => {
    if (sending ? !ready : !d.customer) {
      setTried(true)
      requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
      return
    }
    const id = invoice?.id ?? `draft-${Math.max(0, ...invoices.get().map((i) => Number(/^draft-(\d+)$/.exec(i.id)?.[1] ?? 0))) + 1}`
    const next: Invoice = { ...parts, id, state: 'Draft', customer: d.customer, day: d.day || today, days: d.days, note: d.note.trim(), reminded: [] }
    change((list) => (invoice ? list.map((i) => (i.id === id ? next : i)) : [next, ...list]))
    letGo()
    const at = sending ? send(id) : id
    void go(`/invoices/${at}`)
    toast(sending ? tr('Invoice {at} sent to {customer}', { at, customer: d.customer }) : tr('Draft saved'))
  }
  const back = invoice ? `/invoices/${invoice.id}` : '/invoices'
  const totals: [string, number][] = [[tr('Goods'), goods], ...(off ? [[tr('Discount'), -off] as [string, number]] : []), [tr('Delivery'), parts.delivery], [tr('VAT, {vat}%', { vat: d.vat }), vat]]

  return (
    <>
      <Breadcrumb items={[{ label: tr('Invoices'), to: '/invoices' }, ...(invoice ? [{ label: tr('Draft'), to: back }, { label: tr('Change') }] : [{ label: tr('New') }])]} />
      <h1 className="mt-4 mb-8">{invoice ? tr('Change draft') : tr('New invoice')}</h1>
      <form ref={box} noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); save(true) }} className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid min-w-0 gap-10">
          <section aria-label={tr('Who and when')} className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <Select2
              label={tr('Customer')} placeholder={tr('Choose a customer')} className="sm:max-lg:col-span-2" error={tried && !d.customer ? tr('Choose a customer.') : undefined}
              options={customers.use().map((c) => ({ value: c.name, label: c.name, note: [c.city, c.country].filter(Boolean).join(', ') }))}
              value={d.customer ? { value: d.customer, label: d.customer } : undefined}
              onChange={(c) => set({ customer: c?.value ?? '', ...(c && { vat: vatFor(c.value) }) })}
              form={{ label: tr('New customer'), show: (words, done) => <CustomerForm start={words} onDone={(made) => done(made && { value: made.name, label: made.name })} /> }}
            />
            <DateField label={tr('Date')} today={today} value={d.day || undefined} onChange={(day = '') => set({ day })} error={tried && !d.day ? tr('Choose a date.') : undefined} />
            <Select label={tr('Time to pay')} value={String(d.days)} onChange={(v) => set({ days: Number(v) })} options={[['0', tr('When ordered')], ['14', tr('14 days')], ['30', tr('30 days')], ['60', tr('60 days')]].map(([value = '', label = '']) => ({ value, label }))} />
          </section>
          <section aria-labelledby="lines">
            <h2 id="lines">{tr('What they pay for')}</h2>
            <ul className="mt-1 divide-y divide-line border-b border-line">
              {d.rows.map((r) => <LineRow key={r.id} row={r} tried={tried} onChange={(part) => setRow(r.id, part)} onRemove={d.rows.length > 1 ? () => set({ rows: d.rows.filter((x) => x.id !== r.id) }) : undefined} />)}
            </ul>
            <Button look="secondary" className="mt-4" onClick={() => set({ rows: [...d.rows, empty()] })}><PlusIcon aria-hidden />{tr('Add line')}</Button>
            <div role="status" className="mt-4 grid gap-1 text-warn empty:hidden">{short.map((s) => <p key={s} className="flex items-center gap-1.5"><WarningCircleIcon weight="fill" aria-hidden className="shrink-0" />{s}</p>)}</div>
          </section>
          <section aria-label={tr('Extras')} className="grid items-start gap-4 sm:grid-cols-3">
            <MaskedField label={tr('Delivery')} inputMode="decimal" tidy={amount} before={currencySign} placeholder="0" value={d.delivery} onChange={(delivery) => set({ delivery })} />
            <TextField label={tr('Discount')} inputMode="numeric" after="%" placeholder="0" value={d.discount} onValueChange={(v) => { const n = v.replace(/\D/g, '').slice(0, 3); set({ discount: Number(n) > 100 ? '100' : n }) }} />
            <Select label={tr('VAT')} value={String(d.vat)} onChange={(v) => set({ vat: Number(v) })} options={country.tax.rates.map((r) => ({ value: String(r.rate), label: tr(r.name) }))} />
            <TextArea label={tr('Note')} className="sm:col-span-3" rows={2} value={d.note} onChange={(note) => set({ note })} />
          </section>
        </div>
        <aside aria-label={tr('Total')} className="rounded-2xl p-5 ring-1 ring-line soft:bg-panel xl:sticky xl:top-20">
          <dl className="grid gap-2.5 *:flex *:justify-between *:gap-4">
            {totals.map(([name, n]) => <div key={name}><dt className="text-ink-2">{name}</dt><dd>{price(n)}</dd></div>)}
            <div className="mt-1 items-baseline border-t border-line pt-3.5"><dt className="font-[560]">{tr('Total')}</dt><dd className="text-2xl font-[520] tracking-tight">{price(total)}</dd></div>
          </dl>
          <div className="mt-5 grid gap-2">
            <Button type="submit">{tr('Send invoice')}</Button>
            <Button look="secondary" onClick={() => save(false)}>{tr('Save as draft')}</Button>
            <LinkButton look="quiet" to={back}>{tr('Cancel')}</LinkButton>
          </div>
        </aside>
      </form>
      {guard}
    </>
  )
}

export function InvoiceEdit() {
  const { id } = useParams()
  const invoice = invoices.use().find((i) => i.id === id)
  // Keeps the form as it was while it is being sent and the page changes.
  const [start] = useState(invoice)
  if (id && start?.state !== 'Draft') return <><h1>{tr('This invoice can\'t be changed')}</h1><Empty title={tr('Only drafts can be changed')} action={<LinkButton to="/invoices" look="secondary">{tr('See all invoices')}</LinkButton>}>{tr('Once an invoice is sent, write a new one to correct it.')}</Empty></>
  return <Form key={id ?? 'new'} invoice={start} />
}
