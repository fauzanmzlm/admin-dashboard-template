import { BankIcon, CheckCircleIcon, CreditCardIcon, MoneyIcon, QrCodeIcon, WalletIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { renderSVG } from 'uqr'
import { cash, price } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { RadioPick } from './radio'
import { SearchPick } from './search-pick'

export type PayWay = 'fpx' | 'duitnow' | 'wallet' | 'card' | 'cash'
export type Paying = { way: PayWay; bank?: string; wallet?: string }

/** Change these lists to what your payment provider offers. */
const banks = ['Affin Bank', 'Alliance Bank', 'AmBank', 'Bank Islam', 'Bank Muamalat', 'Bank Rakyat', 'BSN', 'CIMB', 'Hong Leong Bank', 'HSBC', 'Maybank', 'OCBC', 'Public Bank', 'RHB', 'Standard Chartered', 'UOB']
const wallets = ['Touch ’n Go eWallet', 'GrabPay', 'Boost', 'ShopeePay', 'MAE']

const art = (icon: React.ReactNode) => <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-fill [&_svg]:size-5">{icon}</span>

type Props = {
  value: Paying
  onChange: (value: Paying) => void
  total: number
  /** Which ways to offer, in order. */
  ways?: PayWay[]
  errors?: { bank?: string; wallet?: string }
  /** Called when the QR code has been paid. Your provider tells you this. */
  onPaid?: () => void
}

/** The ways people pay in Malaysia. It only shows the choices: the payment itself goes through your provider. */
export function MalaysianPay({ value, onChange, total, ways = ['fpx', 'duitnow', 'wallet', 'card'], errors = {}, onPaid }: Props) {
  const options = {
    fpx: { label: tr('Online banking'), note: tr('FPX, from your own bank'), art: art(<BankIcon />) },
    duitnow: { label: 'DuitNow QR', note: tr('Scan with any bank or e-wallet app'), art: art(<QrCodeIcon />) },
    wallet: { label: tr('E-wallet'), note: tr('Touch ’n Go, GrabPay, Boost and more'), art: art(<WalletIcon />) },
    card: { label: tr('Card'), note: tr('Visa, Mastercard or MyDebit'), art: art(<CreditCardIcon />) },
    cash: { label: tr('Cash'), note: tr('When you collect it'), art: art(<MoneyIcon />) },
  }
  const rounded = cash(total)
  return (
    <div className="grid gap-4">
      <RadioPick hideLabel label={tr('Way to pay')} value={value.way} onChange={(way) => onChange({ ...value, way })} options={ways.map((way) => ({ value: way, ...options[way] }))} />
      {value.way === 'fpx' && <SearchPick label={tr('Your bank')} placeholder={tr('Type its name')} hint={tr('You go to your bank to approve it, then come back here.')} error={errors.bank} options={banks.map((b) => ({ value: b, label: b }))} value={value.bank} onChange={(bank) => onChange({ ...value, bank })} />}
      {value.way === 'wallet' && <RadioPick look="chips" label={tr('Your e-wallet')} error={errors.wallet} value={value.wallet} onChange={(wallet) => onChange({ ...value, wallet })} options={wallets.map((w) => ({ value: w, label: w }))} />}
      {value.way === 'duitnow' && <DuitNow total={total} onPaid={onPaid} />}
      {value.way === 'cash' && (
        <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 rounded-xl p-4 ring-1 ring-line soft:bg-panel ring-inset">
          <dt className="text-ink-2">{tr('Total')}</dt><dd className="text-end">{price(total)}</dd>
          <dt className="text-ink-2">{tr('Rounded to 5 sen')}</dt><dd className="text-end">{price(Math.round((rounded - total) * 100) / 100)}</dd>
          <dt className="font-[560]">{tr('Cash to pay')}</dt><dd className="text-end font-[560]">{price(rounded)}</dd>
        </dl>
      )}
    </div>
  )
}

const MINUTES = 5
function DuitNow({ total, onPaid }: { total: number; onPaid?: () => void }) {
  const [left, setLeft] = useState(MINUTES * 60)
  const [paid, setPaid] = useState(false)
  const running = !paid && left > 0
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(timer)
  }, [running])
  if (paid) return <p role="status" className="flex items-center gap-2 rounded-xl p-4 ring-1 ring-line soft:bg-panel ring-inset"><CheckCircleIcon aria-hidden size={20} weight="fill" className="text-good" />{tr('Paid {total}', { total: price(total) })}</p>
  return (
    <div className="grid justify-items-center gap-4 rounded-xl p-5 text-center ring-1 ring-line soft:bg-panel ring-inset">
      {/* Your provider sends the real text for this code. This one says that it is a demo. */}
      <div role="img" aria-label={tr('DuitNow QR code for {total}', { total: price(total) })} className={left ? 'size-44 rounded-lg bg-white p-2.5 [&_svg]:size-full' : 'size-44 rounded-lg bg-white p-2.5 opacity-15 [&_svg]:size-full'} dangerouslySetInnerHTML={{ __html: renderSVG('Demo only. This is not a payment code.', { border: 0 }) }} />
      <div>
        <p className="text-2xl font-[520] tracking-tight">{price(total)}</p>
        <p className="mt-1 text-ink-2">{left ? tr('Open your bank or e-wallet app and scan this. It works for another {left}.', { left: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` }) : tr('This code has run out.')}</p>
      </div>
      {left ? <Button look="secondary" size="small" onClick={() => { setPaid(true); onPaid?.() }}>{tr('Pretend it is paid')}</Button> : <Button look="secondary" size="small" onClick={() => setLeft(MINUTES * 60)}>{tr('Make a new code')}</Button>}
    </div>
  )
}
