import { useState } from 'react'
import { addressCountries, findAddress } from '@/demo/addresses'
import { type Address, AddressFields } from '@/ui/address-fields'
import { Checkbox } from '@/ui/checkbox'
import { search } from '../keys'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use the search when you have an address service. Always leave the fields open, because new streets and odd addresses are never in the list.',
  examples: [
    { show: 'Search', title: 'Find it, or type it', note: 'Type “flores” to see it fill in the rest.', wide: true },
    { show: 'TwoAddresses', title: 'The same address twice', note: 'Most people send the invoice to the same place, so ask only when they do not.', wide: true },
    { show: 'Malaysian', title: 'In Malaysia', note: 'Type a postcode, such as 30000, and the state fills in by itself.', wide: true },
    { show: 'Problems', title: 'When something is missing' },
  ],
  keys: search,
  options: [
    ['value, onChange', 'Street, postcode, city and country, and the state in Malaysia.'],
    ['find', 'Gets the letters and returns the places. Ask your service here.', 'people type it all'],
    ['countries', 'The countries you deliver to.'],
    ['errors', 'What is wrong, for each part.'],
  ],
}

const empty: Address = { street: '', postcode: '', city: '', country: 'PT' }

export function Search() {
  const [address, setAddress] = useState(empty)
  return <AddressFields className="mx-auto max-w-lg" find={findAddress} countries={addressCountries} value={address} onChange={setAddress} />
}

export function TwoAddresses() {
  const [delivery, setDelivery] = useState<Address>({ street: 'Rua do Almada 210', postcode: '4050-032', city: 'Porto', country: 'PT' })
  const [invoice, setInvoice] = useState(empty)
  const [same, setSame] = useState(true)
  return (
    <div className="mx-auto grid max-w-lg gap-6">
      <fieldset><legend className="mb-3 text-base font-[560]">Deliver to</legend><AddressFields countries={addressCountries} value={delivery} onChange={setDelivery} /></fieldset>
      <Checkbox checked={same} onCheckedChange={setSame}>Send the invoice to the same address</Checkbox>
      {!same && <fieldset><legend className="mb-3 text-base font-[560]">Send the invoice to</legend><AddressFields countries={addressCountries} value={invoice} onChange={setInvoice} /></fieldset>}
    </div>
  )
}

export function Malaysian() {
  const [address, setAddress] = useState<Address>({ ...empty, country: 'MY' })
  return <AddressFields className="mx-auto max-w-lg" countries={addressCountries} value={address} onChange={setAddress} />
}

export function Problems() {
  const [address, setAddress] = useState<Address>({ street: 'Rua das Flores', postcode: '4050', city: 'Porto', country: 'PT' })
  const errors = {
    street: /\d/.test(address.street) ? undefined : 'Add the house number',
    postcode: /^\d{4}-\d{3}$/.test(address.postcode) ? undefined : 'Add the last three digits',
  }
  return <AddressFields className="w-full max-w-lg" countries={addressCountries} value={address} onChange={setAddress} errors={errors} />
}
