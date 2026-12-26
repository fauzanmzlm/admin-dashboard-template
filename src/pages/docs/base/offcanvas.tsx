import { useState } from 'react'
import { StatusMark } from '@/demo/status'
import { Tile } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Offcanvas, OffcanvasClose } from '@/ui/offcanvas'
import { toast } from '@/ui/toast'
import { layer } from '../keys'
import { flag, type Page, pick, props } from '../types'

export const page: Page = {
  when: 'Use it for details, filters or a menu, when people should keep their place on the page. If they must decide before going on, use a modal.',
  bench: {
    controls: [pick('side', 'Side', ['end', 'start', 'top', 'bottom']), flag('beside', 'Page stays usable')],
    show: (v) => <Offcanvas key={String(v.beside)} {...v} title="Kiln 2" trigger={<Button look="secondary">Open panel</Button>}>Firing Sireh leaf. Ready at 15:45.</Offcanvas>,
    code: (v) => `<Offcanvas${props(v, { side: 'end' })}\n  title="Kiln 2"\n  trigger={<Button look="secondary">Open panel</Button>}\n>\n  Firing Sireh leaf. Ready at 15:45.\n</Offcanvas>`,
  },
  examples: [
    { show: 'OrderDetails', title: 'Order details' },
    { show: 'Filters', title: 'Filters', note: 'The page behind stays usable, so people can see the result as they choose.' },
    { show: 'Sheet', title: 'Bottom sheet', note: 'Easy to reach with a thumb on phones.' },
  ],
  keys: layer,
  options: [
    ['title', 'What the panel shows.'],
    ['side', 'end, start, top or bottom. End and start swap in right-to-left.', 'end'],
    ['wide', 'Twice as wide, for code or a form.'],
    ['actions', 'Buttons that stay in view at the bottom.'],
    ['beside', 'Leaves the page usable behind it.', 'the page dims, and a press outside closes it'],
    ['open, onOpenChange', 'Opens and closes it from your own code.', 'the trigger does it'],
  ],
}

export function OrderDetails() {
  return (
    <Offcanvas
      title="Order 48209"
      intro="Hotel Bayu, due 29 December"
      trigger={<Button look="secondary">See order 48209</Button>}
      actions={<OffcanvasClose render={<Button onClick={() => toast('Order 48209 shipped')}>Mark as shipped</Button>} />}
    >
      <div className="flex items-center gap-3 rounded-xl bg-fill p-3">
        <Tile id="telaga" size={48} className="rounded-lg" />
        <div><p className="font-[560]">Telaga ring</p><p className="text-ink-2">2,900 tiles</p></div>
      </div>
      <dl className="mt-3 grid grid-cols-[6rem_minmax(0,1fr)] gap-y-3">
        <dt className="text-ink-2">Status</dt><dd><StatusMark status="Packing" /></dd>
        <dt className="text-ink-2">Total</dt><dd>RM18,560</dd>
        <dt className="text-ink-2">Deliver to</dt><dd>212 Jalan Bunga Raya, Ipoh</dd>
      </dl>
    </Offcanvas>
  )
}

export function Filters() {
  const [chosen, setChosen] = useState<string[]>([])
  return (
    <Offcanvas
      beside
      side="start"
      title="Filters"
      trigger={<Button look="secondary">Filters{chosen.length > 0 && ` (${chosen.length})`}</Button>}
      actions={<Button look="quiet" disabled={!chosen.length} onClick={() => setChosen([])}>Clear all</Button>}
    >
      <fieldset className="grid gap-2.5">
        <legend className="mb-2.5 font-[560]">Glaze</legend>
        {['Cobalt', 'Ochre', 'Celadon', 'Iron'].map((g) => (
          <Checkbox key={g} checked={chosen.includes(g)} onCheckedChange={(on) => setChosen(on ? [...chosen, g] : chosen.filter((c) => c !== g))}>{g}</Checkbox>
        ))}
      </fieldset>
    </Offcanvas>
  )
}

export function Sheet() {
  return (
    <Offcanvas side="bottom" title="Share this order" trigger={<Button look="secondary">Share</Button>}>
      <div className="grid gap-2 sm:grid-cols-3">
        {['Copy link', 'Send by email', 'Print'].map((name) => <OffcanvasClose key={name} render={<Button look="secondary" size="large" onClick={() => toast(`${name}: done`)}>{name}</Button>} />)}
      </div>
    </Offcanvas>
  )
}
