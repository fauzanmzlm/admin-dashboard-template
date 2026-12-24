import { ArrowLeftIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Tile } from '@/demo/tiles'
import { Card } from '@/ui/card'
import { TextLink } from '@/ui/text-link'
import { flag, type Page, props, text } from '../types'

export const page: Page = {
  when: 'Use a link to go somewhere, and a button to do something. Say where the link goes: "See all orders" works, "click here" does not.',
  bench: {
    controls: [text('children', 'Text', 'See all orders'), flag('alone', 'Stands alone', true), flag('quiet', 'Quiet'), flag('external', 'Another website')],
    show: ({ children, external, ...v }) => <TextLink {...v} {...(external ? { href: 'https://en.wikipedia.org/wiki/Azulejo' } : { to: '/orders' })}>{children}</TextLink>,
    code: ({ children, external, ...v }) => `<TextLink ${external ? 'href="https://en.wikipedia.org/wiki/Azulejo"' : 'to="/orders"'}${props(v)}>\n  ${children}\n</TextLink>`,
  },
  examples: [
    { show: 'InText', title: 'Inside text', note: 'Always underlined, so nobody has to rely on colour to find it.' },
    { show: 'Back', title: 'Going back' },
    { show: 'WholeCard', title: 'Whole card as a link', note: 'One link stretches over the card, so it is read out once.' },
    { show: 'Off', title: 'Not available', note: 'Say why, close by.' },
  ],
  states: [
    { name: 'Normal', show: <TextLink to="/orders">See all orders</TextLink> },
    { name: 'Pointed at', like: 'pointed', show: <TextLink to="/orders">See all orders</TextLink> },
    { name: 'Focused', like: 'focused', show: <TextLink to="/orders">See all orders</TextLink> },
  ],
  keys: [[['Tab'], 'Moves to the next link'], [['Enter'], 'Opens it']],
  options: [
    ['to', 'A page inside the app.', 'the link is shown as not available, unless there is an href'],
    ['href', 'Another website. Opens in a new tab and says so.'],
    ['alone', 'Underlines only when pointed at.', 'always underlined'],
    ['quiet', 'Greyer text, for links that matter less.', 'normal text colour'],
  ],
}

export function InText() {
  return (
    <p className="max-w-md text-ink-2">
      Three payments are more than a week late. Check them in <TextLink to="/orders">Orders</TextLink>, or read how{' '}
      <TextLink href="https://en.wikipedia.org/wiki/Azulejo">painted tiles</TextLink> got their name.
    </p>
  )
}

export function Back() {
  return (
    <TextLink alone quiet to="/orders" className="inline-flex items-center gap-1.5">
      <ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" /> All orders
    </TextLink>
  )
}

export function WholeCard() {
  return (
    <Card row className="w-full max-w-sm has-[a:hover]:bg-side" media={<Tile id="belem" className="block size-full" />}>
      <h3 className="font-[560]">
        <Link to="/orders" className="after:absolute after:inset-0">Belem star</Link>
      </h3>
      <p className="mt-0.5 text-ink-2">22% of December sales</p>
    </Card>
  )
}

export function Off() {
  return (
    <p>
      <TextLink>Download invoice</TextLink>
      <span className="text-ink-2">, ready once the order ships</span>
    </p>
  )
}
