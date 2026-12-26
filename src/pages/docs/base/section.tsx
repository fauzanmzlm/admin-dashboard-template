import { PencilSimpleIcon, TruckIcon, WarehouseIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { Button } from '@/ui/button'
import { Details } from '@/ui/details'
import { TextField } from '@/ui/field'
import { Section } from '@/ui/section'
import { Switch } from '@/ui/switch'
import { toast } from '@/ui/toast'
import { flag, type Page, pick, props } from '../types'

export const page: Page = {
  when: 'Use a section for each subject on a page that has more than one. If the page has a single subject, its own title is enough. Fold only what most people can do without.',
  bench: {
    controls: [pick('look', 'Look', ['boxed', 'quiet', 'plain']), flag('beside', 'Title at the side'), flag('compact', 'Less space'), flag('fold', 'Can fold'), flag('footer', 'Footer', true)],
    show: (v) => (
      <div className="w-full max-w-xl">
        <Section
          key={String(v.fold)} level={3} title="Delivery" words="Where the pallets go, and who signs for them." icon={<TruckIcon />}
          look={v.look as 'boxed'} beside={!!v.beside} compact={!!v.compact} fold={v.fold ? 'open' : undefined}
          aside={<Button look="secondary" size="small" onClick={() => toast('Open your own form here')}><PencilSimpleIcon aria-hidden />Change</Button>}
          footer={v.footer ? <Button size="small" onClick={() => toast('Driver booked')}>Book the driver</Button> : undefined}
        >
          <Details items={[{ name: 'Address', value: '212 Jalan Bunga Raya, Ipoh' }, { name: 'Signed by', value: 'Rohana Hassan' }]} />
        </Section>
      </div>
    ),
    code: (v) => `<Section\n  title="Delivery"\n  words="Where the pallets go, and who signs for them."\n  icon={<TruckIcon />}${props({ ...v, fold: v.fold ? 'open' : '', footer: false }, { look: 'boxed' }).replaceAll(/ (\w)/g, '\n  $1')}\n  aside={<Button look="secondary" size="small">Change</Button>}${v.footer ? '\n  footer={<Button size="small">Book the driver</Button>}' : ''}\n>\n  <Details items={items} />\n</Section>`,
  },
  examples: [
    { show: 'Folding', title: 'Folded, and remembered', note: 'Open the second one and reload the page. It stays the way you left it.', wide: true },
    { show: 'WithMistakes', title: 'Opens when something is wrong', note: 'Save the form. The folded part opens by itself, because the mistake is inside it.', wide: true },
    { show: 'Beside', title: 'Titles at the side', note: 'For settings, where each part has a line of help.', wide: true },
  ],
  keys: [[['Tab'], 'Moves to the title when it can fold, then to the buttons'], [['Enter'], 'Folds or opens it'], [['Space'], 'The same']],
  options: [
    ['title, words, icon', 'What the part is about, with a line of help.'],
    ['aside', 'Buttons at the end of the title.'],
    ['footer', 'Buttons or a note, under a line at the bottom.'],
    ['look', 'boxed, quiet or plain.', 'boxed'],
    ['beside', 'Puts the title at the side on wide screens.', 'the title is on top'],
    ['fold', 'open or closed, for how it starts.', "it can't fold"],
    ['remember', 'A name to keep it by, so it stays as each person left it on this device.'],
    ['wrong', 'How many answers inside need another look. It shows the number, and opens.'],
    ['level', '2 or 3, to fit the headings around it.', '2'],
  ],
}

export function Folding() {
  return (
    <div className="grid gap-3">
      <Section level={3} title="Order 48209" words="Hotel Bayu, 22 December" fold="open" remember="example-order">2,900 Telaga ring, on four pallets.</Section>
      <Section level={3} title="In the warehouse" icon={<WarehouseIcon />} fold="closed" remember="example-warehouse">Rack 12, beside the loading door. Two people are needed to move it.</Section>
    </div>
  )
}

export function WithMistakes() {
  const [sst, setSst] = useState('')
  const [tried, setTried] = useState(false)
  const error = /^[A-Z]\d{2}-\d{4}-\d{8}$/.test(sst) ? undefined : 'A letter and 14 digits, like W10-1808-32000123.'
  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!error) toast('Customer saved')
  }
  return (
    <form noValidate onSubmit={save} className="grid max-w-lg gap-3">
      <Section level={3} title="Company"><TextField label="Company name" defaultValue="Hotel Bayu" autoComplete="off" /></Section>
      <Section level={3} title="Tax" fold="closed" wrong={tried && error ? 1 : 0}><TextField label="SST number" autoComplete="off" value={sst} onValueChange={setSst} error={tried ? error : undefined} /></Section>
      <Button type="submit" className="justify-self-start">Save</Button>
    </form>
  )
}

export function Beside() {
  return (
    <div className="grid gap-8">
      <Section level={3} look="plain" beside title="Shop" words="Shown on invoices and in the footer."><TextField label="Shop name" defaultValue="Metadata" autoComplete="off" /></Section>
      <Section level={3} look="plain" beside title="Emails" words="Sent to everyone on the team."><div className="grid gap-4"><Switch defaultChecked hint="Sent as soon as someone pays">New orders</Switch><Switch hint="Every Monday at 08:00">Weekly summary</Switch></div></Section>
    </div>
  )
}
