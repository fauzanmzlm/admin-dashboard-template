import { useState } from 'react'
import { findAddress } from '@/demo/addresses'
import { type Address, AddressFields } from '@/ui/address-fields'
import { Checkbox } from '@/ui/checkbox'
import { search } from '../keys'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use the search when you have an address service. Always leave the fields open, because new streets and odd addresses are never in the list.',
  examples: [
    { show: 'Search', title: 'Find it, or type it', note: 'Type “bunga” to see it fill in the rest.', wide: true },
    { show: 'TwoAddresses', title: 'The same address twice', note: 'Most people send the invoice to the same place, so ask only when they do not.', wide: true },
    { show: 'Typed', title: 'The state follows the postcode', note: 'Type a postcode, such as 30000. People can still change the state, because a few towns near a border differ.', wide: true },
    { show: 'Problems', title: 'When something is missing' },
  ],
  keys: search,
  options: [
    ['value, onChange', 'Street, postcode, city and state.'],
    ['find', 'Gets the letters and returns the places. Ask your service here.', 'people type it all'],
    ['errors', 'What is wrong, for each part.'],
  ],
}

const empty: Address = { street: '', postcode: '', city: '' }

export function Search() {
  const [address, setAddress] = useState(empty)
  return <AddressFields className="mx-auto max-w-lg" find={findAddress} value={address} onChange={setAddress} />
}

export function TwoAddresses() {
  const [delivery, setDelivery] = useState<Address>({ street: '210 Jalan Tanur', postcode: '30000', city: 'Ipoh', state: 'perak' })
  const [invoice, setInvoice] = useState(empty)
  const [same, setSame] = useState(true)
  return (
    <div className="mx-auto grid max-w-lg gap-6">
      <fieldset><legend className="mb-3 text-base font-[560]">Deliver to</legend><AddressFields value={delivery} onChange={setDelivery} /></fieldset>
      <Checkbox checked={same} onCheckedChange={setSame}>Send the invoice to the same address</Checkbox>
      {!same && <fieldset><legend className="mb-3 text-base font-[560]">Send the invoice to</legend><AddressFields value={invoice} onChange={setInvoice} /></fieldset>}
    </div>
  )
}

export function Typed() {
  const [address, setAddress] = useState(empty)
  return <AddressFields className="mx-auto max-w-lg" value={address} onChange={setAddress} />
}

export function Problems() {
  const [address, setAddress] = useState<Address>({ street: 'Jalan Bunga Raya', postcode: '3000', city: 'Ipoh', state: 'perak' })
  const errors = {
    street: /\d/.test(address.street) ? undefined : 'Add the house number',
    postcode: /^\d{5}$/.test(address.postcode) ? undefined : 'A postcode has five digits',
  }
  return <AddressFields className="w-full max-w-lg" value={address} onChange={setAddress} errors={errors} />
}
