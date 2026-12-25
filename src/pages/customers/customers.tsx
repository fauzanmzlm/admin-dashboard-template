import { EnvelopeSimpleIcon, UploadSimpleIcon, UserPlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { type Customer, customers, type Kind, kinds, slug, standing } from '@/demo/customers'
import { today } from '@/demo/data'
import { sellers } from '@/demo/money'
import { Tile, tiles } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { day, money } from '@/lib/format'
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
    id: 'name', header: 'Customer', width: 250, value: (c) => c.name,
    cell: (c) => (
      <span className="flex items-center gap-3">
        {c.favourite ? <Tile id={c.favourite} size={32} className="shrink-0 rounded-md" /> : <i className="size-8 shrink-0 rounded-md bg-fill" />}
        <TextLink alone to={`/customers/${c.id}`} className="truncate">{c.name}</TextLink>
      </span>
    ),
  },
  { id: 'kind', header: 'Kind', width: 100, value: (c) => c.kind },
  { id: 'city', header: 'City', width: 120, value: (c) => c.city },
  { id: 'contact', header: 'Contact', width: 150, value: (c) => c.contact, hidden: true },
  { id: 'owner', header: 'Looked after by', width: 150, value: (c) => c.owner },
  { id: 'likes', header: 'Buys most', width: 120, value: (c) => (c.favourite ? tiles[c.favourite].name : 'Nothing yet'), hidden: true },
  { id: 'last', header: 'Last order', width: 110, value: (c) => c.last ?? '', cell: (c) => (c.last ? day(c.last) : <span className="text-ink-2">None yet</span>) },
  { id: 'orders', header: 'Orders', width: 90, number: true, value: (c) => c.orders, sum: 'total' },
  { id: 'spent', header: 'Spent', width: 110, number: true, value: (c) => c.spent, sum: 'total', write: (v) => money(Number(v)), cell: (c) => <span>{money(c.spent)}{c.late > 0 && <span className="block text-[0.8125rem] text-bad">{money(c.late)} late</span>}</span> },
]

function AddCustomer() {
  const go = useNavigate()
  const [open, setOpen] = useState(false)
  const done = (made?: Customer) => {
    setOpen(false)
    if (!made) return
    void go(`/customers/${made.id}`)
    toast(`${made.name} added`)
  }
  return (
    <Dialog open={open} onOpenChange={setOpen} trigger={<Button><UserPlusIcon aria-hidden />Add customer</Button>} title="Add customer">
      <CustomerForm onDone={done} />
    </Dialog>
  )
}

const oneOf = (list: string[]) => (v: string) => list.find((o) => o.toLowerCase() === v.trim().toLowerCase().replace(/s$/, '')) ?? list.find((o) => o.toLowerCase() === v.trim().toLowerCase()) ?? v
const fields: ImportField[] = [
  { id: 'name', name: 'Name', need: true, same: ['customer', 'company', 'client'], check: (v) => (slug(v) ? undefined : 'Type a name.') },
  { id: 'email', name: 'Email', need: true, same: ['mail', 'e-mail address'], tidy: (v) => v.toLowerCase(), check: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? undefined : 'Like ana@example.com.') },
  { id: 'city', name: 'City', need: true, same: ['town', 'place'] },
  { id: 'kind', name: 'Kind', same: ['type', 'group'], tidy: oneOf(kinds), check: (v) => (kinds.some((k) => k === v) ? undefined : `${new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(kinds)}.`) },
  { id: 'owner', name: 'Looked after by', same: ['owner', 'seller', 'manager'], tidy: oneOf(sellers.map((s) => s.name)), check: (v) => (sellers.some((s) => s.name === v) ? undefined : 'Nobody has this name.') },
]
const example = `Company;Type;Town;E-mail;Manager
Casa Ferro;Hotel;Braga;ola@casa-ferro.example;Marta Sá
Lindgren & Co;Architect;Oslo;post@lindgren.example;Beatriz Lobo
Hotel Brisa;Hotel;Porto;rita@hotel-brisa.example;Inês Matos
Olive Yard;Shop;Seville;hola.olive-yard.example;Marta Sá
Bakker Badkamers;Shops;Utrecht;info@bakker.example;Beatriz Lobo
Atelier Blanc;Studio;Nantes;bonjour@blanc.example;Marta Sá
"Moss, Reed & Sons";Architect;Bath;hello@mossreed.example;
Quinta Alta;Hotel;;reservas@quinta-alta.example;Inês Matos`

function ImportCustomers() {
  const have = new Set(customers.use().map((c) => c.id))
  return (
    <ImportWindow
      title="Import customers" names={['customer', 'customers']} fields={fields} example={example}
      trigger={<Button look="secondary"><UploadSimpleIcon aria-hidden />Import</Button>}
      checkRow={(row, others) => {
        const id = slug(row.name ?? '')
        if (have.has(id)) return { field: 'name', problem: 'You already have this customer.' }
        return others.find((o) => slug(o.name ?? '') === id) !== row ? { field: 'name', problem: 'This name is in the file twice.' } : undefined
      }}
      onAdd={(rows) => {
        const made = rows.map((r): Customer => ({ id: slug(r.name ?? ''), name: r.name ?? '', kind: kinds.find((k) => k === r.kind) ?? 'Home', city: r.city ?? '', country: '', contact: r.name ?? '', email: r.email ?? '', since: today, owner: r.owner || (sellers[0]?.name ?? ''), notes: [] }))
        const ids = new Set(made.map((c) => c.id))
        customers.set((all) => [...made, ...all])
        toast(`${made.length} ${made.length === 1 ? 'customer' : 'customers'} added`, { undo: () => customers.set((all) => all.filter((c) => !ids.has(c.id))) })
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
          <h1>Customers</h1>
          <p className="mt-1 text-ink-2">{rows.length} people and companies. {late.length} of them {late.length === 1 ? 'has' : 'have'} a late payment.</p>
        </div>
        {can('customers', 'add') && <div className="flex gap-2"><ImportCustomers /><AddCustomer /></div>}
      </div>
      <DataTable
        key={kind}
        label="Customers"
        rows={kind === 'all' ? rows : rows.filter((c) => c.kind === kind)}
        columns={columns}
        getId={(c) => c.id}
        nameRow={(c) => c.name}
        sort={{ id: 'spent', desc: true }}
        pageSize={12}
        sizes={[12, 24, 48]}
        search="Name, city or contact"
        choose
        file="customers"
        groups={['kind', 'city', 'owner']}
        filters={<Select hideLabel label="Kind" className="w-36" value={kind} onChange={setKind} options={[{ value: 'all', label: 'Every kind' }, ...kinds.map((k) => ({ value: k, label: `${k}s` }))]} />}
        card={(c) => (
          <>
            <div className="flex items-start gap-3">
              {c.favourite ? <Tile id={c.favourite} size={48} className="shrink-0 rounded-lg" /> : <i className="size-12 shrink-0 rounded-lg bg-fill" />}
              <div className="min-w-0"><TextLink alone to={`/customers/${c.id}`} className="block truncate">{c.name}</TextLink><p className="truncate text-ink-2">{c.kind}, {c.city}</p></div>
            </div>
            <p className="mt-4">{money(c.spent)} in {c.orders} {c.orders === 1 ? 'order' : 'orders'}</p>
            <p className="text-ink-2">{c.late > 0 ? <span className="text-bad">{money(c.late)} late</span> : c.last ? `Last order ${day(c.last)}` : 'No orders yet'}</p>
          </>
        )}
        actions={(picked) => <Button look="secondary" onClick={() => void go(`/mail/drafts?to=${encodeURIComponent(picked.map((c) => c.email).join(', '))}`)}><EnvelopeSimpleIcon aria-hidden />Write to {picked.length === 1 ? 'them' : `all ${picked.length}`}</Button>}
      />
    </>
  )
}
