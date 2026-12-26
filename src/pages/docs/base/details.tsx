import { StatusMark } from '@/demo/status'
import { Tile } from '@/demo/tiles'
import { AvatarGroup } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Details, LongText } from '@/ui/details'
import { Section } from '@/ui/section'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { type Page, pick, props } from '../types'

const few = [{ name: 'Contact', value: 'Rohana Hassan' }, { name: 'Email', value: 'rohana@hotel-bayu.example', copy: 'rohana@hotel-bayu.example' }, { name: 'Phone' }, { name: 'Customer since', value: '22 May 2017' }]

export const page: Page = {
  when: 'Use it on the page of one thing: an order, a customer, a tile. Don\'t show a form with every field switched off instead, because grey fields are hard to read and copy from.',
  bench: {
    controls: [pick('look', 'Look', ['side', 'lines', 'above'])],
    show: (v) => <div className="w-full max-w-lg"><Details look={v.look as 'side'} items={few} /></div>,
    code: (v) => `<Details${props(v, { look: 'side' })}\n  items={[\n    { name: 'Contact', value: 'Rohana Hassan' },\n    { name: 'Email', value: email, copy: email },\n    { name: 'Phone', value: phone },\n  ]}\n/>`,
  },
  examples: [
    { show: 'WholeOrder', title: 'A whole order', note: 'Values can be a status, a picture, people, badges or a link.', wide: true },
    { show: 'LongNote', title: 'A long text', note: 'The button only comes when the text is longer than its lines.', wide: true },
  ],
  options: [
    ['items', 'Each has a name and a value. copy adds a copy button, hint a line under it, and wide the whole width.'],
    ['look', 'side, lines or above.', 'side'],
    ['missing', 'Written where a value is missing, so an empty place never looks like a mistake.', 'Not given'],
  ],
}

export function WholeOrder() {
  return (
    <Section level={3} title="Order 48209" words="Placed on 22 December" aside={<Button look="secondary" size="small" onClick={() => toast('Open your own form here')}>Change</Button>}>
      <Details
        look="above"
        items={[
          { name: 'Customer', value: <TextLink to="/customers/hotel-bayu">Hotel Bayu</TextLink> },
          { name: 'Status', value: <StatusMark status="Packing" /> },
          { name: 'Order number', value: '48209', copy: '48209' },
          { name: 'Tile', value: <span className="flex items-center gap-2"><Tile id="telaga" size={24} className="rounded-sm" />Telaga ring</span>, hint: '2,900 pieces' },
          { name: 'Packed by', value: <AvatarGroup people={[{ name: 'Suresh Kumar' }, { name: 'Farah Idris' }]} /> },
          { name: 'Good to know', value: <span className="flex flex-wrap gap-1.5"><Badge>Side entrance</Badge><Badge>Two people</Badge></span> },
          { name: 'Driver' },
          { name: 'Note', wide: true, value: 'Ring twice. The workshop is noisy before noon.' },
        ]}
      />
    </Section>
  )
}

const story = 'The first order was for the stairs, in 2017. They came back for the terrace two years later and asked for the same blue, which we no longer had. We mixed it again from the notes, and it took four firings to get close.\n\nSince then we keep one box from every firing with their name on it. When they order, compare the new tiles with that box in daylight before anything leaves the workshop.'

export function LongNote() {
  return <div className="max-w-md"><Details look="lines" items={[{ name: 'Glaze', value: 'Cobalt, mixed by hand' }, { name: 'History', value: <LongText>{story}</LongText> }]} /></div>
}
