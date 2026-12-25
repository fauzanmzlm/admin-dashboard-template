import { CreditCardIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { addressCountries, findAddress } from '@/demo/addresses'
import { Tile, tiles } from '@/demo/tiles'
import { asTyped, code, slashed, spaced, useCard } from '@/lib/card'
import { goToFirstProblem } from '@/lib/first-problem'
import { price } from '@/lib/format'
import { here, tr } from '@/lib/i18n'
import { type Address, AddressFields } from '@/ui/address-fields'
import { Button } from '@/ui/button'
import { MaskedField, TextField } from '@/ui/field'
import { MalaysianPay, type Paying } from '@/ui/malaysian-pay'
import { RadioPick } from '@/ui/radio'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Keep it on one page and ask for no account. Show the whole price, with delivery, before asking for a card.',
  examples: [{ show: 'Checkout', title: 'Paying for an order', note: 'A demo, so nothing is sent. Try the card 4242 4242 4242 4242. In a real shop, put your payment provider’s own card fields here.', wide: true }],
}

const basket = [{ tile: 'alfama', count: 100 }, { tile: 'tejo', count: 50 }] as const
const ways = { slow: 18, fast: 40, collect: 0 }
type Way = keyof typeof ways

export function Checkout() {
  const form = useRef<HTMLFormElement>(null)
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState<Address>({ street: '', postcode: '', city: '', country: here.country })
  const [way, setWay] = useState<Way>('slow')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const card = useCard()
  const [paying, setPaying] = useState<Paying>({ way: 'fpx' })
  const malaysian = here.country === 'MY'
  const byCard = !malaysian || paying.way === 'card'
  const payErrors = { bank: paying.way === 'fpx' && !paying.bank ? 'Choose your bank' : undefined, wallet: paying.way === 'wallet' && !paying.wallet ? 'Choose an e-wallet' : undefined }

  const missing = {
    email: /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter an email address, for the receipt',
    street: address.street.trim() ? undefined : 'Enter the street and number',
    postcode: address.postcode.trim() ? undefined : 'Enter the postcode',
    city: address.city.trim() ? undefined : 'Enter the city',
  }
  const delivers = way !== 'collect'
  const ready = !missing.email && (!delivers || (!missing.street && !missing.postcode && !missing.city))
  const goods = basket.reduce((sum, l) => sum + l.count * tiles[l.tile].price, 0)
  const total = goods + ways[way]

  const pay = () => {
    setTried(true)
    // Checks the card too, so every problem shows at once.
    const paid = byCard ? card.done() : !payErrors.bank && !payErrors.wallet
    if (!paid || !ready) return goToFirstProblem(form.current)
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setTried(false)
      card.clear()
      toast(`Paid ${price(total)}`, { detail: 'A demo, so no money moved.' })
    }, 1000)
  }

  return (
    <form
      ref={form}
      noValidate
      className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_18rem]"
      onSubmit={(e) => {
        e.preventDefault()
        pay()
      }}
    >
      <div className="grid content-start gap-9">
        <section className="grid gap-4">
          <h3 className="text-lg font-[560]">Contact</h3>
          <TextField label="Email" type="email" autoComplete="email" hint="For the receipt, and nothing else" value={email} onValueChange={setEmail} error={tried ? missing.email : undefined} />
        </section>
        <section className="grid gap-4">
          <h3 className="text-lg font-[560]">Delivery</h3>
          <RadioPick
            hideLabel
            label="Delivery"
            value={way}
            onChange={setWay}
            options={[
              { value: 'slow', label: tr('Standard, €18'), note: 'Arrives between 4 and 8 January' },
              { value: 'fast', label: tr('Before New Year, €40'), note: 'Arrives on 30 December' },
              { value: 'collect', label: tr('Collect from Porto, free'), note: 'Ready on 28 December' },
            ]}
          />
          {delivers && <AddressFields className="mt-2" find={findAddress} countries={addressCountries} value={address} onChange={setAddress} errors={tried ? missing : undefined} />}
        </section>
        <section className="grid gap-4">
          <h3 className="text-lg font-[560]">Payment</h3>
          {malaysian && <MalaysianPay value={paying} onChange={setPaying} total={total} ways={['fpx', 'duitnow', 'wallet', 'card', ...(delivers ? [] : ['cash' as const])]} errors={tried ? payErrors : undefined} />}
          {byCard && <>
          <MaskedField label="Card number" inputMode="numeric" autoComplete="off" before={<CreditCardIcon aria-hidden size={18} />} tidy={spaced} {...card.field('number')} />
          <MaskedField label="Name on card" autoComplete="off" tidy={asTyped} {...card.field('name')} />
          <div className="grid grid-cols-2 items-start gap-4">
            <MaskedField label="Runs out" placeholder="MM/YY" inputMode="numeric" autoComplete="off" tidy={slashed} {...card.field('expiry')} />
            <MaskedField label="Security code" inputMode="numeric" autoComplete="off" tidy={code} {...card.field('code')} />
          </div>
          </>}
        </section>
      </div>
      <section aria-label="Your order" className="self-start rounded-xl p-5 ring-1 ring-line soft:bg-panel lg:sticky lg:top-24">
        <h3 className="font-[560]">Your order</h3>
        <ul className="mt-4 grid gap-3">
          {basket.map((l) => (
            <li key={l.tile} className="flex items-center gap-3">
              <Tile id={l.tile} className="size-11 rounded-md" />
              <div className="min-w-0 flex-1"><p className="font-[560]">{tiles[l.tile].name}</p><p className="text-[0.8125rem] text-ink-2">{l.count} tiles</p></div>
              <span>{price(l.count * tiles[l.tile].price)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-line pt-4">
          <dt className="text-ink-2">Delivery</dt><dd className="text-end">{ways[way] ? price(ways[way]) : 'Free'}</dd>
          <dt className="font-[560]">{tr('Total with VAT')}</dt><dd className="text-end font-[560]">{price(total)}</dd>
        </dl>
        <Button type="submit" size="large" className="mt-5 w-full" busy={busy}>Pay {price(total)}</Button>
      </section>
    </form>
  )
}
