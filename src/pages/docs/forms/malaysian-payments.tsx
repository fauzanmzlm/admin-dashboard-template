import { useState } from 'react'
import { price } from '@/lib/format'
import { Button } from '@/ui/button'
import { MalaysianPay, type Paying } from '@/ui/malaysian-pay'
import { toast } from '@/ui/toast'
import { search } from '../keys'
import type { Page } from '../types'

export const page: Page = {
  when: 'Offer online banking first, because most people in Malaysia pay online that way. These are designs: a payment provider that supports FPX and DuitNow moves the money, and tells you when it has arrived.',
  examples: [
    { show: 'Online', title: 'In an online shop', note: 'Choose DuitNow QR to see the code and its countdown. The code is a demo and can’t be paid.', wide: true },
    { show: 'Counter', title: 'When people collect it', note: 'Cash is rounded to the nearest 5 sen, after tax. The other ways take the exact amount.', wide: true },
  ],
  keys: search,
  options: [
    ['value, onChange', 'The way to pay, with the bank or the e-wallet.'],
    ['total', 'The whole amount, with tax and delivery.'],
    ['ways', 'Which ways to offer, in order.', 'fpx, duitnow, wallet, card'],
    ['errors', 'What is wrong with the bank or the e-wallet.'],
    ['onPaid', 'Runs when the QR code has been paid.'],
  ],
}

export function Online() {
  const [paying, setPaying] = useState<Paying>({ way: 'fpx' })
  const [tried, setTried] = useState(false)
  const errors = { bank: paying.way === 'fpx' && !paying.bank ? 'Choose your bank' : undefined, wallet: paying.way === 'wallet' && !paying.wallet ? 'Choose an e-wallet' : undefined }
  return (
    <form
      noValidate className="mx-auto grid max-w-md gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!errors.bank && !errors.wallet) toast('Next, your payment provider takes over', { detail: 'A demo, so no money moved.' })
      }}
    >
      <MalaysianPay value={paying} onChange={(next) => { setPaying(next); setTried(false) }} total={248.9} errors={tried ? errors : undefined} />
      {paying.way !== 'duitnow' && <Button type="submit" size="large">Pay {price(248.9)}</Button>}
    </form>
  )
}

export function Counter() {
  const [paying, setPaying] = useState<Paying>({ way: 'cash' })
  return <div className="mx-auto max-w-md"><MalaysianPay value={paying} onChange={setPaying} total={68.23} ways={['cash', 'duitnow', 'card']} /></div>
}
