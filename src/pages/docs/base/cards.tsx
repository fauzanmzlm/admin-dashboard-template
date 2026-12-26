import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { EnvelopeSimpleIcon, PhoneIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { StatusMark } from '@/demo/status'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { Card } from '@/ui/card'
import { Progress } from '@/ui/progress'
import { toast } from '@/ui/toast'
import { flag, type Page, text } from '../types'

export const page: Page = {
  when: 'Use a card when each item needs its own picture, facts and action. For many similar items, a list or table is quicker to read. Avoid cards inside cards.',
  bench: {
    controls: [text('title', 'Title', 'Sireh leaf'), text('words', 'Text', 'A soft green that holds up outdoors.'), flag('row', 'Picture at the side'), flag('footer', 'Footer', true)],
    show: (v) => (
      <Card row={!!v.row} className={v.row ? 'w-full max-w-md' : 'w-64'} media={<Tile id="sireh" className="block size-full" />} footer={v.footer && <Button look="secondary" size="small" onClick={() => toast('Sample ordered')}>Order a sample</Button>}>
        <h3 className="font-[560]">{v.title}</h3>
        <p className="mt-0.5 text-ink-2">{v.words}</p>
      </Card>
    ),
    code: (v) => `<Card\n  media={<Tile id="sireh" className="block size-full" />}${v.row ? '\n  row' : ''}${v.footer ? '\n  footer={<Button look="secondary" size="small">Order a sample</Button>}' : ''}\n>\n  <h3 className="font-[560]">${v.title}</h3>\n  <p className="mt-0.5 text-ink-2">${v.words}</p>\n</Card>`,
  },
  examples: [
    { show: 'Products', title: 'Products', wide: true },
    { show: 'OrderSummary', title: 'Order summary' },
    { show: 'Customer', title: 'Customer' },
    { show: 'Choose', title: 'Choosing one', note: 'Arrow keys move between them.', wide: true },
  ],
  options: [
    ['media', 'A picture that touches the edges.', 'text only'],
    ['row', 'Puts the picture at the side.', 'picture on top'],
    ['footer', 'Sits under a line at the bottom.'],
  ],
}

export function Products() {
  const range: TileId[] = ['kinta', 'kenanga', 'senja']
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {range.map((id) => (
        <Card key={id} media={<Tile id={id} className="block w-full" />}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-[560]">{tiles[id].name}</h3>
            <span>RM{tiles[id].price.toFixed(2)}</span>
          </div>
          <p className="mt-0.5 text-ink-2">Fired at {tiles[id].heat} °C</p>
          <Button look="secondary" className="mt-3 w-full" aria-label={`Add to order, ${tiles[id].name}`} onClick={() => toast(`${tiles[id].name} added`)}>Add to order</Button>
        </Card>
      ))}
    </div>
  )
}

export function OrderSummary() {
  return (
    <Card className="w-full max-w-sm" footer={<Progress label="Pallets packed" value={75} detail="3 of 4" />}>
      <div className="flex items-start gap-3">
        <Tile id="telaga" size={44} className="rounded-lg" />
        <div className="min-w-0 flex-1">
          <h3 className="font-[560]">Hotel Bayu</h3>
          <p className="text-ink-2">2,900 Telaga ring</p>
        </div>
        <StatusMark status="Packing" />
      </div>
      <p className="mt-4 text-2xl font-[520] tracking-tight">RM18,560</p>
    </Card>
  )
}

export function Customer() {
  return (
    <Card className="w-full max-w-xs">
      <div className="grid justify-items-center gap-1 text-center">
        <Avatar name="Adam Yusof" size="large" decorative />
        <h3 className="mt-2 font-[560]">Adam Yusof</h3>
        <p className="text-ink-2">Studio Yusof, Kuala Lumpur</p>
        <div className="mt-3 flex gap-2">
          <Button look="secondary" onClick={() => toast('New message to Adam Yusof')}><EnvelopeSimpleIcon aria-hidden /> Message</Button>
          <Button look="secondary" icon aria-label="Call Adam Yusof" onClick={() => toast('Calling Adam Yusof')}><PhoneIcon /></Button>
        </div>
      </div>
    </Card>
  )
}

export function Choose() {
  const [plan, setPlan] = useState('standard')
  const plans = [['standard', 'Standard', 'Ready in 9 days', 'Free'], ['priority', 'Priority', 'Next free kiln', 'RM140'], ['pickup', 'Collect in Ipoh', 'Any weekday', 'Free']] as const
  return (
    <RadioGroup aria-label="Delivery" value={plan} onValueChange={(v) => setPlan(String(v))} className="grid gap-3 sm:grid-cols-3">
      {plans.map(([value, name, when, price]) => (
        <Radio.Root key={value} value={value} className="cursor-pointer rounded-xl p-4 text-start ring-1 ring-line ring-inset hover:bg-side data-checked:bg-fill data-checked:ring-2 data-checked:ring-act">
          <span className="flex justify-between gap-2 font-[560]"><span>{name}</span><span>{price}</span></span>
          <span className="mt-0.5 block text-ink-2">{when}</span>
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
