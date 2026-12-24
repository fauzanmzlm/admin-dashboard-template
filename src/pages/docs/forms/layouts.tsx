import { useState } from 'react'
import { Button } from '@/ui/button'
import { TextArea, TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Start with one column. People read down the page faster than across it. Put fields side by side only when they belong together, such as postcode and city.',
  examples: [
    { show: 'OneColumn', title: 'One column', note: 'For most forms. Fields are as wide as their answers.' },
    { show: 'Paired', title: 'Two columns', note: 'Related fields share a row, and stack on phones.' },
    { show: 'Settings', title: 'Labels at the side', note: 'For settings pages, with a line of help for each group.', wide: true },
    { show: 'Inline', title: 'On one line', note: 'For a single quick answer.' },
  ],
}

const save = (words: string) => (e: React.FormEvent) => {
  e.preventDefault()
  toast(words)
}

export function OneColumn() {
  return (
    <form onSubmit={save('Customer added')} className="grid w-full max-w-sm gap-4">
      <TextField label="Name" autoComplete="name" />
      <TextField label="Email" type="email" autoComplete="email" />
      <TextField label="VAT number" hint="Only for companies" className="max-w-48" />
      <Button type="submit" className="mt-2 justify-self-start">Add customer</Button>
    </form>
  )
}

export function Paired() {
  const [country, setCountry] = useState('pt')
  return (
    <form onSubmit={save('Address saved')} className="grid w-full max-w-xl gap-4 sm:grid-cols-6">
      <TextField className="sm:col-span-3" label="First name" autoComplete="given-name" />
      <TextField className="sm:col-span-3" label="Last name" autoComplete="family-name" />
      <TextField className="sm:col-span-6" label="Street and number" autoComplete="street-address" />
      <TextField className="sm:col-span-2" label="Postcode" autoComplete="postal-code" />
      <TextField className="sm:col-span-4" label="City" autoComplete="address-level2" />
      <Select className="sm:col-span-3" label="Country" value={country} onChange={setCountry} options={[{ value: 'pt', label: 'Portugal' }, { value: 'es', label: 'Spain' }, { value: 'uk', label: 'United Kingdom' }]} />
      <div className="flex gap-2 sm:col-span-6">
        <Button type="submit">Save address</Button>
        <Button type="reset" look="quiet">Clear</Button>
      </div>
    </form>
  )
}

export function Settings() {
  const [about, setAbout] = useState('Hand-glazed tiles from Porto, made to order since 1987.')
  const row = 'grid gap-x-8 gap-y-4 py-6 first:pt-0 md:grid-cols-[14rem_minmax(0,1fr)]'
  return (
    <form onSubmit={save('Settings saved')} className="divide-y divide-line">
      <div className={row}>
        <div>
          <h3 className="font-[560]">Shop</h3>
          <p className="text-ink-2">Shown on invoices and in the footer.</p>
        </div>
        <div className="grid max-w-md gap-4">
          <TextField label="Shop name" defaultValue="Metadata" />
          <TextArea label="About" limit={160} value={about} onChange={setAbout} />
        </div>
      </div>
      <div className={row}>
        <div>
          <h3 className="font-[560]">Emails</h3>
          <p className="text-ink-2">Sent to everyone on the team.</p>
        </div>
        <div className="grid max-w-md gap-4">
          <Switch defaultChecked hint="Sent as soon as someone pays">New orders</Switch>
          <Switch hint="Every Monday at 08:00">Weekly summary</Switch>
        </div>
      </div>
      <div className="flex justify-end pt-6"><Button type="submit">Save settings</Button></div>
    </form>
  )
}

export function Inline() {
  return (
    <form onSubmit={save('Code added')} className="flex w-full max-w-sm items-end gap-2">
      <TextField className="flex-1" label="Discount code" autoComplete="off" />
      <Button type="submit" look="secondary" className="h-10">Use code</Button>
    </form>
  )
}
