import { CreditCardIcon, HammerIcon, TruckIcon } from '@phosphor-icons/react'
import { Accordion, ShowMore } from '@/ui/accordion'
import { flag, type Page, props } from '../types'

export const page: Page = {
  when: 'Use it when people need one or two answers from a longer list. If most people will read all of it, leave it open. The browser can still find words inside closed sections in Chrome and Edge.',
  bench: {
    controls: [flag('many', 'Several open at once'), flag('boxed', 'Boxed')],
    show: (v) => (
      <div className="w-full max-w-lg">
        <Accordion
          key={String(v.many)}
          {...v}
          open={['Can I use these outdoors?']}
          items={[
            { title: 'Can I use these outdoors?', body: 'Yes. Every glaze can take sun and rain, including on steps.' },
            { title: 'How many spare tiles do I need?', body: 'One in ten covers cuts and breakages in most rooms.' },
            { title: 'Can I send tiles back?', body: 'Unopened boxes, within 30 days.' },
          ]}
        />
      </div>
    ),
    code: (v) => `<Accordion${props(v)}\n  open={['Can I use these outdoors?']}\n  items={[\n    { title: 'Can I use these outdoors?', body: 'Yes. Every glaze can take sun and rain.' },\n    { title: 'Can I send tiles back?', body: 'Unopened boxes, within 30 days.' },\n  ]}\n/>`,
  },
  examples: [
    { show: 'WithIcons', title: 'With icons' },
    { show: 'Nested', title: 'Nested' },
    { show: 'More', title: 'Show more', note: 'For one piece of detail that has no list around it.' },
  ],
  states: [
    { name: 'Closed', show: <Accordion items={[{ title: 'Delivery', body: 'Two to nine days.' }]} /> },
    { name: 'Pointed at', like: 'pointed', show: <Accordion items={[{ title: 'Delivery', body: 'Two to nine days.' }]} /> },
    { name: 'Focused', like: 'focused', show: <Accordion items={[{ title: 'Delivery', body: 'Two to nine days.' }]} /> },
    { name: 'Open', show: <Accordion open={['Delivery']} items={[{ title: 'Delivery', body: 'Two to nine days.' }]} /> },
    { name: 'Disabled', show: <Accordion items={[{ title: 'Fitting', body: '', disabled: true }]} /> },
  ],
  keys: [[['Tab'], 'Moves to the next heading'], [['Enter', 'Space'], 'Opens or closes it']],
  options: [
    ['items', 'Each has a title and a body, and can have an icon or be disabled.'],
    ['many', 'Lets several stay open.', 'opening one closes the last'],
    ['boxed', 'Puts each one in its own box.', 'thin lines between'],
    ['open', 'Titles that start open.', 'all closed'],
  ],
}

export function WithIcons() {
  return (
    <div className="w-full max-w-lg">
      <Accordion
        boxed
        items={[
          { title: 'Delivery', icon: <TruckIcon aria-hidden size={18} />, body: 'Two to nine days, depending on what is in stock.' },
          { title: 'Payment', icon: <CreditCardIcon aria-hidden size={18} />, body: 'Card, bank transfer, or 30 days for trade accounts.' },
          { title: 'Fitting', icon: <HammerIcon aria-hidden size={18} />, body: 'Not available this month.', disabled: true },
        ]}
      />
    </div>
  )
}

export function Nested() {
  const glazes = [{ title: 'Cobalt', body: 'Kinta arc and Kenanga star.' }, { title: 'Celadon', body: 'Sireh leaf.' }]
  return (
    <div className="w-full max-w-lg">
      <Accordion
        open={['Glazes']}
        items={[{ title: 'Glazes', body: <div className="ps-4"><Accordion items={glazes} /></div> }, { title: 'Sizes', body: 'All tiles are 14 by 14 cm, and 1 cm thick.' }]}
      />
    </div>
  )
}

export function More() {
  return (
    <div className="w-full max-w-md">
      <p>Telaga ring is made with a cobalt ring under a clear glaze.</p>
      <ShowMore more="How it is made" less="Hide">
        <p className="pt-2 text-ink-2">The ring is painted on raw clay with a turntable, then dried for a day. It fires once at 980 °C, and the glaze goes on for a second firing.</p>
      </ShowMore>
    </div>
  )
}
