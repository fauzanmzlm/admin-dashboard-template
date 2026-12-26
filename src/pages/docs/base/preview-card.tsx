import { team } from '@/demo/widgets'
import { Tile } from '@/demo/tiles'
import { Avatar } from '@/ui/avatar'
import { PreviewCard } from '@/ui/preview-card'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to save a trip to another page. Phones have no pointer, so never put anything here that people cannot find by opening the link. For actions, use a popover.',
  examples: [
    { show: 'Person', title: 'A person', note: 'Point at the name, or tab to it.' },
    { show: 'Product', title: 'A product in a sentence' },
    { show: 'Order', title: 'An order number' },
  ],
  keys: [[['Tab'], 'Moves to the link and shows the card'], [['Enter'], 'Opens the link'], [['Esc'], 'Hides the card']],
  options: [
    ['to', 'The page the link opens.'],
    ['card', 'What the card shows.'],
    ['children', 'The words of the link.'],
  ],
}

export function Person() {
  const farah = team[3]
  if (!farah) return null
  return (
    <p>
      Order 48213 is with{' '}
      <PreviewCard
        to="/profile/farah"
        card={<div className="flex gap-3"><Avatar name={farah.name} decorative /><div><p className="font-[560]">{farah.name}</p><p className="text-ink-2">{farah.role}, {farah.place}</p><p className="mt-2">{farah.does}</p></div></div>}
      >
        {farah.name}
      </PreviewCard>
    </p>
  )
}

export function Product() {
  return (
    <p className="max-w-sm">
      The café wall uses{' '}
      <PreviewCard to="/products/kinta-cobalt" card={<div className="flex items-center gap-4"><Tile id="kinta" size={72} className="shrink-0 rounded-lg" /><div><p className="font-[560]">Kinta arc, cobalt</p><p className="text-ink-2">From RM3.10 each</p><p className="text-ink-2">2,770 in stock</p></div></div>}>Kinta arc in cobalt</PreviewCard>
      , laid so that four tiles make a circle.
    </p>
  )
}

export function Order() {
  return (
    <p>
      Paid on 22 December for{' '}
      <PreviewCard to="/orders" card={<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1"><dt className="text-ink-2">Customer</dt><dd>Hotel Bayu</dd><dt className="text-ink-2">Tiles</dt><dd>2,900 Telaga ring</dd><dt className="text-ink-2">Total</dt><dd className="font-[560]">RM18,560</dd></dl>}>order 48209</PreviewCard>
    </p>
  )
}
