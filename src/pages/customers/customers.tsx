import { EnvelopeSimpleIcon, UploadSimpleIcon, UserPlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { type Customer, customers, type Kind, kinds, slug, standing } from '@/demo/customers'
import { today } from '@/demo/data'
import { sellers } from '@/demo/money'
import { Tile, tiles } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { day, money } from '@/lib/format'
import { locale, tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Dialog } from '@/ui/dialog'
import { type ImportField, ImportWindow } from '@/ui/import-window'
import { Select } from '@/ui/select'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { CustomerForm } from './form'

type Row = Customer & ReturnType<typeof standing>

const columns: Column<Row>[] = [
  {
    id: 'name', header: tr('Customer'), width: 250, value: (c) => c.name,
    cell: (c) => (
      <span className="flex items-center gap-3">
        {c.favourite ? <Tile id={c.favourite} size={32} className="shrink-0 rounded-md" /> : <i className="size-8 shrink-0 rounded-md bg-fill" />}
        <TextLink alone to={`/customers/${c.id}`} className="truncate">{c.name}</TextLink>
      </span>
    ),
  },
  { id: 'kind', header: tr('Kind'), width: 100, value: (c) => tr(c.kind) },
  { id: 'city', header: tr('City'), width: 120, value: (c) => c.city },
  { id: 'contact', header: tr('Contact'), width: 150, value: (c) => c.contact, hidden: true },
  { id: 'owner', header: tr('Looked after by'), width: 150, value: (c) => c.owner },
  { id: 'likes', header: tr('Buys most'), width: 120, value: (c) => (c.favourite ? tiles[c.favourite].name : tr('Nothing yet')), hidden: true },
  { id: 'last', header: tr('Last order'), width: 110, value: (c) => c.last ?? '', cell: (c) => (c.last ? day(c.last) : <span className="text-ink-2">{tr('None yet')}</span>) },
  { id: 'orders', header: tr('Orders'), width: 90, number: true, value: (c) => c.orders, sum: 'total' },
  { id: 'spent', header: tr('Spent'), width: 110, number: true, value: (c) => c.spent, sum: 'total', write: (v) => money(Number(v)), cell: (c) => <span>{money(c.spent)}{c.late > 0 && <span className="block text-[0.8125rem] text-bad">{tr('{late} late', { late: money(c.late) })}</span>}</span> },
]

function AddCustomer() {
  const go = useNavigate()
  const [open, setOpen] = useState(false)
  const done = (made?: Customer) => {
    setOpen(false)
    if (!made) return
    void go(`/customers/${made.id}`)
    toast(tr('{name} added', { name: made.name }))
  }
  return (
    <Dialog open={open} onOpenChange={setOpen} trigger={<Button><UserPlusIcon aria-hidden />{tr('Add customer')}</Button>} title={tr('Add customer')}>
      <CustomerForm onDone={done} />
    </Dialog>
  )
}

const oneOf = (list: string[]) => (v: string) => list.find((o) => o.toLowerCase() === v.trim().toLowerCase().replace(/s$/, '')) ?? list.find((o) => o.toLowerCase() === v.trim().toLowerCase()) ?? v
const fields: ImportField[] = [
  { id: 'name', name: tr('Name'), need: true, same: ['customer', 'company', 'client'], check: (v) => (slug(v) ? undefined : tr('Type a name.')) },
  { id: 'email', name: tr('Email'), need: true, same: ['mail', tr('e-mail address')], tidy: (v) => v.toLowerCase(), check: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? undefined : tr('Like ana@example.com.')) },
  { id: 'city', name: tr('City'), need: true, same: ['town', 'place'] },
  { id: 'kind', name: tr('Kind'), same: ['type', 'group'], tidy: oneOf(kinds), check: (v) => (kinds.some((k) => k === v) ? undefined : `${new Intl.ListFormat(locale, { type: 'disjunction' }).format(kinds.map((k) => tr(k)))}.`) },
  { id: 'owner', name: tr('Looked after by'), same: ['owner', 'seller', 'manager'], tidy: oneOf(sellers.map((s) => s.name)), check: (v) => (sellers.some((s) => s.name === v) ? undefined : tr('Nobody has this name.')) },
]
const example = tr(`Company;Type;Town;E-mail;Manager
Vila Damai;Hotel;Langkawi;hai@vila-damai.example;Farah Idris
Lim & Co;Architect;Muar;post@lim.example;Zulaikha Noor
Hotel Bayu;Hotel;Ipoh;rohana@hotel-bayu.example;Aisyah Rahman
Laman Hijau;Shop;Klang;hai.laman-hijau.example;Farah Idris
Bilik Air Baharu;Shops;Seremban;info@bilik-air.example;Zulaikha Noor
Studio Putih;Studio;Miri;hai@studio-putih.example;Farah Idris
"Musa, Raj & Rakan";Architect;Sibu;hello@musaraj.example;
Bukit Tinggi;Hotel;;tempahan@bukit-tinggi.example;Aisyah Rahman`)

function ImportCustomers() {
  const have = new Set(customers.use().map((c) => c.id))
  return (
    <ImportWindow
      title={tr('Import customers')} names={[tr('customer'), tr('customers')]} fields={fields} example={example}
      trigger={<Button look="secondary"><UploadSimpleIcon aria-hidden />{tr('Import')}</Button>}
      checkRow={(row, others) => {
        const id = slug(row.name ?? '')
        if (have.has(id)) return { field: 'name', problem: tr('You already have this customer.') }
        return others.find((o) => slug(o.name ?? '') === id) !== row ? { field: 'name', problem: tr('This name is in the file twice.') } : undefined
      }}
      onAdd={(rows) => {
        const made = rows.map((r): Customer => ({ id: slug(r.name ?? ''), name: r.name ?? '', kind: kinds.find((k) => k === r.kind) ?? 'Home', city: r.city ?? '', country: '', contact: r.name ?? '', email: r.email ?? '', since: today, owner: r.owner || (sellers[0]?.name ?? ''), notes: [] }))
        const ids = new Set(made.map((c) => c.id))
        customers.set((all) => [...made, ...all])
        toast(tr('{n} {x} added', { n: made.length, x: made.length === 1 ? tr('customer') : tr('customers') }), { undo: () => customers.set((all) => all.filter((c) => !ids.has(c.id))) })
      }}
    />
  )
}

export function Customers() {
  const go = useNavigate()
  const { can } = useAccess()
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const rows = customers.use().map((c) => ({ ...c, ...standing(c.name) }))
  const late = rows.filter((c) => c.late > 0)
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{tr('Customers')}</h1>
          <p className="mt-1 text-ink-2">{tr('{n} people and companies. {n2} of them {x} a late payment.', { n: rows.length, n2: late.length, x: late.length === 1 ? tr('has') : tr('have') })}</p>
        </div>
        {can('customers', 'add') && <div className="flex flex-wrap gap-2"><ImportCustomers /><AddCustomer /></div>}
      </div>
      <DataTable
        key={kind}
        label={tr('Customers')}
        rows={kind === 'all' ? rows : rows.filter((c) => c.kind === kind)}
        columns={columns}
        getId={(c) => c.id}
        nameRow={(c) => c.name}
        sort={{ id: 'spent', desc: true }}
        pageSize={12}
        sizes={[12, 24, 48]}
        search={tr('Name, city or contact')}
        choose
        file="customers"
        groups={['kind', 'city', 'owner']}
        filters={<Select hideLabel label={tr('Kind')} className="w-36" value={kind} onChange={setKind} options={[{ value: 'all', label: tr('Every kind') }, ...kinds.map((k) => ({ value: k, label: tr(`${k}s`) }))]} />}
        card={(c) => (
          <>
            <div className="flex items-start gap-3">
              {c.favourite ? <Tile id={c.favourite} size={48} className="shrink-0 rounded-lg" /> : <i className="size-12 shrink-0 rounded-lg bg-fill" />}
              <div className="min-w-0"><TextLink alone to={`/customers/${c.id}`} className="block truncate">{c.name}</TextLink><p className="truncate text-ink-2">{tr(c.kind)}, {c.city}</p></div>
            </div>
            <p className="mt-4">{tr('{spent} in {orders} {x}', { spent: money(c.spent), orders: c.orders, x: c.orders === 1 ? tr('order') : tr('orders') })}</p>
            <p className="text-ink-2">{c.late > 0 ? <span className="text-bad">{tr('{late} late', { late: money(c.late) })}</span> : c.last ? tr('Last order {last}', { last: day(c.last) }) : tr('No orders yet')}</p>
          </>
        )}
        actions={(picked) => <Button look="secondary" onClick={() => void go(`/mail/drafts?to=${encodeURIComponent(picked.map((c) => c.email).join(', '))}`)}><EnvelopeSimpleIcon aria-hidden />{tr('Write to {x}', { x: picked.length === 1 ? tr('them') : tr('all {n}', { n: picked.length }) })}</Button>}
      />
    </>
  )
}
