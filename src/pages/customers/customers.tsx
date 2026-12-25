import { EnvelopeSimpleIcon, UserPlusIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { type Customer, customers, type Kind, kinds, slug, standing } from '@/demo/customers'
import { today } from '@/demo/data'
import { sellers } from '@/demo/money'
import { Tile, tiles } from '@/demo/tiles'
import { day, money } from '@/lib/format'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { RadioPick } from '@/ui/radio'
import { Select } from '@/ui/select'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'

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
  { id: 'orders', header: 'Orders', width: 90, number: true, value: (c) => c.orders },
  { id: 'spent', header: 'Spent', width: 110, number: true, value: (c) => c.spent, cell: (c) => <span>{money(c.spent)}{c.late > 0 && <span className="block text-[0.8125rem] text-bad">{money(c.late)} late</span>}</span> },
]

function AddCustomer() {
  const go = useNavigate()
  const [open, setOpen] = useState(false)
  const [tried, setTried] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [kind, setKind] = useState<Kind>('Home')
  const [owner, setOwner] = useState('Beatriz Lobo')
  const taken = customers.use().some((c) => c.id === slug(name))
  const errors = {
    name: !slug(name) ? 'Type a name.' : taken ? 'There is already a customer with this name.' : undefined,
    email: /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Type an email address, like ana@example.com.',
    city: city.trim() ? undefined : 'Type a town or city.',
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (errors.name || errors.email || errors.city) return
    const id = slug(name)
    customers.set((all) => [{ id, name: name.trim(), kind, city: city.trim(), country: '', contact: name.trim(), email, since: today, owner, notes: [] }, ...all])
    setOpen(false)
    void go(`/customers/${id}`)
    toast(`${name.trim()} added`)
  }
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) { setTried(false); setName(''); setEmail(''); setCity('') } }} trigger={<Button><UserPlusIcon aria-hidden />Add customer</Button>} title="Add customer">
      <form noValidate onSubmit={save} className="grid gap-4 pb-1">
        <TextField label="Name" hint="A person or a company" value={name} onValueChange={setName} error={tried ? errors.name : undefined} autoComplete="off" />
        <RadioPick label="Kind" look="chips" value={kind} onChange={setKind} options={kinds.map((k) => ({ value: k, label: k }))} />
        <TextField label="Email" type="email" value={email} onValueChange={setEmail} error={tried ? errors.email : undefined} autoComplete="off" />
        <div className="grid grid-cols-2 items-start gap-3">
          <TextField label="City" value={city} onValueChange={setCity} error={tried ? errors.city : undefined} autoComplete="off" />
          <Select label="Looked after by" value={owner} onChange={setOwner} options={sellers.map((s) => ({ value: s.name, label: s.name }))} />
        </div>
        <div className="mt-2 flex justify-end gap-2"><DialogClose render={<Button look="secondary" />}>Cancel</DialogClose><Button type="submit">Add customer</Button></div>
      </form>
    </Dialog>
  )
}

export function Customers() {
  const go = useNavigate()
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
        <AddCustomer />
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
