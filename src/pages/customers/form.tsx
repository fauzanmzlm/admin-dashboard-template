import { type FormEvent, useState } from 'react'
import { customers, type Customer, type Kind, kinds, slug } from '@/demo/customers'
import { today } from '@/demo/data'
import { sellers } from '@/demo/money'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { RadioPick } from '@/ui/radio'
import { Select } from '@/ui/select'

/** The fields for a new customer. Used in a window, from the customers page and while writing an invoice. */
export function CustomerForm({ start = '', onDone }: { start?: string; onDone: (made?: Customer) => void }) {
  const [tried, setTried] = useState(false)
  const [name, setName] = useState(start)
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [kind, setKind] = useState<Kind>('Home')
  const [owner, setOwner] = useState(tr('Beatriz Lobo'))
  const taken = customers.use().some((c) => c.id === slug(name))
  const errors = {
    name: !slug(name) ? tr('Type a name.') : taken ? tr('There is already a customer with this name.') : undefined,
    email: /^\S+@\S+\.\S+$/.test(email) ? undefined : tr('Type an email address, like ana@example.com.'),
    city: city.trim() ? undefined : 'Type a town or city.',
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    // The window sits inside React's tree, so a form behind it would be sent too.
    e.stopPropagation()
    setTried(true)
    if (errors.name || errors.email || errors.city) return
    const made: Customer = { id: slug(name), name: name.trim(), kind, city: city.trim(), country: '', contact: name.trim(), email, since: today, owner, notes: [] }
    customers.set((all) => [made, ...all])
    onDone(made)
  }
  return (
    <form noValidate onSubmit={save} className="grid gap-4 pb-1">
      <TextField label={tr('Name')} hint={tr('A person or a company')} value={name} onValueChange={setName} error={tried ? errors.name : undefined} autoComplete="off" />
      <RadioPick label={tr('Kind')} look="chips" value={kind} onChange={setKind} options={kinds.map((k) => ({ value: k, label: tr(k) }))} />
      <TextField label={tr('Email')} type="email" value={email} onValueChange={setEmail} error={tried ? errors.email : undefined} autoComplete="off" />
      <div className="grid grid-cols-2 items-start gap-3">
        <TextField label={tr('City')} value={city} onValueChange={setCity} error={tried ? errors.city : undefined} autoComplete="off" />
        <Select label={tr('Looked after by')} value={owner} onChange={setOwner} options={sellers.map((s) => ({ value: s.name, label: s.name }))} />
      </div>
      <div className="mt-2 flex justify-end gap-2"><Button look="secondary" onClick={() => onDone()}>{tr('Cancel')}</Button><Button type="submit">{tr('Add customer')}</Button></div>
    </form>
  )
}
